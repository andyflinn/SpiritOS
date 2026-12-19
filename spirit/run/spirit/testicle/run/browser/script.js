'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const NONE = SPIRIT.requireScript('spirit/testicle/run/none/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPORTER = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RUN = NONE.RUN;

function serversFor(given) {
  const mounted = function (dir) {
    let own = [];
    try { own = fs.readdirSync(path.join(RUN, dir)); } catch (e) { return false; }
    return own.indexOf('manifest.json') !== -1 && fs.existsSync(path.join(RUN, ...SPIRIT.appParts(dir).server.split('/')));
  };
  const servers = ['spirit.app.agent'];
  given.forEach(function (one) {
    const dir = (/^spirit\/app\/[^/]+(?=\/)/.exec(one) || [])[0];
    const id = dir ? SPIRIT.dottedPath(dir) : '';
    if (dir && mounted(dir) && servers.indexOf(id) === -1) servers.push(id);
    let src = '';
    try { src = fs.readFileSync(path.join(RUN, one), 'utf8'); } catch (e) {  }
    const seen = /spirit\/app\/[A-Za-z0-9_-]+(?=\/script\.js)/g;
    let m;
    while ((m = seen.exec(src))) {
      const need = m[0];
      const needId = SPIRIT.dottedPath(need);
      if (mounted(need) && servers.indexOf(needId) === -1) servers.push(needId);
    }
  });
  return servers;
}
async function bootNode(W, servers, scratch) {
  W.node = await (scratch || H.scratchNode)({ shared: true, servers: servers });
  if (!(W.node && W.node.up && W.node.debug)) return false;
  const answers = await Promise.all(servers.map(function (name) {
    return H.until(function () {
      return fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.verb', args: { branch: name, which: '' } }) })
        .then(function (r) { return r.json(); }).then(function (b) { return !!b && Array.isArray(b.verbs) && b.verbs.length > 0; }, function () { return false; });
    }, 30000);
  }));
  return answers.every(Boolean);
}
const BROWSER = SPIRIT.requireScript('spirit/app/testicle/job/headlessbrowser/script.js');
function startChrome() {
  return BROWSER.ensure().then(function (b) { return { port: b.port, pid: b.pid, close: function () { return BROWSER.stop(); } }; }, function (e) { return { error: String((e && e.message) || e) }; });
}
async function bootChrome(W, find, share) {
  if (process.env.SPIRIT_CHROME_PORT) return true;
  const found = (find || H.findChrome)();
  if (!found) return false;
  W.chrome = await (share || startChrome)(found);
  return !!W.chrome && !W.chrome.error;
}

async function main(argv, opts) {
  const o = opts || {};
  const test = o.test || REPORTER;
  const list = o.list || NONE.found();
  const given = NONE.givenOf(argv);
  const W = { node: null, chrome: null };
  const tools = { test: test, run: RUN, spirit: SPIRIT, node: W, forbids: NONE.forbidsOf(list), runner: __filename, batch: given.length > 1 };
  test.hold();
  const wantNode = NONE.needed('browser', list, given);
  if (NONE.needed('browser', list, given)) {
    const up = await Promise.all([
      wantNode ? NONE.timed(function () { return bootNode(W, serversFor(given), o.scratch); }, test.limit.slow) : Promise.resolve(null),
      NONE.timed(function () { return bootChrome(W, o.find, o.share); }, test.limit.slow),
    ]);
    if (up[0]) { process.env.SPIRIT_MOUNT_BASE = W.node.base; process.env.SPIRIT_MOUNT_RUN = W.node.run; }
    if (up[1] && W.chrome) process.env.SPIRIT_CHROME_PORT = String(W.chrome.port);
    if (wantNode) test.run('the shared scratch node comes up', 0.2, function () { return up[0] || false; }, test.limit.quick);
    test.run('the shared Chrome comes up', 0.2, function () { return up[1] || false; }, test.limit.quick);
  }
  await NONE.runModules('browser', list, given, tools, 'script');
  test.after(async function () {
    try { if (W.chrome && W.chrome.close) W.chrome.close(); } catch (e) {  }
    const n = W.node;
    if (n && !n.letGo && typeof n.release === 'function') { n.letGo = true; try { await n.release(); } catch (e) {  } }
  });
  test.release();
}

module.exports = { main: main, serversFor: serversFor, bootNode: bootNode, bootChrome: bootChrome };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/testicle/run/browser/script.js')) main(process.argv.slice(2));
