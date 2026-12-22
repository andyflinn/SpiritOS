'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const gitSays = function (args, cwd) { const d = jobRun.runSync({ command: 'git', args: args, cwd: cwd }); if (d.exitCode !== 0) throw new Error('git ' + args[0]); return d.stdout; };
const nodeChild = function (args, o) {
  const kid = childNode.start(Object.assign({ args: args }, o || {}));
  kid.out = '';
  kid.onLine(function (l) { kid.out += l + '\n'; });
  return kid;
};
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const REPO = path.resolve(RUN, '..', '..');
const LAB_NODES = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').NODES;
const HELPER = path.join(RUN, 'spirit', 'testicle', 'headLessChrome', 'script.js');
const LOAD_H = 'require(' + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + '); const H = spirit.requireScript("spirit/testicle/headLessChrome/script.js");';
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
const until = require(HELPER).until;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const under = function (p, dir) { const rel = path.relative(dir, String(p || '')); return !!p && !!rel && rel.indexOf('..') !== 0 && !path.isAbsolute(rel); };
const tempCopies = function () { try { return fs.readdirSync(os.tmpdir()).filter(function (n) { return /^spirit-(shell-child|relay-child|relay-face)-/.test(n); }).length; } catch (e) { return -1; } };

function ask(what, holdMs, plant, from) {
  const fromRun = from || RUN;
  const code = 'require(' + JSON.stringify(path.join(fromRun, 'spirit', 'script.js')) + '); const H = spirit.requireScript("spirit/testicle/headLessChrome/script.js");' +
    '(async function () { const n = await H.' + (what === 'relay' ? 'scratchRelay({ debug: true })' : 'scratchNode()') + ';' +
    ' const run = n.run || (n.root ? require("path").join(n.root, "spirit", "run") : "");' +
    (plant ? ' try { require("fs").mkdirSync(require("path").join(run, "spirit", "state"), { recursive: true }); require("fs").writeFileSync(require("path").join(run, "spirit", "state", ' + JSON.stringify(plant) + '), "left by a test"); } catch (e) {}' : '') +
    ' process.stdout.write("\\n@@" + JSON.stringify({ root: n.root || "", run: run, base: n.base || "", up: !!n.up, debug: !!n.debug }) + "\\n");' +
    ' setTimeout(function () { process.exit(0); }, ' + Number(holdMs || 0) + '); }()).catch(function () { process.stdout.write("\\n@@" + JSON.stringify({ error: true }) + "\\n"); process.exit(1); });';
  const kid = nodeChild(['-e', code], { cwd: fromRun });
  kid.closeInput();
  const got = new Promise(function (resolve) {
    kid.onLine(function () { const m = /\n@@(.*)\n/.exec(kid.out); if (m) { try { resolve(JSON.parse(m[1])); } catch (e) { resolve({ error: true }); } } });
    kid.done.then(function () { resolve(null); });
  });
  const ended = kid.done;
  return { got: got, ended: ended, kid: kid };
}
const within = function (p, ms) { return Promise.race([p, sleep(ms).then(function () { return 'waiting'; })]); };

const W = { first: null, head: gitSays(['rev-parse', 'HEAD'], REPO).trim(), branch: gitSays(['rev-parse', '--abbrev-ref', 'HEAD'], REPO).trim() };

const PS = { world: null, ran: 0, got: undefined, again: undefined, other: null };
const LIFE = function () { return spirit.requireScript('spirit/testicle/headLessChrome/script.js').lifeVerdict; };
const BEFORE = { node: 100, apps: { 'spirit/app/desk/server/script.js': 200, 'spirit/app/chat/server/script.js': 201 } };
const SEEN = function (o) { return Object.assign({ node: { pid: 100, alive: true, answers: true }, browser: { alive: true, answers: true }, apps: { 'spirit/app/desk/server/script.js': 200, 'spirit/app/chat/server/script.js': 201 } }, o || {}); };
test.run('lifeVerdict: the run node, browser and app servers seen as the same processes, answering, survive: node, browser and apps true, nothing broke', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN());
  return (v.node === true && v.browser === true && v.apps === true && v.broke.length === 0) || false;
}, test.limit.quick);
test.run('lifeVerdict: the run node seen as another process, alive and answering, did not survive: node false, said started again', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ node: { pid: 101, alive: true, answers: true } }));
  return (v.node === false && v.broke.indexOf('the run node was started again') !== -1) || false;
}, test.limit.quick);
test.run('lifeVerdict: the run node no longer alive did not survive: node false, said died', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ node: { pid: 100, alive: false, answers: false } }));
  return (v.node === false && v.broke.indexOf('the run node died') !== -1) || false;
}, test.limit.quick);
test.run('lifeVerdict: the run node alive but not answering is hung: node false, said does not answer', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ node: { pid: 100, alive: true, answers: false } }));
  return (v.node === false && v.broke.indexOf('the run node does not answer') !== -1) || false;
}, test.limit.quick);
test.run('lifeVerdict: a run with no node at all is red on the node', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ node: null }));
  return (v.node === false && v.broke.indexOf('the run has no node') !== -1) || false;
}, test.limit.quick);
test.run('lifeVerdict: the run browser no longer alive is red on the browser, said died; alive but not answering is red, said does not answer', 0.8, function () {
  const dead = LIFE()(BEFORE, SEEN({ browser: { alive: false, answers: false } }));
  const hung = LIFE()(BEFORE, SEEN({ browser: { alive: true, answers: false } }));
  return (dead.browser === false && dead.broke.indexOf('the run browser died') !== -1 && dead.node === true && hung.browser === false && hung.broke.indexOf('the run browser does not answer') !== -1) || false;
}, test.limit.quick);
test.run('lifeVerdict: an app server of the run node seen as another process is red on the app servers, naming it started again', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ apps: { 'spirit/app/desk/server/script.js': 200, 'spirit/app/chat/server/script.js': 301 } }));
  return (v.apps === false && v.node === true && v.broke.indexOf('the app server spirit/app/chat/server/script.js was started again') !== -1) || false;
}, test.limit.quick);
test.run('lifeVerdict: an app server of the run node gone is red on the app servers, naming it died', 0.8, function () {
  const v = LIFE()(BEFORE, SEEN({ apps: { 'spirit/app/desk/server/script.js': 200 } }));
  return (v.apps === false && v.broke.indexOf('the app server spirit/app/chat/server/script.js died') !== -1) || false;
}, test.limit.quick);
test.run('lifeVerdict: an app server new since before breaks nothing: apps true', 0.6, function () {
  const v = LIFE()(BEFORE, SEEN({ apps: { 'spirit/app/desk/server/script.js': 200, 'spirit/app/chat/server/script.js': 201, 'spirit/app/agent/server/script.js': 202 } }));
  return (v.apps === true && v.broke.length === 0) || false;
}, test.limit.quick);
test.run('lifeVerdict: app servers that could not be listed are red on the app servers', 0.6, function () {
  const v = LIFE()(BEFORE, SEEN({ apps: null }));
  return (v.apps === false && v.broke.indexOf('the processes of the run node could not be listed') !== -1) || false;
}, test.limit.quick);
test.run('pageSpirit runs a path it was told to load in the world, at once, and answers what the script placed: fstat\'s factory', 0.4, function () {
  PS.world = { console: { log: function () {}, error: function () {} }, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String };
  PS.world.window = PS.world;
  PS.world.spirit = { requireScript: function (p) { PS.other = String(p); return ('own'); } };
  require(HELPER).pageSpirit(PS.world.spirit, null, { window: PS.world, real: ['spirit/element/fstat/script.js'] });
  PS.got = PS.world.spirit.requireScript('spirit/element/fstat/script.js');
  return (!!PS.got && typeof PS.got.create === 'function' && PS.got === PS.world.spirit.element.fstat) || false;
}, test.limit.quick);
test.run('asked for the same path again, pageSpirit answers the same object and runs the file no second time', 0.4, function () {
  if (!PS.got) return false;
  const before = PS.world.spirit.element.fstat;
  PS.again = PS.world.spirit.requireScript('spirit/element/fstat/script.js');
  return (PS.again === PS.got && PS.world.spirit.element.fstat === before) || false;
}, test.limit.quick);
test.run('a path pageSpirit was told to load whose script throws is answered at once its error, <path> could not be loaded, the same error each time it is asked', 0.4, function () {
  const sp = {};
  const world = { console: { log: function () {}, error: function () {} } };
  world.window = world;
  require(HELPER).pageSpirit(sp, null, { window: world, real: ['spirit/app/agent/client/script.js'] });
  const got = sp.requireScript('spirit/app/agent/client/script.js');
  return Object.prototype.toString.call(got) === '[object Error]' && got.code === 'not-loaded' && got.message.indexOf('spirit/app/agent/client/script.js could not be loaded: ') === 0 && sp.requireScript('spirit/app/agent/client/script.js') === got;
}, test.limit.quick);
test.run('a path pageSpirit was not told to load goes to the test\'s own requireScript', 0.4, async function () {
  if (!PS.world) return false;
  const v = await PS.world.spirit.requireScript('spirit/fs/script.js');
  return (v === 'own' && PS.other === 'spirit/fs/script.js') || false;
}, test.limit.quick);

test.run('scratchNode hands out a lab node: its tree lies under the node folder of labNodes', 0.4, async function () {
  const before = tempCopies();
  const a = ask('node', 1000);
  W.first = await within(a.got, 120000);
  W.copies = tempCopies() - before;
  await a.ended;
  if (!W.first || W.first === 'waiting' || W.first.error) return false;
  return under(W.first.root, LAB_NODES) || false;
}, test.limit.long, { why: 'it waits for lab to hand out a node' });
test.run('no copy of the tree is made for the lab node in the temp folder', 0.4, function () {
  if (!W.first || W.first.error) return false;
  return W.copies === 0 || false;
}, test.limit.quick);
test.run('it is up, with DEBUG on', 0.4, function () {
  if (!W.first || W.first.error) return false;
  return (W.first.up && W.first.debug) || false;
}, test.limit.quick);
test.run('its repo has no github remote, and the checkout\'s branch and HEAD are untouched', 0.4, function () {
  if (!W.first || W.first.error) return false;
  let remotes = '';
  try { remotes = gitSays(['remote', '-v'], W.first.root); } catch (e) { return false; }
  const head = gitSays(['rev-parse', 'HEAD'], REPO).trim();
  const branch = gitSays(['rev-parse', '--abbrev-ref', 'HEAD'], REPO).trim();
  if (/github\.com/i.test(remotes)) return false;
  if (W.head && (head !== W.head || branch !== W.branch)) return false;
  return true;
}, test.limit.quick);
test.run('lab resets a node before each test: a file a test left in its spirit/state/ is gone when the node is handed out again', 0.4, async function () {
  const left = ask('node', 500, 'zzLeftByATest.txt');
  const l = await within(left.got, 120000);
  await left.ended;
  if (!l || l === 'waiting' || l.error) return false;
  for (let i = 0; i < 6; i++) {
    const next = ask('node', 500);
    const n = await within(next.got, 120000);
    await next.ended;
    if (!n || n === 'waiting' || n.error) return false;
    if (n.root === l.root) return !fs.existsSync(path.join(n.run, 'spirit', 'state', 'zzLeftByATest.txt')) || false;
  }
  return false;
}, test.limit.long, { why: 'it asks lab for nodes up to seven times' });
const PERSONAL = ['personal1', 'personal2', 'personal3', 'personal4', 'personal5', 'personal6'];
test.run('lab holds six personal nodes, personal1 to personal6, and its two relays', 0.4, function () {
  let P = null; try { P = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').POOLS; } catch (e) { return false; }
  return (!!P && JSON.stringify(P.node) === JSON.stringify(PERSONAL) && JSON.stringify(P.relay) === JSON.stringify(['relay1', 'relay2'])) || false;
}, test.limit.quick);
function inChild(code, ms, env) {
  const kid = nodeChild(['-e', LOAD_H + '(async function () { ' + code + ' }());'], { cwd: RUN, env: Object.assign({}, process.env, env || {}) });
  kid.closeInput();
  return within(new Promise(function (r) { kid.done.then(function () { const m = /@@(.*)/.exec(kid.out); try { r(m ? JSON.parse(m[1]) : { error: true }); } catch (e) { r({ error: true }); } }); }), ms);
}
const LOCKS = function () { try { return fs.readdirSync(LAB_NODES).filter(function (n) { return /^personal\d+\.lock$/.test(n); }); } catch (e) { return []; } };
test.run('scratchTree takes one lab node and no more, and a node asked after it is another one', 0.4, async function () {
  const r = await inChild('const fs = require("fs"); const t = await H.scratchTree(); const locks = fs.readdirSync(' + JSON.stringify(LAB_NODES) + ').filter(function (n) { if (!/^personal\\d+\\.lock$/.test(n)) return false; try { return fs.readFileSync(require("path").join(' + JSON.stringify(LAB_NODES) + ', n), "utf8").trim() === String(process.pid); } catch (e) { return false; } }); H.scratchNode({ start: false }).then(function (n) { console.log("@@" + JSON.stringify({ tree: t.root, locks: locks.length, node: n.root })); process.exit(0); });', 120000);
  if (!r || r === 'waiting' || r.error) return false;
  return (r.locks === 1 && under(r.tree, LAB_NODES) && under(r.node, LAB_NODES) && r.tree !== r.node) || false;
}, test.limit.long, { why: 'a child process takes a lab tree and a node' });
test.run('startNodeOn starts a node on a tree lab handed out, and refuses a run it did not hand out', 0.4, async function () {
  const r = await inChild('const t = await H.scratchTree(); let refused = ""; try { H.startNodeOn(' + JSON.stringify(RUN) + ', 1); } catch (e) { refused = e.message; }' +
    ' H.freePort().then(function (port) { const c = H.startNodeOn(t.run, port); return H.until(function () { return fetch("http://127.0.0.1:" + port + "/spirit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ call: "spirit.branch", args: {} }) }).then(function (x) { return x.status === 200; }); }, 60000).then(function (up) { c.kill(); console.log("@@" + JSON.stringify({ up: up, refused: refused })); process.exit(0); }); });', 120000);
  if (!r || r === 'waiting' || r.error) return false;
  return (r.up === true && /no lab node/.test(r.refused)) || false;
}, test.limit.long, { why: 'a child process starts a node on a lab tree' });
test.run('freeTree frees the lab node and deletes nothing: its tree is still there, its lock gone', 0.4, async function () {
  const r = await inChild('const t = await H.scratchTree(); const lock = require("path").join(' + JSON.stringify(LAB_NODES) + ', t.name + ".lock"); const held = require("fs").existsSync(lock); H.freeTree({ root: t.root, run: t.run });' +
    ' console.log("@@" + JSON.stringify({ held: held, lock: require("fs").existsSync(lock), tree: require("fs").existsSync(require("path").join(t.run, "spirit", "script.js")) })); setTimeout(function () { process.exit(0); }, 200);', 120000);
  if (!r || r === 'waiting' || r.error) return false;
  return (r.held === true && r.lock === false && r.tree === true) || false;
}, test.limit.long, { why: 'a child process takes and frees a lab tree' });
test.run('no lab node is left locked once its holders ended', 0.2, async function () {
  const handed = (process.env.SPIRIT_MOUNT_RUN || '').split(/[\\/]/);
  const left = function () { return LOCKS().filter(function (n) { if (handed.indexOf(n.replace(/\.lock$/, '')) !== -1) return false; let pid = ''; try { pid = fs.readFileSync(path.join(LAB_NODES, n), 'utf8').trim(); process.kill(Number(pid), 0); return true; } catch (e) { return false; } }); };
  return !!(await until(function () { return Promise.resolve(left().length === 0); }, 5000)) || false;
}, test.limit.quick);
const LAB_GIT = path.join(SPIRIT.requireScript('spirit/testicle/labNodes/script.js').LAB_REPO, '.git');
const planted = [];
const plantLock = function (at) { try { if (fs.existsSync(path.dirname(at)) && !fs.existsSync(at)) { fs.writeFileSync(at, ''); planted.push(at); return true; } } catch (e) {  } return false; };
const unplant = function () { planted.splice(0).forEach(function (at) { try { fs.rmSync(at, { force: true }); } catch (e) {  } }); };
test.after(unplant);
test.run('with a git lock left in lab\'s repo and no git running, lab still hands out a node, and the lock is gone', 0.4, async function () {
  const at = path.join(LAB_GIT, 'index.lock');
  if (!plantLock(at)) { unplant(); return false; }
  const r = await inChild('const t = await H.scratchTree(); console.log("@@" + JSON.stringify({ name: t.name || "" })); setTimeout(function () { process.exit(0); }, 200);', 120000, { SPIRIT_LAB_SHA: '' });
  const gone = !fs.existsSync(at);
  unplant();
  return (!!r && r !== 'waiting' && !r.error && !!r.name && gone) || false;
}, test.limit.long, { why: 'a child process asks lab for a tree' });
const heldByOthers = function (n) {
  if ((process.env.SPIRIT_MOUNT_RUN || '').split(/[\\/]/).indexOf(n) !== -1) return true;
  let pid = '';
  try { pid = fs.readFileSync(path.join(LAB_NODES, n + '.lock'), 'utf8').trim(); } catch (e) { return false; }
  try { process.kill(Number(pid), 0); return true; } catch (e) { return false; }
};
test.run('a git lock left in every free personal node\'s repo: lab still hands one out, its lock gone; held nodes are not touched', 0.4, async function () {
  const P = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').POOLS;
  const names = ((P && P.node) || []).filter(function (n) { return !heldByOthers(n); });
  const mine = names.filter(function (n) { return plantLock(path.join(LAB_GIT, 'worktrees', n, 'index.lock')); });
  if (!mine.length || mine.length !== names.length) { unplant(); return false; }
  const r = await inChild('const t = await H.scratchTree(); console.log("@@" + JSON.stringify({ name: t.name || "" })); setTimeout(function () { process.exit(0); }, 200);', 120000);
  const gone = !!r && !!r.name && !fs.existsSync(path.join(LAB_GIT, 'worktrees', r.name, 'index.lock'));
  unplant();
  return (gone && r !== 'waiting' && !r.error) || false;
}, test.limit.long, { why: 'a child process asks lab for a tree' });
const HANDED = {};
test.run('a node and a Chrome are ready to hand on', 0.2, async function () {
  const H = require(HELPER);
  HANDED.node = await H.scratchNode();
  if (!HANDED.node.up) return false;
  const job = spirit.requireScript('spirit/app/testicle/job/headlessbrowser/script.js');
  const b = await job.ensure().then(null, function () { return null; });
  if (!b || !b.port) return false;
  HANDED.chrome = { port: b.port, close: function () { return job.stop(); } };
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and the one Chrome, through the browser job' });
test.after(async function () { try { if (HANDED.chrome && HANDED.chrome.close) HANDED.chrome.close(); } catch (e) {  } try { if (HANDED.node && HANDED.node.release) await HANDED.node.release(); } catch (e) {  } });
test.run('handed a node and a Chrome, scratchNode and providedPage start neither, and answer the handed ones with the tree and servers', 0.4, async function () {
  if (!HANDED.node || !HANDED.node.up || !HANDED.chrome || HANDED.chrome.error) return false;
  const code = LOAD_H + '(async function () { const n = await H.scratchNode({ shared: true, servers: ["spirit.app.testicle"] });' +
    ' const p = await H.providedPage(H.findChrome());' +
    ' let served = false; for (let i = 0; i < 120 && !served; i++) { served = await fetch(n.base + "/spirit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ call: "spirit.verb", args: { branch: "spirit.app.testicle", which: "" } }) }).then(function (r) { return r.json(); }).then(function (b) { return !!b && Array.isArray(b.verbs) && b.verbs.length > 0; }, function () { return false; }); if (!served) await H.sleep(250); }' +
    ' const title = p && p.evaluate ? await p.evaluate("1 + 1") : null;' +
    ' console.log("@@" + JSON.stringify({ base: n.base, run: n.run || "", root: n.root || "", served: served, page: title === 2, port: p && p.port })); try { p.kid.kill(); } catch (e) {} process.exit(0); }());';
  const kid = nodeChild(['-e', code], { cwd: RUN, env: Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: HANDED.node.base, SPIRIT_MOUNT_RUN: HANDED.node.run, SPIRIT_CHROME_PORT: String(HANDED.chrome.port) }) });
  kid.closeInput();
  const own = { nodes: new Set(), chromes: new Set() };
  let ended = false;
  const done = kid.done.then(function () { ended = true; });
  const t0 = Date.now();
  while (!ended && Date.now() - t0 < 60000) {
    try {
      const rows = jobRun.runSync({ command: 'ps', args: ['-eo', 'pid=,ppid=,args='] }).stdout.split('\n');
      const kids = {}, args = {};
      rows.forEach(function (l) { const m = /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(l); if (m) { (kids[m[2]] = kids[m[2]] || []).push(m[1]); args[m[1]] = m[3]; } });
      const walk = function (p) { (kids[p] || []).forEach(function (k) { if (/spirit\/server\/script\.js --port/.test(args[k])) own.nodes.add(k); else if (/chrome/.test(args[k]) && /--headless/.test(args[k]) && !/--type=/.test(args[k])) own.chromes.add(k); walk(k); }); };
      walk(String(kid.pid));
    } catch (e) {  }
    await sleep(50);
  }
  if (!ended) { kid.kill(); await done; }
  const m = /@@(.*)/.exec(kid.out);
  let r = null; try { r = m ? JSON.parse(m[1]) : null; } catch (e) { r = null; }
  if (!r) return false;
  if (own.nodes.size) return false;
  if (own.chromes.size) return false;
  if (r.base !== HANDED.node.base) return false;
  if (path.resolve(String(r.run || '.')) !== path.resolve(HANDED.node.run)) return false;
  if (!r.served) return false;
  if (!r.page || String(r.port) !== String(HANDED.chrome.port)) return false;
  return true;
}, test.limit.long, { why: 'a child process asks a node and a page, watched' });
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
test.run('a page a run opened in the shared Chrome is gone once that run closes it and exits at once', 0.4, async function () { return !(await pageLeft('exit')); }, test.limit.slow, { why: 'a child process opens a page in the shared Chrome, ends, and the Chrome is read' });
test.run('a page a run opened in the shared Chrome is gone once that run is killed', 0.4, async function () { return !(await pageLeft('kill')); }, test.limit.slow, { why: 'a child process opens a page in the shared Chrome, is killed, and the Chrome is read' });
test.run('asked from inside a lab node\'s tree, scratchNode hands out another node in line with it: its new file there, its removed gone', 0.4, async function () {
  const host = ask('node', 90000);
  const h = await within(host.got, 120000);
  if (!h || h === 'waiting' || h.error) { host.kid.kill(); return false; }
  const planted = path.join(h.run, 'spirit', 'zzFromLabTree.js');
  const gone = path.join(h.run, 'spirit', 'word', 'script.js');
  try { fs.writeFileSync(planted, "'use strict';\n// planted in a lab node's tree\n"); fs.rmSync(gone, { force: true }); } catch (e) { host.kid.kill(); return false; }
  const inner = ask('node', 500, '', h.run);
  const n = await within(inner.got, 120000);
  await inner.ended;
  host.kid.kill();
  await host.ended;
  if (!n || n === 'waiting' || n.error) return false;
  if (n.root === h.root) return false;
  if (!fs.existsSync(path.join(n.run, 'spirit', 'zzFromLabTree.js'))) return false;
  if (fs.existsSync(path.join(n.run, 'spirit', 'word', 'script.js'))) return false;
  return true;
}, test.limit.long, { why: 'it asks lab for a node, then one inside it' });
test.run('two relays asked for at the same moment are two different relays, both from the lab\'s own folder', 0.4, async function () {
  const a = ask('relay', 3000), b = ask('relay', 3000);
  const ra = await within(a.got, 120000), rb = await within(b.got, 120000);
  await Promise.all([a.ended, b.ended]);
  if ([ra, rb].some(function (r) { return !r || r === 'waiting' || r.error; })) return false;
  return (under(ra.root, LAB_NODES) && under(rb.root, LAB_NODES) && ra.root !== rb.root) || false;
}, test.limit.long, { why: 'it asks lab for two relays at once' });

const PUB = { H: null, node: null };
const jobOf = function (id) { return SPIRIT.requireScript('spirit/testicle/jobStream/script.js').jobOf(PUB.node.base, id, { ms: 600 }); };
const callApp = function (verb, args) {
  return PUB.H.labCall(PUB.node.port, verb, args).then(function (r) { return r.body; });
};
test.after(function () { try { if (PUB.node) return PUB.node.release(); } catch (e) {  } });
test.run('standIn stands an app\'s server in on a scratch node: its verb answers the fixed answer given', 0.4, async function () {
  PUB.H = require(HELPER);
  PUB.node = await PUB.H.scratchNode({ servers: ['spirit.app.testicle'], before: function (run) { PUB.H.standIn(run, 'spirit.app.testicle', { preferences: { preferences: { interactive: false, scriptJson: false } } }); } });
  if (!PUB.node || !PUB.node.up) return false;
  const ok = await PUB.H.until(function () { return callApp('spirit.app.testicle.preferences', {}).then(function (p) { const v = p && (p.body || p); return !!v && !!v.preferences && v.preferences.interactive === false; }); }, 30000);
  return !!ok || false;
}, test.limit.slow, { why: 'it starts a scratch node with a stood-in server' });
test.run('publisher plays its steps through spirit.publish: each lands on the app\'s job, in order, before the next is sent', 0.4, async function () {
  if (!PUB.node || !PUB.node.up) return false;
  const pub = PUB.H.publisher(PUB.node, 'spirit.app.testicle');
  const seen = [];
  const got = await pub.play([1, 2].map(function (n) {
    return { app: { zz: { step: n } }, landed: function () { return jobOf('spirit.app.testicle').then(function (j) { const s = j && j.app && j.app.zz && j.app.zz.step; if (s === n && seen[seen.length - 1] !== n) seen.push(n); return s === n; }); } };
  }));
  return (got.length === 2 && got.every(Boolean) && seen.join(',') === '1,2') || false;
}, test.limit.slow, { why: 'it publishes twice and reads the job back' });
test.run('a node reader on spirit.subscribe hears what publisher sends, on the app\'s job', 0.4, async function () {
  if (!PUB.node || !PUB.node.up) return false;
  const ctrl = new AbortController();
  let heard = false;
  try {
    const r = await fetch(PUB.node.base + '/spirit', { method: 'POST', signal: ctrl.signal, headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }) });
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    const reading = (async function () {
      for (;;) {
        const c = await reader.read();
        if (c.done) return;
        buf += dec.decode(c.value, { stream: true });
        if (/event: job-updated\ndata: [^\n]*"id":"spirit\.app\.testicle"[^\n]*"zzNode":3/.test(buf)) { heard = true; return; }
      }
    }());
    await PUB.H.until(function () { return Promise.resolve(buf.length > 0); }, 5000);
    await PUB.H.publisher(PUB.node, 'spirit.app.testicle').send({ zz: { zzNode: 3 } });
    await Promise.race([reading, PUB.H.sleep(10000)]);
  } catch (e) {  } finally { ctrl.abort(); }
  return heard || false;
}, test.limit.slow, { why: 'it reads the node\'s stream while it publishes' });
test.run('providedPage opens no browser: with no browser provided (SPIRIT_CHROME_PORT unset) it answers an error at once', 0.4, async function () {
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const was = process.env.SPIRIT_CHROME_PORT;
  delete process.env.SPIRIT_CHROME_PORT;
  const t0 = Date.now();
  let p = null;
  try { p = await H.providedPage(); } finally { if (was !== undefined) process.env.SPIRIT_CHROME_PORT = was; }
  return (!!p && !!p.error && Date.now() - t0 < 500) || false;
}, test.limit.quick);
test.run('providedNode starts no node: with no node provided (SPIRIT_MOUNT_BASE unset) it answers a node that is not up, at once', 0.4, async function () {
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const was = process.env.SPIRIT_MOUNT_BASE;
  delete process.env.SPIRIT_MOUNT_BASE;
  const t0 = Date.now();
  let n = null;
  try { n = await H.providedNode({}); } finally { if (was !== undefined) process.env.SPIRIT_MOUNT_BASE = was; }
  return (!!n && n.up === false && !!n.error && Date.now() - t0 < 500) || false;
}, test.limit.quick);

const RS = {};
const pidOf = function (n) { const L = spirit.requireScript('spirit/testicle/labNodes/script.js'); try { return require('fs').readFileSync(require('path').join(L.NODES, require('path').basename(n.root) + '.pid'), 'utf8').trim(); } catch (e) { return ''; } };
const answersAt = function (base) { return spirit.requireScript('spirit/testicle/headLessChrome/script.js').labCall(new URL(base).port, 'spirit.branch').then(function (r) { return r.status === 200; }); };
test.run('the provided node\'s stop leaves its address answering nothing', 0.4, async function () {
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  RS.n = await H.providedNode({});
  if (!RS.n.up) return false;
  RS.pid = pidOf(RS.n);
  RS.stopped = await RS.n.stop();
  return (RS.stopped && !(await answersAt(RS.n.base))) || false;
}, test.limit.slow, { why: 'it stops the provided node and waits until its address answers nothing' });
test.run('the provided node\'s start brings it back on the same address', 0.4, async function () {
  if (!RS.stopped) return false;
  RS.started = await RS.n.start();
  return (RS.started && (await answersAt(RS.n.base))) || false;
}, test.limit.slow, { why: 'it starts the provided node again and waits until it answers' });
test.run('the node started again is noted as the lab node\'s, so the world\'s release stops it', 0.4, function () {
  if (!RS.started) return false;
  const now = pidOf(RS.n);
  return (!!now && now !== RS.pid) || false;
}, test.limit.quick);
const parentOf = function (pid) {
  try {
    if (process.platform === 'win32') return Number(jobRun.runSync({ command: 'powershell', args: ['-NoProfile', '-Command', '(Get-CimInstance Win32_Process -Filter "ProcessId=' + pid + '").ParentProcessId'] }).stdout.trim());
    return Number(require('fs').readFileSync('/proc/' + pid + '/stat', 'utf8').replace(/^.*\)\s+\S+\s+/, '').split(' ')[0]);
  } catch (e) { return NaN; }
};
const envOf = function (pid) {
  if (process.platform === 'win32') return null;
  try { return require('fs').readFileSync('/proc/' + pid + '/environ', 'latin1'); } catch (e) { return null; }
};
test.run('the node started again is no process the suite left: its parent is not the suite, and where its environment can be read it holds no SPIRIT_ variable', 0.4, function () {
  if (!RS.started) return false;
  const pid = Number(pidOf(RS.n));
  const p = parentOf(pid);
  const e = envOf(pid);
  const clean = e === null ? process.platform === 'win32' : e.split('\0').every(function (kv) { return !/^SPIRIT_/.test(kv); });
  return (Number.isFinite(p) && p !== process.pid && clean) || false;
}, test.limit.slow, { why: 'on Windows it asks PowerShell for the parent' });
test.run('the provided node\'s restart stops it and brings it back on the same address', 0.4, async function () {
  if (!RS.started) return false;
  const before = pidOf(RS.n);
  const up = await RS.n.restart();
  return (up && (await answersAt(RS.n.base)) && pidOf(RS.n) !== before) || false;
}, test.limit.slow, { why: 'it restarts the provided node and waits until it answers' });
test.run('the world, told reset, starts its node again on the same address with spirit/state cleared but its key pair and its port', 0.6, async function () {
  const fs = require('fs');
  const path = require('path');
  const w = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/headLessChrome/script.js', ['--world']), cwd: RUN });
  let buf = '';
  w.onLine(function (l) { buf += l + '\n'; });
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const line = async function (re) { let m = null; await H.until(function () { m = re.exec(buf); return !!m; }, 60000); if (m) buf = buf.slice(m.index + m[0].length); return m ? m[1] : null; };
  try {
    const world = JSON.parse((await line(/@@WORLD (.*)\n/)) || 'null');
    if (!world || !world.base) return false;
    const state = path.join(world.run, 'spirit', 'state');
    const id = fs.readFileSync(path.join(state, 'identity.json'), 'utf8');
    fs.writeFileSync(path.join(state, 'zzLeft.json'), '{}');
    w.write('reset\n');
    const r = JSON.parse((await line(/@@RESET (.*)\n/)) || 'null');
    const answers = await fetch(world.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"call":"spirit.branch","args":{}}' }).then(function (x) { return x.status; }, function () { return 0; });
    return (!!r && r.up === true && r.base === world.base && answers === 200 && !fs.existsSync(path.join(state, 'zzLeft.json')) && fs.readFileSync(path.join(state, 'identity.json'), 'utf8') === id) || false;
  } finally { w.closeInput(); }
}, test.limit.long, { why: 'it starts a world, plants state, and resets it' });
const ASKED = {};
async function askedWorld() {
  if (ASKED.said) return ASKED;
  const path = require('path');
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const w = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/headLessChrome/script.js', ['--world']), cwd: RUN });
  ASKED.kid = w;
  ASKED.buf = '';
  w.onLine(function (l) { ASKED.buf += l + '\n'; });
  await H.until(function () { return /@@WORLD (.*)\n/.test(ASKED.buf); }, 60000);
  ASKED.said = JSON.parse((/@@WORLD (.*)\n/.exec(ASKED.buf) || [])[1] || '{}');
  ASKED.left = path.join(String(ASKED.said.run || ''), 'spirit', 'state', 'zzLeft.json');
  ASKED.plant = function () { require('fs').writeFileSync(ASKED.left, '{}'); };
  ASKED.there = function () { return require('fs').existsSync(ASKED.left); };
  ASKED.by = function (mark) { return fetch(ASKED.said.ask, { method: 'POST', body: mark }).then(function (r) { return r.json(); }, function () { return {}; }); };
  return ASKED;
}
test.after(function () { if (ASKED.kid) ASKED.kid.closeInput(); });
test.run('the world hands its node out on asking: the first run to ask gets it as it stands, and asking again in that run leaves it alone', 0.7, async function () {
  const w = await askedWorld();
  if (!w.said.ask) return false;
  w.plant();
  const first = await w.by('run one');
  const again = await w.by('run one');
  return first.up === true && again.up === true && w.there();
}, test.limit.long, { why: 'it starts a world of its own' });
test.run('the next run to ask gets the node reset: what the run before it left in spirit/state is gone, and the node answers', 0.7, async function () {
  const w = await askedWorld();
  if (!w.said.ask || !w.there()) return false;
  const next = await w.by('run two');
  const answers = await fetch(w.said.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"call":"spirit.branch","args":{}}' }).then(function (x) { return x.status; }, function () { return 0; });
  return next.up === true && answers === 200 && !w.there();
}, test.limit.long, { why: 'it resets the node of a world' });
test.run('what the run before did to the files of the tree is undone too: a source file it overwrote is as it was, a file and a folder it left are gone, and the key pair stays', 0.9, async function () {
  const w = await askedWorld();
  if (!w.said.ask) return false;
  const fs = require('fs');
  const at = function (rel) { return require('path').join(w.said.run, rel); };
  const FILE = 'spirit/type/string/file/script.js';
  const was = fs.readFileSync(at(FILE), 'utf8');
  const key = fs.readFileSync(at('spirit/state/identity.json'), 'utf8');
  await w.by('run that writes');
  fs.writeFileSync(at(FILE), 'x'.repeat(1000));
  fs.writeFileSync(at('zzleft.txt'), 'x');
  fs.mkdirSync(at('spirit/zzleft/deep'), { recursive: true });
  const next = await w.by('run two again');
  return (next.up === true && fs.readFileSync(at(FILE), 'utf8') === was && !fs.existsSync(at('zzleft.txt')) && !fs.existsSync(at('spirit/zzleft')) && fs.readFileSync(at('spirit/state/identity.json'), 'utf8') === key) || false;
}, test.limit.long, { why: 'it resets the node of a world twice' });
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
}, test.limit.slow, { why: 'it starts the guard process and waits for it to end' });
test.run('a node that does not come back is said on the world\'s output as one line, with the run that asked and the run before it', 0.7, async function () {
  const w = await askedWorld();
  if (!w.said.ask) return false;
  const fs = require('fs');
  const file = require('path').join(w.said.run, '..', '..', '.git');
  const was = fs.readFileSync(file);
  const guard = childNode.start({ args: ['-e', GIT_GUARD, file, was.toString('base64')] });
  fs.writeFileSync(file, 'z'.repeat(was.length), { flag: 'r+' });
  let got = {};
  try { got = await w.by('run three'); } finally { fs.writeFileSync(file, was, { flag: 'r+' }); guard.closeInput(); }
  const said = JSON.parse((/@@BROKEN (.*)\n/.exec(w.buf) || [])[1] || '{}');
  return got.up === false && said.run === 'run three' && said.after === 'run two again';
}, test.limit.long, { why: 'it waits until a node whose tree cannot be put back is given up' });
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
}, test.limit.slow, { why: 'it asks the provided node through the testicle branch' });
test.run('standInOn stands an app\'s server in on the provided node and puts the real one back after: its verb answers the fixed answer, then the file is as before and the verb gone', 0.6, async function () {
  const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
  const node = await H.providedNode({});
  if (!node.up) return false;
  const fs = require('fs');
  const path = require('path');
  const file = path.join(node.run, 'spirit', 'app', 'desk', 'server', 'script.js');
  const was = fs.readFileSync(file, 'utf8');
  const ask = function (call) { return H.labCall(node.port, call).then(function (r) { return r.text; }); };
  const s = await H.standInOn(node, 'spirit.app.desk', { zzping: { ok: 'zzstood' } });
  const said = await ask('spirit.app.desk.zzping');
  await s.undo();
  const after = await ask('spirit.app.desk.zzping');
  return (s.up && /zzstood/.test(said) && fs.readFileSync(file, 'utf8') === was && !/zzstood/.test(after)) || false;
}, test.limit.long, { why: 'it stands a server in on the provided node, asks it, and puts the real one back' });
