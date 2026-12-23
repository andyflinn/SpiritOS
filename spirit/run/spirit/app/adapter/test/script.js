'use strict';


const fs = require('fs');
const os = require('os');
const path = require('path');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const limits = SPIRIT.requireScript('spirit/limits/script.js');
const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');


const runsOf = H.appRuns;

const NAME = 'zzbig';
const ID = 'spirit.app.' + NAME;
const SIZE = limits.ANSWER_MAX + 4000;

function plant(P) {
  const A = 'spirit/app/' + NAME + '/';
  P.plant(A + 'manifest.json', JSON.stringify({ icon: '🧪', label: NAME, intrinsic: false }));
  P.plant(A + 'client/script.js', "'use strict';\nmodule.exports = {};\n");
  P.plant(A + 'server/script.js', "'use strict';\nif (typeof window === 'undefined') {\n  require('../../../script.js');\n  const n =" + SIZE + ";\n  require('../../../server/app/script.js').serve({ big: { request: {}, reply: {}, handler: function () { return { text: Array.from({ length: n }, function (x, i) { return String.fromCharCode(97 + (i % 26)); }).join('') }; } } }, {});\n}\n");
  P.plant(A + 'script.js', 'module.exports = { verbs: { big: {} } };\n');
  P.plant('spirit/state/app/' + NAME + '/node.json', JSON.stringify({ active: false }));
  P.keep('spirit/state/app/icons/node.json');
  plantCgi(P);
}

const CGI = 'zzcgi';
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const MARKS_ROUTE = 'spirit/app/adapter/test/zzcgi-marks';
let marksAt = '';
const MARKS = function () { if (!marksAt) marksAt = tempFolder(MARKS_ROUTE); return marksAt; };
const CGI_ID = 'spirit.app.' + CGI;
const RUN_MS = 900;
function plantCgi(P) {
  const A = 'spirit/app/' + CGI + '/';
  const marks = MARKS();
  P.plant(A + 'manifest.json', JSON.stringify({ icon: 'Z', label: 'Zz Cgi', intrinsic: false }));
  P.plant(A + 'script.js', "'use strict';\nmodule.exports = { verbs: { run: {}, ping: {}, linger: {} } };\n");
  P.plant(A + 'client/script.js', "'use strict';\nmodule.exports = {};\n");
  P.plant(A + 'cgi/script.js', ["'use strict';", "require('../../../script.js');", "const fs = require('fs');", "const path = require('path');",
    'const MARKS = ' + JSON.stringify(marks) + ';',
    "process.on('exit', function () { fs.writeFileSync(path.join(MARKS, 'left-' + process.pid), 'left'); });",
    "spirit.requireScript('spirit/server/app/script.js').serve({",
    "  linger: { request: {}, reply: { held: true, pid: 0 }, handler: function () { setInterval(function () {}, 1000); return { held: true, pid: process.pid }; } },",
    "  run: { request: {}, reply: { started: true, pid: 0 }, handler: function () { setTimeout(function () { fs.writeFileSync(path.join(MARKS, String(process.pid)), 'done'); process.exit(0); }, " + RUN_MS + "); return { started: true, pid: process.pid }; } },",
    "  ping: { request: {}, reply: { pong: true, pid: 0 }, handler: function () { return { pong: true, pid: process.pid }; } },",
    '}, {});', ''].join('\n'));
  P.plant('spirit/state/app/' + CGI + '/node.json', JSON.stringify({ active: false }));
}
const alive = function (pid) { try { process.kill(Number(pid), 0); return true; } catch (e) { return false; } };

const LONGAPP = 'spirit/app/testicle/cognitive/job/gaps';
const DEEP = '/' + 'zzDeepFolder/'.repeat(25) + 'spirit/run';
const doorOf = function (root, dir) { return SPIRIT.requireScript('spirit/app/adapter/script.js').pipePathFor(root, dir, 'linux'); };
test.run('a permanent app switched off is served no more, and registered again it is served', 0.6, function () {
  const C = SPIRIT.requireScript('spirit/app/adapter/script.js').createAppClient({});
  const n = 'spirit.app.zzoff';
  const taken = C.register(n, path.join(os.tmpdir(), 'zzoff.sock'));
  const off = C.serve(n, false) && C.served().indexOf(n) === -1 && C.servers().indexOf(n) === -1;
  const back = C.register(n, path.join(os.tmpdir(), 'zzoff.sock')) && C.served().indexOf(n) !== -1 && C.servers().indexOf(n) !== -1;
  return (taken && off && back) || false;
}, test.limit.quick);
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

const W = {};
const post = function (call, args) {
  return H.labCall(W.n && W.n.port, call, args);
};
function noNode() { return !W.up; }

const switchOn = function (id, on) {
  return H.until(function () { return post('spirit.app.active', { key: id, active: on }).then(function (r) { return r.status === 200; }); }, 30000);
};
const iconsActive = function () {
  try { return JSON.parse(fs.readFileSync(path.join(W.n.run, 'spirit', 'state', 'app', 'icons', 'node.json'), 'utf8')).active === true; } catch (e) { return false; }
};
test.run('the provided node, started again with zzbig and zzcgi planted in its tree, comes up with its zzbig server', 0.2, async function () {
  W.n = await H.providedNode({});
  if (!W.n.up || !W.n.run) return false;
  W.s = { root: W.n.root, run: W.n.run };
  W.base = W.n.base;
  W.iconsWas = iconsActive();
  W.P = planter(W.n.run, test);
  plant(W.P);
  const on = await test.waits(Promise.all([switchOn(ID, true), switchOn(CGI_ID, true), switchOn('spirit.app.icons', true)]));
  if (!on.every(Boolean)) return false;
  W.up = await test.waits(H.until(function () { return post(ID + '.big', {}).then(function (r) { return r.status === 200; }); }, 60000));
  return W.up || false;
}, test.limit.slow, { why: 'it plants zzbig and zzcgi in the provided node, switches them on and waits for zzbig' });
test.after(async function () {
  try { fs.rmSync(tempFolder.path(MARKS_ROUTE), { recursive: true, force: true }); } catch (e) {  }
  if (!W.P) return;
  await Promise.all([switchOn(ID, false), switchOn(CGI_ID, false)]);
  if (!W.iconsWas) await switchOn('spirit.app.icons', false);
  W.P.restore();
});
test.run('the owner\'s big answer, larger than one answer may be, comes back whole on loopback', 0.2, async function () {
  if (noNode()) return false;
  const got = await post(ID + '.big', {});
  const back = got.body && got.body.text;
  return (got.status === 200 && typeof back === 'string' && back.length === SIZE) || false;
}, test.limit.quick);

test.run('icons\'s interface, its script.js, names its verbs', 0.2, function () {
  if (noNode()) return false;
  let verbs = [];
  try { const at = require.resolve(path.join(W.s.run, 'spirit', 'app', 'icons', 'script.js')); delete require.cache[at]; const v = require(at).verbs; verbs = Array.isArray(v) ? v.slice() : []; } catch (e) { verbs = []; }
  return (verbs.length >= 1 && verbs.every(function (n) { return typeof n === 'string' && fs.existsSync(path.join(W.s.run, 'spirit', 'app', 'icons', n + '.json')); })) || false;
}, test.limit.quick);
test.run('the process list finds the permanent zzbig server running, once', 0.2, async function () {
  if (noNode()) return false;
  await H.until(function () { return Promise.resolve(runsOf(W.s.root, NAME).length >= 1); }, 5000);
  return runsOf(W.s.root, NAME).length === 1 || false;
}, test.limit.slow, { why: 'it waits for the zzbig process to show in the process list' });
test.run('icons is switched on and no permanent process runs its cgi script', 0.2, function () {
  if (noNode()) return false;
  return runsOf(W.s.root, 'icons').length === 0 || false;
}, test.limit.quick);
const names = function (r) { return (r && r.status === 200 && r.body && Array.isArray(r.body.branches)) ? r.body.branches : []; };
test.run('spirit.branch names icons, a one-shot app, and starts no run of its cgi script', 0.2, async function () {
  if (noNode()) return false;
  const watch = H.watchRuns(W.s.root, 'icons', { base: W.base });
  W.list = await post('spirit.branch', {});
  const w = await watch.stop();
  return (names(W.list).indexOf('spirit.app.icons') !== -1 && w.seen === 0) || false;
}, test.limit.slow, { why: 'it watches the runs while the node lists its branches' });
test.run('spirit.branch names the permanent row, zzbig, beside icons', 0.2, function () {
  return names(W.list).indexOf(ID) !== -1 || false;
}, test.limit.quick);

test.run('of six calls of icons\' icon.search asked at once, each is answered', 0.2, async function () {
  if (noNode()) return false;
  const watch = H.watchRuns(W.s.root, 'icons', { base: W.base });
  const many = await Promise.all([0, 1, 2, 3, 4, 5].map(function () { return post('spirit.app.icons.icon.search', { text: '' }); }));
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

test.run('appClient.js loads no app\'s api.js, nor any of its code', 0.2, function () {
  const own = fs.readFileSync(path.join(RUN, 'spirit', 'app', 'adapter', 'script.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  return (!/\brequire(?:Script)?\s*\([^)]*\bapi\b/.test(own) && !/\bspirit\.require(?:Script)?\s*\([^)]*api/.test(own)) || false;
}, test.limit.quick);
const cmdOf = function (pid) { try { return fs.readFileSync('/proc/' + pid + '/cmdline', 'utf8').split('\0').join(' '); } catch (e) { return ''; } };
if (process.platform === 'linux') {
  test.run('the permanent zzbig runs as spirit/server/app/script.js with its path', 0.2, function () {
    if (noNode()) return false;
    const perm = runsOf(W.s.root, NAME).map(cmdOf).filter(Boolean);
    return (perm.length === 1 && /spirit[\\/]server[\\/]script\.js\s+--app\s/.test(perm[0]) && perm[0].indexOf(path.join('spirit', 'app', NAME, 'server', 'script.js')) > perm[0].indexOf('--app')) || false;
  }, test.limit.quick);
  test.run('a call that breaks icons\'s verb file, with text 42 instead of words, is refused 400', 0.2, async function () {
    if (noNode()) return false;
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
    const afterBad = fresh.length;
    const good = await post('spirit.app.icons.icon.search', { text: 'zz' });
    await H.until(function () { return Promise.resolve(fresh.length >= 1 && seenCmd.length >= 1); }, 3000);
    looking = false;
    await sampler;
    W.oneShot = { before: before, fresh: fresh, seenCmd: seenCmd, afterBad: afterBad, good: good };
    return bad.status === 400 || false;
  }, test.limit.quick);
  test.run('that call was refused by the node by icons\'s verb file, with no run of icons started for it', 0.2, function () {
    if (!W.oneShot) return false;
    return (W.oneShot.afterBad === 0 && W.oneShot.good.status === 200 && W.oneShot.fresh.length >= 1) || false;
  }, test.limit.quick);
  test.run('the run started for the good call after it is spirit/server/app/script.js with icons\'s path', 0.2, function () {
    if (!W.oneShot) return false;
    const seenCmd = W.oneShot.seenCmd;
    return (seenCmd.length >= 1 && seenCmd.every(function (c) { return /spirit[\\/]server[\\/]script\.js\s+--app\s/.test(c); })) || false;
  }, test.limit.quick);
}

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
  return (alive(C.run) && !fs.existsSync(path.join(MARKS(), String(C.run)))) || false;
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
test.run('that other verb\'s process left by itself: the node did not close it at its answer', 0.6, async function () {
  if (!C.ping) return false;
  const mark = path.join(MARKS(), 'left-' + C.ping);
  return (await H.until(function () { return Promise.resolve(fs.existsSync(mark)); }, 5000)) || false;
}, test.limit.slow, { why: 'it waits for the process to leave' });
test.run('a cgi that does not leave is closed by the node in the end, and the app answers the next call', 0.6, async function () {
  if (noNode()) return false;
  const held = await post(CGI_ID + '.linger', {});
  const pid = held.body && held.body.pid;
  const next = await post(CGI_ID + '.ping', {});
  const gone = !!pid && await H.until(function () { return Promise.resolve(!alive(pid)); }, 60000);
  return (gone && next.status === 200 && !!next.body && next.body.pong === true) || false;
}, test.limit.long, { why: 'it waits out the node\'s limit for a cgi that stays' });
test.run('the run finishes its work after its answer: its mark is written, then its process ends', 0.2, async function () {
  if (!C.run) return false;
  const mark = path.join(MARKS(), String(C.run));
  const done = await H.until(function () { return Promise.resolve(fs.existsSync(mark) && !alive(C.run)); }, RUN_MS + 4000);
  return done || false;
}, test.limit.long, { why: 'it waits for the run to finish its RUN_MS of work' });
test.run('once the run has ended, run is taken again', 0.2, async function () {
  if (!C.run || alive(C.run)) return false;
  const r = await post(CGI_ID + '.run', {});
  return (r.status === 200 && !!r.body && r.body.started === true) || false;
}, test.limit.slow, { why: 'a cgi run starts a process for its call' });
