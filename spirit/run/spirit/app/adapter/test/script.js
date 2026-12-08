'use strict';
require('../../../script.js');

// spirit/run/spirit/app/adapter/test/script.js
// The tests of spirit/app/adapter/script.js, the node's client of its app servers, and of no other module (spec: ./script.md).
// It runs a scratch node and asks it as the owner, on loopback, as a page on that machine does (POST /spirit). The
// branch asked is a throwaway app server planted in the scratch copy, whose one verb answers a text past ANSWER_MAX.
// (No branch carries an FS set since goal/G43.20, so no server's folder is read through one.)

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
// Every node this test uses is one of lab's (goal/G47.3): its tree by scratchTree, its node by startNodeOn.
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const limits = SPIRIT.requireScript('spirit/limits/script.js');


// The runs of an app's script on the scratch node: spirit/testicle/headLessChrome/script.js's, the one watch the tests share.
const runsOf = H.appRuns;

const NAME = 'zzbig';
// The app on the wire is its id, its folder in dots (goal/G49.19).
const ID = 'spirit.app.' + NAME;
const SIZE = limits.ANSWER_MAX + 4000;

// The scratch copy: the tracked files of spirit/run, and the throwaway app, turned on as its owner turns one on.
function scratch() {
  const root = LABH.scratchTree().root;
  const run = path.join(root, 'spirit', 'run');
  const dir = path.join(run, 'spirit', 'app', NAME);
  // An app server of the one format (goal/G49.38): its manifest.json, its interface script.js, its client and its server/script.js.
  fs.mkdirSync(path.join(dir, 'server'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧪', label: NAME, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'server', 'script.js'), "'use strict';\nif (typeof window === 'undefined') {\n  require('../../../script.js');\n  const n =" + SIZE + ";\n  require('../../../server/app/script.js').serve({ big: { request: {}, reply: {}, handler: function () { return { text: Array.from({ length: n }, function (x, i) { return String.fromCharCode(97 + (i % 26)); }).join('') }; } } }, {});\n}\n");
  fs.writeFileSync(path.join(dir, 'script.js'), 'module.exports = { verbs: { big: {} } };\n');
  // Its state where spirit.statePath puts an app's, spirit/state/app/<name>/ (goal/G49.17).
  const state = path.join(run, 'spirit', 'state', 'app', NAME);
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
  // Icons, the first one-shot app (goal/G43.19), switched on too.
  fs.mkdirSync(path.join(run, 'spirit', 'state', 'app', 'icons'), { recursive: true });
  fs.writeFileSync(path.join(run, 'spirit', 'state', 'app', 'icons', 'node.json'), JSON.stringify({ active: true }));
  plantCgi(run);
  return { root: root, run: run };
}

// A NEW CGI APP WITH A VERB run (goal/G49.31, box v9, Andy's Go; Andy: "we abandon the one-shot app type. it becomes a normal cgi
// type app, where a special verb \"run\" has the above negotiated features"): its manifest.json, script.js, client/script.js and
// cgi/script.js, no server/script.js, switched on. run answers {started, pid} at once and works on, writing a mark of its pid
// after RUN_MS, then ends; ping answers {pong, pid}. The box: "run is the one verb that detaches: the process answers the call at
// once, {started}, and goes on working; the node does not end it at its answer"; "while a run goes, another run is refused at
// once, no queue; every other verb of the app is let through, each in its own short process as today"; "a run, once it has
// answered started, closes its pipe and works on without one, so the next call's process takes the app's one pipe as today".
const CGI = 'zzcgi';
const CGI_ID = 'spirit.app.' + CGI;
const RUN_MS = 4000;
function plantCgi(run) {
  const dir = path.join(run, 'spirit', 'app', CGI);
  const marks = path.join(run, 'zzcgi-marks');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.mkdirSync(marks, { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz Cgi', intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {}, ping: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');", "const fs = require('fs');", "const path = require('path');",
    'const MARKS = ' + JSON.stringify(marks) + ';',
    "spirit.requireScript('spirit/server/app/script.js').serve({",
    "  run: { request: {}, reply: { started: true, pid: 0 }, handler: function () { setTimeout(function () { fs.writeFileSync(path.join(MARKS, String(process.pid)), 'done'); process.exit(0); }, " + RUN_MS + "); return { started: true, pid: process.pid }; } },",
    "  ping: { request: {}, reply: { pong: true, pid: 0 }, handler: function () { return { pong: true, pid: process.pid }; } },",
    '}, {});', ''].join('\n'));
  const state = path.join(run, 'spirit', 'state', 'app', CGI);
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
}
const alive = function (pid) { try { process.kill(Number(pid), 0); return true; } catch (e) { return false; } };

// AN APP'S DOOR IS NAMED BY ITS PATH, A SHORT NAME ON LINUX (goal/G49.58, step 5; Andy, 2026-12-08 15:14: "agreed. with a big fat note: document at
// the script.md of where it lives"; before it the door was spirit/state/app/<name>/door.sock of goal/G49.17, a path that outgrew the 107 characters a
// Linux socket may have, in a lab tree: 129): the name is made from the checkout and the app's path, the same every time, in the machine's
// temp folder, and its length does not depend on how deep the checkout is.
const LONGAPP = 'spirit/app/cognitive/job/identifyDocStaleness';
const DEEP = '/' + 'zzDeepFolder/'.repeat(25) + 'spirit/run';
const doorOf = function (root, dir) { return SPIRIT.requireScript('spirit/app/adapter/script.js').pipePathFor(root, dir, 'linux'); };
test.run('on Linux an app\'s door path is at most 107 characters, however deep the checkout stands', 0.4, function () {
  const a = doorOf(DEEP, LONGAPP);
  const b = doorOf('/zzRoot', LONGAPP);
  return (typeof a === 'string' && DEEP.length > 200 && a.length <= 107 && typeof b === 'string' && b.length <= 107) || false;
}, test.limit.quick);
test.run('on Linux an app\'s door is the same path every time, a different one for another app and for another checkout', 0.4, function () {
  const a = doorOf('/zzRoot', LONGAPP);
  return (a === doorOf('/zzRoot', LONGAPP) && a !== doorOf('/zzRoot', 'spirit/app/desk') && a !== doorOf('/zzOther', LONGAPP)) || false;
}, test.limit.quick);
test.run('on Linux an app\'s door is not inside the checkout, but in the temp folder', 0.4, function () {
  const a = doorOf('/zzRoot', LONGAPP);
  return (typeof a === 'string' && a.indexOf('/zzRoot') !== 0 && path.resolve(a).indexOf(path.resolve(os.tmpdir())) === 0) || false;
}, test.limit.quick);
test.run('the script.md of spirit/app/adapter documents the door name, pipePathFor and the 107 characters', 0.4, function () {
  let md = ''; try { md = fs.readFileSync(path.join(RUN, 'spirit', 'app', 'adapter', 'script.md'), 'utf8'); } catch (e) { md = ''; }
  return (/pipePathFor/.test(md) && /107/.test(md) && /socket/i.test(md)) || false;
}, test.limit.quick);

// What the tests share: the scratch copy, its node and the answers later tests judge.
const W = {};
const post = function (call, args) {
  return fetch(W.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args }) })
    .then(function (r) { return r.text().then(function (t) { let body = null; try { body = JSON.parse(t); } catch (e) { /* judged as text */ } return { status: r.status, body: body, text: t }; }); },
      function () { return { status: 0, body: null, text: '' }; });
};
function noNode() { return !W.up; }

// goal/G41.28: the owner's answer on loopback comes back whole.
// The ruling cw built to: on loopback the owner's call is marked, and appClient and appServer let that one answer
// past ANSWER_MAX; every other answer stays bounded. A manager bigger than one answer then loads whole.
test.run('the scratch node and its zzbig server come up', 0.2, async function () {
  W.s = scratch();
  const port = await H.freePort();
  W.child = LABH.startNodeOn(W.s.run, port);
  W.base = 'http://127.0.0.1:' + port;
  W.up = await H.until(function () { return post(ID + '.big', {}).then(function (r) { return r.status === 200; }); }, 60000);
  return W.up || false;
}, test.limit.slow, { why: 'it starts a scratch node and waits for zzbig' });
test.after(async function () {
  try { if (W.child) W.child.kill(); } catch (e) { /* gone */ }
  await H.sleep(500);
  try { if (W.s) LABH.freeTree(W.s); } catch (e) { /* scratch */ }
});
test.run('the owner\'s big answer, larger than one answer may be, comes back whole on loopback', 0.2, async function () {
  if (noNode()) return false;
  const got = await post(ID + '.big', {});
  const back = got.body && got.body.text;
  return (got.status === 200 && typeof back === 'string' && back.length === SIZE) || false;
}, test.limit.quick);

// ── TWO KINDS OF ROW: PERMANENT AND ONE-SHOT (goal/G43.19, box v16) ──
// Andy: "there will simply be two kinds, permanent or one-shot processes.", "the node must execute
// spirit/app/<name>/<name>.js with the request, instead of routing it to a server, like a cgi-script, and that process
// lives only as long as the request." Icons is the first one-shot app; its verbs are its own api.js's.
// The box, 3: a one-shot row, the script spirit/app/<name>/<name>.js started per call; 8: the node's api asks it too.
// The node answers spirit.branch as its branch names, { branches } (goal/G49.45; goal/G49.41, Q9: "the ask when empty should only return branches with permitted verbs").
// Icons is a cgi app since goal/G49.35: its interface is its script.js (api.js before).
test.run('icons\'s interface, its script.js, names its verbs', 0.2, function () {
  if (noNode()) return false;
  let verbs = [];
  // Its verbs by name since goal/G49.42 (the one place: the loader reads each one's <verb>.json); read fresh, as the file says them.
  try { const at = require.resolve(path.join(W.s.run, 'spirit', 'app', 'icons', 'script.js')); delete require.cache[at]; const v = require(at).verbs; verbs = Array.isArray(v) ? v.slice() : []; } catch (e) { verbs = []; }
  return (verbs.length >= 1 && verbs.every(function (n) { return typeof n === 'string' && fs.existsSync(path.join(W.s.run, 'spirit', 'app', 'icons', n + '.json')); })) || false;
}, test.limit.quick);
test.run('the process list finds the permanent zzbig server running, once', 0.2, async function () {
  if (noNode()) return false;
  await H.sleep(1500);
  return runsOf(W.s.root, NAME).length === 1 || false;
}, test.limit.slow, { why: 'it waits 1.5 s, then lists the processes' });
test.run('icons is switched on and no permanent process runs its cgi script', 0.2, function () {
  if (noNode()) return false;
  return runsOf(W.s.root, 'icons').length === 0 || false;
}, test.limit.quick);
const names = function (r) { return (r && r.status === 200 && r.body && Array.isArray(r.body.branches)) ? r.body.branches : []; };
// THE LIST STARTS NO RUN (goal/G49.45, box v11: the door answers spirit.branch from disc and asks no server): a one-shot app is
// named in it without being started.
test.run('spirit.branch names icons, a one-shot app, and starts no run of its cgi script', 0.2, async function () {
  if (noNode()) return false;
  const watch = H.watchRuns(W.s.root, 'icons', { base: W.base });
  W.list = await post('spirit.branch', {});
  await H.sleep(300);
  const w = await watch.stop();
  return (names(W.list).indexOf('spirit.app.icons') !== -1 && w.seen === 0) || false;
}, test.limit.slow, { why: 'it watches the runs while the node lists its branches' });
test.run('spirit.branch names the permanent row, zzbig, beside icons', 0.2, function () {
  return names(W.list).indexOf(ID) !== -1 || false;
}, test.limit.quick);

// The box, 9: "one run per app at a time: calls to the same one-shot app wait their turn". Six calls of its own verb at once.
test.run('of six calls of icons\' icon.search asked at once, each is answered', 0.2, async function () {
  if (noNode()) return false;
  const watch = H.watchRuns(W.s.root, 'icons', { base: W.base });
  const many = await Promise.all([0, 1, 2, 3, 4, 5].map(function () { return post('spirit.app.icons.icon.search', { text: '' }); }));
  await H.sleep(300);
  W.watched = await watch.stop();
  return many.every(function (r) { return !!r && r.status === 200; }) || false;
}, test.limit.slow, { why: 'it calls the one-shot app six times at once' });
test.run('runs of icons\' cgi script were seen while the calls were answered', 0.2, function () {
  if (!W.watched) return false;
  const { seen, pids } = W.watched;
  return (seen >= 1 || pids >= 2) || false;
}, test.limit.quick);
test.run('there are never two runs of icons\' cgi script at once', 0.2, function () {
  if (!W.watched) return false;
  return W.watched.most <= 1 || false;
}, test.limit.quick);
test.run('no run of icons\' cgi script is left running after the six calls', 0.2, async function () {
  if (noNode()) return false;
  return (await H.until(function () { return Promise.resolve(runsOf(W.s.root, 'icons').length === 0); }, 3000)) || false;
}, test.limit.slow, { why: 'it waits for the icons runs to end' });

// ── THE NODE RUNS NO APP CODE; appServer CHECKS, IN THE APP'S PROCESS (goal/G43.32) ──
// Andy: "isolation, we don't want the NODE to run the validation, because we want the node kept safe from "foreign"
// code.", "so, really the appClient.js has no business running or parsing code. that must be done by the plugin. i
// don't care if it's spirit/server/app/script.js, since it'll crash with the server process and leave the node intact.", and
// "for one-shot servers, appClient launches appServer with the argument "spirit/app/<name>/name.js", then the
// appServer module "requires" that script and passes it a ready-made spirit-object with it's spirit.checkArgs already done".
// The box: "The node starts every app server, one-shot and long-running alike, as appServer.js with the app's path".
// The node runs no app code: every app server is appServer.js with the app's path, and checks in its own process.
test.run('appClient.js loads no app\'s api.js, nor any of its code', 0.2, function () {
  const own = fs.readFileSync(path.join(RUN, 'spirit', 'app', 'adapter', 'script.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  return (!/\brequire(?:Script)?\s*\([^)]*\bapi\b/.test(own) && !/\bspirit\.require(?:Script)?\s*\([^)]*api/.test(own)) || false;
}, test.limit.quick);
const cmdOf = function (pid) { try { return fs.readFileSync('/proc/' + pid + '/cmdline', 'utf8').split('\0').join(' '); } catch (e) { return ''; } };
// The process command lines are read on Linux only; elsewhere these tests are not registered, as they were not judged.
if (process.platform === 'linux') {
  test.run('the permanent zzbig runs as spirit/server/app/script.js with its path', 0.2, function () {
    if (noNode()) return false;
    const perm = runsOf(W.s.root, NAME).map(cmdOf).filter(Boolean);
    return (perm.length === 1 && /spirit[\\/]server[\\/]script\.js\s+--app\s/.test(perm[0]) && perm[0].indexOf(path.join('spirit', 'app', NAME, 'server', 'script.js')) > perm[0].indexOf('--app')) || false;
  }, test.limit.quick);
  test.run('a call that breaks icons\'s verb file, with text 42 instead of words, is refused 400', 0.2, async function () {
    if (noNode()) return false;
    // A run started for the call is a process of icons that was not there before the call (spirit.job.get no longer gives the job's pid,
    // goal/G49.52); its command line is read while it runs.
    const before = runsOf(W.s.root, 'icons').slice();
    const fresh = [];
    const seenCmd = [];
    let looking = true;
    const sampler = (async function () {
      while (looking) {
        runsOf(W.s.root, 'icons').forEach(function (p) {
          if (before.indexOf(p) === -1 && fresh.indexOf(p) === -1) fresh.push(p);
          const c = cmdOf(p);
          if (c && seenCmd.indexOf(c) === -1) seenCmd.push(c);
        });
        await H.sleep(5);
      }
    }());
    const bad = await post('spirit.app.icons.icon.search', { text: 42 });
    await H.sleep(300);
    looking = false;
    await sampler;
    W.oneShot = { before: before, fresh: fresh, seenCmd: seenCmd };
    return bad.status === 400 || false;
  }, test.limit.quick);
  test.run('that call was refused by icons\'s own run, not by the node, since a run of icons started for it', 0.2, function () {
    if (!W.oneShot) return false;
    return W.oneShot.fresh.length >= 1 || false;
  }, test.limit.quick);
  test.run('the run started for that call is spirit/server/app/script.js with icons\'s path', 0.2, function () {
    if (!W.oneShot) return false;
    const seenCmd = W.oneShot.seenCmd;
    return (seenCmd.length >= 1 && seenCmd.every(function (c) { return /spirit[\\/]server[\\/]script\.js\s+--app\s/.test(c); })) || false;
  }, test.limit.quick);
}

// ── A CGI APP'S run DETACHES (goal/G49.31) ──
const C = {};
test.run('a new cgi app\'s verb run answers started at once, with the pid of its process', 0.2, async function () {
  if (noNode()) return false;
  const t0 = Date.now();
  const r = await post(CGI_ID + '.run', {});
  C.ms = Date.now() - t0;
  C.run = r.body && r.body.pid;
  return (r.status === 200 && !!r.body && r.body.started === true && Number(C.run) > 0 && C.ms < 3000) || false;
}, test.limit.slow, { why: 'a cgi run starts a process for its call' });
test.run('the run is not ended at its answer: its process still works after it answered', 0.2, async function () {
  if (!C.run) return false;
  await H.sleep(500);
  return alive(C.run) || false;
}, test.limit.quick);
test.run('while that run goes, a second run is refused at once, well under the 12 s', 0.2, async function () {
  if (!C.run || !alive(C.run)) return false;
  const t0 = Date.now();
  const r = await post(CGI_ID + '.run', {});
  C.second = { status: r.status, ms: Date.now() - t0 };
  return (r.status >= 400 && C.second.ms < 2000 && !(r.body && r.body.started)) || false;
}, test.limit.quick);
test.run('while that run goes, another verb of the app is let through and answered', 0.2, async function () {
  if (!C.run || !alive(C.run)) return false;
  const r = await post(CGI_ID + '.ping', {});
  C.ping = r.body && r.body.pid;
  return (r.status === 200 && !!r.body && r.body.pong === true && alive(C.run)) || false;
}, test.limit.slow, { why: 'a cgi call starts a process for it' });
test.run('that other verb was answered by a process of its own: the run had let go of the app\'s pipe', 0.2, function () {
  return (!!C.ping && !!C.run && String(C.ping) !== String(C.run)) || false;
}, test.limit.quick);
test.run('that other verb\'s process ends at its answer, as every call but run does', 0.2, async function () {
  if (!C.ping) return false;
  return (await H.until(function () { return Promise.resolve(!alive(C.ping)); }, 3000)) || false;
}, test.limit.slow, { why: 'it waits up to 3 s for the process to end' });
test.run('the run finishes its work after its answer: its mark is written, then its process ends', 0.2, async function () {
  if (!C.run) return false;
  const mark = path.join(W.s.run, 'zzcgi-marks', String(C.run));
  const done = await H.until(function () { return Promise.resolve(fs.existsSync(mark) && !alive(C.run)); }, RUN_MS + 4000);
  return done || false;
}, test.limit.long, { why: 'it waits for the run to finish its RUN_MS of work' });
test.run('once the run has ended, run is taken again', 0.2, async function () {
  if (!C.run || alive(C.run)) return false;
  const r = await post(CGI_ID + '.run', {});
  return (r.status === 200 && !!r.body && r.body.started === true) || false;
}, test.limit.slow, { why: 'a cgi run starts a process for its call' });
