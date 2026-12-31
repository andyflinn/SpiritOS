'use strict';

const fs = require('fs');
const path = require('path');
const nodeChild = function (args, o) {
  const kid = childNode.start(Object.assign({ args: args }, o || {}));
  kid.out = '';
  kid.onLine(function (l) { kid.out += l + '\n'; });
  return kid;
};
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const HELPER = path.join(RUN, 'spirit', 'testicle', 'headLessChrome', 'script.js');
const LOAD_H = 'require(' + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + '); const H = spirit.requireScript("spirit/testicle/headLessChrome/script.js");';
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

const until = require(HELPER).until;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

const within = function (p, ms) { let t = null; const cut = new Promise(function (r) { t = setTimeout(function () { r('waiting'); }, ms); }); return Promise.race([p, cut]).then(function (v) { clearTimeout(t); return v; }); };


const PS = { world: null, ran: 0, got: undefined, again: undefined, other: null };
const LIFE = function () { return spirit.requireScript('spirit/testicle/headLessChrome/script.js').lifeVerdict; };
const BEFORE = { node: 100, apps: { 'spirit/app/desk/server/script.js': 200, 'spirit/app/chat/server/script.js': 201 } };
const SEEN = function (o) { return Object.assign({ node: { pid: 100, alive: true, answers: true }, browser: { alive: true, answers: true }, apps: { 'spirit/app/desk/server/script.js': 200, 'spirit/app/chat/server/script.js': 201 } }, o || {}); };
test.run('lifeVerdict: the run node, browser and app servers seen as the same processes, answering, survive: node, browser and apps true, nothing broke', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN());
  return (v.node === true && v.browser === true && v.apps === true && v.broke.length === 0) || false;
});
test.run('lifeVerdict: the run node seen as another process, alive and answering, did not survive: node false, said started again', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ node: { pid: 101, alive: true, answers: true } }));
  return (v.node === false && v.broke.indexOf('the run node was started again') !== -1) || false;
});
test.run('lifeVerdict: the run node no longer alive did not survive: node false, said died', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ node: { pid: 100, alive: false, answers: false } }));
  return (v.node === false && v.broke.indexOf('the run node died') !== -1) || false;
});
test.run('lifeVerdict: the run node alive but not answering is hung: node false, said does not answer', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ node: { pid: 100, alive: true, answers: false } }));
  return (v.node === false && v.broke.indexOf('the run node does not answer') !== -1) || false;
});
test.run('lifeVerdict: a run with no node at all is red on the node', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ node: null }));
  return (v.node === false && v.broke.indexOf('the run has no node') !== -1) || false;
});
test.run('lifeVerdict: the run browser no longer alive is red on the browser, said died; alive but not answering is red, said does not answer', 0.8, function () {
  const dead = LIFE()(BEFORE, SEEN({ browser: { alive: false, answers: false } }));
  const hung = LIFE()(BEFORE, SEEN({ browser: { alive: true, answers: false } }));
  return (dead.browser === false && dead.broke.indexOf('the run browser died') !== -1 && dead.node === true && hung.browser === false && hung.broke.indexOf('the run browser does not answer') !== -1) || false;
});
test.run('lifeVerdict: an app server of the run node seen as another process is red on the app servers, naming it started again', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ apps: { 'spirit/app/desk/server/script.js': 200, 'spirit/app/chat/server/script.js': 301 } }));
  return (v.apps === false && v.node === true && v.broke.indexOf('the app server spirit/app/chat/server/script.js was started again') !== -1) || false;
});
test.run('lifeVerdict: an app server of the run node gone is red on the app servers, naming it died', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ apps: { 'spirit/app/desk/server/script.js': 200 } }));
  return (v.apps === false && v.broke.indexOf('the app server spirit/app/chat/server/script.js died') !== -1) || false;
});
test.run('lifeVerdict: an app server new since before breaks nothing: apps true', 0.6, function () {
  const v = LIFE()(BEFORE, SEEN({ apps: { 'spirit/app/desk/server/script.js': 200, 'spirit/app/chat/server/script.js': 201, 'spirit/app/agent/server/script.js': 202 } }));
  return (v.apps === true && v.broke.length === 0) || false;
});
test.run('lifeVerdict: app servers that could not be listed are red on the app servers', 0.6, function () {
  const v = LIFE()(BEFORE, SEEN({ apps: null }));
  return (v.apps === false && v.broke.indexOf('the processes of the run node could not be listed') !== -1) || false;
});
test.run('pageSpirit runs a path it was told to load in the world, at once, and answers what the script placed: fstat\'s factory', 0.4, function () {
  PS.world = { console: { log: function () {}, error: function () {} }, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String };
  PS.world.window = PS.world;
  PS.world.spirit = { requireScript: function (p) { PS.other = String(p); return ('own'); } };
  require(HELPER).pageSpirit(PS.world.spirit, null, { window: PS.world, real: ['spirit/element/fstat/script.js'] });
  PS.got = PS.world.spirit.requireScript('spirit/element/fstat/script.js');
  return (!!PS.got && typeof PS.got.create === 'function' && PS.got === PS.world.spirit.element.fstat) || false;
});
test.run('asked for the same path again, pageSpirit answers the same object and runs the file no second time', 0.4, function () {
  if (!PS.got) return false;
  const before = PS.world.spirit.element.fstat;
  PS.again = PS.world.spirit.requireScript('spirit/element/fstat/script.js');
  return (PS.again === PS.got && PS.world.spirit.element.fstat === before) || false;
});
test.run('a path pageSpirit was told to load whose script throws is answered at once its error, <path> could not be loaded, the same error each time it is asked', 0.4, function () {
  const sp = {};
  const world = { console: { log: function () {}, error: function () {} } };
  world.window = world;
  require(HELPER).pageSpirit(sp, null, { window: world, real: ['spirit/app/agent/client/script.js'] });
  const got = sp.requireScript('spirit/app/agent/client/script.js');
  return Object.prototype.toString.call(got) === '[object Error]' && got.code === 'not-loaded' && got.message.indexOf('spirit/app/agent/client/script.js could not be loaded: ') === 0 && sp.requireScript('spirit/app/agent/client/script.js') === got;
});
test.run('a path pageSpirit was not told to load goes to the test\'s own requireScript', 0.4, async function () {
  if (!PS.world) return false;
  const v = await PS.world.spirit.requireScript('spirit/fs/script.js');
  return (v === 'own' && PS.other === 'spirit/fs/script.js') || false;
});

const PERSONAL = ['personal1', 'personal2', 'personal3', 'personal4', 'personal5', 'personal6'];
test.run('lab holds six personal nodes, personal1 to personal6, and its two relays', 0.4, function () {
  let P = null; try { P = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').POOLS; } catch (e) { return false; }
  return (!!P && JSON.stringify(P.node) === JSON.stringify(PERSONAL) && JSON.stringify(P.relay) === JSON.stringify(['relay1', 'relay2'])) || false;
});
const HANDED = { chrome: Number(process.env.SPIRIT_CHROME_PORT) ? { port: Number(process.env.SPIRIT_CHROME_PORT), close: function () {} } : null };
const pageLeft = async function (end) {
  if (!HANDED.chrome || HANDED.chrome.error) return true;
  const mark = 'zzPage' + end + Date.now();
  const code = LOAD_H + '(async function () { const p = await H.providedPage(H.findChrome());' +
    ' const t = p && p.evaluate ? await p.evaluate(' + JSON.stringify('document.title = ' + JSON.stringify(mark)) + ') : null;' +
    ' process.stdout.write("\\n@@" + JSON.stringify({ titled: t === ' + JSON.stringify(mark) + ' }) + "\\n");' +
    (end === 'exit' ? ' try { p.kid.kill(); } catch (e) {} process.exit(0);' : ' setInterval(function () {}, 1000);') + ' }());';
  const kid = nodeChild(['-e', code], { cwd: RUN, env: Object.assign({}, process.env, { SPIRIT_CHROME_PORT: String(HANDED.chrome.port) }) });
  kid.closeInput();
  const got = new Promise(function (resolve) {
    kid.onLine(function () { const m = /\n@@(.*)\n/.exec(kid.out); if (m) { try { resolve(JSON.parse(m[1])); } catch (e) { resolve(null); } } });
    kid.done.then(function () { resolve(null); });
  });
  const ended = kid.done;
  const r = await within(got, 30000);
  if (!r || r === 'waiting' || !r.titled) { kid.kill(); return true; }
  if (end === 'kill') process.kill(kid.pid, 'SIGTERM');
  await within(ended, 15000);
  const list = function () { return fetch('http://127.0.0.1:' + HANDED.chrome.port + '/json/list').then(function (x) { return x.json(); }); };
  const gone = await until(function () { return list().then(function (l) { return !l.some(function (t) { return t.type === 'page' && t.title === mark; }); }); }, 5000);
  return !gone;
};
test.run('a page a run opened in the shared Chrome is gone once that run closes it and exits at once', 0.4, async function () { return !(await pageLeft('exit')); }, { why: 'a child process opens a page in the shared Chrome, ends, and the Chrome is read' });
test.run('a page a run opened in the shared Chrome is gone once that run is killed', 0.4, async function () { return !(await pageLeft('kill')); }, { why: 'a child process opens a page in the shared Chrome, is killed, and the Chrome is read' });

test.run('providedPage opens no browser: with no browser provided (SPIRIT_CHROME_PORT unset) it answers an error at once', 0.4, async function () {
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const was = process.env.SPIRIT_CHROME_PORT;
  delete process.env.SPIRIT_CHROME_PORT;
  const t0 = Date.now();
  let p = null;
  try { p = await H.providedPage(); } finally { if (was !== undefined) process.env.SPIRIT_CHROME_PORT = was; }
  return (!!p && !!p.error && Date.now() - t0 < 500) || false;
});
test.run('providedNode starts no node: with no node provided (SPIRIT_MOUNT_BASE unset) it answers a node that is not up, at once', 0.4, async function () {
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const was = process.env.SPIRIT_MOUNT_BASE;
  delete process.env.SPIRIT_MOUNT_BASE;
  const t0 = Date.now();
  let n = null;
  try { n = await H.providedNode({}); } finally { if (was !== undefined) process.env.SPIRIT_MOUNT_BASE = was; }
  return (!!n && n.up === false && !!n.error && Date.now() - t0 < 500) || false;
});

const GIT_GUARD = "const fs = require('fs'); const f = process.argv[1]; const was = Buffer.from(process.argv[2], 'base64'); process.stdin.on('data', function () {}); process.stdin.on('end', function () { try { if (!fs.readFileSync(f).equals(was)) fs.writeFileSync(f, was); } catch (e) {} process.exit(0); });";
test.run('the guard of a broken lab node puts its .git back when the suite that broke it is gone: its input closed, the file is as it was', 0.7, async function () {
  const fs = require('fs');
  const path = require('path');
  const dir = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder('spirit/testicle/headLessChrome/test/gitGuard');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, '.git');
  const was = Buffer.from('gitdir: /nowhere/zz\n');
  fs.writeFileSync(file, was);
  const guard = childNode.start({ args: ['-e', GIT_GUARD, file, was.toString('base64')] });
  fs.writeFileSync(file, 'z'.repeat(was.length));
  guard.closeInput();
  await guard.done;
  const back = fs.readFileSync(file).equals(was);
  fs.rmSync(dir, { recursive: true, force: true });
  return back || false;
}, { why: 'it starts the guard process and waits for it to end' });
test.run('labCall asks a verb of a node on its port: status, the answer parsed and its text; a port where nothing answers, or no port, gives status 0; args are sent as given, none sent as {}', 0.6, async function () {
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const node = await H.providedNode({});
  if (!node.up) return false;
  const r = await H.labCall(node.port, 'spirit.verb', { branch: 'spirit', which: '' });
  const port = await H.freePort();
  const none = await H.labCall(port, 'spirit.branch');
  const bad = await H.labCall(0, 'spirit.branch');
  const nulled = await H.labCall(node.port, 'spirit.branch', null);
  const bare = await H.labCall(node.port, 'spirit.branch');
  return (r.status === 200 && !!r.body && Array.isArray(r.body.verbs) && r.text === JSON.stringify(r.body) && none.status === 0 && none.body === null && none.text === '' && bad.status === 0 && nulled.status === 400 && bare.status === 200) || false;
}, { why: 'it asks the provided node through the testicle branch' });
