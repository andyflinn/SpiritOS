'use strict';

// spirit/run/spirit/job/engine/test/script.js
// The tests of spirit/job/engine/script.js, and of no other module, in this one file (spec: ./script.md). Its sections, after its own
// checks: a job's id is a route, what spirit/state/<name>/ holds, and the vendored libraries. Since goal/G43.19 it holds the cgi apps the node
// registers (the box, 2 and 4). This file holds goal/G41.30, the review's RH1:
// "jobs.create still spawns any program". Since goal/G43.20 (box: "jobs.create starts only an app's own script,
// an app's own script, of an app that said node run true; anything else is refused"); since goal/G49.32 (box v7: "the
// old run kind goes") it starts no app at all, a cgi app's verb run its Run. Raw calls over http to a scratch node's door,
// no spirit object; neither Andy's node nor an agent's is touched. Each thing asked to run would write a marker of its
// own, so "it ran" is read from the disk, not from the answer.
// One test.run per test (goal/G47.2): the tests run one at a time in the order written, each section's scratch node booted
// by its "the world:" test and kept in that section's object for the tests after it; a section's world stops the node of
// the section before, as the old run did, and test.after stops whatever is left.

const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawn, execSync, spawnSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
// Every node this test uses is one of lab's (goal/G47.3): its tree by scratchTree, its node by startNodeOn.
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// IT EXPOSES AN OBJECT, NEVER A BARE FUNCTION (goal/G49.16, Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING
// OBJECT. PERIOD!"; box v4: "spirit/job/engine/script.js { installJobs }"): asked in a process of its own, spirit.requireScript answers an
// object holding installJobs, each a function.
test.run('spirit/job/engine/script.js exposes an object holding installJobs, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = require('child_process').spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/job/engine/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['installJobs'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], { cwd: run, encoding: 'utf8', timeout: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/job/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/job'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { scratchNode, sleep, until } = H;
// AN APP IS KNOWN BY ITS ID, ITS FOLDER'S PATH IN DOTS (goal/G49.19): spirit/app/zzserve is spirit.app.zzserve, its key, its
// name in the node's api list and the head of its calls. The node answers spirit.branch as its branch names, { branches }, and
// spirit.verb {branch, which: ''} as that branch's verb names, { verbs }, [] while it is off (goal/G49.45; goal/G49.41, Q9).
const appId = function (name) { return SPIRIT.dottedPath('spirit/app/' + name); };
// THE JOB ASKS THE FS CACHE, NEVER THE DISC (goal/G49.19): an app planted while the node runs is started or switched only once
// the node's app list, read from that cache, holds its folder as an app, under its id.
function untilApp(base, name) {
  const id = appId(name);
  return until(function () {
    return fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.search', args: { q: '' } }) })
      .then(function (r) { return r.json(); }).then(function (b) { return !!(b && Array.isArray(b.items) && b.items.some(function (i) { return i.key === id; })); }, function () { return false; });
  }, 15000);
}

const WAIT_MS = 1500;
// A NODE STOPPED IS GONE WITH ITS APP SERVERS (testicle's red, 2026-12-07: "it leaves no process behind"; the node's app servers outlive
// its kill by about two seconds, and testicle looks three seconds after the suite's end): the stop waits for the node's exit, then for
// every process that names its root, so nothing of it is alive when the suite ends.
function namesRoot(root) {
  const mine = [];
  try {
    fs.readdirSync('/proc').filter(function (x) { return /^\d+$/.test(x); }).forEach(function (p) {
      try { if (fs.readFileSync('/proc/' + p + '/cmdline', 'utf8').indexOf(root) !== -1 && Number(p) !== process.pid) mine.push(Number(p)); } catch (e) { /* gone */ }
    });
  } catch (e) { /* no /proc: none are looked for */ }
  return mine;
}
// WHAT THE RUN STARTED IS GONE WHEN IT ENDS: testicle fails "it leaves no process behind" for any process still carrying this run's mark three
// seconds after the suite's end, and a lab node's app server takes about three seconds to follow its dead parent. At the very end each
// process of this run's mark is given a moment to go by itself, then ended, so none is alive when the suite is.
function markedOthers() {
  const mark = process.env.SPIRIT_TESTICLE_RUN;
  const out = [];
  if (!mark) return out;
  try {
    fs.readdirSync('/proc').filter(function (x) { return /^\d+$/.test(x); }).forEach(function (p) {
      if (Number(p) === process.pid) return;
      try { if (fs.readFileSync('/proc/' + p + '/environ', 'latin1').indexOf('SPIRIT_TESTICLE_RUN=' + mark) !== -1) out.push(Number(p)); } catch (e) { /* gone, or not ours */ }
    });
  } catch (e) { /* no /proc */ }
  return out;
}
async function reapMarked() {
  await until(function () { return Promise.resolve(markedOthers().length === 0); }, 5000);
  markedOthers().forEach(function (p) { try { process.kill(p, 'SIGKILL'); } catch (e) { /* gone */ } });
  await until(function () { return Promise.resolve(markedOthers().length === 0); }, 3000);
}
async function stop(node, keepTree) {
  const root = node && node.root ? String(node.root) : '';
  try {
    if (node && node.child) {
      const c = node.child;
      const exited = new Promise(function (r) { if (c.exitCode !== null || c.signalCode !== null) return r(); c.once('exit', function () { r(); }); setTimeout(r, 6000); });
      c.kill();
      await exited;
    }
  } catch (e) { /* gone */ }
  if (root) { await until(function () { return Promise.resolve(namesRoot(root).length === 0); }, 8000); namesRoot(root).forEach(function (p) { try { process.kill(p, 'SIGKILL'); } catch (e) { /* gone */ } }); }
  try { if (!keepTree && node && node.root) LABH.freeTree(node); } catch (e) { /* scratch */ }
}

// ── spirit.job.create starts this node's processes, and no other program (goal/G41.30, RH1) ──
const J = {};
// spirit.job.create's args as the verb takes them since goal/G48.4: a list in a JSON string. Every helper below sends them so.
function asSent(verb, args) { const a = Object.assign({}, args || {}); if (verb === 'spirit.job.create' && Array.isArray(a.args)) a.args = JSON.stringify(a.args); return a; }
// ITS ARGS AS JSON IN A STRING (goal/G48.4, Q6, Andy: lists are "spirit/type/string/json/script.js"): a list handed here is sent as the
// verb takes it, so a start is refused or let in by job.js's own rules, never by the type of its args.
const call = async function (args) {
  const a = Object.assign({}, args);
  if (Array.isArray(a.args)) a.args = JSON.stringify(a.args);
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.job.create', args: a }) });
  const text = await r.text();
  let body = null; try { body = JSON.parse(text); } catch (e) { body = null; }
  return { status: r.status, code: body && body.code, text: text };
};
const script = function (m) { return 'require("fs").writeFileSync(' + JSON.stringify(m) + ',"ran");'; };
const plant = function (rel, m) { const f = path.join(J.run, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, script(m)); return f; };
const mark = function (n) { return path.join(J.marks, n); };
// ONE SETTLE FOR ALL THE REFUSED STARTS (goal/G49.41: a wait of WAIT_MS after each of thirteen refused starts made 20 s of this
// file): a refused start is asked and judged refused at once, its mark kept; whether it ran is judged by its "never ran" check, once
// WAIT_MS has passed since the start, so the checks after it run meanwhile and the waits overlap.
const refusedCase = async function (name, m, args) {
  const a = await call(args);
  return { refused: a.status >= 400 && a.status < 500 && typeof a.code === 'string' && !!a.code, mark: m, at: Date.now() };
};
const RC = {};
const refused = function (k) { return RC[k] ? (RC[k].refused ? true : false) : false; };
const neverRan = async function (k) {
  if (!RC[k]) return false;
  const left = RC[k].at + WAIT_MS - Date.now();
  if (left > 0) await sleep(left);
  return !fs.existsSync(RC[k].mark);
};

// APPS OF ITS OWN (goal/G47.4; Andy: "you make bloody well sure that such stupid hard-coded tests move", of tests that took
// the tree's real apps as their fixtures): a permanent server, zzserve, and a cgi app, zzshot (goal/G49.31: the one-shot kind
// became a cgi app, its cgi/script.js run per call), planted in each scratch tree this test boots, so no app of the tree coming or
// going ever changes what it judges. Both in the one format left (goal/G49.38): manifest.json and folders.
const PLANTED = {
  'zzserve/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz Serve', intrinsic: false }),
  // Its reply is { pong: true }: ok is a reserved reply key (spirit/server/app/script.js RESERVED), and a server declaring it never starts.
  'zzserve/server/script.js': ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ 'ping.get': { request: {}, reply: { pong: true }, handler: function () { return { pong: true }; } } });", ''].join('\n'),
  'zzserve/script.js': ["'use strict';", "module.exports = { verbs: { 'ping.get': {} } };", ''].join('\n'),
  'zzserve/client/script.js': ["'use strict';", "(function branch() { var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : window.spirit.client; if (!D) return; D.makeStore(typeof module !== 'undefined' && module ? module.exports : {}, 'spirit.app.zzserve', function () { return {}; }); }());", ''].join('\n'),
  'zzshot/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz Shot', intrinsic: false }),
  'zzshot/cgi/script.js': ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ 'ping.get': { request: {}, reply: { shot: true }, handler: function () { return { shot: true }; } } });", ''].join('\n'),
  'zzshot/script.js': ["'use strict';", "module.exports = { verbs: { 'ping.get': {} } };", ''].join('\n'),
  'zzshot/client/script.js': ["'use strict';", "(function branch() { var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : window.spirit.client; if (!D) return; D.makeStore(typeof module !== 'undefined' && module ? module.exports : {}, 'spirit.app.zzshot', function () { return {}; }); }());", ''].join('\n'),
  // A NEW APP SERVER (goal/G49.29, box v15: "if there is an <appFolder>/server/script.js, then there also must be an
  // <appFolder>/client/script.js AND an <appFolder>/script.js. this is a spirit.server.app"): its manifest.json, its branch's
  // script.js and client/script.js, and its server in server/script.js, serving as an app's server does.
  'zznewsrv/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz New Server', intrinsic: false, remote: false }),
  'zznewsrv/script.js': ["'use strict';", "module.exports = { verbs: { 'ping.get': {} } };", ''].join('\n'),
  'zznewsrv/client/script.js': ["'use strict';", "(function branch() { var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : window.spirit.client; if (!D) return; D.makeStore(typeof module !== 'undefined' && module ? module.exports : {}, 'spirit.app.zznewsrv', function () { return {}; }); }());", ''].join('\n'),
  'zznewsrv/server/script.js': ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ 'ping.get': { request: {}, reply: { newServer: true }, handler: function () { return { newServer: true }; } } });", ''].join('\n'),
  // A NEW CGI APP (goal/G49.31): manifest.json, script.js, client/script.js and cgi/script.js, no server/script.js; switched on at boot.
  'zznewcgi/manifest.json': JSON.stringify({ icon: 'Z', label: 'Zz New Cgi', intrinsic: false }),
  'zznewcgi/script.js': ["'use strict';", "module.exports = { verbs: { 'ping.get': {} } };", ''].join('\n'),
  'zznewcgi/client/script.js': ["'use strict';", 'module.exports = {};', ''].join('\n'),
  'zznewcgi/cgi/script.js': ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ 'ping.get': { request: {}, reply: { newCgi: true }, handler: function () { return { newCgi: true }; } } });", ''].join('\n'),
};
function plantApps(run) {
  Object.keys(PLANTED).forEach(function (rel) { const p = path.join(run, 'spirit', 'app', rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, PLANTED[rel]); });
}
test.run('a scratch node comes up with its planted server and cgi app switched on at boot', 0.2, async function () {
  J.marks = ownTemp('spirit-jobs-marks-');
  // Its cgi app switched on at boot beside its server, both planted in the scratch tree before the node starts.
  J.node = await scratchNode({ servers: ['spirit.app.zzserve', 'spirit.app.zzshot', 'spirit.app.zznewsrv', 'spirit.app.zznewcgi'], before: plantApps });
  if (!J.node.up) return false;
  J.run = path.join(J.node.root, 'spirit', 'run');
  return true;
}, test.limit.slow, { why: 'it starts a scratch node with two app servers' });
test.after(async function () {
  await stop(J.node);
  try { if (J.marks) fs.rmSync(J.marks, { recursive: true, force: true }); } catch (e) { /* scratch */ }
});

// another program is refused, and never runs
test.run('/bin/sh with a command line is refused with a code', 0.8, async function () {
  RC.sh = await refusedCase('/bin/sh with a command line', mark('sh'), { command: '/bin/sh', args: ['-c', 'echo pwned > ' + mark('sh')] });
  return refused('sh');
}, test.limit.slow, { why: 'it asks the node' });
test.run('sh, found on the path, is refused with a code', 0.8, async function () {
  RC.sh2 = await refusedCase('sh, found on the path', mark('sh2'), { command: 'sh', args: ['-c', 'echo pwned > ' + mark('sh2')] });
  return refused('sh2');
}, test.limit.slow, { why: 'it asks the node' });
test.run('this node\'s own executable given code to run with -e is refused with a code', 0.8, async function () {
  RC.dashE = await refusedCase('this node\'s own executable given code to run (-e)', mark('dashE'), { command: process.execPath, args: ['-e', script(mark('dashE'))] });
  return refused('dashE');
}, test.limit.slow, { why: 'it asks the node' });

// this node's executable, on a script that is not its process, is refused
test.run('a script outside spirit/app is refused with a code', 0.8, async function () {
  const outside = path.join(J.marks, 'outside.js');
  fs.writeFileSync(outside, script(mark('outside')));
  RC.outside = await refusedCase('a script outside spirit/app', mark('outside'), { command: process.execPath, args: [outside] });
  return refused('outside');
}, test.limit.slow, { why: 'it asks the node' });
test.run('a path climbing out of spirit/app is refused with a code', 0.8, async function () {
  plant('zz-climbed.js', mark('climbed'));
  RC.climbed = await refusedCase('a path climbing out of spirit/app', mark('climbed'), { command: process.execPath, args: ['spirit/app/zzserve/../../../zz-climbed.js'] });
  return refused('climbed');
}, test.limit.slow, { why: 'it asks the node' });
// An app with no node run in its json went with the old format (goal/G49.38); a face app's script is refused below (zznewface).

// THE OLD RUN KIND IS GONE (goal/G49.32, box v7: "the old run kind goes", "the job engine's start of it" with it; a cgi app's verb run
// is its Run): a cgi app's own script, cgi/script.js, is refused process-not-included, with this node's own executable or plain node,
// and never runs. zzRun is that cgi app, planted in the one format left (goal/G49.38).
const plantRunApp = function (m) {
  plant('spirit/app/zzRun/cgi/script.js', m);
  fs.writeFileSync(path.join(J.run, 'spirit/app/zzRun/manifest.json'), JSON.stringify({ icon: 'Z', label: 'zz', intrinsic: false }));
  fs.writeFileSync(path.join(J.run, 'spirit/app/zzRun/script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.mkdirSync(path.join(J.run, 'spirit/app/zzRun/client'), { recursive: true });
  fs.writeFileSync(path.join(J.run, 'spirit/app/zzRun/client/script.js'), "'use strict';\nmodule.exports = {};\n");
  return 'spirit/app/zzRun/cgi/script.js';
};
const notIncluded = async function (k, m, args) {
  const a = await call(args);
  RC[k] = { refused: a.status >= 400 && a.status < 500 && a.code === 'process-not-included', mark: m, at: Date.now() };
  return refused(k);
};
test.run('a cgi app\'s own cgi/script.js is refused, process-not-included', 0.2, async function () {
  const own = plantRunApp(mark('run'));
  await untilApp(J.node.base, 'zzRun');
  return notIncluded('run', mark('run'), { command: process.execPath, args: [own] });
}, test.limit.slow, { why: 'it waits for the app list' });
test.run('plain node with a cgi app\'s own cgi/script.js is refused, process-not-included', 0.2, async function () {
  const own = plantRunApp(mark('runPlain'));
  return notIncluded('runPlain', mark('runPlain'), { command: 'node', args: [own] });
}, test.limit.slow, { why: 'it asks the node' });
// THE ONE-SHOT KIND GOES; A NEW CGI APP IS SERVED FROM ITS cgi/script.js (goal/G49.31, box v9, Andy's Go: "we abandon the one-shot
// app type. it becomes a normal cgi type app"; "the job engine: starts a new cgi app from its cgi/script.js as it starts an old one
// today; the start of a new app's run/script.js goes"; "the one-shot kind of G49.29, <app>/run/script.js started by Run, goes: no
// app is judged, listed or started as one"). zznewcgi is planted at boot and switched on; zznewrun, run/script.js with script.js
// and client/script.js, is planted while the node runs beside zzcontrol, a face, which the app list takes, so the list is live.
test.run('a new cgi app switched on at boot answers its call from its cgi/script.js', 0.2, async function () {
  const answered = await until(function () {
    return fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zznewcgi.ping.get', args: {} }) })
      .then(function (r) { return r.json(); }).then(function (b) { return !!(b && b.newCgi === true); }, function () { return false; });
  }, 15000);
  return answered || false;
}, test.limit.slow, { why: 'it waits up to 15 s for the new cgi app to answer' });
test.run('a folder with run/script.js, script.js and client/script.js, and no cgi, server or element, is no app any more', 0.8, async function () {
  plant('spirit/app/zznewrun/run/script.js', mark('newRun'));
  fs.writeFileSync(path.join(J.run, 'spirit/app/zznewrun/script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.mkdirSync(path.join(J.run, 'spirit/app/zznewrun/client'), { recursive: true });
  fs.writeFileSync(path.join(J.run, 'spirit/app/zznewrun/client/script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(J.run, 'spirit/app/zznewrun/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz New Run', intrinsic: false }));
  plant('spirit/app/zzcontrol/element/script.js', mark('control'));
  fs.writeFileSync(path.join(J.run, 'spirit/app/zzcontrol/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz Control', intrinsic: false }));
  if (!(await untilApp(J.node.base, 'zzcontrol'))) return false;
  await sleep(1000);
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.search', args: { q: '' } }) });
  let b = null; try { b = await r.json(); } catch (e) { b = null; }
  RC.runListed = !!(b && Array.isArray(b.items) && b.items.some(function (it) { return it.key === appId('zznewrun'); }));
  RC.controlSeen = true;
  return (!!b && Array.isArray(b.items) && !RC.runListed) || false;
}, test.limit.slow, { why: 'it plants two folders and waits for the app list to take the control' });
test.run('a new run/script.js is refused as a start with a code', 0.8, async function () {
  if (!RC.controlSeen) return false;
  RC.newRun = await refusedCase('a new run/script.js', mark('newRun'), { command: process.execPath, args: ['spirit/app/zznewrun/run/script.js'] });
  return refused('newRun');
}, test.limit.slow, { why: 'it asks the node' });
test.run('a new app with a face and no run/script.js has nothing to start: its element/script.js is refused with a code', 0.8, async function () {
  plant('spirit/app/zznewface/element/script.js', mark('newFace'));
  fs.writeFileSync(path.join(J.run, 'spirit/app/zznewface/manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz New Face', intrinsic: false }));
  if (!(await untilApp(J.node.base, 'zznewface'))) return false;
  RC.newFace = await refusedCase('a new app\'s element/script.js', mark('newFace'), { command: process.execPath, args: ['spirit/app/zznewface/element/script.js'] });
  return refused('newFace');
}, test.limit.slow, { why: 'it plants a new app and waits for the app list' });
// A NEW APP SERVER, SWITCHED ON AT BOOT, IS STARTED FROM ITS server/script.js (goal/G49.29, box v15: "the job engine that starts app
// servers and one-shot jobs" reads a new app's manifest.json and folders too): its call answers from that server.
test.run('a new app server switched on at boot answers its call from its server/script.js', 0.2, async function () {
  const answered = await until(function () {
    return fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zznewsrv.ping.get', args: {} }) })
      .then(function (r) { return r.json(); }).then(function (b) { return !!(b && b.newServer === true); }, function () { return false; });
  }, 15000);
  return answered || false;
}, test.limit.slow, { why: 'it waits up to 15 s for the new server to answer' });
// ITS MANIFEST'S remote false IS HELD BY THE SERVER IT STARTS (goal/G49.29, box v15: "remote:spirit.type.boolean (only applies to
// appservers and is presumed to be true if not specified)"; the work: "the app server's refusal of remote" reads a new app's
// manifest.json too). Judged here, where a new app server is started on a node: the owner's remote is refused no-remote-support.
test.run('a new app server whose manifest says remote false refuses remote, no-remote-support', 0.2, async function () {
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.zznewsrv.remote', args: {} }) });
  let b = null; try { b = await r.json(); } catch (e) { b = null; }
  return (r.status >= 400 && !!b && JSON.stringify(b).indexOf('no-remote-support') !== -1) || false;
}, test.limit.quick);
// A SECOND SCRIPT IN AN APP FOLDER IS NEVER STARTED (goal/G43.20, the box).
test.run('a second script in a cgi app\'s folder is refused with a code', 0.8, async function () {
  const helper = plant('spirit/app/zzRun/zzHelper.js', mark('helper'));
  RC.helper = await refusedCase("a second script in a cgi app's folder", mark('helper'), { command: process.execPath, args: [helper] });
  return refused('helper');
}, test.limit.slow, { why: 'it asks the node' });
// RH1 OPEN AGAIN (goal/G47.1, Andy's daily re-review): "A commit added a check that only looks at how the first argument
// ends, and anyone who can call jobs.create can get arbitrary code past it. The fix is to require that argument to be
// exactly the node's own spirit/server/app/script.js." Each first argument here ends in spirit/server/app/script.js and is not this
// node's own; the app after it is a real cgi app's own script, so only the first argument can refuse it.
const ownRunApp = function () { return plantRunApp(mark('runAgain')); };
test.run('a spirit/server/app/script.js outside this node\'s tree, given before the own script of a cgi app, is refused with a code', 0.8, async function () {
  const fake = path.join(J.marks, 'elsewhere', 'spirit', 'appServer.js');
  fs.mkdirSync(path.dirname(fake), { recursive: true });
  fs.writeFileSync(fake, script(mark('fakeOutside')));
  RC.fakeOutside = await refusedCase('a spirit/server/app/script.js outside this node\'s tree', mark('fakeOutside'), { command: process.execPath, args: [fake, ownRunApp()] });
  return refused('fakeOutside');
}, test.limit.slow, { why: 'it asks the node' });
test.run('a spirit/server/app/script.js planted inside an app folder of this node, given before the own script of a cgi app, is refused with a code', 0.8, async function () {
  const fake = plant('spirit/app/zzRun/spirit/server/app/script.js', mark('fakeInside'));
  RC.fakeInside = await refusedCase('a spirit/server/app/script.js planted inside an app folder', mark('fakeInside'), { command: process.execPath, args: [fake, ownRunApp()] });
  return refused('fakeInside');
}, test.limit.slow, { why: 'it asks the node' });
// RH1 CARRIED OVER (goal/G48.5, the box: "the node starts a server process only as its own spirit/server/script.js, then --app, then
// the script; any other server.js as the first argument is refused", "the start check carries over exactly ... (RH1)").
test.run('this node\'s own spirit/server/script.js, then --app, then the own script of a cgi app, is refused, process-not-included', 0.8, async function () {
  const app = ownRunApp();
  const own = path.join(J.run, 'spirit', 'server', 'script.js');
  return notIncluded('ownServer', mark('runAgain'), { command: process.execPath, args: [own, '--app', app] });
}, test.limit.slow, { why: 'it asks the node' });
test.run('this node\'s own spirit/server/script.js, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('ownServer'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a spirit/server/script.js outside this node\'s tree, then --app, then the own script of a cgi app, is refused with a code', 0.8, async function () {
  const fake = path.join(J.marks, 'elsewhere2', 'spirit', 'server', 'script.js');
  fs.mkdirSync(path.dirname(fake), { recursive: true }); fs.writeFileSync(fake, script(mark('fakeServerOut')));
  RC.fakeServerOut = await refusedCase('a spirit/server/script.js outside this node\'s tree', mark('fakeServerOut'), { command: process.execPath, args: [fake, '--app', ownRunApp()] });
  return refused('fakeServerOut');
}, test.limit.slow, { why: 'it asks the node' });
test.run('a spirit/server/script.js planted inside an app folder of this node, then --app, then the own script of a cgi app, is refused with a code', 0.8, async function () {
  const fake = plant('spirit/app/zzRun/spirit/server/script.js', mark('fakeServerIn'));
  RC.fakeServerIn = await refusedCase('a spirit/server/script.js planted inside an app folder', mark('fakeServerIn'), { command: process.execPath, args: [fake, '--app', ownRunApp()] });
  return refused('fakeServerIn');
}, test.limit.slow, { why: 'it asks the node' });
// WHETHER EACH REFUSED START RAN, JUDGED TOGETHER (goal/G49.41): each waits only what is left of WAIT_MS since its own start, so
// after the first the rest are judged at once. The own-server case stays beside its start: later cases plant the same cgi app.
test.run('/bin/sh with a command line never ran', 0.8, function () { return neverRan('sh'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('sh, found on the path, never ran', 0.8, function () { return neverRan('sh2'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('this node\'s own executable given code to run with -e never ran', 0.8, function () { return neverRan('dashE'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a script outside spirit/app never ran', 0.8, function () { return neverRan('outside'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a path climbing out of spirit/app never ran', 0.8, function () { return neverRan('climbed'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a cgi app\'s own cgi/script.js never ran', 0.8, function () { return neverRan('run'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('plain node with a cgi app\'s own cgi/script.js never ran', 0.8, function () { return neverRan('runPlain'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a new run/script.js never ran', 0.8, function () { return neverRan('newRun'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a new app\'s element/script.js never ran', 0.8, function () { return neverRan('newFace'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a second script in a cgi app\'s folder never ran', 0.8, function () { return neverRan('helper'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a spirit/server/app/script.js outside this node\'s tree, given before the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeOutside'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a spirit/server/app/script.js planted inside an app folder of this node, given before the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeInside'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a spirit/server/script.js outside this node\'s tree, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeServerOut'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });
test.run('a spirit/server/script.js planted inside an app folder of this node, then --app, then the own script of a cgi app, never ran', 0.8, function () { return neverRan('fakeServerIn'); }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the start for a run' });

// GOAL/G41.33. THE BOX: "Console output goes to null by default, at the source, for every process. Only DEBUG turns it
// on. A crash is no exception: the exit code is enough to tell us to fix it, and we debug it by hand." Andy: "an
// appServer's should only write to stderr/stdout in DEBUG mode", "I WANT JUST THE structured json events." A job's log
// keeps what the node and the process's own published lines say. Andy, Q8, of the node and the relay themselves: "NOT the
// servers.", so only what they start is judged. scratchNode leaves DEBUG on, so each part sets it.
const door = async function (verb, args) {
  const r = await fetch(J.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: asSent(verb, args) }) });
  const text = await r.text();
  let body = null; try { body = JSON.parse(text); } catch (e) { body = null; }
  return { status: r.status, body: body, text: text };
};
// spirit.debug and spirit.publish, node.debug and event.publish before goal/G49.23 (box v22 Part 2).
const setDebug = async function (on) { const a = await door('spirit.debug', { debug: { on: on } }); return !!(a.body && a.body.debug === on); };
// SINCE goal/G49.32 THE PROCESSES THE NODE STARTS ARE ITS APPS' SERVERS AND ITS CGI APPS' RUNS (box v7: "the old run kind goes", and
// with it a process started by spirit.job.create): each run of a cgi app is launched as every process is, its console the same
// rule's, on its app's job, spirit.app.<name>. Each planted cgi app here writes, crashes or floods as its process starts, its verb run
// answering started; switched on, it is run by a call of run.
const cgiApp = function (name, top) {
  const dir = path.join(J.run, 'spirit', 'app', name);
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: name, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');", top,
    "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: { started: true }, handler: function () { return { started: true }; } } }, {});", ''].join('\n'));
};
// THE JOBS AS THE STREAM CARRIES THEM, data and app included (goal/G49.52: job get no longer gives them, only publish and subscribe carry what a
// process puts out): the snapshot a stream opens with, and the events that follow it for a moment, merged by job id.
const streamedJobs = function (base) { return SPIRIT.requireScript('spirit/testicle/jobStream/script.js').jobsOf(base); };
const jobOf = async function (id) { const all = await streamedJobs(J.node.base); const one = all.filter(function (j) { return j.id === id; })[0]; if (one) return one; const a = await door('spirit.job.get', { key: id }); return (a.body && (a.body.job || a.body)) || null; };
const logText = function (job) { return JSON.stringify((job && job.log) || []); };
// Switched on, its run called: what its job's log then says, once the line it published is there (or 15 s have passed).
const runOf = async function (name, waitFor) {
  await untilApp(J.node.base, name);
  await door('spirit.app.active', { key: appId(name), active: true });
  // Until the node keeps its job, not a fixed WAIT_MS (goal/G49.41): switched on, a cgi app is one job, spirit.app.<name>.
  await until(function () { return jobOf(appId(name)).then(function (j) { return !!j && !!j.id; }); }, 8000);
  const a = await door(appId(name) + '.run', {});
  let job = null;
  await until(function () { return jobOf(appId(name)).then(function (j) { job = j; return !!j && (!waitFor || logText(j).indexOf(waitFor) !== -1); }); }, 15000);
  return { answer: a, job: job, said: logText(job) };
};
// What the run publishes, through the node's door with its job's id, as a run does.
const PUBLISH = 'const u = process.env.SPIRIT_CALLBACK_URL, id = process.env.SPIRIT_JOB_ID;'
  + 'fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ call: "spirit.publish", args: { id: id, logMessage: "zzPublishedLine" } }) });';
const WRITES = 'console.log("zzOutLine"); console.error("zzErrLine"); process.stdout.write("zzRawOut\\n"); process.stderr.write("zzRawErr\\n");' + PUBLISH;

// goal/G41.33: DEBUG off, a process's console goes nowhere, and what is structured stays
test.run('the scratch node\'s DEBUG is switched off', 0.2, async function () {
  cgiApp('zzNoisy', WRITES);
  cgiApp('zzLoud', WRITES);
  cgiApp('zzCrash', 'console.log("zzBeforeCrash"); throw new Error("zzCrashLine");');
  cgiApp('zzFlood', 'const line = "zzFlood".repeat(1000) + "\\n"; for (let n = 0; n < 3000; n++) process.stdout.write(line);');
  return (await setDebug(false)) ? true : false;
}, test.limit.quick);
test.run('a cgi app\'s run that writes to its console starts, its run answering started', 0.2, async function () {
  J.r1 = await runOf('zzNoisy', 'zzPublishedLine');
  return (J.r1.answer.status === 200 && !!J.r1.answer.body && J.r1.answer.body.started === true) || false;
}, test.limit.slow, { why: 'it switches a cgi app on, runs it and waits for its log' });
const noisyLog = function () { return !!J.r1 && !!J.r1.job; };
test.run('with DEBUG off, zzOutLine is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzOutLine') === -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, zzErrLine is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzErrLine') === -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, zzRawOut is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzRawOut') === -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, zzRawErr is not in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzRawErr') === -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, the node\'s own line stays in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('job created') !== -1 ? true : false; }, test.limit.quick);
test.run('with DEBUG off, a line the process published stays in the job\'s log', 0.2, function () { return noisyLog() && J.r1.said.indexOf('zzPublishedLine') !== -1 ? true : false; }, test.limit.quick);
test.run('a cgi app\'s run that crashes as it starts is called', 0.2, async function () {
  J.r2 = await runOf('zzCrash', '');
  // Until its job says how it ended, 5 s at most, not a fixed WAIT_MS (goal/G49.41); its log is read after that.
  await until(function () { return jobOf(appId('zzCrash')).then(function (j) { return !!j && !!j.data && typeof j.data.exitCode === 'number'; }); }, 5000);
  J.r2.job = await jobOf(appId('zzCrash'));
  J.r2.said = logText(J.r2.job);
  return !!J.r2.job;
}, test.limit.slow, { why: 'it switches a cgi app on, runs it and waits for its job to end' });
test.run('a crashed process is no exception: its console is not in the log either', 0.2, function () {
  if (!J.r2 || !J.r2.job) return false;
  return J.r2.said.indexOf('zzCrashLine') === -1 && J.r2.said.indexOf('zzBeforeCrash') === -1 ? true : false;
}, test.limit.quick);
test.run('the call of a run that crashed before it answered is refused, never answered started', 0.2, function () {
  if (!J.r2) return false;
  return (J.r2.answer.status >= 400 && !(J.r2.answer.body && J.r2.answer.body.started === true)) || false;
}, test.limit.quick);
// "A crash is no exception: the exit code is enough to tell us to fix it" (goal/G41.33): the crashed run's job says its exit code.
test.run('the crashed run\'s job says its non-zero exit code', 0.2, function () {
  const j = J.r2 && J.r2.job;
  return !!j && !!j.data && typeof j.data.exitCode === 'number' && j.data.exitCode !== 0 ? true : false;
}, test.limit.quick);
// The attacker's way to hang it: a process that floods its console with nobody reading.
test.run('a cgi app\'s run that floods its console with 3 MB as it starts still answers started: it does not hang', 0.2, async function () {
  J.r3 = await runOf('zzFlood', '');
  return (J.r3.answer.status === 200 && !!J.r3.answer.body && J.r3.answer.body.started === true) || false;
}, test.limit.slow, { why: 'it switches a cgi app on and runs it' });

// goal/G41.33: only DEBUG turns it on
test.run('the scratch node\'s DEBUG is switched on', 0.2, async function () {
  return (await setDebug(true)) ? true : false;
}, test.limit.quick);
test.run('a console-writing cgi app\'s run starts with DEBUG on', 0.2, async function () {
  J.r4 = await runOf('zzLoud', 'zzPublishedLine');
  return (!!J.r4.job && J.r4.answer.status === 200) || false;
}, test.limit.slow, { why: 'it switches a cgi app on, runs it and waits for its log' });
test.run('with DEBUG on, zzOutLine is in the job\'s log', 0.2, function () {
  if (!J.r4) return false;
  return J.r4.said.indexOf('zzOutLine') !== -1 ? true : false;
}, test.limit.quick);
test.run('with DEBUG on, zzErrLine is in the job\'s log', 0.2, function () {
  if (!J.r4) return false;
  return J.r4.said.indexOf('zzErrLine') !== -1 ? true : false;
}, test.limit.quick);

// ── CGI APPS, REGISTERED BY THE NODE (goal/G43.19, box v16; goal/G49.31: the one-shot kind is a cgi app) ──
// A cgi app is an app with cgi/script.js beside script.js and client/script.js, switched on (goal/G49.31, box v9). The box, 4: "the node registers each one-shot app where it reads the manifests and starts the
// permanent ones ... Switched off, its row goes, and a call to it answers app-not-served". Each thing that would run
// writes a marker, so "it ran" is read from the disc.
// the box, 4: a cgi app switched on at boot is registered with the permanent ones
const branches = async function () { const t = await door('spirit.branch', {}); return t.status === 200 && t.body && Array.isArray(t.body.branches) ? t.body.branches : []; };
test.run('the cgi app\'s script.js names its verbs', 0.2, function () {
  J.iconVerbs = [];
  try { J.iconVerbs = Object.keys(require(path.join(J.run, 'spirit', 'app', 'zzshot', 'script.js')).verbs || {}); } catch (e) { J.iconVerbs = []; }
  return J.iconVerbs.length >= 1 ? true : false;
}, test.limit.quick);
test.run('the cgi app, on in its node.json at boot, is named in the node\'s api list with no app.active asked', 0.2, async function () {
  return (await branches()).indexOf(appId('zzshot')) !== -1 ? true : false;
}, test.limit.quick);
test.run('the planted server, a permanent one, is named in the node\'s api list beside the cgi app', 0.2, async function () {
  return (await branches()).indexOf(appId('zzserve')) !== -1 ? true : false;
}, test.limit.quick);

// the box, 4: "Switched off, its row goes, and a call to it answers app-not-served"; on again, it is back
test.run('the cgi app is switched off', 0.2, async function () {
  return (await door('spirit.app.active', { key: appId('zzshot'), active: false })).status === 200 ? true : false;
}, test.limit.quick);
test.run('switched off, a call to the cgi app answers app-not-served', 0.2, async function () {
  // Asked until it answers app-not-served, 5 s at most, not once after a fixed WAIT_MS (goal/G49.41).
  let offCall = { text: '' };
  if (J.iconVerbs && J.iconVerbs.length) await until(function () { return door(appId('zzshot') + '.' + J.iconVerbs[0], {}).then(function (a) { offCall = a; return /app-not-served/.test(a.text); }); }, 5000);
  return /app-not-served/.test(offCall.text) ? true : false;
}, test.limit.slow, { why: 'it waits up to 5 s for the switch-off to land' });
test.run('switched off, the cgi app is not named in the node\'s api list', 0.2, async function () {
  return (await branches()).indexOf(appId('zzshot')) === -1 ? true : false;
}, test.limit.quick);
test.run('the cgi app is switched on again', 0.2, async function () {
  return (await door('spirit.app.active', { key: appId('zzshot'), active: true })).status === 200 ? true : false;
}, test.limit.quick);
test.run('switched on again, the cgi app is named in the list again, no restart of the node', 0.2, async function () {
  return (await until(function () { return branches().then(function (b) { return b.indexOf(appId('zzshot')) !== -1; }); }, 10000)) ? true : false;
}, test.limit.quick);

// node mount was the old json's (goal/G49.38): a cgi app is one by its folders alone, judged by the cases below.

// the attacker: what is no cgi app is never run as one (goal/G49.31, box v9: a cgi/script.js beside script.js and client/script.js,
// switched on; goal/G49.38: the folders alone say so). Each case's cgi/script.js writes a marker, so "it ran" is read from the disc.
const notOneShot = async function (name, files) {
  const dir = path.join(J.run, 'spirit', 'app', name);
  fs.mkdirSync(dir, { recursive: true });
  plant('spirit/app/' + name + '/cgi/script.js', mark(name));
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: name, intrinsic: false }));
  if (files.script) fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { zz: {} } };\n");
  if (files.client) { fs.mkdirSync(path.join(dir, 'client'), { recursive: true }); fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n"); }
  // Listed only when it is an app at all; a folder that is none is waited on as long as an app would be.
  if (files.script && files.client) await untilApp(J.node.base, name); else await sleep(WAIT_MS);
  if (files.on !== false) await door('spirit.app.active', { key: appId(name), active: true });
  await sleep(WAIT_MS);
  const c = await door(appId(name) + '.zz', {});
  await door('spirit.branch', {});
  await sleep(WAIT_MS);
  const served = !/^2/.test(String(c.status)) && (await branches()).indexOf(appId(name)) === -1;
  return { notServed: served, neverRan: !fs.existsSync(mark(name)) };
};
const NO = {};
// THE THREE CASES PLANTED AT ONCE (goal/G49.41: each waits 3 s or more for the node, one after another 13 s of this file): the first
// check starts all three, each in a folder of its own, and every check awaits its own case.
const NO_RUNS = {};
const startNotOneShot = function () {
  if (NO_RUNS.started) return;
  NO_RUNS.started = true;
  NO_RUNS.noData = notOneShot('zzNoData', { script: true, client: false });
  NO_RUNS.noApi = notOneShot('zzNoApi', { script: false, client: true });
  NO_RUNS.off = notOneShot('zzOff', { script: true, client: true, on: false });
};
const notServed = function (k) { return NO[k] ? (NO[k].notServed ? true : false) : false; };
const scriptNeverRan = function (k) { return NO[k] ? (NO[k].neverRan ? true : false) : false; };
test.run('a cgi/script.js with script.js and no client/script.js is not served', 0.2, async function () {
  startNotOneShot();
  NO.noData = await NO_RUNS.noData;
  return notServed('noData');
}, test.limit.slow, { why: 'it plants a folder and waits 3 s for the node' });
test.run('the cgi/script.js beside script.js and no client/script.js never ran', 0.8, function () { return scriptNeverRan('noData'); }, test.limit.quick);
test.run('a cgi/script.js with client/script.js and no script.js is not served', 0.2, async function () {
  startNotOneShot();
  NO.noApi = await NO_RUNS.noApi;
  return notServed('noApi');
}, test.limit.slow, { why: 'it plants a folder and waits 3 s for the node' });
test.run('the cgi/script.js beside client/script.js and no script.js never ran', 0.8, function () { return scriptNeverRan('noApi'); }, test.limit.quick);
test.run('a cgi app never switched on is not served', 0.2, async function () {
  startNotOneShot();
  NO.off = await NO_RUNS.off;
  return notServed('off');
}, test.limit.slow, { why: 'it plants an app and waits 3 s for the node' });
test.run('the cgi/script.js of a cgi app never switched on never ran', 0.8, function () { return scriptNeverRan('off'); }, test.limit.quick);

// The sections below, each folded in from a file of its own, run in order after the checks above.

// ── THE ROUTES PART ──
// A JOB'S ID IS A ROUTE (goal/G43.20, its box; spec: ./script.md, its section). Andy: "they're
// supposed to identify a "route" in the spirit-tree, NOT some invented number.", "ALL job id's will be routes to either a
// node supplied api (spirit.fs, etc...) or an app supplied id (spirit.app.<name>)", "a job cannot start if it is already
// running", and "cw, box that only jobs in the app folder with node:run:true can be started with jobs.create". A real node on
// a scratch copy of the tracked files; throwaway apps are planted in that copy, nothing kept in the repo. Never a live node.
const ROUTE = /^spirit(\.[A-Za-z][A-Za-z0-9]*)*$/;
// The node's own jobs, once each (Q1, Q2 and the box): the node's events, its files, its apps, its contacts, and its auth
// tables, each a branch of its own since goal/G49.21 (box v24: the grant, bundle and branch tables each "a new branch", their
// news on spirit.grant, spirit.bundle and its entries' own branch; spirit.auth is gone).
// spirit.branch went and spirit.bundle.entry came with goal/G49.39 (Andy: "wsl wins, and it is equivalent to what exists without the
// fucking numbers"): a bundle's entries are a branch of its own under spirit.bundle.
// And since goal/G49.47 the provider system's: spirit.provider, spirit.provider.offer and the process that calls the providers, spirit.provider.proxy.
const OWN = ['spirit', 'spirit.app', 'spirit.bundle', 'spirit.bundle.entry', 'spirit.contact', 'spirit.fs', 'spirit.grant', 'spirit.provider', 'spirit.provider.offer', 'spirit.provider.proxy'];
// A throwaway app of spirit/app/<name>/ in the one format left (goal/G49.38): manifest.json, script.js, client/script.js, and its own
// script, which waits ms and ends: cgi/script.js for a cgi app (the run kind's heir, goal/G49.32), element/script.js for a face app.
// Its own script's path is handed back.
function plantApp(run, name, ms, cgi) {
  const dir = path.join(run, 'spirit', 'app', name);
  const own = path.join(dir, cgi ? 'cgi' : 'element', 'script.js');
  fs.mkdirSync(path.dirname(own), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧪', label: name, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(own, 'setTimeout(function () {}, ' + ms + ');\n');
  return own;
}
const RT = {};
const rask = function (call, args) {
  return fetch(RT.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: asSent(call, args) }) })
    .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; });
};

// routes: every job id is a route in the spirit tree, one job per id, and spirit.job.create starts no app (goal/G43.20, goal/G49.32)
test.run('the scratch node for the job routes comes up', 0.2, async function () {
  await stop(J.node); J.node = null;
  RT.node = await H.scratchNode({ before: plantApps });
  if (!RT.node.up) return false;
  RT.run = path.join(RT.node.root, 'spirit', 'run');
  return true;
}, test.limit.slow, { why: 'it starts a scratch node' });
test.after(async function () { if (RT.node && RT.node.child) await stop(RT.node, true); });
test.run('the planted app server is switched on', 0.2, async function () {
  const on = await rask('spirit.app.active', { key: appId('zzserve'), active: true });
  // Until its job is listed (goal/G49.41: in place of a fixed 5 s; the checks after it read the job list).
  await H.until(function () { return rask('spirit.job.search', { q: '' }).then(function (l) { return ((l.body && l.body.items) || []).some(function (i) { return String(i.key).indexOf('zzserve') !== -1; }); }); }, 15000);
  return on.status === 200 ? true : false;
}, test.limit.slow, { why: 'it switches a server on and waits for its job' });
test.run('the node lists five or more jobs', 0.2, async function () {
  const list = await rask('spirit.job.search', { q: '' });
  RT.ids = ((list.body && list.body.items) || []).map(function (i) { return String(i.key); });
  return RT.ids.length >= 5 ? true : false;
}, test.limit.quick);

// "ALL job id's will be routes": spirit.fs, spirit.app.<name>, never an invented number
test.run('no job id is a minted number such as job_<n>', 0.2, function () {
  const minted = (RT.ids || []).filter(function (id) { return /^job_\d+$/.test(id); });
  return !minted.length ? true : false;
}, test.limit.quick);
test.run('every job id is a route, spirit followed by names joined by dots', 0.2, function () {
  const ids = RT.ids || [];
  const notRoutes = ids.filter(function (id) { return !ROUTE.test(id); });
  return ids.length > 0 && !notRoutes.length ? true : false;
}, test.limit.quick);
test.run('the planted app server\'s job id is its route, spirit.app.zzserve', 0.2, function () {
  return (RT.ids || []).indexOf('spirit.app.zzserve') !== -1 ? true : false;
}, test.limit.quick);

// one job per branch (Q1, Q2): the node's own jobs, OWN above
test.run("the node's own jobs are exactly spirit, spirit.app, spirit.bundle, spirit.bundle.entry, spirit.contact, spirit.fs, spirit.grant, spirit.provider, spirit.provider.offer and spirit.provider.proxy", 0.2, async function () {
  RT.own = [];
  for (const id of RT.ids || []) {
    const g = await rask('spirit.job.get', { key: id });
    const job = (g.body && g.body.job) || {};
    // The node's own: its permanent jobs, never a server's or a process's run.
    if (job.kind === 'permanent') RT.own.push({ id: id, job: job });
  }
  RT.ownIds = RT.own.map(function (o) { return o.id; }).sort();
  return JSON.stringify(RT.ownIds) === JSON.stringify(OWN) ? true : false;
}, test.limit.slow, { why: 'it asks the node for every job in turn' });
// A BRANCH IS NAMED BY ITS SPIRIT PATH (Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly
// IDIOTIC"): each of the node's own job ids is the path of a branch of the tree, spirit.bundle.entry as much as spirit.fs; two
// parts at most no longer holds since a branch may stand under another (goal/G49.39).
test.run("each of the node's own job ids is the spirit path of a script of the tree, a branch's with its client", 0.2, function () {
  const own = RT.own || [];
  return own.length > 0 && own.every(function (o) { const at = path.join(RUN, ...o.id.split('.')); return fs.existsSync(path.join(at, 'script.js')) && (o.id === 'spirit.provider.proxy' || fs.existsSync(path.join(at, 'client', 'script.js'))); }) ? true : false;
}, test.limit.quick);
test.run('a job has no type field any more: the id says what it is', 0.2, function () {
  const own = RT.own || [];
  const typed = own.filter(function (o) { return Object.prototype.hasOwnProperty.call(o.job, 'type'); });
  return own.length > 0 && !typed.length ? true : false;
}, test.limit.quick);

// "only jobs in the app folder with node:run:true can be started with spirit.job.create" (goal/G43.20); since goal/G49.32 none is:
// zzRun is a cgi app, zzMount a face app (goal/G49.38: the new format).
test.run('another script, in no app folder, is refused', 0.8, async function () {
  RT.runApp = plantApp(RT.run, 'zzRun', 4000, true);
  RT.mountApp = plantApp(RT.run, 'zzMount', 4000, false);
  fs.mkdirSync(path.join(RT.run, 'scratchScripts'), { recursive: true });
  fs.writeFileSync(path.join(RT.run, 'scratchScripts', 'zzOther.js'), 'setTimeout(function () {}, 100);\n');
  await untilApp(RT.node.base, 'zzRun'); await untilApp(RT.node.base, 'zzMount');
  const other = await rask('spirit.job.create', { command: process.execPath, args: [path.join(RT.run, 'scratchScripts', 'zzOther.js')] });
  return other.status >= 400 ? true : false;
}, test.limit.quick);
test.run('a face app\'s element/script.js is refused', 0.8, async function () {
  const mount = await rask('spirit.job.create', { command: process.execPath, args: [RT.mountApp] });
  return mount.status >= 400 ? true : false;
}, test.limit.quick);
test.run('another command is refused', 0.8, async function () {
  const command = await rask('spirit.job.create', { command: 'git', args: ['status'] });
  return command.status >= 400 ? true : false;
}, test.limit.quick);
// SINCE goal/G49.32 (box v7: "the old run kind goes", "the job engine's start of it" with it) a run app's own script starts no job:
// it is refused process-not-included, once and ten times at once, and no job of its route is made. The one job per route a start
// used to hold is a cgi app's run now, a second refused already-running (spirit/app/adapter/test/script.js).
test.run('a cgi app\'s own script is refused, process-not-included, and makes no job of its route', 0.2, async function () {
  const first = await rask('spirit.job.create', { command: process.execPath, args: [RT.runApp] });
  const g = await rask('spirit.job.get', { key: 'spirit.app.zzRun' });
  return (first.status >= 400 && first.status < 500 && !!first.body && first.body.code === 'process-not-included' && !(g.body && g.body.job)) || false;
}, test.limit.quick);
// THE ATTACKER (rule/27: "tests MUST be "the enemy, the attacker" an try everything conceivable to break the code").
test.run('ten starts of a cgi app\'s own script at the same moment: none gets in', 0.2, async function () {
  const ten = await Promise.all(Array.from({ length: 10 }, function () { return rask('spirit.job.create', { command: process.execPath, args: [RT.runApp] }); }));
  return ten.every(function (r) { return r.status >= 400 && r.status < 500; }) || false;
}, test.limit.quick);

// the attacker: a run app's route reached by a crooked path, a link, a second script, a json that only looks right
test.run('every crooked way to a cgi app\'s route is refused', 0.8, async function () {
  const run = RT.run;
  const runApp = RT.runApp;
  const app = function (n) { return path.join(run, 'spirit', 'app', n); };
  // A second script in the run app's own folder (the box: "A second script in an app folder is therefore never started").
  fs.writeFileSync(path.join(app('zzRun'), 'other.js'), 'setTimeout(function () {}, 100);\n');
  // A cgi/script.js with no manifest beside it (goal/G49.38: the manifest and the folders alone make an app).
  fs.mkdirSync(path.join(app('zzBare'), 'cgi'), { recursive: true });
  fs.writeFileSync(path.join(app('zzBare'), 'cgi', 'script.js'), 'setTimeout(function () {}, 100);\n');
  // A link outside every app folder pointing at the run app's script, and the mount app reached through the run app's folder.
  const link = path.join(run, 'scratchScripts', 'zzLink.js');
  try { fs.symlinkSync(runApp, link); } catch (e) { /* no links here: the case is judged as not made */ }
  // The face app through the cgi app's folder (../), a second script in the cgi app's folder, a cgi/script.js with no manifest, a
  // link elsewhere to the cgi app's script, the cgi app's script with a trailing slash, no script at all.
  const crooked = [
    [path.join(app('zzRun'), '..', 'zzMount', 'element', 'script.js')],
    [path.join(app('zzRun'), 'other.js')],
    [path.join(app('zzBare'), 'cgi', 'script.js')],
    [link],
    [runApp + '/'],
    [],
  ];
  let gotIn = 0;
  for (const c of crooked) {
    const r = await rask('spirit.job.create', { command: process.execPath, args: c });
    if (!(r.status >= 400)) gotIn++;
    if (r.body && r.body.id) await rask('spirit.job.cancel', { id: String(r.body.id) });
  }
  return !gotIn ? true : false;
}, test.limit.quick);
test.run('the cgi app\'s own script under another command (/bin/sh) is refused', 0.8, async function () {
  const shell = await rask('spirit.job.create', { command: '/bin/sh', args: [RT.runApp] });
  return shell.status >= 400 ? true : false;
}, test.limit.quick);

// the attacker: ids that are no route, asked of spirit.job.get and spirit.job.cancel
test.run('every id that is no route is answered as no job, with nothing found and nothing crashed', 0.2, async function () {
  const bad = ['..', '../spirit', '__proto__', 'constructor', 'spirit.app.', 'spirit..fs', 'spirit.fs/../..', '', 'job_1', 'spirit.app.zzRun.extra'];
  const crashed = [];
  for (const id of bad) {
    const a = await rask('spirit.job.get', { key: id });
    const b = await rask('spirit.job.cancel', { id: id });
    if (a.status === 0 || b.status === 0 || a.status >= 500 || b.status >= 500) crashed.push(id);
    else if (a.status < 300 && a.body && a.body.job) crashed.push(id);
  }
  return !crashed.length ? true : false;
}, test.limit.quick);
test.run('the node still answers after all the crooked starts and ids', 0.2, async function () {
  const still = await rask('spirit.branch', {});
  return still.status === 200 ? true : false;
}, test.limit.quick);

// ── THE STATE LAYOUT PART ──
// WHAT spirit/state/<name>/ HOLDS (goal/G43.20, its box; spec: ./script.md, its section).
// job.js makes each app's folder and starts its server. Andy: "WSL, YOU BETTER MAKE FUCKING SURE YOU GUARD FUCKING
// spirit/state/<name>/ and the rules relating to where things belong in that folder, AND you better not fucking cheat with
// the fucking tests!!!!!!!!!!!!!!!!!!!!", "put those in spirit/state/<name>/ since they belong to the node.", "cache, which is
// written by spirit/server/app/script.js was ALWAYS supposed to go into spirit/state/<name>/cache/", "app data, which is written by
// the app, was ALWAYS supposed to go into spirit/state/<name>/data/". A real node on a scratch copy of the tracked files,
// the tree's app servers switched on. Never a live node.

// What an app's folder of the node's state may hold (the box, "spirit/state/<name>/ holds node.json, cache/, data/, and on
// Linux door.sock"; Andy: "so far, so good."; the door left the folder, goal/G49.58).
// THE DOOR IS NOT IN THE STATE FOLDER (goal/G49.58, Andy, 2026-12-08 15:14: a short socket in the machine's temp folder, adapter pipePathFor): the folder holds node.json, cache/ and data/.
const MAY = ['node.json', 'cache', 'data'];
const doorOf = function (run, n) { return SPIRIT.requireScript('spirit/app/adapter/script.js').pipePathFor(run, 'spirit/app/' + n, 'linux'); };
// The tree's app servers, each switched on: every app folder whose manifest.json stands beside a server/script.js (goal/G49.29;
// goal/G49.38: the one format left), read from the folders
// (Andy: "where is the test that verifies that an app who claims to be mountable, ACTUALLY can be mounted?"), so a new one
// is judged the day it lands.
const APPS = path.join(REPO, 'spirit', 'run', 'spirit', 'app');
// An app server's own script: its server/script.js beside its manifest.json (goal/G49.29). '' for an app with no server.
function serverScriptOf(n) {
  return fs.existsSync(path.join(APPS, n, 'manifest.json')) && fs.existsSync(path.join(APPS, n, 'server', 'script.js')) ? 'spirit/app/' + n + '/server/script.js' : '';
}
function appServers() { return fs.readdirSync(APPS).filter(function (n) { return !!serverScriptOf(n); }); }
const SL = { servers: [] };
const sask = function (call, args) {
  return fetch(SL.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) })
    .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; });
};
const answersApi = function (name) {
  return H.until(function () { return sask('spirit.verb', { branch: appId(name), which: '' }).then(function (r) { return r.status === 200 && !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.length > 0; }); }, 30000);
};

// stateLayout: spirit/state/app/<name>/ (spirit.statePath, goal/G49.17) holds node.json, cache/, data/ and door.sock, and nothing else; no relay-state
test.run('the node starts on a scratch tree with no relay-state folder', 0.2, async function () {
  if (RT.node) { LABH.freeTree(RT.node); RT.node = null; }
  SL.servers = appServers();
  // A lab node's tree (goal/G47.3), its relay-state taken out before the node starts.
  SL.root = LABH.scratchTree().root;
  SL.run = path.join(SL.root, 'spirit', 'run');
  SL.state = path.join(SL.run, 'spirit', 'state');
  // The apps' state folders, by the formula (goal/G49.17): spirit.statePath('spirit/app/<name>') is spirit/state/app/<name>.
  SL.apps = path.join(SL.state, 'app');
  fs.rmSync(path.join(SL.run, 'relay-state'), { recursive: true, force: true });
  SL.port = await H.freePort();
  SL.child = LABH.startNodeOn(SL.run, SL.port);
  SL.base = 'http://127.0.0.1:' + SL.port;
  const up = await H.until(function () { return sask('spirit.branch', {}).then(function (r) { return r.status === 200; }); }, 60000);
  return up ? true : false;
}, test.limit.slow, { why: 'it starts a node on a scratch tree' });
test.after(async function () {
  try { if (SL.child) SL.child.kill(); } catch (e) { /* gone */ }
  await H.sleep(500);
  try { if (SL.root) LABH.freeTree(SL); } catch (e) { /* scratch */ }
});

// the node starts its apps with no process/ folder
test.run('there are apps that say node.mount true', 0.2, async function () {
  for (const name of SL.servers) await sask('spirit.app.active', { key: appId(name), active: true });
  return SL.servers.length >= 1 ? true : false;
}, test.limit.slow, { why: 'it switches every server app on, one call each' });
// EACH APP SERVER STARTS AND ANSWERS ITS INTERFACE, AND ITS STATE FOLDER HOLDS ONLY WHAT IT MAY: rules about each app, so they
// are judged per app from its own manifest in spirit/testicle/test/app/browser/mountRules/script.js (goal/G47.4; Andy: "you make bloody well sure
// that such stupid hard-coded tests move to app-child-* immediately"). This file keeps what is about the job system.

// spirit/state/app/<name>/ holds node.json, cache/ and data/, nothing else
const stateFolders = function () { if (!fs.existsSync(SL.apps)) return []; return fs.readdirSync(SL.apps).filter(function (n) { return fs.statSync(path.join(SL.apps, n)).isDirectory(); }); };
test.run('each app switched on has its folder in spirit/state/app/', 0.2, function () {
  const folders = stateFolders();
  return SL.servers.every(function (n) { return folders.indexOf(n) !== -1; }) ? true : false;
}, test.limit.quick);
// each app server's door
// ONE RED PER APP SERVER (goal/G47.6, box: "the job test checks each app server's door inside test.forScript for that app
// server ... The key then names the item that failed; the title stays the same and greppable."): each app server's check
// is reported for its own script (serverScriptOf), so a red names the server whose door is missing. It waits
// for the socket (the review: "On a lab node the socket was missing at 0 ms and present at 1,000 ms").
// The servers are read here, as the suite loads, so each has its test before the run starts; SL.servers, read in the test
// above, is the same list.
const MOUNTED = appServers();
MOUNTED.forEach(function (n) {
  // A unix socket on disc: there is none on Windows, where the pipe is named, so the check is not registered there (judging
  // nothing, it would be a vacuous green).
  if (process.platform === 'win32') return;
  test.forScript(serverScriptOf(n), function () {
    test.run('each app server\'s door is the short socket pipePathFor names in the temp folder', 0.2, async function () {
      if (!SL.state) return false;
      return (await H.until(function () { return Promise.resolve(fs.existsSync(doorOf(SL.run, n))); }, 10000)) ? true : false;
    }, test.limit.quick);
  });
});

// an app's data in spirit/state/app/<name>/data/: the folder the node hands it as --state
// Each server's job is asked for until every one is there (cw's flake, goal/G49.32: on a slow start one was not yet), 15 s at most.
async function handedStates() {
  const handed = [];
  const list = await sask('spirit.job.search', { q: '' });
  for (const it of ((list.body && list.body.items) || [])) {
    const job = (await streamedJobs(SL.base)).filter(function (j) { return j.id === it.key; })[0] || {};
    const args = (job.data && job.data.args) || job.args || [];
    const i = args.indexOf('--state');
    if (i !== -1) handed.push(path.relative(SL.run, String(args[i + 1])).split(path.sep).join('/'));
  }
  return handed;
}
test.run('every server is handed spirit/state/app/<name>/data as its --state', 0.2, async function () {
  let handed = [];
  await H.until(function () { return handedStates().then(function (h) { handed = h; return h.length >= SL.servers.length; }); }, 15000);
  const wrong = handed.filter(function (p) { return !/^spirit\/state\/app\/[^/]+\/data$/.test(p); });
  return handed.length >= SL.servers.length && !wrong.length ? true : false;
}, test.limit.slow, { why: 'it waits up to 15 s for every server\'s job' });

// no relay-state: nothing of the node lives anywhere else
test.run('no spirit/run/relay-state/ is made', 0.2, function () {
  return !fs.existsSync(path.join(SL.run, 'relay-state')) ? true : false;
}, test.limit.quick);

// THE ATTACKER (rule/27: "tests MUST be "the enemy, the attacker" an try everything conceivable to break the code"): the
// layout must hold through what a node lives through, and no name may make a folder of the node's state elsewhere.
const layoutHolds = function () {
  let bad = 0;
  stateFolders().forEach(function (n) {
    bad += fs.readdirSync(path.join(SL.apps, n)).filter(function (e) { return MAY.indexOf(e) === -1; }).length;
  });
  // No app keeps a folder at the old place, spirit/state/<name>/ (goal/G49.17).
  SL.servers.forEach(function (n) { if (fs.existsSync(path.join(SL.state, n))) bad++; });
  if (fs.existsSync(path.join(SL.run, 'relay-state'))) bad++;
  return !bad ? true : false;
};
// the attacker: an app switched off and on again
// The attacked server is the first the tree's manifests give (SL.servers), so no app is named here.
test.run('after an app server is switched off and on, the state layout holds with nothing out of place', 0.2, async function () {
  const one = SL.servers[0];
  if (!one) return false;
  await sask('spirit.app.active', { key: appId(one), active: false });
  await H.sleep(2000);
  await sask('spirit.app.active', { key: appId(one), active: true });
  await answersApi(one);
  return layoutHolds();
}, test.limit.slow, { why: 'it switches a server off and on and waits for it' });

// the attacker: the node killed and started again on the same tree
test.run('the node comes back after a kill', 0.2, async function () {
  const killed = SL.child;
  try { killed.kill('SIGKILL'); } catch (e) { /* gone */ }
  // Until it has gone, not a fixed 1.5 s (goal/G49.41).
  await H.until(function () { return Promise.resolve(killed.exitCode !== null || killed.signalCode !== null); }, 5000);
  SL.child = LABH.startNodeOn(SL.run, SL.port);
  const back = await H.until(function () { return sask('spirit.branch', {}).then(function (r) { return r.status === 200; }); }, 60000);
  return back ? true : false;
}, test.limit.slow, { why: 'it kills the node and waits for it to come back' });
test.run('every switched-on app server starts again after the kill', 0.2, async function () {
  const again = [];
  for (const name of SL.servers) { if (await answersApi(name)) again.push(name); }
  return again.length === SL.servers.length ? true : false;
}, test.limit.quick);
test.run('after a kill and a restart, the state layout holds with nothing out of place', 0.2, function () { return layoutHolds(); }, test.limit.quick);

// the attacker: names that would put the node's state elsewhere
test.run('app.active refuses every name of no app', 0.2, async function () {
  const evil = ['..', '../..', 'relay-state', 'process', '../relay-state', 'zzserve/../../x', '.', '', 'con', 'zzserve/', 'a b', '__proto__'];
  const took = [];
  for (const k of evil) {
    const r = await sask('spirit.app.active', { key: k, active: true });
    if (r.status >= 200 && r.status < 300 && r.body && r.body.ok !== false) took.push(k);
  }
  return !took.length ? true : false;
}, test.limit.slow, { why: 'it refuses twelve names, one call each' });
test.run('no folder appeared at the run root after the bad names', 0.2, async function () {
  await H.sleep(2000);
  const outside = fs.readdirSync(SL.run).filter(function (n) { return ['relay-state', 'process', 'x'].indexOf(n) !== -1; });
  return !outside.length ? true : false;
}, test.limit.slow, { why: 'it waits 2 s for any folder to appear' });
test.run('after the bad names, the state layout holds with nothing out of place', 0.2, function () { return layoutHolds(); }, test.limit.quick);

// the attacker: an app's folder taken away while it runs
test.run('the node still answers with an app server\'s folder gone under it', 0.2, async function () {
  if (!SL.servers[0]) return false;
  fs.rmSync(path.join(SL.run, 'spirit', 'app', SL.servers[0]), { recursive: true, force: true });
  await H.sleep(4000);
  const alive = await sask('spirit.branch', {});
  return alive.status === 200 ? true : false;
}, test.limit.slow, { why: 'it removes an app folder and waits 4 s' });
test.run('with backup\'s app folder gone, the state layout holds with nothing out of place', 0.2, function () { return layoutHolds(); }, test.limit.quick);

// ── THE VENDORED LIBRARIES PART ──
// THE FILE WATCHER AND THE VENDORED LIBRARIES left job for the fs branch (goal/G49.15, box v16): their tests are
// spirit/fs/server/test/script.js.

// 5. that no file names spirit/run/node_modules, and .gitignore keeps no exception for it, is the general test's,
// the old general rules module (split into the rule modules with goal/G49.27) (goal/G47.1): a rule of every file, not of job.js.

// THE MOUNT PART, once appServer-mount.js, then a part of ./appServer.js's test (moved here, goal/G47.1: the node starting
// a server from spirit/app/<name>/ is job.js's work; appServer.js is the router inside that server).
function mountPart() {
  // The tests of the node starting a server from spirit/app/<name>/ (spec: ./appServer.md; goal/G43.12). Andy: "JUST loading
  // functional server and associating the <name> as "branch" name, in the new namespace". A real node on a scratch copy of the
  // tracked files gets throwaway apps planted in that copy (probe, quiet, always), nothing kept in the repo (Andy, Q10: "then write
  // the test"); the tree's own server app (agent, node.mount true) is not what it judges. Every server is an app
  // since goal/G43.20. Neither Andy's node nor an agent's is touched.

  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  const { spawn, spawnSync, execSync } = require('child_process');
  const RUN = path.resolve(__dirname, '..', '..', '..', '..');
  const REPO = path.resolve(RUN, '..', '..');
  // Required in the first test, once the real spirit object is back: under the verifier testReport.js loads spirit.js for
  // its records with the global put aside, and a server module required after that finds no global spirit.
  let answer, freePort, until, sleep, chromePage, findChrome;

  function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
  function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
  const POSIX = process.platform !== 'win32';

  const NAME = 'probe';
  const MODULE = 'spirit.app.' + NAME;
  const NOTE = 'what the app folder holds';
  const INTERFACE = '// the interface at the top of the app folder';
  // The old branch folder's name: the decoy below.
  const OLD_FOLDER = 'branch';

  // THE THROWAWAY APP, in the one format left (goal/G49.38): manifest.json, its interface script.js at the top of the app folder,
  // its client/script.js, its face element/script.js, and with server true its server/script.js. Its branch/ is a decoy: a script.js
  // there names a verb no interface has, and is never read as one.
  function plantApp(run, name, server, intrinsic) {
    const dir = path.join(run, 'spirit', 'app', name);
    ['', OLD_FOLDER, 'client', 'element', 'server'].forEach(function (d) { fs.mkdirSync(path.join(dir, d), { recursive: true }); });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(Object.assign({ icon: '🧪', label: name }, intrinsic === undefined ? { intrinsic: false } : { intrinsic: intrinsic })));
    // Its interface requires its client, the one script that does (goal/G47.1), on a page and in node.
    fs.writeFileSync(path.join(dir, 'script.js'), INTERFACE + "\nif (typeof window !== 'undefined') window.spirit.requireScript('spirit/app/" + name + "/client/script.js'); else require('../../script.js').requireScript('spirit/app/" + name + "/client/script.js');\nmodule.exports = { verbs: { ping: {} } };\n");
    fs.writeFileSync(path.join(dir, 'client', 'script.js'), [
      '(function branch() {',
      // goal/G49.23: in node the store by its path, spirit/client/script.js, through the spirit object.
      "  var D = typeof window !== 'undefined' ? window.spirit.client : require('../../../script.js').requireScript('spirit/client/script.js');",
      "  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(branch); return; }",
      "  var OUT = D.makeStore({}, '" + appId(name) + "', function () { return {}; });",
      "  if (typeof module !== 'undefined' && module && typeof window === 'undefined') module.exports = OUT || {};",
      "  (typeof window !== 'undefined' ? window : global).__appData = '" + name + "';",
      '}());',
    ].join('\n') + '\n');
    fs.writeFileSync(path.join(dir, 'element', 'script.js'), "'use strict';\nif (typeof window !== 'undefined') window.__appOnPage = '" + name + "';\nif (typeof module !== 'undefined' && module) module.exports = { create: function () { return { destroy: function () {} }; } };\n");
    if (server) {
      fs.writeFileSync(path.join(dir, 'server', 'script.js'), [
        "'use strict';",
        "require('../../../script.js');",
        "const fs = require('fs'), path = require('path');",
        "const STATE = process.argv[process.argv.indexOf('--state') + 1];",
        "fs.mkdirSync(STATE, { recursive: true });",
        "fs.writeFileSync(path.join(STATE, 'started.txt'), String(process.pid));",
        "require('../../../server/app/script.js').serve({ ping: { request: {}, reply: {}, handler: function () { return { pid: process.pid, state: STATE }; } } }, {});",
      ].join('\n') + '\n');
    } else fs.rmSync(path.join(dir, 'server'), { recursive: true, force: true });
    fs.writeFileSync(path.join(dir, 'helper.js'), "require('fs').writeFileSync(process.argv[2], 'ran');\n");
    fs.writeFileSync(path.join(dir, 'note.txt'), NOTE);
    fs.writeFileSync(path.join(dir, OLD_FOLDER, 'script.js'), '// the decoy\nmodule.exports = { verbs: { decoy: {} } };\n');
    fs.writeFileSync(path.join(dir, OLD_FOLDER, 'note.txt'), 'the decoy');
  }
  function scratch() {
    const root = LABH.scratchTree().root;
    const run = path.join(root, 'spirit', 'run');
    plantApp(run, NAME, true);
    plantApp(run, 'quiet', false);
    // NEITHER KIND (goal/G49.31: a server app holds server/script.js, a cgi app cgi/script.js): quiet holds neither, a face alone,
    // so switched on it starts nothing.
    // goal/G43.14: a server app the development team made intrinsic.
    plantApp(run, 'always', true, true);
    // A follower of a sender's stream, with its cache on: what it kept comes back at its start only if the module it follows has a
    // client on this node, and its translator says so by a file. The module is the one each check names (FOLLOW_MODULE). Named by
    // its own script, as a server is.
    const follow = path.join(run, 'spirit', 'app', NAME);
    fs.writeFileSync(path.join(follow, 'followerRows.js'), [
      // goal/G49.23: the store is spirit/client/script.js, required by its path through the spirit object.
      "const D = require('../../script.js').requireScript('spirit/client/script.js');",
      "D.addTranslator({ onJob: function (job) { if (job && job.app) require('fs').writeFileSync(process.env.ROW_SEEN, JSON.stringify(job.app)); } });",
    ].join('\n') + '\n');
    fs.writeFileSync(path.join(follow, 'follower.js'), [
      "require('../../script.js');",
      "const path = require('path');",
      "require('../../server/app/script.js').serve({}, { stream: { translator: 'spirit/app/" + NAME + "/followerRows.js', cache: true, module: process.env.FOLLOW_MODULE || 'a.test' } });",
    ].join('\n') + '\n');
    plantFake(run);
    return { root: root, run: run };
  }
  // A FAKE APP OUTSIDE spirit/app/ (goal/G49.19, box v13; Andy: "ALL aspects of jobs/processes identify them by the full path
  // of their branch, whereever they may be mounted, a test should actually place a fake app at spirit.fake (a copy of icon
  // perhaps) and make sure the moved folder still streams with the proper new ID"; "all publishes on the wire ... MUST stream
  // under the proper job id, which is that dot path of the spirit.<branchPath>"): spirit/zzElsewhere/zzFake/, a server with one verb, which
  // publishes one row as it starts. Named zz as every app a test plants is (moduleRules: a test asks for a file it plants by a
  // zz<Name>), so its written requires name a planted file.
  function plantFake(run) {
    // One level under spirit/ (goal/G49.38): a folder right under spirit/ holding script.js and client/script.js is a trunk branch,
    // its server/script.js loaded in the node as branch work, so an app planted there would be taken for one.
    const dir = path.join(run, 'spirit', 'zzElsewhere', 'zzFake');
    ['client', 'server'].forEach(function (d) { fs.mkdirSync(path.join(dir, d), { recursive: true }); });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧪', label: 'zzFake', intrinsic: false }));
    fs.writeFileSync(path.join(dir, 'server', 'script.js'), [
      "'use strict';",
      "require('../../../script.js');",
      "require('../../../server/app/script.js').serve({ ping: { request: {}, reply: {}, handler: function () { return { pid: process.pid }; } } }, {});",
      // Published again and again: a job keeps its last payload, and the server's own announce replaces an earlier one.
      "setInterval(function () { spirit.eventStream.publish({ fake: 'streamed' }); }, 300);",
    ].join('\n') + '\n');
    fs.writeFileSync(path.join(dir, 'script.js'), "if (typeof window !== 'undefined') window.spirit.requireScript('spirit/zzElsewhere/zzFake/client/script.js'); else require('../../script.js').requireScript('spirit/zzElsewhere/zzFake/client/script.js');\nmodule.exports = { verbs: { ping: {} } };\n");
    fs.writeFileSync(path.join(dir, 'client', 'script.js'), "module.exports = {};\n");
  }
  async function call(base, verb, args) {
    try {
      const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: asSent(verb, args) }) });
      const text = await r.text();
      return { status: r.status, text: text, body: parsed(text) };
    } catch (e) { return { status: 0, text: '', body: null }; }
  }
  async function boot(run) {
    const port = await freePort();
    const child = LABH.startNodeOn(run, port);
    const base = 'http://127.0.0.1:' + port;
    const up = await until(function () { return call(base, 'spirit.branch').then(function (r) { return r.status === 200; }); }, 60000);
    // When it first answered: a check of what the boot must NOT start waits what is left of its time since then (goal/G49.41).
    return { child: child, base: base, up: !!up, at: Date.now() };
  }
  const sinceBoot = function (ms) { const left = N.at + ms - Date.now(); return left > 0 ? sleep(left) : Promise.resolve(); };
  // REFUSED STARTS ASKED TOGETHER (goal/G49.41: each asked, then a fixed wait for a run, one after another): the first check of a
  // group asks every start of it at once, and each check waits what is left of its wait since its own ask, then judges its own.
  const asked = {};
  const askAll = function (group) {
    Object.keys(group).forEach(function (k) { if (!asked[k]) asked[k] = { at: Date.now(), r: group[k]() }; });
  };
  const askedRan = async function (k, ms) {
    const a = asked[k];
    const r = await a.r;
    const left = a.at + ms - Date.now();
    if (left > 0) await sleep(left);
    return r;
  };
  function stop(c) { return new Promise(function (r) { if (!c || c.exitCode !== null) return r(); c.once('exit', function () { r(); }); c.kill(); setTimeout(r, 6000); }); }
  function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return false; } }
  // Every job the node holds, as spirit.job.get answers it.
  async function jobsOf(base) {
    const found = await call(base, 'spirit.job.search', { q: '' });
    const items = (found.body && found.body.items) || [];
    const keys = items.map(function (i) { return i.key; });
    return (await streamedJobs(base)).filter(function (j) { return keys.indexOf(j.id) !== -1; });
  }
  async function liveJob(base, module) {
    return (await jobsOf(base)).filter(function (j) { return j.kind === 'server' && j.module === module && (j.status === 'running' || j.status === 'pending'); })[0] || null;
  }
  async function rowOf(base, name) {
    const r = await call(base, 'spirit.app.search', { q: '' });
    const item = ((r.body && r.body.items) || []).filter(function (i) { return i.key === name; })[0];
    return item ? parsed(item.label) : null;
  }
  function pingOf(base, name) { return call(base, appId(name || NAME) + '.ping', {}); }
  function answers(r) { return r.status === 200 && !!r.body && Number(r.body.pid) > 0; }
  function upAgain(base) { return until(function () { return pingOf(base).then(answers); }, 30000); }

  // appServer-mount: appServerMount: the node starts a server from spirit/app/<name>/ (goal/G43.12).
  const live = [];
  let keptNothing = null;
  let chrome = null;
  let s = null;
  let N = { up: false, base: 'http://127.0.0.1:0' };
  let ranHelper = '', ranElsewhere = '', elsewhere = '', first = {}, job = null, before = 0;
  const state = function () { return path.join(s.run, 'spirit', 'state', 'app', NAME); };
  const nodeJson = function () { return readJson(path.join(state(), 'node.json')); };
  const started = function () { return path.join(state(), 'data', 'started.txt'); };
  const startIt = function (script, arg) { return call(N.base, 'spirit.job.create', { command: 'node', args: [script].concat(arg ? [arg] : []), type: 'red' }); };
  const refused = function (r) { return r.status >= 400 && !!r.body && r.body.ok === false; };
  const noNode = function () { return !s || !N.up; };
  test.after(async function () {
    live.forEach(function (c) { try { c.kill(); } catch (e) { /* gone */ } });
    if (chrome && chrome.kid) { try { chrome.kid.kill(); } catch (e) { /* gone */ } }
    await new Promise(function (r) { setTimeout(r, 300); });
    if (s) { try { LABH.freeTree(s); } catch (e) { /* a door still closing; the temp folder keeps it */ } }
  });

  test.run('a scratch node comes up for the throwaway app', 0.2, async function () {
    ({ answer } = SPIRIT.requireScript('spirit/peer/door/script.js'));
    ({ freePort, until, sleep, chromePage, findChrome } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js'));
    s = scratch();
    ranHelper = path.join(s.root, 'helper-ran.txt');
    ranElsewhere = path.join(s.root, 'elsewhere-ran.txt');
    elsewhere = path.join(s.root, 'other', 'spirit', 'app', NAME, NAME + '.js');
    N = await boot(s.run); live.push(N.child);
    // The follower that must get nothing back starts here, so its 6 s pass while the checks below run (goal/G49.41); it reads no node.
    keptNothing = kept('noSuchBranch', 'followerNone');
    return N.up || false;
  }, test.limit.slow, { why: 'it starts a scratch node' });
  test.run('the throwaway app is a row of the app branch', 0.2, async function () {
    return (!noNode() && !!(await rowOf(N.base, MODULE))) || false;
  }, test.limit.quick);

  // the goal box: "An app server cannot be booted until a user activates it."
  test.run('an app that is not active has no server job', 0.2, async function () {
    if (noNode()) return false;
    await sinceBoot(1500);
    return !(await liveJob(N.base, MODULE)) || false;
  }, test.limit.slow, { why: 'it waits what is left of 1.5 s since the boot for a server that must not start' });
  test.run('the script of an app that is not active did not run', 0.2, function () {
    return (!noNode() && !fs.existsSync(started())) || false;
  }, test.limit.quick);
  test.run('the verb of an app that is not active is not answered', 0.2, async function () {
    return (!noNode() && !answers(await pingOf(N.base))) || false;
  }, test.limit.quick);

  // AN INTRINSIC APP SERVER IS OFF BY DEFAULT (goal/G49.36; Andy: "I'm not so sure about intrinsic app-servers, because that is
  // also a resource (RAM) issue", "that the rule from now on", "installed, not removable, but off/inactive by default"): with
  // nothing pressed it does not run; app.active switches it on and off as any other app's.
  test.run('an intrinsic server does not run from the boot: with nothing pressed it answers nothing', 0.2, async function () {
    if (noNode()) return false;
    await sinceBoot(3000);
    return !answers(await pingOf(N.base, 'always')) || false;
  }, test.limit.slow, { why: 'it gives the boot 3 s since it answered to start a server it must not start' });
  // Its DEBUG state is the one thing written there, by the server itself (goal/G43.15); no active switch is.
  test.run('no active flag was written to the intrinsic server\'s node.json', 0.2, function () {
    if (noNode()) return false;
    return !('active' in (readJson(path.join(s.run, 'spirit', 'state', 'app', 'always', 'node.json')) || {})) || false;
  }, test.limit.quick);
  test.run('app.active true starts the intrinsic server', 0.2, async function () {
    if (noNode()) return false;
    await call(N.base, 'spirit.app.active', { key: appId('always'), active: true });
    return (await until(function () { return pingOf(N.base, 'always').then(answers); }, 30000)) || false;
  }, test.limit.slow, { why: 'it switches the server on and waits for it to answer' });
  test.run('app.active false stops the intrinsic server', 0.2, async function () {
    if (noNode()) return false;
    const alwaysPid = Number(((await pingOf(N.base, 'always')).body || {}).pid);
    if (!(alwaysPid > 0)) return false;
    await call(N.base, 'spirit.app.active', { key: appId('always'), active: false });
    // Until it is stopped, 3 s at most, not a fixed 3 s (goal/G49.41).
    const gone = function () { return pingOf(N.base, 'always').then(function (r) { return !answers(r) && !alive(alwaysPid); }); };
    await until(gone, 3000);
    return (await gone()) || false;
  }, test.limit.slow, { why: 'it switches the server off and waits up to 3 s for it to stop' });

  // goal/G43.20, the box: "spirit.job.create starts only an app's own script ... anything else is refused"; since goal/G49.32
  // it starts none: a helper and an app's server script are refused alike.
  const INACTIVE = {
    helper: function () { return startIt('spirit/app/' + NAME + '/helper.js', ranHelper); },
    main: function () { return startIt('spirit/app/' + NAME + '/server/script.js'); },
  };
  test.run('a helper of an app is refused, and does not run', 0.8, async function () {
    if (noNode()) return false;
    askAll(INACTIVE);
    const inactive = await askedRan('helper', 1500);
    return (refused(inactive) && !fs.existsSync(ranHelper)) || false;
  }, test.limit.slow, { why: 'it asks the node, then waits what is left of 1.5 s for a run' });
  test.run('its server script, server/script.js, is refused too, and does not run', 0.8, async function () {
    if (noNode()) return false;
    askAll(INACTIVE);
    const inactiveMain = await askedRan('main', 1500);
    return (refused(inactiveMain) && !fs.existsSync(started())) || false;
  }, test.limit.slow, { why: 'it asks the node, then waits what is left of 1.5 s for a run' });
  // Outside the two places: a script of the shell, a file at the top of spirit/app, the same path in another tree, and a way out by dots.
  test.run('the scripts outside the two places are planted', 0.2, function () {
    if (!s) return false;
    fs.mkdirSync(path.dirname(elsewhere), { recursive: true });
    fs.writeFileSync(elsewhere, "require('fs').writeFileSync(" + JSON.stringify(ranElsewhere) + ", 'ran');\n");
    // shell/ is gone from the tree (goal/G43.30): the planted script outside the two places makes its folder.
    fs.mkdirSync(path.join(s.run, 'shell'), { recursive: true });
    fs.writeFileSync(path.join(s.run, 'shell', 'planted.js'), "require('fs').writeFileSync(" + JSON.stringify(ranElsewhere) + ", 'ran');\n");
    fs.writeFileSync(path.join(s.run, 'spirit', 'app', 'planted.js'), "require('fs').writeFileSync(" + JSON.stringify(ranElsewhere) + ", 'ran');\n");
    return true;
  }, test.limit.quick);
  // The four share one mark, as they did one after another: a run of any of them turns all four red, the one that ran among them.
  const OUTSIDE = {
    shell: function () { return startIt('shell/planted.js'); },
    top: function () { return startIt('spirit/app/planted.js'); },
    tree: function () { return startIt(elsewhere); },
    out: function () { return startIt('spirit/app/' + NAME + '/../../../shell/planted.js'); },
  };
  const outside = async function (k) {
    if (noNode()) return false;
    askAll(OUTSIDE);
    const r = await askedRan(k, 1000);
    return (refused(r) && !fs.existsSync(ranElsewhere)) || false;
  };
  test.run('a script of the shell is refused, and does not run', 0.8, function () { return outside('shell'); }, test.limit.slow, { why: 'it asks the node, then waits what is left of 1 s for a run' });
  test.run('a file at the top of spirit/app is refused, and does not run', 0.8, function () { return outside('top'); }, test.limit.slow, { why: 'it asks the node, then waits what is left of 1 s for a run' });
  test.run('the same path in another tree is refused, and does not run', 0.8, function () { return outside('tree'); }, test.limit.slow, { why: 'it asks the node, then waits what is left of 1 s for a run' });
  test.run('a way out of an app\'s folder is refused, and does not run', 0.8, function () { return outside('out'); }, test.limit.slow, { why: 'it asks the node, then waits what is left of 1 s for a run' });

  // the box: "It starts one only if its <name>.json says node.mount true and spirit/state/<name>/node.json says active true"; since
  // goal/G49.29 an app has a server by its server/script.js: quiet, a face alone, starts nothing switched on.
  test.run('an app with no server/script.js is activated', 0.2, async function () {
    if (noNode()) return false;
    const quietOn = await call(N.base, 'spirit.app.active', { key: appId('quiet'), active: true });
    return quietOn.status === 200 || false;
  }, test.limit.quick);
  test.run('an active app with no server/script.js and no cgi/script.js has no server job', 0.2, async function () {
    if (noNode()) return false;
    await sleep(3000);
    return !(await liveJob(N.base, 'spirit.app.quiet')) || false;
  }, test.limit.slow, { why: 'it waits 3 s for a server that must not start' });
  test.run('the quiet app\'s verb is not answered', 0.2, async function () {
    return (!noNode() && !answers(await pingOf(N.base, 'quiet'))) || false;
  }, test.limit.quick);
  test.run('a script outside spirit/app is refused by name', 0.8, async function () {
    if (noNode()) return false;
    const otherPlace = await call(N.base, 'spirit.job.create', { command: 'node', args: ['shell/planted.js'], type: 'red' });
    return (otherPlace.status >= 400 && !!otherPlace.body && otherPlace.body.code === 'not-a-process') || false;
  }, test.limit.quick);

  // That a member without a grant is refused and one granted <name>.ping reaches it is apiDoor's gate: ./apiDoor.js.

  // the box: "data.js sits beside <name>.js ... and the lookups follow it": a client's cache; since goal/G49.38 a branch's client is
  // its client/script.js. A cache file names no branch (goal/G49.39): it belongs to the module the follower follows, and what the
  // follower kept comes back after a restart only when that module has a client here.
  const SENDER = 'MCowBQYDK2VwAyEAgrEcBu0FkTzmGKs+oBS+OllzvZh+d/0Rr6fO/fXD+0c=';
  // Each follower in a state folder of its own (name): the one that must get nothing waits its 6 s beside the checks (goal/G49.41).
  const kept = async function (module, name) {
    const who = name || 'follower';
    const folder = path.join(s.run, 'spirit', 'state', 'app', who, 'cache');
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
    const id = spawnSync(process.execPath, ['-e', "process.stdout.write(require('./spirit/client/script.js').nodeId(" + JSON.stringify(SENDER) + "))"], { cwd: s.run, encoding: 'utf8' }).stdout;
    fs.writeFileSync(path.join(folder, id + '.json'), JSON.stringify({ key: SENDER, run: 'r', n: 1, rows: [{ kept: module }] }));
    const seen = path.join(s.root, who + '-row-seen.json');
    fs.rmSync(seen, { force: true });
    const pipe = require(path.join(s.run, 'spirit', 'app', 'adapter', 'script.js')).pipePathFor(s.root, 'spirit/app/' + who, process.platform);
    if (POSIX) fs.mkdirSync(path.dirname(pipe), { recursive: true });
    const kid = spawn(process.execPath, [path.join('spirit', 'app', NAME, 'follower.js'), '--pipe', pipe, '--state', path.join(s.run, 'spirit', 'state', 'app', who, 'data')], { cwd: s.run, stdio: 'ignore', env: Object.assign({}, process.env, { ROW_SEEN: seen, FOLLOW_MODULE: module }) });
    live.push(kid);
    await until(function () { return Promise.resolve(fs.existsSync(seen)); }, 6000);
    await stop(kid);
    return readJson(seen);
  };
  test.run('a client gets back what it kept of a node branch', 0.2, async function () {
    if (!s) return false;
    // goal/G49.22: the contact branch is in the new shape, spirit.contact (was contact), its client spirit/contact/client/script.js.
    const keptOld = await kept('spirit.contact');
    return (!!keptOld && keptOld.kept === 'spirit.contact') || false;
  }, test.limit.quick);
  test.run('a client gets back nothing of a branch with no client here', 0.2, async function () {
    if (!s || !keptNothing) return false;
    const keptNone = await keptNothing;
    return !keptNone || false;
  }, test.limit.slow, { why: 'it waits for the follower started at the boot, which waits 6 s for a row' });
  test.run('a client gets back what it kept of the new branch', 0.2, async function () {
    if (!s) return false;
    // The new branch by its id, spirit.app.probe (goal/G49.19).
    const keptNew = await kept(MODULE);
    return (!!keptNew && keptNew.kept === MODULE) || false;
  }, test.limit.quick);

  // the box: "active in node.json starts and stops it while the node runs"
  test.run('the app is activated by the verb its element presses', 0.2, async function () {
    if (noNode()) return false;
    const on = await call(N.base, 'spirit.app.active', { key: MODULE, active: true });
    return on.status === 200 || false;
  }, test.limit.quick);
  test.run('activated, the server starts and answers its verb, with no restart of the node', 0.2, async function () {
    if (noNode()) return false;
    const up = await upAgain(N.base);
    first = (await pingOf(N.base)).body || {};
    return up || false;
  }, test.limit.quick);
  test.run('the pid the server gave is a live process', 0.2, function () {
    if (!first.pid) return false;
    return alive(Number(first.pid)) || false;
  }, test.limit.quick);

  // the box: "<name> is its branch name in the node's flat table", its branch at the top of the app folder, as
  // spirit/<branch>/ has it (goal/G43.27)
  let verbs = [];
  test.run('the node\'s api list names probe, and its branch the verb ping', 0.2, async function () {
    if (noNode()) return false;
    const got = (await call(N.base, 'spirit.branch')).body;
    const list = got && Array.isArray(got.branches) ? got.branches : null;
    const own = (await call(N.base, 'spirit.verb', { branch: MODULE, which: '' })).body;
    verbs = own && Array.isArray(own.verbs) ? own.verbs : [];
    return (!!list && list.indexOf(MODULE) !== -1 && verbs.indexOf('ping') !== -1) || false;
  }, test.limit.quick);
  test.run('its verbs are the script.js\'s at the top of the app folder, never the decoy\'s in branch/', 0.2, function () {
    return (verbs.indexOf('ping') !== -1 && verbs.indexOf('decoy') === -1) || false;
  }, test.limit.quick);
  // No FS set (goal/G43.20; Andy: "those owner only FS verbs are no longer needed, because not the api ID ... ARE the path to
  // all those files"): the app folder's files are spirit.fs's, by the path its id names.
  test.run('its branch carries no FS set', 0.2, function () {
    if (!verbs.length) return false;
    return !verbs.some(function (v) { return /^FS\./.test(v); }) || false;
  }, test.limit.quick);
  test.run('its folder is spirit/app/probe/, read through spirit.fs by that path', 0.2, async function () {
    if (noNode()) return false;
    const note = (await call(N.base, 'spirit.fs.load', { path: 'spirit/app/' + NAME + '/note.txt' })).body || {};
    return note.text === NOTE || false;
  }, test.limit.quick);

  // the box: "Its module id is spirit.app.<name>", "Jobs names it so."
  test.run('its server job has the module id spirit.app.probe', 0.2, async function () {
    if (noNode()) return false;
    job = await liveJob(N.base, MODULE);
    return !!job || false;
  }, test.limit.quick);

  // the box: "node.mount true means a server the node runs, with no arguments"; since goal/G49.29 its server/script.js says so, and
  // its manifest.json, flat, holds no kind and no operated.
  test.run('the probe app\'s manifest.json has neither kind nor operated, and its server/script.js runs', 0.2, function () {
    if (!s) return false;
    const own = readJson(path.join(s.run, 'spirit', 'app', NAME, 'manifest.json')) || {};
    return (fs.existsSync(path.join(s.run, 'spirit', 'app', NAME, 'server', 'script.js')) && !!own.label && !('kind' in own) && !('operated' in own) && !!job) || false;
  }, test.limit.quick);
  test.run('the node operates the probe server', 0.2, function () {
    return (!!job && job.data && job.data.operated === 'node') || false;
  }, test.limit.quick);

  // the box: "Its door.sock lives in spirit/state/<name>/", and its state stays in data/
  if (POSIX) {
    // Where the door lies is the requirement here, so its path is read and never connected to: a call goes through the node.
    test.run('its door is the socket pipePathFor names in the temp folder, outside its state folder', 0.2, function () {
      if (!s) return false;
      const door = doorOf(s.run, 'probe');
      return (fs.existsSync(door) && fs.statSync(door).isSocket() && !fs.existsSync(path.join(state(), 'door.sock'))) || false;
    }, test.limit.quick);
    test.run('there is no door socket in its data/ folder', 0.2, function () {
      if (!s) return false;
      return !fs.existsSync(path.join(state(), 'data', 'door.sock')) || false;
    }, test.limit.quick);
  }
  test.run('the node hands it spirit/state/app/probe/data as --state', 0.2, function () {
    if (!s) return false;
    return path.resolve(String(first.state)) === path.join(state(), 'data') || false;
  }, test.limit.quick);
  test.run('what it writes there is on disc', 0.2, function () {
    if (!s) return false;
    return fs.existsSync(started()) || false;
  }, test.limit.quick);

  // the box: "active is the one switch, with no separate running field"
  test.run('node.json says active true, and holds no running', 0.2, function () {
    if (!s) return false;
    const j1 = nodeJson() || {};
    return (j1.active === true && !('running' in j1)) || false;
  }, test.limit.quick);
  test.run('killed, the node starts it again', 0.2, async function () {
    if (noNode()) return false;
    if (!first.pid) return false;
    process.kill(Number(first.pid), 'SIGKILL');
    await until(function () { return Promise.resolve(!alive(Number(first.pid))); }, 5000);
    return (await until(function () { return pingOf(N.base).then(function (r) { return answers(r) && Number(r.body.pid) !== Number(first.pid); }); }, 30000)) || false;
  }, test.limit.slow, { why: 'it kills the server and waits for its restart' });
  test.run('active stays true in node.json through the kill and restart', 0.2, function () {
    if (!s) return false;
    const j2 = nodeJson() || {};
    return (j2.active === true && !('running' in j2)) || false;
  }, test.limit.quick);

  // goal/G43.20, the box: "A second script in an app folder is therefore never started."
  test.run('a helper of an active app is refused, and does not run', 0.8, async function () {
    if (noNode()) return false;
    const activeHelper = await startIt('spirit/app/' + NAME + '/helper.js', ranHelper);
    await sleep(1500);
    return (refused(activeHelper) && !fs.existsSync(ranHelper)) || false;
  }, test.limit.slow, { why: 'it asks the node' });

  // a page binds it by its path, and its script.js loads its client, on a page and in a process (the box: "A page changes
  // nothing. It binds a branch by its name, and the node finds the folder."; goal/G47.1: an interface requires its companion, the
  // only script that does; goal/G49.38: the companion is client/script.js)
  const onPage = function (expr) { return chrome.evaluate('Promise.resolve().then(function () { return ' + expr + '; }).then(function (v) { return JSON.stringify({ v: v }); }, function () { return \'{}\'; })').then(parsed); };
  const noPage = function () { return !chrome || !!chrome.error; };
  test.run('Chrome is here and opens the node\'s page', 0.2, async function () {
    if (noNode()) return false;
    const where = findChrome();
    if (!where) return false;
    chrome = await chromePage(where);
    if (chrome.error) return false;
    await chrome.send('Page.navigate', { url: N.base + '/' });
    return true;
  }, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
  test.run('the page has its spirit object', 0.2, async function () {
    if (noPage()) return false;
    return (await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
  }, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
  test.run('a page binds the new branch by its name, and its verb answers', 0.2, async function () {
    if (noPage()) return false;
    const pinged = await onPage("spirit.readyPromise.then(function () { return spirit.requireScript('spirit/app/" + NAME + "/script.js'); }).then(function (f) { return f.ping({}); })");
    return (!!pinged && !!pinged.v && Number(pinged.v.pid) > 0) || false;
  }, test.limit.quick);
  test.run('on a page, binding the branch by its script.js loads and runs its client/script.js', 0.2, async function () {
    if (noPage()) return false;
    const managed = await onPage("spirit.readyPromise.then(function () { return spirit.requireScript('spirit/app/" + NAME + "/script.js'); }).then(function () { return window.__appData; })");
    return (!!managed && managed.v === NAME) || false;
  }, test.limit.quick);
  // One file on the page and as the server went with the old format (goal/G49.38): the face is element/script.js, the server server/script.js.
  // The store at its place since goal/G49.23, spirit.client (no spirit.required).
  // A process requires the branch's script.js alone, and says whether its client then stands at spirit.app.<name>.client (goal/G49.23:
  // the store hands no branch out by name), and what the planted client marked.
  const inNode = function (branch) {
    const r = spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); require(" + JSON.stringify('./spirit/app/' + branch + '/script.js') + "); console.log(JSON.stringify({ stands: !!(global.spirit.app && global.spirit.app[" + JSON.stringify(branch) + "] && (global.spirit.app[" + JSON.stringify(branch) + "].client)), mark: global.__appData || '' }));"], { cwd: s.run, encoding: 'utf8', timeout: 30000 });
    return parsed(String(r.stdout || '').trim()) || {};
  };
  test.run('in a process, requiring a tree app\'s script.js loads its client', 0.2, function () {
    if (!s) return false;
    // A tree app with a script.js and a client/script.js, the first found, never named (goal/G47.4).
    const apps = path.join(RUN, 'spirit', 'app');
    const one = fs.readdirSync(apps).filter(function (a) { return a !== 'test' && a !== NAME && fs.existsSync(path.join(apps, a, 'script.js')) && fs.existsSync(path.join(apps, a, 'client', 'script.js')); })[0];
    if (!one) return false;
    return inNode(one).stands === true || false;
  }, test.limit.quick);
  test.run('in a process, requiring the new branch\'s script.js loads and runs its client', 0.2, function () {
    if (!s) return false;
    const found = inNode(NAME);
    return (found.stands === true && found.mark === NAME) || false;
  }, test.limit.quick);

  // the box: "turning "active" will NOT take the row out of the list"; and off stops it
  test.run('the app is deactivated', 0.2, async function () {
    if (noNode()) return false;
    before = Number(((await pingOf(N.base)).body || {}).pid);
    const off = await call(N.base, 'spirit.app.active', { key: MODULE, active: false });
    return off.status === 200 || false;
  }, test.limit.quick);
  test.run('deactivated, the server process stops', 0.2, async function () {
    if (noNode()) return false;
    return (await until(function () { return Promise.resolve(!alive(before)); }, 15000)) || false;
  }, test.limit.quick);
  test.run('deactivated, no server job of the app stays live', 0.2, async function () {
    if (noNode()) return false;
    return (await until(function () { return liveJob(N.base, MODULE).then(function (j) { return !j; }); }, 10000)) || false;
  }, test.limit.quick);
  test.run('deactivated, the app\'s verb is not answered', 0.2, async function () {
    return (!noNode() && !answers(await pingOf(N.base))) || false;
  }, test.limit.quick);
  test.run('deactivated, the server does not come back by itself', 0.2, async function () {
    if (noNode()) return false;
    await sleep(3000);
    return (!answers(await pingOf(N.base)) && !alive(before)) || false;
  }, test.limit.slow, { why: 'it waits 3 s for a server that must not return' });
  test.run('its row stays in the list, active false', 0.2, async function () {
    if (noNode()) return false;
    const offRow = await rowOf(N.base, MODULE);
    return (!!offRow && offRow.active === false) || false;
  }, test.limit.quick);
  test.run('node.json says active false', 0.2, function () {
    if (!s) return false;
    return (nodeJson() || {}).active === false || false;
  }, test.limit.quick);
  test.run('activated again, it starts again', 0.2, async function () {
    if (noNode()) return false;
    await call(N.base, 'spirit.app.active', { key: MODULE, active: true });
    return (await upAgain(N.base)) || false;
  }, test.limit.quick);

  // the box: "true means the node runs it now and starts it at every boot"; Andy: "that's how the node knows, at re-boot
  // time, which servers it must autostart."
  test.run('a restarted node starts it', 0.2, async function () {
    if (!s) return false;
    await stop(N.child);
    N = await boot(s.run); live.push(N.child);
    return (N.up && await upAgain(N.base)) || false;
  }, test.limit.slow, { why: 'it restarts the node and waits for the server' });
  test.run('after the node restarts, active stays true', 0.2, function () {
    if (!s) return false;
    return (nodeJson() || {}).active === true || false;
  }, test.limit.quick);
  test.run('after the node restarts, its job is there under its module id', 0.2, async function () {
    if (noNode()) return false;
    return !!(await liveJob(N.base, MODULE)) || false;
  }, test.limit.quick);
  // A power cut: nothing gets to clean up, the node and the server go at once.
  test.run('after a power cut, its door left behind, the node starts it', 0.2, async function () {
    if (!s) return false;
    const cutPid = Number(((await pingOf(N.base)).body || {}).pid);
    N.child.kill('SIGKILL');
    try { process.kill(cutPid, 'SIGKILL'); } catch (e) { /* gone with the node */ }
    await until(function () { return Promise.resolve(N.child.exitCode !== null || N.child.signalCode !== null); }, 5000);
    N = await boot(s.run); live.push(N.child);
    return (N.up && await until(function () { return pingOf(N.base).then(function (r) { return answers(r) && Number(r.body.pid) !== cutPid; }); }, 30000)) || false;
  }, test.limit.slow, { why: 'it kills and restarts the node and its server' });
  // THE FAKE APP AT spirit/zzElsewhere/zzFake/, KNOWN BY ITS PATH ALONE (goal/G49.19, box v13).
  const FAKE = 'spirit.zzElsewhere.zzFake';
  test.run('the app planted at spirit/zzElsewhere/zzFake/ is a row of the app branch under spirit.zzElsewhere.zzFake', 0.2, async function () {
    return (!noNode() && !!(await rowOf(N.base, FAKE))) || false;
  }, test.limit.quick);
  let fakeJob = null;
  test.run('app.active with the key spirit.zzElsewhere.zzFake starts its server under the job id spirit.zzElsewhere.zzFake', 0.4, async function () {
    if (noNode()) return false;
    await call(N.base, 'spirit.app.active', { key: FAKE, active: true });
    fakeJob = await until(function () { return liveJob(N.base, FAKE); }, 30000);
    return !!fakeJob || false;
  }, test.limit.slow, { why: 'it switches a server on and waits for its job' });
  test.run('its verb is answered as spirit.zzElsewhere.zzFake.ping', 0.2, async function () {
    if (noNode()) return false;
    // A server that just started answers once it listens, as the probe's checks wait for theirs (upAgain).
    return (await until(function () { return call(N.base, FAKE + '.ping', {}).then(answers); }, 30000)) || false;
  }, test.limit.quick);
  test.run('what it publishes streams under the job id spirit.zzElsewhere.zzFake', 0.2, async function () {
    if (!fakeJob) return false;
    // Read from the node's job list, as liveJob reads it, until the payload it publishes again and again is the job's.
    const heard = await until(function () { return jobsOf(N.base).then(function (all) { return all.some(function (j) { return j.id === FAKE && !!j.app && j.app.fake === 'streamed'; }); }); }, 15000);
    return !!heard || false;
  }, test.limit.slow, { why: 'it waits for the server to stream its row' });
  test.run('nothing of it goes by a name: no job spirit.app.zzFake, and spirit.job.get of zzFake finds none', 0.2, async function () {
    if (!fakeJob) return false;
    const bare = await call(N.base, 'spirit.job.get', { key: 'zzFake' });
    return (!(await liveJob(N.base, 'spirit.app.zzFake')) && !(bare.body && bare.body.job)) || false;
  }, test.limit.slow, { why: "it reads the node's jobs from its stream" });
  test.run('its switch is kept at spirit/state/zzElsewhere/zzFake/node.json', 0.2, function () {
    if (!s) return false;
    return (readJson(path.join(s.run, 'spirit', 'state', 'zzElsewhere', 'zzFake', 'node.json')) || {}).active === true || false;
  }, test.limit.quick);

  test.run('deactivated, a restarted node does not start it', 0.2, async function () {
    if (!s) return false;
    await call(N.base, 'spirit.app.active', { key: MODULE, active: false });
    await until(function () { return liveJob(N.base, MODULE).then(function (j) { return !j; }); }, 15000);
    await stop(N.child);
    fs.rmSync(started(), { force: true });
    N = await boot(s.run); live.push(N.child);
    await sleep(3000);
    const notStarted = N.up && !fs.existsSync(started()) && !(await liveJob(N.base, MODULE));
    await stop(N.child);
    return notStarted || false;
  }, test.limit.slow, { why: 'it restarts the node and waits 3 s' });
}
mountPart();

// A script's code, its comments left out.
function code(text) { return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); }

// ── job.js's app checks read the common file/folder cache (goal/G49.2) ──
// Andy: "portion to use the common file/folder cache?", "fix job.js"; G49.1's box: "job.js's manifest and api.js checks"
// move onto spirit/fs/dataset/script.js, and "each disc scan goes in the same commit that moves its client onto spirit/fs/dataset/script.js". job.js's
// code, comments left out, asks the dataset whether an app's files are there and which folders spirit/app/ holds: no
// readdirSync of spirit/app/ and no existsSync of an app's <name>.js, api.js or data.js. Its statSync stays: it is the
// watcher's own, which feeds the dataset. A manifest's or a node.json's content is no row of the cache, so those reads stay.
const JOB_CODE = (function () { try { return code(fs.readFileSync(path.join(RUN, 'spirit', 'job', 'engine', 'script.js'), 'utf8')); } catch (e) { return ''; } })();
test.run('spirit/job/engine/script.js lists no folder on disc: no readdirSync', 0.2, function () {
  return (JOB_CODE.length > 0 && !/\breaddirSync\b|\breaddir\(/.test(JOB_CODE)) || false;
}, test.limit.quick);
test.run('spirit/job/engine/script.js asks the disc for no file: no existsSync', 0.2, function () {
  return (JOB_CODE.length > 0 && !/\bexistsSync\b/.test(JOB_CODE)) || false;
}, test.limit.quick);

// ── job.js keeps no file tree of its own for others (goal/G49.2; Andy: "go on the five!") ──
// G49.1's box: "Once every client reads spirit/fs/dataset/script.js, job.js's fsTreeCommands and fsTreeEntries go, and event.js,
// faceHome.js and nodeSearches.js read spirit.required.spirit.data.fs". job.js's code holds neither, and each of the three reaches the
// dataset through spirit/fs/dataset/script.js, naming neither. The two names are written in pieces, so this check does not count itself.
const TREE_NAMES = ['fsTree' + 'Commands', 'fsTree' + 'Entries'];
function codeOf(rel) { try { return code(fs.readFileSync(path.join(RUN, rel), 'utf8')); } catch (e) { return ''; } }
test.run('spirit/job/engine/script.js holds neither of its old tree reads', 0.2, function () {
  const c = codeOf('spirit/job/engine/script.js');
  return (c.length > 0 && TREE_NAMES.every(function (n) { return c.indexOf(n) === -1; })) || false;
}, test.limit.quick);
// One plain title each (titleRules: "every title is one plain string, nothing built into it").
function readsDataset(rel) {
  const c = codeOf(rel);
  return (c.length > 0 && /require(?:Script)?\(\s*['"][^'"]*spirit\/fs\/dataset\/script\.js['"]\s*\)/.test(c) && TREE_NAMES.every(function (n) { return c.indexOf(n) === -1; })) || false;
}
test.run('spirit/eventEngine/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/eventEngine/script.js'); }, test.limit.quick);
test.run('spirit/contact/faceHome/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/contact/faceHome/script.js'); }, test.limit.quick);
test.run('spirit/nodeSearches/script.js reads the tree through spirit/fs/dataset/script.js, not through job.js', 0.2, function () { return readsDataset('spirit/nodeSearches/script.js'); }, test.limit.quick);
test.after(async function () { await reapMarked(); });
