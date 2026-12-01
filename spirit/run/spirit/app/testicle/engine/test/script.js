'use strict';
const SPIRIT = require('../../../../script.js');

// spirit/run/spirit/app/testicle/engine/test/script.js
// The tests of spirit/app/testicle/engine/script.js, testicle's engine, and of no other module (spec: ./script.md), judged through
// the verbs testicle's server serves for it (goal/G49.36: script, suite and testicle, each op get, set or search; run, busy and
// preferences). What the server itself adds is ../../server/test/script.js's.
//
// FAKE INPUTS, NO REAL RUNS (goal/G49.41; Andy: "why the fuck can it not be done with 3 scripts?? a browser one a node one and
// \"none\" one??????", "testing testicle is not about using fucking real tests. use 3 tests that are flaky and see how testicle
// manages the fucking results", "you can have one test flaking in a timeout of 1 second", "GO!!!!!!!!!!!!"). It judges testicle's
// own bookkeeping only: a change flags its rows, the queue picks the right suite next, a result lands on the right row, a hang is
// cut off, a deleted file's rows go, the search answers what the table holds.
//
// A real node on a scratch tree, testicle on in debug mode (box v143), so its scope is spirit/app/testicle/ and, since goal/G49.41
// (cw's 3c10aa123), its classifier and general tests are stand-ins this test plants under the scope's temp/, every limit a second.
// Planted: three fake scripts, each with its own fake test; the fake classifier; the three fake general tests. Every fake reads,
// as it starts, what to report from one control file outside the tree (CTRL), and logs its start and end to another (runlog.txt),
// so a fake is written once and never changed: the test only says what it reports next.

const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const RUN = path.resolve(__dirname, '../../../../..');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { freePort, until, sleep } = LABH;

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

// ── THE FAKES ──
// The three scripts (Andy: "a browser one a node one and \"none\" one"): none is temp/spirit/script.js, the module the general
// stand-ins at temp/spirit/test/ stand beside, so their -sibling- reach is temp/spirit/ and the three are in it.
const T = 'spirit/app/testicle/temp/spirit/';
const NONE = T + 'script.js', NONES = T + 'test/script.js';
const BR = T + 'browser/script.js', BRS = T + 'browser/test/script.js';
const ND = T + 'node/script.js', NDS = T + 'node/test/script.js';
const THREE = [NONE, BR, ND];
const OWN = {}; OWN[NONE] = NONES; OWN[BR] = BRS; OWN[ND] = NDS;
// The stand-ins (cw, goal/G49.41: "the classifier stand-in at spirit/app/testicle/temp/spirit/testicle/scriptClassify/script.js;
// the general tests the stand-ins at spirit/app/testicle/temp/spirit/test/script-sibling-general.js, -node.js and -browser.js").
const CLS = 'spirit/app/testicle/temp/spirit/testicle/scriptClassify/script.js';
const GEN = T + 'test/script-sibling-general.js', GNODE = T + 'test/script-sibling-node.js', GBR = T + 'test/script-sibling-browser.js';
const GENERALS = [GEN, GNODE, GBR];
// The tree's own three, never run in debug mode (cw: "the three in the tree are now its own suites and never run").
const TREE_GENERALS = ['spirit/app/testicle/test/script-sibling-general.js', 'spirit/app/testicle/test/script-sibling-node.js', 'spirit/app/testicle/test/script-sibling-browser.js'];
const CLASSIFYABLE = 'it loads, so it can be classified';

// What every fake shares, baked in as absolute paths of the scratch tree when it is planted.
const head = function (paths) {
  return "'use strict';\nconst fs = require('fs');\n" +
    'const test = require(' + JSON.stringify(paths.reporter) + ');\n' +
    'const CTRL = ' + JSON.stringify(paths.ctrl) + ', LOG = ' + JSON.stringify(paths.log) + ';\n' +
    'const ME = ' + JSON.stringify(paths.me) + ';\n' +
    "const C = (function () { try { return JSON.parse(fs.readFileSync(CTRL, 'utf8'))[ME] || {}; } catch (e) { return {}; } }());\n" +
    "const given = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; });\n" +
    "function log(ev, more) { fs.appendFileSync(LOG, JSON.stringify(Object.assign({ suite: ME, ev: ev, at: Date.now(), pid: process.pid, given: given }, more || {})) + '\\n'); }\n" +
    "log('start');\ntest.after(function () { log('end'); });\n" +
    // green, red, hang (never answers: cut at its 1 s limit) or slow (green after ms).
    "function body(t) { return function () { if (t.outcome === 'hang') return new Promise(function () {}); if (t.outcome === 'slow') return new Promise(function (r) { setTimeout(function () { r(true); }, t.ms || 300); }); return t.outcome !== 'red'; }; }\n";
};
// A fake own test: its tests as the control says, one green by default; crash ends it before any report; orphan leaves a
// detached process behind.
const OWN_FAKE = function (paths, name) {
  return head(paths) +
    "if (C.crash) process.exit(1);\n" +
    "if (C.orphan) { const k = require('child_process').spawn(process.execPath, ['-e', 'setTimeout(function () {}, 30000)'], { detached: true, stdio: 'ignore' }); k.unref(); log('orphan', { orphan: k.pid }); }\n" +
    "(C.tests || [{ title: " + JSON.stringify(name + ' answers') + ", outcome: 'green' }]).forEach(function (t) { test.run(t.title, t.severity || 0.5, body(t), test.limit.quick); });\n";
};
// A fake general test: per script handed, its tests as the control says, one green by default.
const GENERAL_FAKE = function (paths, kind) {
  return head(paths) +
    "given.forEach(function (rel) { (C.tests || [{ title: " + JSON.stringify(kind + ' judges it') + ", outcome: 'green' }]).forEach(function (t) { test.run(t.title, t.severity || 0.5, body(t), test.limit.quick, { script: rel }); }); });\n";
};
// The fake classifier (cw: "for each script it is handed: one check titled exactly it loads, so it can be classified, severity 0.8,
// with the script as its script; before it passes, testicle's script verb, op set, with script, browserOnly and nodeOnly"): the
// browser one browser only, the node one node only, any other neither; one the control names unclassifyable fails.
const CLASSIFIER_FAKE = function (paths) {
  return head(paths) +
    'const spirit = require(' + JSON.stringify(paths.spirit) + ');\n' +
    "function classOf(rel) { return /\\/browser\\/script\\.js$/.test(rel) ? { browserOnly: true, nodeOnly: false } : /\\/node\\/script\\.js$/.test(rel) ? { browserOnly: false, nodeOnly: true } : { browserOnly: false, nodeOnly: false }; }\n" +
    "given.forEach(function (rel) { test.run(" + JSON.stringify(CLASSIFYABLE) + ", 0.8, async function () {\n" +
    "  if ((C.unclassifyable || []).indexOf(rel) !== -1) return false;\n" +
    "  const f = await Promise.resolve(spirit.requireScript('spirit/app/testicle/script.js'));\n" +
    "  await f.script(Object.assign({ op: 'set', script: rel }, classOf(rel)));\n" +
    "  return true;\n" +
    "}, test.limit.quick, { script: rel }); });\n";
};

// ── THE SCRATCH NODE ──
let s = null, N = null, DB = '', CTRL = '', LOG = '';
const live = [];
const up = function () { return !!(N && N.up); };
const abs = function (rel) { return path.join(s.run, rel); };
const put = function (rel, text) { fs.mkdirSync(path.dirname(abs(rel)), { recursive: true }); fs.writeFileSync(abs(rel), text); };
const touch = function (rel) { fs.appendFileSync(abs(rel), '// changed ' + Date.now() + '\n'); };
function scratch() {
  const root = LABH.scratchTree().root;
  const run = path.join(root, 'spirit', 'run');
  s = { root: root, run: run };
  CTRL = path.join(root, 'ctrl.json'); LOG = path.join(root, 'runlog.txt');
  const paths = function (me) { return { reporter: path.join(run, 'spirit', 'testicle', 'testReport', 'script.js'), spirit: path.join(run, 'spirit', 'script.js'), ctrl: CTRL, log: LOG, me: me }; };
  THREE.forEach(function (f) { put(f, "'use strict';\n// " + f + '\n'); put(OWN[f], OWN_FAKE(paths(OWN[f]), path.posix.basename(path.posix.dirname(f)))); });
  put(CLS, CLASSIFIER_FAKE(paths(CLS)));
  put(GEN, GENERAL_FAKE(paths(GEN), 'general')); put(GNODE, GENERAL_FAKE(paths(GNODE), 'node')); put(GBR, GENERAL_FAKE(paths(GBR), 'browser'));
  // testicle turned on there, in debug mode (box v143: "set only by ./test/testicle.js (a preference it writes on its scratch node,
  // no verb)"); interactive, the default, judged first.
  const on = path.join(run, 'spirit', 'state', 'app', 'testicle');
  fs.mkdirSync(path.join(on, 'data'), { recursive: true });
  fs.writeFileSync(path.join(on, 'node.json'), JSON.stringify({ active: true }));
  fs.writeFileSync(path.join(on, 'data', 'preferences.json'), JSON.stringify({ debug: true }));
  DB = path.join(on, 'data', 'testicle.db');
}
// What each fake reports next; a fake reads it as it starts.
let ctrl = {};
const say = function (suite, what) { ctrl[suite] = what; fs.writeFileSync(CTRL, JSON.stringify(ctrl)); };
const runlog = function () { try { return fs.readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map(parsed).filter(Boolean); } catch (e) { return []; } };
const starts = function (from) { return runlog().slice(from || 0).filter(function (l) { return l.ev === 'start'; }); };

// A verb is called by the app's id (goal/G49.19).
async function call(verb, args) {
  try {
    const r = await fetch(N.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
}
const table = function (verb, op, args) { return call('spirit.app.testicle.' + verb, Object.assign({ op: op }, args || {})); };
const press = function (script, suite) { return call('spirit.app.testicle.run', { script: script, suite: suite }); };
const items = function (r) { return ((r.body && r.body.items) || []).map(function (i) { return parsed(i.label) || {}; }); };
async function boot() {
  const port = await freePort();
  const err = fs.openSync(path.join(s.root, 'node.err'), 'a');
  const child = LABH.startNodeOn(s.run, port, { stdio: ['ignore', 'ignore', err] });
  N = { child: child, base: 'http://127.0.0.1:' + port, up: false };
  // Up means testicle answers, not only the node.
  N.up = !!(await until(function () { return call('api').then(function (r) { return r.status === 200; }); }, 60000) &&
    await until(function () { return call('spirit.app.testicle.preferences', {}).then(function (r) { return r.status === 200; }); }, 60000));
  return N.up;
}
function stop(c) { return new Promise(function (r) { if (!c || c.exitCode !== null || c.signalCode !== null) return r(); c.once('exit', function () { r(); }); c.kill(); setTimeout(r, 6000); }); }
// IDLE: busy false twice, a second and a half apart, so a gap between two jobs is not taken for idle.
const notBusy = function () { return call('spirit.app.testicle.busy', {}).then(function (r) { return r.status === 200 && (r.body === false || (!!r.body && r.body.busy === false)); }); };
const idle = function (ms) { return until(function () { return notBusy().then(function (a) { return a ? sleep(1500).then(notBusy) : false; }); }, ms || 30000); };

// THE TABLES, read as they stand. Every read waits for a write (timeout): the engine keeps a rollback journal, and a read opened
// while it writes is refused "database is locked" at once (goal/G49.41: a check read red so in two WSL runs of three).
function db() { return new DatabaseSync(DB, { readOnly: true, timeout: 5000 }); }
function tables() {
  let d = null;
  try { d = db(); return { script: d.prepare('SELECT * FROM script').all(), suite: d.prepare('SELECT * FROM suite').all(), test: d.prepare('SELECT * FROM testicle').all() }; }
  catch (e) { return { script: [], suite: [], test: [] }; } finally { try { if (d) d.close(); } catch (e) { /* closed */ } }
}
const yes = function (v) { return v === 1 || v === true || v === '1'; };
const scriptRow = function (t, name) { return t.script.filter(function (r) { return r.name === name; })[0] || null; };
const suiteRow = function (t, name, suite) { return t.suite.filter(function (r) { return r.script === name && r.suite === suite; })[0] || null; };
const suitesOf = function (t, name) { return t.suite.filter(function (r) { return r.script === name && !yes(r.deleted); }).map(function (r) { return r.suite; }).sort(); };
const rowsOf = function (t, script, suite, title) { return t.test.filter(function (r) { return r.script === script && r.suite === suite && r.test === title; }); };
const current = function (t, script, suite, title) { return rowsOf(t, script, suite, title).filter(function (r) { return yes(r.current); })[0] || null; };
const ownStarts = function (from) { return starts(from).filter(function (l) { return [NONES, BRS, NDS].indexOf(l.suite) !== -1; }); };
const sameSet = function (a, b) { return JSON.stringify((a || []).slice().sort()) === JSON.stringify((b || []).slice().sort()); };

test.after(async function () {
  for (const k of live) await stop(k);
  try { if (s) { fs.rmSync(CTRL, { force: true }); fs.rmSync(LOG, { force: true }); LABH.freeTree(s); } } catch (e) { /* scratch */ }
});

test.run('a scratch node comes up, testicle on in debug mode', 0.2, async function () {
  scratch();
  const ok = await boot(); live.push(N.child);
  return ok || false;
}, test.limit.slow, { why: 'it starts a scratch node' });

// ── A START, INTERACTIVE, NOTHING PRESSED (box v79, 2: interactive the default; Andy: "wsl, make double sure you catch this with a
// test."): the start classifies, and nothing else runs.
test.run('interactive is the default: preferences answers interactive true', 0.4, async function () {
  if (!up()) return false;
  const r = await call('spirit.app.testicle.preferences', {});
  return (r.status === 200 && !!r.body && r.body.interactive === true) || false;
}, test.limit.quick);
let classified = false;
test.run('at the start the three are classified: browser browser only, node node only, none neither', 0.8, async function () {
  if (!up()) return false;
  classified = !!(await until(function () {
    const t = tables();
    return Promise.resolve(THREE.every(function (f) { const r = scriptRow(t, f); return !!r && !yes(r.reClassify); }));
  }, 20000));
  const t = tables();
  const k = function (f) { const r = scriptRow(t, f) || {}; return [yes(r.browserOnly), yes(r.nodeOnly)].join(); };
  return (classified && k(BR) === 'true,false' && k(ND) === 'false,true' && k(NONE) === 'false,false') || false;
}, test.limit.slow, { why: 'it waits for the start to classify' });
// SHOWN ONLY WHERE THEY APPLY (Andy: "MAKE SURE SUITES DON'T SHOW UP WHEN THEY'RE NO APPLICATBLE TO A SCRIPT"): the -node test
// for what runs on the node, the -browser test for what runs in a page.
test.run('each fake has its own test, the classifier and the general test; -node only where it runs on the node, -browser only in a page', 0.8, function () {
  if (!classified) return false;
  const t = tables();
  const base = function (f) { return [OWN[f], CLS, GEN]; };
  return (sameSet(suitesOf(t, NONE), base(NONE).concat([GNODE, GBR])) && sameSet(suitesOf(t, BR), base(BR).concat([GBR])) &&
    sameSet(suitesOf(t, ND), base(ND).concat([GNODE]))) || false;
}, test.limit.quick);
test.run('interactive, nothing pressed: no fake test runs, only the classifier', 0.8, async function () {
  if (!classified) return false;
  await idle(15000);
  return (starts().every(function (l) { return l.suite === CLS; }) && starts().length > 0) || false;
}, test.limit.slow, { why: 'it waits for testicle to come to rest' });
// "Any change in files is reflected in the database 1 second after it occurs; the tests ensure it" (goal/G47.1, the box).
test.run('a change shows one second later: the script row has the new bytes, its suites flagged needs running', 0.8, async function () {
  if (!classified) return false;
  const was = scriptRow(tables(), NONE);
  touch(NONE);
  await sleep(1000);
  const t = tables();
  const now = scriptRow(t, NONE);
  return (!!was && !!now && now.hash !== was.hash && [NONES, GEN].every(function (x) { const r = suiteRow(t, NONE, x); return !!r && yes(r.test); })) || false;
}, test.limit.slow, { why: 'it waits the one second the box gives' });

// ── AUTO: EVERY OWED SUITE RUNS, IN ORDER ──
// The browser fake's own test red from its first run; none's slow, so it is timed slow.
let autoFrom = 0, rested = false;
test.run('set to auto, preferences answers interactive false, and every owed fake runs until testicle rests', 0.8, async function () {
  if (!classified) return false;
  say(BRS, { tests: [{ title: 'browser answers', outcome: 'red' }] });
  say(NONES, { tests: [{ title: 'script answers', outcome: 'slow', ms: 400 }] });
  autoFrom = runlog().length;
  const r = await call('spirit.app.testicle.preferences', { interactive: false });
  await until(function () { return Promise.resolve(ownStarts(autoFrom).length >= 3); }, 20000);
  rested = !!(await idle(30000));
  return (r.status === 200 && !!r.body && r.body.interactive === false && rested) || false;
}, test.limit.slow, { why: 'it waits for every owed fake to run' });
// EVERY GENERAL TEST TAKES A LIST (box v94, 2): one run handed all it judges, never one run per script.
test.run('the -general fake runs once, handed all three', 0.6, function () {
  if (!rested) return false;
  const g = starts(autoFrom).filter(function (l) { return l.suite === GEN; });
  return (g.length === 1 && THREE.every(function (f) { return g[0].given.indexOf(f) !== -1; })) || false;
}, test.limit.quick);
test.run('-node is handed node and none, never browser; -browser browser and none, never node', 0.6, function () {
  if (!rested) return false;
  const one = function (suite) { const g = starts(autoFrom).filter(function (l) { return l.suite === suite; }); return g.length === 1 ? g[0].given : null; };
  return (sameSet(one(GNODE), [ND, NONE]) && sameSet(one(GBR), [BR, NONE])) || false;
}, test.limit.quick);
test.run('the general tests run before the own tests', 0.6, function () {
  if (!rested) return false;
  const all = starts(autoFrom);
  const lastGeneral = Math.max.apply(null, all.map(function (l, i) { return GENERALS.indexOf(l.suite) !== -1 ? i : -1; }));
  const firstOwn = all.findIndex(function (l) { return [NONES, BRS, NDS].indexOf(l.suite) !== -1; });
  return (lastGeneral !== -1 && firstOwn !== -1 && lastGeneral < firstOwn) || false;
}, test.limit.quick);
test.run('each result lands on its row: browser answers red, node and none green, each current', 0.8, function () {
  if (!rested) return false;
  const t = tables();
  const b = current(t, BR, BRS, 'browser answers'), n = current(t, ND, NDS, 'node answers'), o = current(t, NONE, NONES, 'script answers');
  return (!!b && !yes(b.verified) && !!n && yes(n.verified) && !!o && yes(o.verified)) || false;
}, test.limit.quick);
test.run('a general test\'s result lands under each script it was handed', 0.6, function () {
  if (!rested) return false;
  const t = tables();
  return THREE.every(function (f) { const r = current(t, f, GEN, 'general judges it'); return !!r && yes(r.verified); }) || false;
}, test.limit.quick);
test.run('a suite row says red when a test of it failed, green when all passed, and no longer needs running', 0.6, function () {
  if (!rested) return false;
  const t = tables();
  const b = suiteRow(t, BR, BRS), n = suiteRow(t, ND, NDS);
  return (!!b && b.outcome === 'red' && !yes(b.test) && !!n && n.outcome === 'green' && !yes(n.test)) || false;
}, test.limit.quick);
test.run('the time a suite took is kept on its row: none, slow, longer than node', 0.4, function () {
  if (!rested) return false;
  const t = tables();
  const o = suiteRow(t, NONE, NONES), n = suiteRow(t, ND, NDS);
  return (!!o && !!n && Number(o.ms) >= 400 && Number(o.ms) > Number(n.ms)) || false;
}, test.limit.quick);
test.run('in debug mode the tree\'s own general tests never run: no result under them', 0.6, function () {
  if (!rested) return false;
  return !tables().test.some(function (r) { return TREE_GENERALS.indexOf(r.suite) !== -1; }) || false;
}, test.limit.quick);

// ── A FLIP (goal/G47.1, the test-table cycle: "a result that flips makes a new row current, the replaced row current false") ──
let flipped = false;
test.run('pressed, the browser test now green: its red row is no longer current, a new green row is', 0.8, async function () {
  if (!rested) return false;
  const was = current(tables(), BR, BRS, 'browser answers');
  say(BRS, {});
  const r = await press(BR, BRS);
  await until(function () { const c = current(tables(), BR, BRS, 'browser answers'); return Promise.resolve(!!c && yes(c.verified)); }, 10000);
  await idle(15000);
  const t = tables();
  const now = current(t, BR, BRS, 'browser answers');
  const old = rowsOf(t, BR, BRS, 'browser answers').filter(function (x) { return !!was && x.id === was.id; })[0];
  flipped = (r.status === 200 && !!was && !!now && now.id !== was.id && yes(now.verified) && !!old && !yes(old.current));
  return flipped || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });

// ── THE ORDER OF THE QUEUE (goal/G47.1, box v128: "a change to one of the scripts holding the most severe current reds runs its
// red suites first"; goal/G48.4: "the most results as quickly as possible", greens quicker first) ──
let orderFrom = 0, ordered = false;
test.run('node made red; then all three change in one quiet second, and testicle rests again', 0.6, async function () {
  if (!flipped) return false;
  say(NDS, { tests: [{ title: 'node answers', outcome: 'red' }] });
  await press(ND, NDS);
  await until(function () { const c = current(tables(), ND, NDS, 'node answers'); return Promise.resolve(!!c && !yes(c.verified)); }, 10000);
  await idle(15000);
  orderFrom = runlog().length;
  THREE.forEach(touch);
  await until(function () { return Promise.resolve(ownStarts(orderFrom).length >= 3); }, 20000);
  ordered = !!(await idle(30000));
  return ordered || false;
}, test.limit.slow, { why: 'it waits for two rounds of runs' });
test.run('the red one\'s own test runs first, before the general tests', 0.8, function () {
  if (!ordered) return false;
  const all = starts(orderFrom).filter(function (l) { return l.suite !== CLS; });
  return (all.length > 0 && all[0].suite === NDS) || false;
}, test.limit.quick);
test.run('among the greens the quicker runs first: browser before none, the slow one', 0.6, function () {
  if (!ordered) return false;
  const own = ownStarts(orderFrom).map(function (l) { return l.suite; });
  return (own.indexOf(BRS) !== -1 && own.indexOf(NONES) !== -1 && own.indexOf(BRS) < own.indexOf(NONES)) || false;
}, test.limit.quick);

// ── A HANG FAILS AT ITS TEST'S LIMIT (Andy: "you can have one test flaking in a timeout of 1 second") ──
let hung = false;
test.run('a test that never answers is red within seconds, and testicle rests again', 0.8, async function () {
  if (!ordered) return false;
  say(NDS, { tests: [{ title: 'node hangs', outcome: 'hang' }] });
  const t0 = Date.now();
  await press(ND, NDS);
  const busy = await until(function () { return notBusy().then(function (a) { return !a; }); }, 3000);
  await until(function () { const c = current(tables(), ND, NDS, 'node hangs'); return Promise.resolve(!!c && !yes(c.verified)); }, 10000);
  const rest = await idle(15000);
  hung = !!current(tables(), ND, NDS, 'node hangs') && !!rest;
  return (hung && !!busy && Date.now() - t0 < 15000) || false;
}, test.limit.slow, { why: 'it waits for a hang to be cut' });

// ── A CRASHED RUN ERASES NOTHING; A COMPLETED ONE ERASES WHAT IT DID NOT REPORT (goal/G47.4, the box) ──
test.run('a run that crashes before reporting erases nothing: the hang stays current, the same row', 0.8, async function () {
  if (!hung) return false;
  const was = current(tables(), ND, NDS, 'node hangs');
  const from = runlog().length;
  say(NDS, { crash: true });
  await press(ND, NDS);
  await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === NDS; })); }, 10000);
  await idle(15000);
  const now = current(tables(), ND, NDS, 'node hangs');
  return (!!was && !!now && now.id === was.id) || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });
test.run('a run that completes without the hang\'s title erases it: no longer current, the new title is', 0.8, async function () {
  if (!hung) return false;
  say(NDS, {});
  await press(ND, NDS);
  await until(function () { return Promise.resolve(!!current(tables(), ND, NDS, 'node answers') && yes(current(tables(), ND, NDS, 'node answers').verified)); }, 10000);
  await idle(15000);
  const t = tables();
  return (!current(t, ND, NDS, 'node hangs') && !!current(t, ND, NDS, 'node answers')) || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });

// ── A SUITE LEAVES NO PROCESS BEHIND (goal/G47.6; Andy: "what about having reds for proccesses that are def dangling by aborted
// suites????") ──
const LEFTOVER = 'it leaves no process behind';
test.run('a run leaving a process behind is red on "it leaves no process behind", and that process is ended', 0.8, async function () {
  if (!hung) return false;
  const from = runlog().length;
  say(NDS, { orphan: true });
  await press(ND, NDS);
  const red = await until(function () { const c = current(tables(), ND, NDS, LEFTOVER); return Promise.resolve(!!c && !yes(c.verified)); }, 15000);
  const o = runlog().slice(from).filter(function (l) { return l.ev === 'orphan'; })[0];
  const gone = !!o && !!(await until(function () { try { process.kill(o.orphan, 0); return Promise.resolve(false); } catch (e) { return Promise.resolve(true); } }, 5000));
  say(NDS, {});
  await idle(15000);
  return (!!red && gone) || false;
}, test.limit.slow, { why: 'it waits for the leftover check after the run' });

// ── NOT CLASSIFYABLE (goal/G47.6, box point 1: "A crash or a hang stays a red on the script") ──
test.run('a script the classifier cannot classify is red on "it loads, so it can be classified", and its own test does not run', 0.8, async function () {
  if (!hung) return false;
  say(CLS, { unclassifyable: [BR] });
  const from = runlog().length;
  touch(BR);
  const red = await until(function () { const c = current(tables(), BR, CLS, CLASSIFYABLE); return Promise.resolve(!!c && !yes(c.verified)); }, 15000);
  await idle(15000);
  const ran = starts(from).some(function (l) { return l.suite === BRS; });
  say(CLS, {});
  return (!!red && !ran) || false;
}, test.limit.slow, { why: 'it waits for a classifying run' });

// ── THE SEARCH ANSWERS WHAT THE TABLE HOLDS (goal/G49.8, Andy's search reds) ──
test.run('testicle search, result red, answers current reds only, the red set through the verb among them', 0.6, async function () {
  if (!up()) return false;
  await table('testicle', 'set', { script: NONE, suite: NONES, test: 'none is searched', verified: false, severity: 0.9 });
  const rows = items(await table('testicle', 'search', { result: 'red', text: '' }));
  return (rows.length > 0 && rows.every(function (r) { return !yes(r.verified) && r.current !== 0 && r.current !== false; }) &&
    rows.some(function (r) { return r.script === NONE && r.suite === NONES && r.test === 'none is searched'; })) || false;
}, test.limit.quick);
test.run('testicle search of one script and suite answers its rows', 0.6, async function () {
  if (!up()) return false;
  const rows = items(await table('testicle', 'search', { script: ND, suite: NDS, text: '' }));
  return (rows.length > 0 && rows.every(function (r) { return r.script === ND && r.suite === NDS; }) && rows.some(function (r) { return r.test === 'node answers'; })) || false;
}, test.limit.quick);
test.run('script get answers the row; of a script that is not there, the error "no such file"', 0.6, async function () {
  if (!up()) return false;
  const a = await table('script', 'get', { script: ND });
  const b = await table('script', 'get', { script: T + 'nothere/script.js' });
  return (a.status === 200 && !!a.body && (a.body.name === ND || a.body.script === ND || JSON.stringify(a.body).indexOf(ND) !== -1) && b.status >= 400 && /no such file|no-such-file/.test(b.text)) || false;
}, test.limit.quick);
test.run('a search with a result that is neither red nor green is refused', 0.4, async function () {
  if (!up()) return false;
  const r = await table('testicle', 'search', { result: 'blue', text: '' });
  return r.status >= 400 || false;
}, test.limit.quick);

// ── testicle.hold: a red held by the one fixing it (goal/G49.7, box v6; Andy: "green from me. verb approved. GO!") ──
// The box: "script, suite or test missing: an error"; "no current red row for that key: an error"; "without holder, it asks";
// "with holder, it holds; holder must be the asker's own ID, else an error"; "ownership expires after one hour".
// A red of its own, set through the verb (testicle set, verified false), so the holds stand on no earlier check.
const HOLD_RED = { script: NONE, suite: NONES, test: 'none is held' };
const refusedByHold = function (r) { return r.status >= 400 && !(r.body && /no-such-verb|no-interface/.test(String(r.body.code || ''))) && !/no verb/.test(r.text); };
const answers = function (r, v) { return r.body === v || (!!r.body && typeof r.body === 'object' && r.body.holder === v) || r.text === JSON.stringify(v); };
const heldRow = function () { let d = null; try { d = db(); return d.prepare('SELECT heldBy, heldSince FROM testicle WHERE current = 1 AND script = ? AND suite = ? AND test = ?').get(HOLD_RED.script, HOLD_RED.suite, HOLD_RED.test) || null; } catch (e) { return null; } finally { try { if (d) d.close(); } catch (e) { /* closed */ } } };
const HOLD = {};
test.run('a hold without a test is refused; of a green test, refused', 0.4, async function () {
  if (!up()) return false;
  await table('testicle', 'set', Object.assign({ verified: false, severity: 0.5 }, HOLD_RED));
  await table('testicle', 'set', { script: NONE, suite: NONES, test: 'none is green', verified: true, severity: 0.5 });
  const a = await table('testicle', 'set', { script: NONE, suite: NONES });
  const b = await table('testicle', 'set', { script: NONE, suite: NONES, test: 'none is green' });
  return (refusedByHold(a) && refusedByHold(b)) || false;
}, test.limit.quick);
test.run('a red nobody holds, asked without holder, answers ""; a holder not the asker is refused', 0.6, async function () {
  if (!up()) return false;
  const a = await table('testicle', 'set', HOLD_RED);
  const b = await table('testicle', 'set', Object.assign({ holder: 'MCowBQYDK2VwAyEAnotTheAsker' }, HOLD_RED));
  return (a.status === 200 && answers(a, '') && refusedByHold(b)) || false;
}, test.limit.quick);
test.run('the asker\'s own key holds it, with its time; holding again is refused; asking without holder releases it', 0.8, async function () {
  if (!up()) return false;
  const card = await call('spirit.card', {});
  HOLD.me = card.body && card.body.publicKey;
  if (!HOLD.me) return false;
  const before = Date.now();
  const a = await table('testicle', 'set', Object.assign({ holder: HOLD.me }, HOLD_RED));
  const held = heldRow();
  const b = await table('testicle', 'set', Object.assign({ holder: HOLD.me }, HOLD_RED));
  const c = await table('testicle', 'set', HOLD_RED);
  const freed = heldRow();
  return (a.status === 200 && answers(a, HOLD.me) && !!held && held.heldBy === HOLD.me && Number(held.heldSince) >= before - 1000 &&
    refusedByHold(b) && c.status === 200 && answers(c, '') && !!freed && !freed.heldBy) || false;
}, test.limit.quick);
test.run('a hold older than an hour has expired: holding it again succeeds', 0.6, async function () {
  if (!up() || !HOLD.me) return false;
  if ((await table('testicle', 'set', Object.assign({ holder: HOLD.me }, HOLD_RED))).status !== 200) return false;
  // The scratch node's own database, its hold made an hour and a minute old.
  const d = new DatabaseSync(DB, { timeout: 5000 });
  try { d.prepare('UPDATE testicle SET heldSince = ? WHERE current = 1 AND script = ? AND suite = ? AND test = ?').run(Date.now() - 61 * 60000, HOLD_RED.script, HOLD_RED.suite, HOLD_RED.test); } finally { d.close(); }
  const r = await table('testicle', 'set', Object.assign({ holder: HOLD.me }, HOLD_RED));
  await table('testicle', 'set', HOLD_RED);
  return (r.status === 200 && answers(r, HOLD.me)) || false;
}, test.limit.quick);

// ── A DELETED FILE'S ROWS GO (goal/G47.1, the box: "A removed file's row is marked deleted"; "results current only under a live
// suite row") ──
test.run('the node fake deleted: one second later its row is deleted, its suite rows too', 0.8, async function () {
  if (!up()) return false;
  fs.rmSync(abs(ND), { force: true });
  await sleep(1000);
  const t = tables();
  const r = scriptRow(t, ND);
  return (!!r && yes(r.deleted) && t.suite.filter(function (x) { return x.script === ND; }).every(function (x) { return yes(x.deleted); })) || false;
}, test.limit.slow, { why: 'it waits the one second the box gives' });

// ── THE DATABASE (goal/G49.6, box v15: "index: yes"; box v18: "i opt for the new testHash field") ──
test.run('testicle.db holds an index of the testicle table on script, suite, test and id, in that order, and a testHash column', 0.4, function () {
  if (!up()) return false;
  let d = null;
  try {
    d = db();
    const idx = d.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'testicle'").all().some(function (r) {
      return d.prepare('PRAGMA index_info(' + JSON.stringify(r.name) + ')').all().map(function (c) { return c.name; }).join() === 'script,suite,test,id';
    });
    return (idx && d.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'testHash'; })) || false;
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) { /* closed */ } }
}, test.limit.quick);

// ── TESTICLE REFUSES CLIENT MODE (goal/G49.8, box v3; Andy: "yes. node:remote is a new manifest entry.") ──
test.run("testicle's manifest.json sets remote false, and its remote refuses every call with \"no remote support\"", 0.6, async function () {
  if (!up()) return false;
  let m = null;
  try { m = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'manifest.json'), 'utf8')); } catch (e) { return false; }
  const r = await call('spirit.app.testicle.remote', {});
  return (!!m && m.remote === false && r.status >= 400 && /no remote support/.test(r.text)) || false;
}, test.limit.quick);
