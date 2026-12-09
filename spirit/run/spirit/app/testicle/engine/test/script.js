'use strict';
const SPIRIT = require('../../../../script.js');

// spirit/run/spirit/app/testicle/engine/test/script.js
// The tests of spirit/app/testicle/engine/script.js, testicle's engine, and of no other module (spec: ./script.md), judged through
// the verbs testicle's server serves for it (goal/G49.50: one verb per action on its script, suite and testicle tables; run, busy and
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
    "function log(ev, more) { fs.appendFileSync(LOG, JSON.stringify(Object.assign({ suite: ME, ev: ev, at: Date.now(), pid: process.pid, given: given, job: !!process.env.SPIRIT_JOB_ID }, more || {})) + '\\n'); }\n" +
    // alive: the fakes started before it that logged no end and whose process is still there (a press waits for the run it stops).
    "function alive() { let ls = []; try { ls = fs.readFileSync(LOG, 'utf8').split('\\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean); } catch (e) { return []; }\n" +
    "  const ended = {}; ls.forEach(function (l) { if (l.ev === 'end') ended[l.pid] = true; });\n" +
    "  return ls.filter(function (l) { if (l.ev !== 'start' || l.pid === process.pid || ended[l.pid]) return false; try { process.kill(l.pid, 0); return true; } catch (e) { return false; } }).map(function (l) { return l.suite; }); }\n" +
    "log('start', { alive: alive() });\ntest.after(function () { log('end'); });\n" +
    // green, red, throw (an error thrown inside the test), hang (never answers: cut at its 1 s limit) or slow (green after ms; past
    // a second on the slow limit, as a test that waits on purpose says).
    "function body(t) { return function () { if (t.outcome === 'throw') throw new Error('zz thrown, as a divide by zero would'); if (t.outcome === 'hang') return new Promise(function () {}); if (t.outcome === 'slow') return new Promise(function (r) { setTimeout(function () { r(true); }, t.ms || 300); }); return t.outcome !== 'red'; }; }\n";
};
// A fake own test: its tests as the control says, one green by default; crash ends it before any report; orphan leaves a
// detached process behind.
const OWN_FAKE = function (paths, name) {
  return head(paths) +
    "if (C.crash) process.exit(1);\n" +
    "if (C.orphan) { const k = require('child_process').spawn(process.execPath, ['-e', 'setTimeout(function () {}, 30000)'], { detached: true, stdio: 'ignore' }); k.unref(); log('orphan', { orphan: k.pid }); }\n" +
    // litter: a folder left in the run folder (the run's cwd); stray: its temp folder, from the one helper, left behind.
    "if (C.litter) fs.mkdirSync(require('path').join(process.cwd(), 'zzLitter'), { recursive: true });\n" +
    // deep: a file left one folder down in the run folder, as the Chrome tool's test left spirit/zzLabProbe.js in Andy's checkout.
    "if (C.deep) fs.writeFileSync(require('path').join(process.cwd(), 'spirit', 'zzDeep.js'), 'left by a test\\n');\n" +
    "if (C.stray) require(" + JSON.stringify(paths.temp) + ").tempFolder(ME.replace(/\\.js$/, '') + '/kept');\n" +
    "(C.tests || [{ title: " + JSON.stringify(name + ' answers') + ", outcome: 'green' }]).forEach(function (t) { if (t.ms > 900) test.run(t.title, t.severity || 0.5, body(t), test.limit.slow, { why: 'it waits on purpose' }); else test.run(t.title, t.severity || 0.5, body(t), test.limit.quick); });\n" +
    // throwTop: an error thrown at its top level, after its tests are said and anything it leaves behind is made.
    "if (C.throwTop) throw new Error('zz thrown at the top level');\n";
};
// A fake general test: per script handed, its tests as the control says, one green by default.
const GENERAL_FAKE = function (paths, kind) {
  return head(paths) +
    // slowFor: a script it judges slowly, ms before its green.
    // severityFor: the severity it reports for one script handed, in place of the test's own.
    "given.forEach(function (rel) { (C.tests || [{ title: " + JSON.stringify(kind + ' judges it') + ", outcome: 'green' }]).forEach(function (t) { const slow = (C.slowFor || {})[rel]; test.run(t.title, (C.severityFor || {})[rel] || t.severity || 0.5, body(slow ? { outcome: 'slow', ms: slow } : t), slow ? test.limit.slow : test.limit.quick, slow ? { script: rel, why: 'it waits on purpose' } : { script: rel }); }); });\n";
};
// The fake classifier (cw: "for each script it is handed: one check titled exactly it loads, so it can be classified, severity 0.8,
// with the script as its script; before it passes, testicle's script.set, with script, browserOnly and nodeOnly"): the
// browser one browser only, the node one node only, any other neither; one the control names unclassifyable fails.
const CLASSIFIER_FAKE = function (paths) {
  return head(paths) +
    'const spirit = require(' + JSON.stringify(paths.spirit) + ');\n' +
    "function classOf(rel) { return /\\/browser\\/script\\.js$/.test(rel) ? { browserOnly: true, nodeOnly: false } : /\\/node\\/script\\.js$/.test(rel) ? { browserOnly: false, nodeOnly: true } : { browserOnly: false, nodeOnly: false }; }\n" +
    "given.forEach(function (rel) { test.run(" + JSON.stringify(CLASSIFYABLE) + ", 0.8, async function () {\n" +
    "  if ((C.unclassifyable || []).indexOf(rel) !== -1) return false;\n" +
    "  const f = await Promise.resolve(spirit.requireScript('spirit/app/testicle/script.js'));\n" +
    // requires: what a script's load pulled in, as the real classifier tells it (a list in JSON).
    "  const req = (C.requires || {})[rel];\n" +
    "  await f['script.set'](Object.assign({ script: rel }, classOf(rel), req ? { requires: JSON.stringify(req) } : {}));\n" +
    "  return true;\n" +
    "}, test.limit.quick, { script: rel }); });\n";
};

// THE WHOLE-TREE RUNNERS' STAND-INS (goal/G49.27, box v8): in debug mode the runners are stand-ins at their paths under the scope's
// temp/ (the engine's WHOLE_RUNNERS). Each logs its start and what it was handed, and reports one green under its own script; the
// none one's whole-tree check, over the three fakes (or each file handed), fails a fake with a file <name>.bad beside it. Planted
// only for their checks, and taken away after, so no other check meets their runs.
const RUNNERS = ['none', 'node', 'browser'].map(function (r) { return 'spirit/app/testicle/temp/spirit/testicle/run/' + r + '/script.js'; });
const WHOLE_TITLE = 'the fakes hold the whole rule';
const RUNNER_FAKE = function (paths, name, over) {
  return "'use strict';\nif (require.main === module) {\n" + head(paths) +
    'const path = require(\'path\');\nconst RUN = ' + JSON.stringify(path.dirname(path.dirname(paths.spirit))) + ';\n' +
    "test.run(" + JSON.stringify('the stand-in ' + name + ' runs') + ", 0.2, function () { return true; }, test.limit.quick);\n" +
    (over ? "const judge = function (f) { return !fs.existsSync(path.join(RUN, f) + '.bad'); };\n" +
      "if (given.length) given.forEach(function (f) { test.forScript(f, function () { test.over(" + JSON.stringify(WHOLE_TITLE) + ", 0.4, [f], judge, test.limit.quick); }); });\n" +
      "else test.over(" + JSON.stringify(WHOLE_TITLE) + ", 0.4, " + JSON.stringify(THREE) + ", judge, test.limit.quick);\n" : '') +
    "}\n";
};

// ── THE SCRATCH NODE ──
let s = null, N = null, DB = '', CTRL = '', LOG = '', PATHS = null;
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
  PATHS = function (me) { return { reporter: path.join(run, 'spirit', 'testicle', 'testReport', 'script.js'), spirit: path.join(run, 'spirit', 'script.js'), temp: path.join(run, 'spirit', 'tempFolder', 'script.js'), ctrl: CTRL, log: LOG, me: me }; };
  const paths = PATHS;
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
const ask = function (verb, args) { return call('spirit.app.testicle.' + verb, args || {}); };
// A refusal that judges something: the verb is there and refused what it was handed.
const judged = function (r) { return r.status >= 400 && !/no-such-verb|no-interface|no verb/.test(String(r.text)); };
const press = function (script, suite) { return call('spirit.app.testicle.run', { script: script, suite: suite }); };
// A list row is its key, script|suite|test|id, plus current, verified, tested and severity (goal/G49.55, Andy 10:41): the script, suite and
// test a test reads from a row come from its key, the way the list element reads them.
const rawItems = function (r) { return ((r.body && r.body.items) || []).map(function (i) { return parsed(i.label) || {}; }); };
const items = function (r) {
  return ((r.body && r.body.items) || []).map(function (i) {
    const row = parsed(i.label) || {};
    const parts = String(i.key || '').split('|');
    if (parts.length >= 4 && row.script === undefined) { row.script = parts[0]; row.suite = parts[1]; row.id = parts[parts.length - 1]; row.test = parts.slice(2, -1).join('|'); }
    return row;
  });
};
async function boot() {
  const port = await freePort();
  const err = fs.openSync(path.join(s.root, 'node.err'), 'a');
  const child = LABH.startNodeOn(s.run, port, { stdio: ['ignore', 'ignore', err] });
  N = { child: child, base: 'http://127.0.0.1:' + port, up: false };
  // Up means testicle answers, not only the node.
  N.up = !!(await until(function () { return call('spirit.branch').then(function (r) { return r.status === 200; }); }, 60000) &&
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
// WHAT THE FOUR TABLES STILL HOLD OF A FILE (Andy, 2026-12-07, goal/G49.55: "all rows referencing non-existent files must be
// auto-DELETED from all tables.... we don't keep irrelevant information."): its row in script, the suite and testicle rows under
// it, and the dependency rows naming it either way. A file gone from the tree leaves none of them.
function leftOf(name) {
  let d = null;
  try {
    d = db();
    return {
      script: d.prepare('SELECT name FROM script WHERE name = ?').all(name).length,
      suite: d.prepare('SELECT suite FROM suite WHERE script = ? OR suite = ?').all(name, name).length,
      test: d.prepare('SELECT id FROM testicle WHERE script = ? OR suite = ?').all(name, name).length,
      dependency: d.prepare('SELECT script FROM dependency WHERE script = ? OR requires = ?').all(name, name).length,
    };
  } catch (e) { return null; } finally { try { if (d) d.close(); } catch (e) { /* closed */ } }
}
const nothingLeft = function (name) { const l = leftOf(name); return !!l && !l.script && !l.suite && !l.test && !l.dependency; };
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
const W2 = {};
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
// A SUITE IS NO PART OF TESTICLE'S JOB (goal/G49.41, cw's 5274f9095: publishData's test carried testicle's job id down, and its fail
// landed on testicle's job, which stood failed with its server running on Andy's Windows node): no suite it runs is handed SPIRIT_JOB_ID.
test.run('no suite testicle runs is handed its job id, SPIRIT_JOB_ID', 0.8, function () {
  if (!rested) return false;
  const all = starts();
  return (all.length > 0 && all.every(function (l) { return l.job === false; })) || false;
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

// ── A PRESS STOPS THE RUN GOING, AND THE STOPPED RUN IS RE-ASSEMBLED (goal/G47.1, run.json: the press "stop[s] the run going
// unless it is that one"; box v130: "a run aborted (stopped or killed): the server RE-ASSEMBLES a new run at once, fresh from the
// flags as they stand: every script that reported its success is done and left out, the new run holds only the rest") ──
// The general fake judges node slowly, 2 s (inside debug mode's 3 s a script), browser, sorted first, at once. All three change;
// while the batch waits on node, none's own test is pressed, and testicle set interactive at once: in interactive the flagged rows
// wait for a press, so only the stopped run queued again behind what stopped it ("in interactive as in auto", stopJob) runs it.
let reFrom = 0, pressAt = 0, stopped = false;
const genStarts = function (from) { return starts(from).filter(function (l) { return l.suite === GEN; }); };
test.run('a press stops the general run waiting on node: it ends early, and the pressed run starts once its process is gone', 0.8, async function () {
  if (!flipped) return false;
  await idle(15000);
  const slow = {}; slow[ND] = 2000;
  say(GEN, { slowFor: slow });
  reFrom = runlog().length;
  THREE.forEach(touch);
  const batch = await until(function () { return Promise.resolve(genStarts(reFrom).some(function (l) { return l.given.length === 3; })); }, 15000);
  if (!batch) return false;
  await sleep(700);
  pressAt = runlog().length;
  const r = await press(NONE, NONES);
  await call('spirit.app.testicle.preferences', { interactive: true });
  await until(function () { return Promise.resolve(starts(pressAt).some(function (l) { return l.suite === NONES; })); }, 10000);
  const g = genStarts(reFrom)[0];
  const end = runlog().filter(function (l) { return l.ev === 'end' && l.pid === g.pid; })[0];
  const n = starts(pressAt).filter(function (l) { return l.suite === NONES; })[0];
  // Asked to stop, it runs its after and logs its end at once, long before node's 2 s; and the pressed run's start saw no
  // general run still alive.
  stopped = (r.status === 200 && !!end && end.at - g.at < 1800 && !!n && Array.isArray(n.alive) && n.alive.indexOf(GEN) === -1);
  return stopped || false;
}, test.limit.slow, { why: 'it waits for a batch to start, then presses' });
test.run('the stopped run is re-assembled from the flags, interactive too: the next general run is handed node, never browser, which reported', 0.8, async function () {
  if (!stopped) return false;
  const next = await until(function () { return Promise.resolve(genStarts(reFrom).length >= 2); }, 15000);
  await idle(20000);
  say(GEN, {});
  // Auto again, for the rest of the file; what the change left owed runs now.
  await call('spirit.app.testicle.preferences', { interactive: false });
  await idle(20000);
  const g = genStarts(reFrom)[1];
  return (!!next && !!g && g.given.indexOf(ND) !== -1 && g.given.indexOf(BR) === -1) || false;
}, test.limit.slow, { why: 'it waits for the general run again' });
test.run('browser, which reported before the stop, is done: its general suite row green, its flag cleared', 0.6, function () {
  if (!stopped) return false;
  const row = suiteRow(tables(), BR, GEN);
  return (!!row && row.outcome === 'green' && !yes(row.test)) || false;
}, test.limit.quick);

// ── A SLOW RUN, AND WHAT JUMPS IT (Andy: a fake just slow enough to be overtaken while others are pressed or changed, "the five
// seconds was a concept, not a fucking constant"; box v128:
// "a change to one of the 10 scripts holding the most severe current reds ... stops the running suite and runs that script's red
// suites first ... the stopped run goes back flagged, its results untouched, never marked green. any other change waits its turn;
// the run continues."; box v130: "a press stops the running suite and runs it first") ──
// none's own test takes 2 s (its test on the slow limit, inside debug mode's 10 s a run).
const SLOW = { tests: [{ title: 'script answers', outcome: 'slow', ms: 2000 }] };
const startOf = function (suite, from) { return starts(from).filter(function (l) { return l.suite === suite; }); };
const endOf = function (start) { return runlog().filter(function (l) { return l.ev === 'end' && l.pid === start.pid; })[0] || null; };
let slowRan = false;
test.run('during none\'s slow run a change to browser, holding no red, waits its turn: none\'s run ends whole first', 0.8, async function () {
  if (!flipped) return false;
  await idle(20000);
  say(NONES, SLOW);
  const from = runlog().length;
  await press(NONE, NONES);
  if (!(await until(function () { return Promise.resolve(startOf(NONES, from).length > 0); }, 5000))) return false;
  await sleep(300);
  touch(BR);
  await until(function () { return Promise.resolve(startOf(NONES, from).some(function (l) { return !!endOf(l); })); }, 12000);
  await idle(20000);
  const n = startOf(NONES, from)[0], e = endOf(n);
  const after = starts(from).filter(function (l) { return l.pid !== n.pid; });
  slowRan = !!e && e.at - n.at >= 1900 && after.length > 0 && after.every(function (l) { return l.at >= e.at; });
  return slowRan || false;
}, test.limit.slow, { why: 'it waits out a slow run' });
test.run('a press during none\'s slow run jumps it: none stopped, the pressed run first, none run again after, its results untouched', 0.8, async function () {
  if (!slowRan) return false;
  const was = current(tables(), NONE, NONES, 'script answers');
  const from = runlog().length;
  await press(NONE, NONES);
  if (!(await until(function () { return Promise.resolve(startOf(NONES, from).length > 0); }, 5000))) return false;
  await sleep(500);
  await press(ND, NDS);
  const jumped = await until(function () { return Promise.resolve(startOf(NDS, from).length > 0); }, 5000);
  // Read as the pressed run starts: the stopped run's result row untouched, the same row, nothing marked green.
  const mid = current(tables(), NONE, NONES, 'script answers');
  const n0 = startOf(NONES, from)[0], e0 = endOf(n0);
  const again = await until(function () { return Promise.resolve(startOf(NONES, from).length >= 2); }, 15000);
  await idle(20000);
  say(NONES, { tests: [{ title: 'script answers', outcome: 'slow', ms: 400 }] });
  const nd = startOf(NDS, from)[0];
  return (!!jumped && !!was && !!mid && mid.id === was.id && !!e0 && e0.at - n0.at < 1700 && !!nd && nd.at >= e0.at && !!again) || false;
}, test.limit.slow, { why: 'it waits out a stopped run and its re-run' });

// ── SEVERITY MAY GO DOWN (goal/G49.42, box v2; Andy, the mirror rule draft: "Severity that only rises was a mistake, because it
// prevents reprioritising a group"; cw's shape: "every report sets the row's severity to what the suite says now, on a flip too,
// never the higher of old and new"). It retires G45.1's "only if the new severity is higher". ──
const severityNow = function (title) { const c = current(tables(), ND, NDS, title); return c ? Number(c.severity) : null; };
const reported = async function (what, title, sev) {
  say(NDS, { tests: [{ title: title, outcome: what, severity: sev }] });
  const from = runlog().length;
  await press(ND, NDS);
  await until(function () { return Promise.resolve(startOf(NDS, from).some(function (l) { return !!endOf(l); })); }, 10000);
  await idle(15000);
};
let lowered = false;
test.run('a red reported again at a lower severity holds the lower one: node answers at 0.9, then at 0.3', 0.8, async function () {
  if (!slowRan) return false;
  await reported('red', 'node answers', 0.9);
  const high = severityNow('node answers');
  await reported('red', 'node answers', 0.3);
  lowered = high === 0.9 && severityNow('node answers') === 0.3;
  return lowered || false;
}, test.limit.slow, { why: 'it waits for two runs' });
test.run('a red flipping to green holds the green\'s severity, lower than the red\'s: node answers green at 0.2', 0.8, async function () {
  if (!slowRan) return false;
  await reported('red', 'node answers', 0.9);
  await reported('green', 'node answers', 0.2);
  const c = current(tables(), ND, NDS, 'node answers');
  say(NDS, {});
  return (!!c && yes(c.verified) && Number(c.severity) === 0.2) || false;
}, test.limit.slow, { why: 'it waits for two runs' });

// ── ONE SLOT PER SUITE IN THE TOP TEN (goal/G49.42, box v2; the draft: "one severe rule that is red in ten scripts still takes all
// ten. One slot per suite closes that"; cw's shape: "the current reds walked from most severe down, a red taken only when neither
// its script nor its suite is already among those taken ... a change to one of those scripts runs its red suites first, as
// today"). The general fake red on all three, none's the most severe: the general suite's one slot is none's, so browser and
// node, red in that suite alone, hold no place. ──
let generalRed = false;
test.run('the general fake red on all three, none at 0.9, browser and node at 0.6', 0.6, async function () {
  if (!slowRan) return false;
  await idle(20000);
  say(GEN, { tests: [{ title: 'general judges it', outcome: 'red' }], severityFor: (function () { const o = {}; o[NONE] = 0.9; o[BR] = 0.6; o[ND] = 0.6; return o; }()) });
  THREE.forEach(touch);
  generalRed = !!(await until(function () {
    const t = tables();
    return Promise.resolve(THREE.every(function (f) { const c = current(t, f, GEN, 'general judges it'); return !!c && !yes(c.verified); }));
  }, 20000)) && !!(await idle(30000));
  const t = tables();
  const sev = function (f) { const c = current(t, f, GEN, 'general judges it'); return c ? Number(c.severity) : null; };
  generalRed = generalRed && sev(NONE) === 0.9 && sev(BR) === 0.6 && sev(ND) === 0.6;
  return generalRed || false;
}, test.limit.slow, { why: 'it waits for the general run over all three' });
// A slow own run of one script, and a change to another during it: did the change stop the run?
const changeDuring = async function (runScript, runSuite, title, changed) {
  say(runSuite, { tests: [{ title: title, outcome: 'slow', ms: 2000 }] });
  const from = runlog().length;
  await press(runScript, runSuite);
  if (!(await until(function () { return Promise.resolve(startOf(runSuite, from).length > 0); }, 5000))) return null;
  await sleep(300);
  touch(changed);
  await until(function () { return Promise.resolve(startOf(runSuite, from).some(function (l) { return !!endOf(l); })); }, 12000);
  await idle(20000);
  const n = startOf(runSuite, from)[0], e = endOf(n);
  return e ? { stopped: e.at - n.at < 1700 } : null;
};
test.run('a change to none, holding the general suite\'s slot, during browser\'s slow run stops it', 0.8, async function () {
  if (!generalRed) return false;
  const r = await changeDuring(BR, BRS, 'browser answers', NONE);
  return (!!r && r.stopped) || false;
}, test.limit.slow, { why: 'it waits out a stopped run and what follows' });
test.run('a change to browser, red only in the general suite whose slot is none\'s, during none\'s slow run waits its turn', 0.8, async function () {
  if (!generalRed) return false;
  const r = await changeDuring(NONE, NONES, 'script answers', BR);
  // Put back as it was: the general fake green on all three again, the own tests as before.
  say(GEN, {}); say(BRS, {}); say(NONES, { tests: [{ title: 'script answers', outcome: 'slow', ms: 400 }] });
  THREE.forEach(touch);
  await until(function () { const t = tables(); return Promise.resolve(THREE.every(function (f) { const c = current(t, f, GEN, 'general judges it'); return !!c && yes(c.verified); })); }, 20000);
  await idle(30000);
  return (!!r && !r.stopped) || false;
}, test.limit.slow, { why: 'it waits out a slow run and what follows' });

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
// A RED THAT REACHED NO VERDICT SAYS SO (goal/G47.6, box point 1: "The suite table is not mended; it gains one field, reason, shown
// as the explanation of a suite's red: crashed or hung when no verdict was reached."): a test that answered false reached one.
test.run('a suite red by a test that answered false has no reason: its verdict was reached', 0.8, function () {
  if (!ordered) return false;
  const r = suiteRow(tables(), ND, NDS);
  return (!!r && r.outcome === 'red' && 'reason' in r && !r.reason) || false;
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
test.run('a suite whose test never answered within its limit is red with the reason hung', 0.8, function () {
  if (!hung) return false;
  const r = suiteRow(tables(), ND, NDS);
  return (!!r && r.outcome === 'red' && r.reason === 'hung') || false;
}, test.limit.quick);

// ── A CRASHED RUN ERASES NOTHING; A COMPLETED ONE ERASES WHAT IT DID NOT REPORT (goal/G47.4, the box) ──
test.run('a run that crashes before reporting erases nothing: the hang stays current, the same row', 0.8, async function () {
  if (!hung) return false;
  const was = current(tables(), ND, NDS, 'node hangs');
  const from = runlog().length;
  // Flagged, not pressed: a press leaves the suite row unflagged, and a crash of an unflagged run is never judged (see the
  // finding under goal/G49.41). Its suite file touched, so the runner owes it a run.
  say(NDS, { crash: true });
  touch(NDS);
  await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === NDS; })); }, 10000);
  await idle(15000);
  const now = current(tables(), ND, NDS, 'node hangs');
  return (!!was && !!now && now.id === was.id) || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });
test.run('a suite whose run ended before it said anything is red with the reason crashed', 0.8, function () {
  if (!hung) return false;
  const r = suiteRow(tables(), ND, NDS);
  return (!!r && r.outcome === 'red' && r.reason === 'crashed') || false;
}, test.limit.quick);
test.run('a run that completes without the hang\'s title erases it: no longer current, the new title is', 0.8, async function () {
  if (!hung) return false;
  say(NDS, {});
  await press(ND, NDS);
  await until(function () { return Promise.resolve(!!current(tables(), ND, NDS, 'node answers') && yes(current(tables(), ND, NDS, 'node answers').verified)); }, 10000);
  await idle(15000);
  const t = tables();
  return (!current(t, ND, NDS, 'node hangs') && !!current(t, ND, NDS, 'node answers')) || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });

// ── A FAKE THAT THROWS (Andy: a thrown error, a divide by zero, inside a test and at the top level; cw: "a throw ends the suite red
// with reason crashed"): testicle records the red and cleans up after the crashed run. ──
test.run('a test that throws is red under its own title, and its suite red with the reason crashed', 0.8, async function () {
  if (!hung) return false;
  say(NDS, { tests: [{ title: 'node throws', outcome: 'throw' }] });
  await press(ND, NDS);
  const red = await until(function () { const c = current(tables(), ND, NDS, 'node throws'); return Promise.resolve(!!c && !yes(c.verified)); }, 10000);
  await idle(15000);
  const r = suiteRow(tables(), ND, NDS);
  return (!!red && !!r && r.outcome === 'red' && r.reason === 'crashed') || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });
test.run('a suite that throws at its top level is red with the reason crashed, and the process it started is ended', 0.8, async function () {
  if (!hung) return false;
  const from = runlog().length;
  // Flagged by its suite file, as the crash above: a pressed run that ends before it says anything is not judged.
  say(NDS, { throwTop: true, orphan: true });
  touch(NDS);
  const red = await until(function () { const r = suiteRow(tables(), ND, NDS); return Promise.resolve(!!r && r.outcome === 'red' && r.reason === 'crashed' && !yes(r.test) && starts(from).some(function (l) { return l.suite === NDS; })); }, 15000);
  const o = runlog().slice(from).filter(function (l) { return l.ev === 'orphan'; })[0];
  const gone = !!o && !!(await until(function () { try { process.kill(o.orphan, 0); return Promise.resolve(false); } catch (e) { return Promise.resolve(true); } }, 8000));
  say(NDS, {});
  await press(ND, NDS);
  await idle(15000);
  return (!!red && gone) || false;
}, test.limit.slow, { why: 'it waits for a crashed run and its leftover check' });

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

// ── THE RUN FOLDER HOLDS SPIRIT AND NOTHING ELSE; A TEST'S TEMP FOLDER IS GONE AFTER IT (goal/G47.1, the box, no pollution: "The run
// folder holds spirit and nothing else. Guard: after each suite, testicle finds nothing new in the run folder; red on the suite
// that made it"; "A temp folder is cleaned by its owner: ... a test's in its own after. Guard: after each suite, testicle finds its
// temp folder gone; red if not"; Andy: "name-space pollution is 0.7") ──
const LITTER = 'it leaves nothing new in the run folder', STRAY = 'it leaves no temp folder behind';
// The temp folder a fake left, where the scratch node's own helper keeps it, taken away.
const dropTemp = function (suite) {
  try {
    const at = require('child_process').execFileSync(process.execPath, ['-e', 'process.stdout.write(require("./spirit/tempFolder/script.js").path(' + JSON.stringify(suite.replace(/\.js$/, '')) + '))'], { cwd: s.run, encoding: 'utf8' });
    if (at) fs.rmSync(at, { recursive: true, force: true });
  } catch (e) { /* scratch */ }
};
test.run('a run leaving a folder in the run folder is red on "it leaves nothing new in the run folder", at 0.7; none, leaving nothing, green on it', 0.8, async function () {
  if (!hung) return false;
  say(NDS, { litter: true });
  await press(ND, NDS);
  const red = await until(function () { const c = current(tables(), ND, NDS, LITTER); return Promise.resolve(!!c && !yes(c.verified)); }, 10000);
  await idle(15000);
  say(NDS, {});
  fs.rmSync(path.join(s.run, 'zzLitter'), { recursive: true, force: true });
  const t = tables();
  const c = current(t, ND, NDS, LITTER), g = current(t, NONE, NONES, LITTER);
  return (!!red && !!c && Number(c.severity) === 0.7 && !!g && yes(g.verified)) || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });
// ONE FOLDER DOWN COUNTS TOO (goal/G49.41; Andy: "why the fuck is shit STILL planted in my checkout?????"): the Chrome tool's test
// left spirit/zzLabProbe.js in his checkout, and no check went red, since only the names at the run folder's top were compared.
test.run('a run leaving a new file one folder down in the run folder is red on "it leaves nothing new in the run folder"', 0.8, async function () {
  if (!hung) return false;
  // Green on it first, from a run leaving nothing: the check before left it red.
  say(NDS, {});
  await press(ND, NDS);
  const green = await until(function () { const c = current(tables(), ND, NDS, LITTER); return Promise.resolve(!!c && yes(c.verified)); }, 10000);
  await idle(15000);
  if (!green) return false;
  say(NDS, { deep: true });
  await press(ND, NDS);
  const red = await until(function () { const c = current(tables(), ND, NDS, LITTER); return Promise.resolve(!!c && !yes(c.verified)); }, 10000);
  await idle(15000);
  say(NDS, {});
  fs.rmSync(path.join(s.run, 'spirit', 'zzDeep.js'), { force: true });
  await press(ND, NDS);
  await idle(15000);
  return !!red || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });
test.run('a run leaving its temp folder behind is red on "it leaves no temp folder behind", at 0.7; none, leaving none, green on it', 0.8, async function () {
  if (!hung) return false;
  say(NDS, { stray: true });
  await press(ND, NDS);
  const red = await until(function () { const c = current(tables(), ND, NDS, STRAY); return Promise.resolve(!!c && !yes(c.verified)); }, 10000);
  await idle(15000);
  say(NDS, {});
  dropTemp(NDS);
  const t = tables();
  const c = current(t, ND, NDS, STRAY), g = current(t, NONE, NONES, STRAY);
  return (!!red && !!c && Number(c.severity) === 0.7 && !!g && yes(g.verified)) || false;
}, test.limit.slow, { why: 'it waits for a pressed run' });

// THE BROWSER FAKE CLEANED UP AFTER TOO (Andy: testicle cleans up after the browser fake as after the node one): a process and its temp
// folder left behind, each red on it, and the process ended.
test.run('the browser fake leaving a process and its temp folder behind is red on both, and the process is ended', 0.8, async function () {
  if (!hung) return false;
  const from = runlog().length;
  say(BRS, { orphan: true, stray: true });
  await press(BR, BRS);
  const red = await until(function () { const t = tables(); const a = current(t, BR, BRS, LEFTOVER), b = current(t, BR, BRS, STRAY); return Promise.resolve(!!a && !yes(a.verified) && !!b && !yes(b.verified)); }, 15000);
  const o = runlog().slice(from).filter(function (l) { return l.ev === 'orphan'; })[0];
  const gone = !!o && !!(await until(function () { try { process.kill(o.orphan, 0); return Promise.resolve(false); } catch (e) { return Promise.resolve(true); } }, 5000));
  say(BRS, {});
  dropTemp(BRS);
  await idle(15000);
  return (!!red && gone) || false;
}, test.limit.slow, { why: 'it waits for the leftover check after the run' });

// A KILLED RUN IS JUDGED ON THE RUN FOLDER FOR REAL (goal/G49.41; Andy: "take it apart, find the offender. shit going into my
// checkout is NOT acceptable"): his WSL node was red on "it leaves nothing new in the run folder" for a run killed past its limit,
// while his run folder had gained no name for hours; the kill failed every test it knew of that script, that check among them,
// which nothing had judged. A test that answers only after 15 s keeps node's run past debug mode's 10 s limit, so it is killed.
const PAST_LIMIT = { title: 'node waits past the run limit', outcome: 'slow', ms: 15000 };
const killedHung = function () { const r = suiteRow(tables(), ND, NDS); return Promise.resolve(!!r && r.outcome === 'red' && r.reason === 'hung'); };
test.run('a run killed past its limit, leaving nothing in the run folder, is green on "it leaves nothing new in the run folder"', 0.8, async function () {
  if (!hung) return false;
  const before = current(tables(), ND, NDS, LITTER);
  say(NDS, { tests: [PAST_LIMIT] });
  await press(ND, NDS);
  const killed = await until(killedHung, 20000);
  await idle(20000);
  const c = current(tables(), ND, NDS, LITTER);
  say(NDS, {});
  return (!!before && yes(before.verified) && !!killed && !!c && yes(c.verified)) || false;
}, test.limit.slow, { why: 'it waits for a run killed at its limit' });
test.run('a run killed past its limit, leaving a folder in the run folder, is red on "it leaves nothing new in the run folder"', 0.8, async function () {
  if (!hung) return false;
  say(NDS, { litter: true, tests: [PAST_LIMIT] });
  await press(ND, NDS);
  const killed = await until(killedHung, 20000);
  await idle(20000);
  const c = current(tables(), ND, NDS, LITTER);
  say(NDS, {});
  fs.rmSync(path.join(s.run, 'zzLitter'), { recursive: true, force: true });
  await press(ND, NDS);
  await idle(15000);
  return (!!killed && !!c && !yes(c.verified)) || false;
}, test.limit.slow, { why: 'it waits for a run killed at its limit' });

// ── NOT CLASSIFYABLE (goal/G47.6, box point 1: "A crash or a hang stays a red on the script") ──
let unclassified = false;
test.run('a script the classifier cannot classify is red on "it loads, so it can be classified", and its own test does not run', 0.8, async function () {
  if (!hung) return false;
  say(CLS, { unclassifyable: [BR] });
  const from = runlog().length;
  touch(BR);
  const red = await until(function () { const c = current(tables(), BR, CLS, CLASSIFYABLE); return Promise.resolve(!!c && !yes(c.verified)); }, 15000);
  await idle(15000);
  const ran = starts(from).some(function (l) { return l.suite === BRS; });
  say(CLS, {});
  unclassified = !!red && !ran;
  return unclassified || false;
}, test.limit.slow, { why: 'it waits for a classifying run' });

// ── THE CLASSIFIER CHANGED, EVERY SCRIPT CLASSIFIED AGAIN (Andy, on a script left not classifyable by the classifier before its
// fix: "wsl, note that and make sure this doesn't happen again."; cw: "when the classifier itself changes, every script is
// classified again"): browser, left not classifyable above and itself unchanged, is tried again, and classified now. ──
test.run('when the classifier changes, every fake is classified again, browser too, which failed and did not change: now green', 0.8, async function () {
  if (!unclassified) return false;
  await idle(15000);
  const t0 = Date.now();
  touch(CLS);
  const ok = await until(function () {
    const t = tables();
    return Promise.resolve(THREE.every(function (f) { const c = current(t, f, CLS, CLASSIFYABLE); const r = scriptRow(t, f); return !!c && Number(c.tested) >= t0 && yes(c.verified) && !!r && !yes(r.reClassify); }));
  }, 15000);
  await idle(15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for a classifying run' });

// ── DEPENDENCIES ARE WATCHED, NOT PARSED, AND A CHANGE RE-RUNS WHAT DEPENDS ON IT (goal/G47.6, box point 3: "a changed file re-runs
// the own suites of every script that depends on it, at any depth", "the classifier loads each script alone in its own process and
// records everything that load pulled in ... They are kept in a new table of testicle's, dependency, one row per script and each
// file in its chain") ──
// The fake classifier says none's load pulled in browser.
const depRows = function () { let d = null; try { d = db(); return d.prepare('SELECT * FROM dependency').all(); } catch (e) { return []; } finally { try { if (d) d.close(); } catch (e) { /* closed */ } } };
const links = function (script, file) { return depRows().some(function (r) { const v = Object.keys(r).map(function (k) { return String(r[k]); }); return v.indexOf(script) !== -1 && v.indexOf(file) !== -1; }); };
let linked = false;
test.run('the classifier saying none pulls in browser, testicle keeps that row in its dependency table', 0.8, async function () {
  if (!up()) return false;
  const req = {}; req[NONE] = [BR];
  say(CLS, { requires: req });
  touch(NONE);
  linked = !!(await until(function () { return Promise.resolve(links(NONE, BR)); }, 15000));
  await idle(15000);
  say(CLS, {});
  return linked || false;
}, test.limit.slow, { why: 'it waits for a classifying run' });
test.run('a change to browser re-runs the own test of none, which depends on it', 0.8, async function () {
  if (!linked) return false;
  const from = runlog().length;
  touch(BR);
  const again = await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === NONES; })); }, 15000);
  await idle(15000);
  return !!again || false;
}, test.limit.slow, { why: 'it waits for the dependent run' });

// ── THE WHOLE-TREE RUNS (goal/G49.27, box v8; the decision, Andy's "ok" to cw's line, Desk G49.27 20:45-20:46: "testicle runs each
// runner once with nothing handed, whenever the tree changed and its queue is idle; the file runner takes 15 to 30 seconds, so
// it costs little, and that run's success is what erases the old reds"; the box: "when a whole-tree run's success comes, under
// the suite's own script, testicle erases that suite's rows under every other script not reported since the run began, so a file
// that turned green loses its old red.") ──
// The three stand-ins planted with browser/script.js.bad beside browser: the none one's whole check fails browser. The marker
// taken away, browser itself never changes, so only a whole-tree run can erase its red.
const BAD = BR + '.bad';
const wholeStarts = function (from) { return starts(from).filter(function (l) { return RUNNERS.indexOf(l.suite) !== -1; }); };
let whole = false, wholeFrom = 0;
test.run('runners planted, an idle queue and a changed tree start each once with no argument: none, then node, then browser', 0.8, async function () {
  if (!up()) return false;
  await idle(15000);
  wholeFrom = runlog().length;
  put(BAD, 'browser fails the none stand-in\'s whole check while this is here\n');
  RUNNERS.forEach(function (r, i) { put(r, RUNNER_FAKE(PATHS(r), ['none', 'node', 'browser'][i], i === 0)); });
  const ok = await until(function () { return Promise.resolve(wholeStarts(wholeFrom).filter(function (l) { return !l.given.length; }).length >= 3); }, 20000);
  await idle(20000);
  const runs = wholeStarts(wholeFrom).filter(function (l) { return !l.given.length; }).map(function (l) { return l.suite; });
  whole = !!ok && runs.slice(0, 3).join() === RUNNERS.join();
  return whole || false;
}, test.limit.slow, { why: 'it waits for the runners to run' });
test.run('the none runner\'s whole-tree run set a current red under browser, the runner as its suite', 0.8, function () {
  if (!whole) return false;
  const c = current(tables(), BR, RUNNERS[0], WHOLE_TITLE);
  return (!!c && !yes(c.verified)) || false;
}, test.limit.quick);
test.run('the marker taken away, the runners run over the whole tree again, and browser\'s stale red of that check is erased', 0.8, async function () {
  if (!whole) return false;
  const from = runlog().length;
  fs.rmSync(abs(BAD), { force: true });
  const ok = await until(function () { return Promise.resolve(wholeStarts(from).filter(function (l) { return !l.given.length; }).length >= 3); }, 20000);
  await idle(20000);
  const erased = rowsOf(tables(), BR, RUNNERS[0], WHOLE_TITLE).length === 0;
  // The stand-ins taken away again, so no later check meets their runs.
  fs.rmSync(abs('spirit/app/testicle/temp/spirit/testicle/run'), { recursive: true, force: true });
  await idle(20000);
  return (!!ok && erased) || false;
}, test.limit.slow, { why: 'it waits for the runners to run again' });

// ── THE SEARCH ANSWERS WHAT THE TABLE HOLDS (goal/G49.8, Andy's search reds) ──
test.run('testicle.search, result red, answers current reds only, the red set through the verb among them', 0.6, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is searched', verified: false, severity: 0.9 });
  const rows = items(await ask('testicle.search', { result: 'red', text: '' }));
  return (rows.length > 0 && rows.every(function (r) { return !yes(r.verified) && r.current !== 0 && r.current !== false; }) &&
    rows.some(function (r) { return r.script === NONE && r.suite === NONES && r.test === 'none is searched'; })) || false;
}, test.limit.quick);
test.run('testicle.search of one script and suite answers its rows', 0.6, async function () {
  if (!up()) return false;
  const rows = items(await ask('testicle.search', { script: ND, suite: NDS, text: '' }));
  return (rows.length > 0 && rows.every(function (r) { return r.script === ND && r.suite === NDS; }) && rows.some(function (r) { return r.test === 'node answers'; })) || false;
}, test.limit.quick);
test.run('script.get answers the row; of a script that is not there, the error "no such file"', 0.6, async function () {
  if (!up()) return false;
  const a = await ask('script.get', { script: ND });
  const b = await ask('script.get', { script: T + 'nothere/script.js' });
  return (a.status === 200 && !!a.body && (a.body.name === ND || a.body.script === ND || JSON.stringify(a.body).indexOf(ND) !== -1) && b.status >= 400 && /no such file|no-such-file/.test(b.text)) || false;
}, test.limit.quick);
test.run('a search with a result that is neither red nor green is refused', 0.4, async function () {
  if (!up()) return false;
  const r = await ask('testicle.search', { result: 'blue', text: '' });
  return judged(r) || false;
}, test.limit.quick);
// EVERY VARIATION OF THE SEARCH, ALL ITS ROWS (Andy, to wsl: "You BETTER check that every variation of search returns ALL matching
// records, or AT LEAST abucket full!! FOR ALL SEARCHES. - ALL RECORDS if they don't fill a bucket"): the rows that match, read from
// testicle.db itself with testicle resting, are current, of the script, suite and result asked, each typed word in the title, the
// script or the suite. Not cut, an answer holds every one of them and nothing outside the script, suite and result asked; cut, it
// holds nothing outside them.
const VARIATIONS = [{}, { script: ND }, { suite: GEN }, { script: NONE, suite: NONES }, { result: 'red' }, { result: 'green' },
  { script: BR, result: 'green' }, { suite: GEN, result: 'green' }, { text: 'answers' }, { script: ND, text: 'node' }];
test.run('every variation of the test search, by script, suite, result and words, answers every current row it matches', 0.8, async function () {
  if (!up()) return false;
  await idle(15000);
  const t = tables();
  const key = function (r) { return r.script + '|' + r.suite + '|' + r.test; };
  for (const v of VARIATIONS) {
    const r = await ask('testicle.search', Object.assign({ text: '' }, v));
    if (r.status !== 200 || !r.body || !Array.isArray(r.body.items)) return false;
    const narrowed = t.test.filter(function (x) { return yes(x.current) && (v.script === undefined || x.script === v.script) && (v.suite === undefined || x.suite === v.suite) && (v.result === undefined || (v.result === 'red' ? !yes(x.verified) : yes(x.verified))); });
    const words = String(v.text || '').toLowerCase().split(/\s+/).filter(Boolean);
    const want = narrowed.filter(function (x) { const hay = [x.test, x.script, x.suite].join(' ').toLowerCase(); return words.every(function (w) { return hay.indexOf(w) !== -1; }); });
    const got = {}; items(r).forEach(function (x) { got[key(x)] = true; });
    const may = {}; narrowed.forEach(function (x) { may[key(x)] = true; });
    if (items(r).some(function (x) { return !may[key(x)]; })) return false;
    if (!r.body.more && want.some(function (x) { return !got[key(x)]; })) return false;
    if (!want.length) return false;
  }
  return true;
}, test.limit.slow, { why: 'it waits for testicle to rest, then asks ten searches' });

// ── testicle.suite.success (goal/G47.1, box v129: "the reporter reports a suite's success or failure for a script through the new
// verb testicle.suite.success {script, suite, success} ... the server sets that suite row from it at once (outcome, flag cleared),
// no summing of test rows"; box v131: "a suite's result is NEVER assembled from testicle rows, anywhere: testicle.suite.success is
// the only thing that writes a suite row's outcome") ──
test.run('suite.set with success false sets that suite row at once, red, its flag cleared; with success true, green', 0.6, async function () {
  if (!up()) return false;
  const a = await ask('suite.set', { script: NONE, suite: NONES, success: false });
  const r1 = suiteRow(tables(), NONE, NONES);
  const b = await ask('suite.set', { script: NONE, suite: NONES, success: true });
  const r2 = suiteRow(tables(), NONE, NONES);
  return (a.status === 200 && !!r1 && r1.outcome === 'red' && !yes(r1.test) && b.status === 200 && !!r2 && r2.outcome === 'green' && !yes(r2.test)) || false;
}, test.limit.quick);
test.run('a failing test row sent alone leaves the suite row as suite.set left it: none stays green', 0.6, async function () {
  if (!up()) return false;
  const r = await ask('testicle.result', { script: NONE, suite: NONES, test: 'none fails alone', verified: false, severity: 0.2 });
  await sleep(500);
  const row = suiteRow(tables(), NONE, NONES);
  return (r.status === 200 && !!row && row.outcome === 'green') || false;
}, test.limit.quick);

// ── A RESULT OF A SUITE THAT DOES NOT APPLY (Andy: "MAKE SURE SUITES DON'T SHOW UP WHEN THEY'RE NO APPLICATBLE TO A SCRIPT"; found
// on wsl's node, 2026-11-14: a -browser suite run by hand on node-only scripts reported, and their red rows stood current for a
// day) ──
test.run('a -browser result for the node-only fake is refused, and no row of it stands', 0.6, async function () {
  if (!up()) return false;
  const r = await ask('testicle.result', { script: ND, suite: GBR, test: 'node is no page', verified: false, severity: 0.8 });
  const t = tables();
  const srow = suiteRow(t, ND, GBR);
  return (judged(r) && !rowsOf(t, ND, GBR, 'node is no page').length && !(srow && !yes(srow.deleted))) || false;
}, test.limit.quick);

// ── testicle.title, ITS REFUSALS (goal/G47.4, the box: "the script, suite AND oldTitle arguments must match an existing row
// exactly", "testicle will refuse a title change if it would lead to a duplicate within the suite, or if the string can not be
// found excatcly once as a literal in the suite file") ──
// Its refusals only: a rename that went through would commit and push from the scratch tree. A fake's titles live in the control
// file, never in its suite file, so a real title of it is found there no time at all.
test.run('a title change is refused: no row of it, the same title, not once a literal in its suite file, a suite with edits of its own', 0.6, async function () {
  if (!up()) return false;
  const code = function (r) { return String((r.body && r.body.code) || ''); };
  const a = await ask('testicle.rename', { script: ND, suite: NDS, oldTitle: 'node never said this', title: 'node says it now' });
  const b = await ask('testicle.rename', { script: ND, suite: NDS, oldTitle: 'node answers', title: 'node answers' });
  // "it leaves no process behind" has rows, testicle's own, and is written nowhere in the suite file. node answers is the
  // fake's default, written in its file, which the scratch tree never committed: the suite has edits of its own.
  const c = await ask('testicle.rename', { script: ND, suite: NDS, oldTitle: LEFTOVER, title: 'node left nothing' });
  const d = await ask('testicle.rename', { script: ND, suite: NDS, oldTitle: 'node answers', title: 'node answers renamed' });
  const t = tables();
  return (code(a) === 'no-such-test' && code(b) === 'same-title' && code(c) === 'not-found-once' && code(d) === 'suite-has-edits' &&
    !rowsOf(t, ND, NDS, 'node left nothing').length && !rowsOf(t, ND, NDS, 'node answers renamed').length) || false;
}, test.limit.quick);

// ── testicle.hold: a red held by the one fixing it (goal/G49.7, box v6; Andy: "green from me. verb approved. GO!") ──
// The box: "script, suite or test missing: an error"; "no current red row for that key: an error"; "without holder, it asks";
// "with holder, it holds; holder must be the asker's own ID, else an error"; "ownership expires after one hour".
// A red of its own, set through the verb (testicle.result, verified false), so the holds stand on no earlier check.
const HOLD_RED = { script: NONE, suite: NONES, test: 'none is held' };
const refusedByHold = function (r) { return r.status >= 400 && !(r.body && /no-such-verb|no-interface/.test(String(r.body.code || ''))) && !/no verb/.test(r.text); };
const answers = function (r, v) { return r.body === v || (!!r.body && typeof r.body === 'object' && r.body.holder === v) || r.text === JSON.stringify(v); };
const heldRow = function () { let d = null; try { d = db(); return d.prepare('SELECT heldBy, heldSince FROM testicle WHERE current = 1 AND script = ? AND suite = ? AND test = ?').get(HOLD_RED.script, HOLD_RED.suite, HOLD_RED.test) || null; } catch (e) { return null; } finally { try { if (d) d.close(); } catch (e) { /* closed */ } } };
const HOLD = {};
test.run('a hold without a test is refused; of a green test, refused', 0.4, async function () {
  if (!up()) return false;
  await ask('testicle.result', Object.assign({ verified: false, severity: 0.5 }, HOLD_RED));
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is green', verified: true, severity: 0.5 });
  const a = await ask('testicle.hold', { script: NONE, suite: NONES });
  const b = await ask('testicle.hold', { script: NONE, suite: NONES, test: 'none is green' });
  return (refusedByHold(a) && refusedByHold(b)) || false;
}, test.limit.quick);
test.run('a red nobody holds, asked without holder, answers ""; a holder not the asker is refused', 0.6, async function () {
  if (!up()) return false;
  const a = await ask('testicle.hold', HOLD_RED);
  const b = await ask('testicle.hold', Object.assign({ holder: 'MCowBQYDK2VwAyEAnotTheAsker' }, HOLD_RED));
  return (a.status === 200 && answers(a, '') && refusedByHold(b)) || false;
}, test.limit.quick);
test.run('the asker\'s own key holds it, with its time; holding again is refused; asking without holder releases it', 0.8, async function () {
  if (!up()) return false;
  const card = await call('spirit.card', {});
  HOLD.me = card.body && card.body.publicKey;
  if (!HOLD.me) return false;
  const before = Date.now();
  const a = await ask('testicle.hold', Object.assign({ holder: HOLD.me }, HOLD_RED));
  const held = heldRow();
  const b = await ask('testicle.hold', Object.assign({ holder: HOLD.me }, HOLD_RED));
  const c = await ask('testicle.hold', HOLD_RED);
  const freed = heldRow();
  return (a.status === 200 && answers(a, HOLD.me) && !!held && held.heldBy === HOLD.me && Number(held.heldSince) >= before - 1000 &&
    refusedByHold(b) && c.status === 200 && answers(c, '') && !!freed && !freed.heldBy) || false;
}, test.limit.quick);
test.run('a hold older than an hour has expired: holding it again succeeds', 0.6, async function () {
  if (!up() || !HOLD.me) return false;
  if ((await ask('testicle.hold', Object.assign({ holder: HOLD.me }, HOLD_RED))).status !== 200) return false;
  // The scratch node's own database, its hold made an hour and a minute old.
  const d = new DatabaseSync(DB, { timeout: 5000 });
  try { d.prepare('UPDATE testicle SET heldSince = ? WHERE current = 1 AND script = ? AND suite = ? AND test = ?').run(Date.now() - 61 * 60000, HOLD_RED.script, HOLD_RED.suite, HOLD_RED.test); } finally { d.close(); }
  const r = await ask('testicle.hold', Object.assign({ holder: HOLD.me }, HOLD_RED));
  await ask('testicle.hold', HOLD_RED);
  return (r.status === 200 && answers(r, HOLD.me)) || false;
}, test.limit.quick);

// ── TESTICLE TURNED OFF AND ON, ITS TABLES OUT OF STEP WITH THE TREE (Andy: "WSL, make sure that testicle related test take into
// account that testicle can be de-activated and restarted with a database out of sync with the file-tree, this affect not only
// scriptClassifier, it affects every single table in testicle."; box v95, 5) ──
// Turned off, the node staying up; while off, browser's own test removed and none changed. Turned on: each table follows.
const testicleAnswers = function () { return call('spirit.app.testicle.busy', {}).then(function (r) { return r.status === 200; }); };
let off = null;
test.run('testicle turned off, the node staying up; while it is off, browser\'s own test is removed and none changes', 0.6, async function () {
  if (!up()) return false;
  await idle(15000);
  await call('spirit.app.active', { key: 'spirit.app.testicle', active: false });
  const gone = await until(function () { return testicleAnswers().then(function (a) { return !a; }); }, 30000);
  if (!gone) return false;
  off = { hash: (scriptRow(tables(), NONE) || {}).hash };
  fs.rmSync(abs(BRS), { force: true });
  touch(NONE);
  return true;
}, test.limit.slow, { why: 'it turns testicle off and waits for it to go' });
test.run('turned on again, the tables follow the tree: nothing of browser\'s own suite is left in any of the four tables; none holds its new hash', 0.8, async function () {
  if (!off) return false;
  await call('spirit.app.active', { key: 'spirit.app.testicle', active: true });
  if (!(await until(testicleAnswers, 30000))) return false;
  const ok = await until(function () {
    const t = tables();
    const n = scriptRow(t, NONE);
    return Promise.resolve(nothingLeft(BRS) && !!n && n.hash !== off.hash);
  }, 15000);
  await idle(20000);
  return !!ok || false;
}, test.limit.slow, { why: 'it turns testicle on and waits for its tables' });

// ── A DELETED FILE'S ROWS GO, FOR GOOD (Andy, 2026-12-07, goal/G49.55: "all rows referencing non-existent files must be
// auto-DELETED from all tables.... we don't keep irrelevant information."; the earlier box point, a removed file's row "marked
// deleted", is replaced by it) ──
// The node fake first has a row in each of the four tables: a script row, suite rows, results, and a dependency row both ways.
test.run('the node fake deleted: one second later no row of it is left in the script, suite, testicle or dependency table', 0.8, async function () {
  if (!up()) return false;
  const req = {}; req[ND] = [NONE];
  say(CLS, { requires: req });
  touch(ND);
  const held = await until(function () {
    const l = leftOf(ND);
    return Promise.resolve(!!l && l.script > 0 && l.suite > 0 && l.test > 0 && links(ND, NONE));
  }, 15000);
  await idle(15000);
  say(CLS, {});
  if (!held) return false;
  fs.rmSync(abs(ND), { force: true });
  await sleep(1000);
  return nothingLeft(ND) || false;
}, test.limit.slow, { why: 'it plants the rows, then waits the one second the box gives' });
// A RESULT ARRIVING AFTER THE FILE IS GONE (found on wsl's node, 2026-11-13: a classifier run that began before two files were
// removed reported 2 s after, and their classifier rows stood live and red for hours): a late result leaves no row either.
test.run('a result reported for the removed node fake is refused "no such file", and no row of it comes back in any table', 0.6, async function () {
  if (!up()) return false;
  const r = await ask('testicle.result', { script: ND, suite: NDS, test: 'node answers late', verified: false, severity: 0.8 });
  await sleep(500);
  return (r.status >= 400 && /no such file/.test(r.text) && nothingLeft(ND)) || false;
}, test.limit.quick);

// ── THE BEST TIME OF A TEST (goal/G49.55, box v10; Andy: "the system needs to keep track of single-test-performance, and once a
// successTime is logged, a limit should be derived from that") ──
// ms, the best time a green of the test took, and limitMs, the limit set by hand, 0 for none; testicle.result gains an optional ms.
test.run('the testicle table holds the columns ms and limitMs, whole numbers, 0 for every row that had none', 0.6, function () {
  if (!up()) return false;
  let d = null;
  try {
    d = db();
    const cols = d.prepare('PRAGMA table_info(testicle)').all();
    const ok = function (n) { const c = cols.filter(function (x) { return x.name === n; })[0]; return !!c && /INT/i.test(c.type) && String(c.dflt_value) === '0' && Number(c.notnull) === 1; };
    return (ok('ms') && ok('limitMs')) || false;
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) { /* closed */ } }
}, test.limit.quick);
test.run('a green result sent with ms keeps it as the test\'s best time, a quicker green lowers it and a slower one does not; the answer says ms and limitMs 0', 0.6, async function () {
  if (!up()) return false;
  const send = async function (verified, ms) { return parsed((await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is timed', verified: verified, severity: 0.2, ms: ms })).text); };
  const a = await send(true, 900), b = await send(true, 1400), c = await send(true, 300);
  return (!!a && a.ms === 900 && a.limitMs === 0 && !!b && b.ms === 900 && !!c && c.ms === 300) || false;
}, test.limit.quick);
test.run('a red result sent with ms leaves the best time as it was, and a green one that is the test\'s first sets it', 0.6, async function () {
  if (!up()) return false;
  const send = async function (test2, verified, ms) { return parsed((await ask('testicle.result', { script: NONE, suite: NONES, test: test2, verified: verified, severity: 0.2, ms: ms })).text); };
  const first = await send('none is timed by a red first', false, 50);
  const green = await send('none is timed by a red first', true, 700);
  const red = await send('none is timed by a red first', false, 20);
  return (!!first && first.ms === 0 && !!green && green.ms === 700 && !!red && red.ms === 700) || false;
}, test.limit.quick);
test.run('a result sent with an ms that is a whole number of 0 or more is taken, and one that is none is refused', 0.4, async function () {
  if (!up()) return false;
  const good = await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is timed badly', verified: true, severity: 0.2, ms: 0 });
  if (good.status !== 200) return false;
  const bad = [-1, 1.5, 'x'];
  for (const ms of bad) {
    const r = await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is timed badly', verified: true, severity: 0.2, ms: ms });
    if (!(r.status >= 400)) return false;
  }
  return true;
}, test.limit.quick);

// ── THE LIMIT BY HAND (goal/G49.55, box v10, point 8; Andy: "let me modify the time-limit by hand in the testicle detail tab") ──
// testicle.timeLimit {script, suite, test, ms}: the limit of one test, set on its current row, the suite run again for it.
test.run('testicle.timeLimit sets the limit of a test with a row by hand and answers its row holding it; ms 0 takes it off', 0.6, async function () {
  if (!up()) return false;
  const put = parsed((await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is limited by hand', verified: true, severity: 0.2, ms: 400 })).text);
  const set = await ask('testicle.timeLimit', { script: NONE, suite: NONES, test: 'none is limited by hand', ms: 5000 });
  const a = parsed(set.text);
  const off = await ask('testicle.timeLimit', { script: NONE, suite: NONES, test: 'none is limited by hand', ms: 0 });
  const b = parsed(off.text);
  return (!!put && set.status === 200 && !!a && a.limitMs === 5000 && a.ms === 400 && a.test === 'none is limited by hand' && off.status === 200 && !!b && b.limitMs === 0) || false;
}, test.limit.quick);
test.run('the limit set by hand is kept on the test\'s row in the table', 0.6, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is limited and kept', verified: true, severity: 0.2, ms: 300 });
  const set = await ask('testicle.timeLimit', { script: NONE, suite: NONES, test: 'none is limited and kept', ms: 2500 });
  let d = null;
  try {
    d = db();
    const row = d.prepare('SELECT limitMs FROM testicle WHERE script = ? AND suite = ? AND test = ? AND current = 1').get(NONE, NONES, 'none is limited and kept');
    return (set.status === 200 && !!row && Number(row.limitMs) === 2500) || false;
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) { /* closed */ } }
}, test.limit.quick);
test.run('testicle.timeLimit of a test with no current row is refused "no row of that script, suite and title"', 0.4, async function () {
  if (!up()) return false;
  const r = await ask('testicle.timeLimit', { script: NONE, suite: NONES, test: 'none has no such test', ms: 1000 });
  return (r.status >= 400 && /no row of that script, suite and title/.test(r.text)) || false;
}, test.limit.quick);
test.run('testicle.timeLimit with an ms that is no count, a fraction or a negative, is refused, and a whole ms is taken', 0.4, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is limited badly', verified: true, severity: 0.2, ms: 10 });
  const good = await ask('testicle.timeLimit', { script: NONE, suite: NONES, test: 'none is limited badly', ms: 1500 });
  if (good.status !== 200) return false;
  for (const ms of [-1, 1.5, 'x']) {
    const r = await ask('testicle.timeLimit', { script: NONE, suite: NONES, test: 'none is limited badly', ms: ms });
    if (!(r.status >= 400)) return false;
  }
  return true;
}, test.limit.quick);
test.run('testicle.timeLimit has the suite run again for that script', 0.6, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is limited then run', verified: true, severity: 0.2, ms: 20 });
  const starts = function () { return runlog().filter(function (e) { return e.suite === NONES && e.ev === 'start'; }).length; };
  const before = starts();
  const r = await ask('testicle.timeLimit', { script: NONE, suite: NONES, test: 'none is limited then run', ms: 3000 });
  if (r.status !== 200) return false;
  return !!(await until(function () { const row = suiteRow(tables(), NONE, NONES); return Promise.resolve(starts() > before || (!!row && yes(row.test))); }, 8000));
}, test.limit.slow, { why: 'it waits for a run to start after the press' });

// ── A FLAGGED SUITE'S FAILED ROW STAYS IN THE SEARCH (goal/G49.55, box v15, point 10; Andy, 09:01: "testicle search will behave as it did
// before this motherfucking item") ──
// testicle.search answers every failed row, flagged to run again or not, and says nothing of pending; the red verb is the one that leaves flagged ones out.
test.run('a failed row whose suite is flagged to run again is still in the red answer of testicle.search, which holds no pending word', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { interactive: true });
  const title = 'none is red and then flagged';
  await ask('testicle.result', { script: NONE, suite: NONES, test: title, verified: false, severity: 0.5 });
  const redBefore = items(await ask('testicle.search', { result: 'red', script: NONE, suite: NONES, text: '' })).some(function (r) { return r.test === title; });
  touch(NONE);
  await sleep(1200);
  const red = await ask('testicle.search', { result: 'red', script: NONE, suite: NONES, text: '' });
  const inRed = items(red).some(function (r) { return r.test === title; });
  return (redBefore && inRed && red.status === 200 && (parsed(red.text) || {}).pending === undefined) || false;
}, test.limit.slow, { why: 'it waits the second a change takes to flag its suites' });
test.run('a search for green leaves a failed row out, and a red answer of a suite not flagged has no pending word either', 0.6, async function () {
  if (!up()) return false;
  const green = await ask('testicle.search', { result: 'green', script: NONE, suite: NONES, text: '' });
  const other = await ask('testicle.search', { result: 'red', script: ND, suite: NDS, text: '' });
  return (green.status === 200 && !items(green).some(function (r) { return r.test === 'none is red and then flagged'; }) && other.status === 200 && (parsed(other.text) || {}).pending === undefined) || false;
}, test.limit.quick);

// ── THE RED VERB (goal/G49.55, box v15, points 8 and 10; Andy, 09:01: "the red verb will be modified to give you the first few errors to
// fix that are DEFINITELY red, and don't have a motherfucking change not judged yet") ──
// red {} answers items: the first 10 failed current rows, most severe first, each as testicle.search gives a row, a row of a suite flagged to
// run again left out.
test.run('red answers at most 10 failed rows, the most severe first, and leaves out the two least severe of twelve planted', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { interactive: true });
  await idle(30000);
  for (let i = 0; i < 12; i++) await ask('testicle.result', { script: NONE, suite: NONES, test: 'node is red for the verb ' + i, verified: false, severity: 0.95 + i * 0.004 });
  // A real run ends its suite with suite.set, which clears the flag; planted rows of a flagged suite are left out of red, so this one ends it too.
  await ask('suite.set', { script: NONE, suite: NONES, success: false });
  // the node writes rows on a timer: all twelve are in the table before red is asked
  await until(function () { return ask('testicle.search', { result: 'red', script: NONE, suite: NONES, text: 'node is red for the verb 0' }).then(function (x) { return items(x).some(function (y) { return y.test === 'node is red for the verb 0'; }); }); }, 8000);
  const r = await ask('red', {});
  const got = items(r);
  const names = got.map(function (x) { return x.test; });
  const sev = got.map(function (x) { return Number(x.severity); });
  const ordered = sev.every(function (v, i) { return i === 0 || sev[i - 1] >= v; });
  return (r.status === 200 && got.length === 10 && ordered && names[0] === 'node is red for the verb 11' && names.indexOf('node is red for the verb 0') === -1 && names.indexOf('node is red for the verb 1') === -1) || false;
}, test.limit.slow, { why: 'it plants twelve rows through the node' });
test.run('red leaves out a failed row whose suite is flagged to run again, though testicle.search still answers it', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { interactive: true });
  await idle(30000);
  const title = 'none is red and flagged for the verb';
  await ask('testicle.result', { script: NONE, suite: NONES, test: title, verified: false, severity: 0.999 });
  await ask('suite.set', { script: NONE, suite: NONES, success: false });
  const before = items(await ask('red', {})).some(function (x) { return x.test === title; });
  touch(NONE);
  await sleep(1200);
  const after = items(await ask('red', {})).some(function (x) { return x.test === title; });
  const searched = items(await ask('testicle.search', { result: 'red', script: NONE, suite: NONES, text: '' })).some(function (x) { return x.test === title; });
  return (before && !after && searched) || false;
}, test.limit.slow, { why: 'it waits the second a change takes to flag its suites' });

// ── A SEARCH ROW CARRIES ITS KEY AND WHAT ITS LIST DRAWS, NOTHING MORE (goal/G49.55; Andy, 10:41: "ALL UI SEARCHES ONLY GET THE INFO (keys) TO LOAD
// DETAILS AND THE FUCKING FIELDS IT DRAWS"; a row of 763 bytes held two hashes and its key twice, so an answer of 8 KB showed 9 rows of 145) ──
// The fields are the ones the list elements read: spirit/element/search/testicle/list (verified, severity and current from the row; script, suite and test from its key) and spirit/element/search/suite/list (suite, status, and script and deleted for its filter), each with the row's key.
const drawnOnly = function (r, allowed) {
  const rows = rawItems(r);
  return r.status === 200 && rows.length > 0 && rows.every(function (row) { return Object.keys(row).every(function (k) { return allowed.indexOf(k) !== -1; }); });
};
const TESTICLE_DRAWN = ['key', 'current', 'verified', 'tested', 'severity'];
test.run('a row of testicle.search holds its key and the fields the testicle list draws, no hashes, no ids', 0.8, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is drawn lean', verified: false, severity: 0.4 });
  return drawnOnly(await ask('testicle.search', { result: 'red', script: NONE, suite: NONES, text: 'drawn lean' }), TESTICLE_DRAWN) || false;
}, test.limit.slow, { why: 'it plants a row and asks for it' });
test.run('a row of the red verb holds its key and the fields the testicle list draws, no hashes, no ids', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { interactive: true });
  await idle(30000);
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is drawn lean for red', verified: false, severity: 0.9995 });
  await ask('suite.set', { script: NONE, suite: NONES, success: false });
  return drawnOnly(await ask('red', {}), TESTICLE_DRAWN) || false;
}, test.limit.slow, { why: 'it waits for idle, plants a row and asks for it' });
const SUITE_DRAWN = ['key', 'script', 'suite', 'status', 'deleted', 'test'];
test.run('a row of suite.search holds its key and the fields the suite list draws, no hashes', 0.8, async function () {
  if (!up()) return false;
  return drawnOnly(await ask('suite.search', { script: NONE, text: '' }), SUITE_DRAWN) || false;
}, test.limit.quick);

// ── THE SCRIPT SEARCH (goal/G49.58, box v54: script.search over testicle's script table) ──
// The scratch node's testicle watches its own scope, spirit/app/testicle/, so its own scripts are the rows the table holds.
const SCRIPT_DRAWN = ['name', 'changed', 'reClassify', 'browserOnly', 'nodeOnly'];
const ITS_ENGINE = 'spirit/app/testicle/engine/script.js';
test.run('script.search answers the script rows of the table as items and more, the engine of testicle among them', 0.8, async function () {
  if (!up()) return false;
  const r = await ask('script.search', { text: '' });
  const keys = ((r.body && r.body.items) || []).map(function (i) { return i.key; });
  return (r.status === 200 && typeof r.body.more === 'boolean' && keys.indexOf(ITS_ENGINE) !== -1) || false;
}, test.limit.quick);
test.run('script.search with the full path of a script answers that script first', 0.8, async function () {
  if (!up()) return false;
  const r = await ask('script.search', { text: ITS_ENGINE });
  return (r.status === 200 && ((r.body.items || [])[0] || {}).key === ITS_ENGINE) || false;
}, test.limit.quick);
test.run('a row of script.search holds its key and the fields the script list draws, no hash and no deleted', 0.8, async function () {
  if (!up()) return false;
  const rows = rawItems(await ask('script.search', { text: ITS_ENGINE }));
  return (rows.length > 0 && rows.every(function (row) { return Object.keys(row).every(function (k) { return SCRIPT_DRAWN.indexOf(k) !== -1; }); })) || false;
}, test.limit.quick);

// ── THE WHOLE RUN'S LIMIT (point 9; runLimit.get and runLimit.set, two verbs of their own) ──
test.run('runLimit.get answers the limit of the whole run in ms as runLimit, 0 for none, and runLimit.set sets it and answers it, 0 taking it off', 0.6, async function () {
  if (!up()) return false;
  const a = parsed((await ask('runLimit.get', {})).text);
  const set = await ask('runLimit.set', { runLimit: 600000 });
  const b = parsed(set.text);
  const c = parsed((await ask('runLimit.get', {})).text);
  const off = parsed((await ask('runLimit.set', { runLimit: 0 })).text);
  return (!!a && Number.isInteger(a.runLimit) && set.status === 200 && !!b && b.runLimit === 600000 && !!c && c.runLimit === 600000 && !!off && off.runLimit === 0) || false;
}, test.limit.quick);
test.run('runLimit.set with a runLimit that is no count is refused', 0.4, async function () {
  if (!up()) return false;
  const good = await ask('runLimit.set', { runLimit: 5000 });
  if (good.status !== 200) return false;
  for (const ms of [-1, 1.5, 'x']) { if (!((await ask('runLimit.set', { runLimit: ms })).status >= 400)) return false; }
  await ask('runLimit.set', { runLimit: 0 });
  return true;
}, test.limit.quick);

// THE ERROR COUNT KNOWS NOTHING OF PENDING (goal/G49.55, Andy 09:01: nothing pending shows in the search or the count; the count
// is the plain count of failed current rows, one index read). Flagging the suite of a failed row moves the number the stream tells by nothing.
const redsIn = function (text) { const out = []; const re = /"reds":(\d+)/g; let m; while ((m = re.exec(text))) out.push(Number(m[1])); return out; };
test.run('flagging the suite of a failed row to run again leaves the error count the stream tells as it was', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { interactive: true });
  const heard = listen();
  await sleep(500);
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is red for the count', verified: false, severity: 0.5 });
  await sleep(1500);
  const before = redsIn(heard.text);
  touch(NONE);
  await sleep(1200);
  const all = redsIn(heard.text);
  const flagged = items(await ask('testicle.search', { result: 'red', script: NONE, suite: NONES, text: '' })).some(function (r) { return r.test === 'none is red for the count'; });
  heard.stop();
  return (flagged && before.length > 0 && before[before.length - 1] >= 1 && all[all.length - 1] === before[before.length - 1]) || false;
}, test.limit.slow, { why: 'it waits for the stream to tell the count, flags the suite, and waits for the flag' });
// COGNITIVE ROWS ARE NO ERRORS (goal/G49.65, box v23: "a cognitive red at any severity leaves count, gate and monitors unchanged, a code red turns them red"): a failed row
// of the suite of cognitiveRules leaves the number the stream tells and the red search as they were; a failed row of any other suite raises the number by one.
const COGNITIVE = 'spirit/testicle/test/any/cognitiveRules/script.js';
test.run('a failed row of the cognitive suite, at any severity, leaves the error count the stream tells and the red search as they were, and a failed row of a code suite raises the count by one', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { interactive: true });
  const heard = listen();
  await sleep(500);
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is red for the count baseline', verified: false, severity: 0.5 });
  await sleep(1500);
  const base = redsIn(heard.text);
  const at = base[base.length - 1];
  await ask('testicle.result', { script: NONE, suite: COGNITIVE, test: 'cognitive: a gap of the documentation', verified: false, severity: 0.9 });
  await ask('testicle.result', { script: NONE, suite: COGNITIVE, test: 'cognitive: another gap', verified: false, severity: 0.1 });
  await sleep(1500);
  const afterCognitive = redsIn(heard.text);
  const searched = items(await ask('testicle.search', { result: 'red', script: NONE, text: '' })).map(function (r) { return r.suite; });
  const same = afterCognitive[afterCognitive.length - 1] === at;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is red for the count, a code red', verified: false, severity: 0.2 });
  await sleep(1500);
  const afterCode = redsIn(heard.text);
  heard.stop();
  return (base.length > 0 && at >= 1 && same && afterCode[afterCode.length - 1] === at + 1 && searched.indexOf(NONES) !== -1) || false;
}, test.limit.slow, { why: 'it waits for the stream to tell the count three times' });
test.run('the red verb leaves out the rows of the cognitive suite, however severe', 0.8, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: COGNITIVE, test: 'cognitive: the most severe gap', verified: false, severity: 1 });
  const r = await ask('red', {});
  const rows = items(r);
  return (r.status === 200 && rows.length > 0 && rows.every(function (x) { return x.suite !== COGNITIVE; })) || false;
}, test.limit.slow, { why: 'a node is asked' });
// ── THE ALARM, TOLD BY THE ENGINE (goal/G49.55, box v10, point 9; cw: "use spirit.subscribe from the test, ... the alarm is a message,
// so the test must be subscribed before the run starts") ──
// The node's stream, read as a client reads it: spirit.subscribe, a POST whose answer stays open; what arrives is kept as text.
function listen() {
  const ctl = new AbortController();
  const got = { text: '', stop: function () { try { ctl.abort(); } catch (e) { /* closed */ } } };
  fetch(N.base + '/spirit', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }) })
    .then(async function (r) { const rd = r.body.getReader(); const dec = new TextDecoder(); for (;;) { const c = await rd.read(); if (c.done) return; got.text += dec.decode(c.value, { stream: true }); } })
    .catch(function () { /* ended */ });
  return got;
}
const alarmsIn = function (text) { const out = []; const re = /"alarm":"((?:[^"\\]|\\.)*)"/g; let m; while ((m = re.exec(text))) out.push(m[1]); return out; };
test.run('a run that ends past the whole run\'s limit has the engine tell "running everything took X ms, past its limit Y" in the stream', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { interactive: true });
  await idle(30000);
  say(NONES, { tests: [{ title: 'none is slow for the alarm', outcome: 'slow', ms: 700 }] });
  const heard = listen();
  await sleep(500);
  await ask('runLimit.set', { runLimit: 300 });
  await press(NONE, NONES);
  const told = await until(function () { return Promise.resolve(alarmsIn(heard.text).some(function (a) { return /^running everything took \d+ ms, past its limit 300$/.test(a); })); }, 30000);
  await idle(30000);
  W2.heard = heard.text;
  heard.stop();
  return !!told;
}, test.limit.slow, { why: 'it runs a fake that takes longer than the limit and waits for its end' });
test.run('while a run goes on past the limit the stream says "and runs on", and the next run starts with the alarm told empty', 0.8, async function () {
  if (!up()) return false;
  const heard = listen();
  await sleep(500);
  await press(NONE, NONES);
  await idle(30000);
  await sleep(500);
  const a = alarmsIn(heard.text);
  const first = a.indexOf('');
  await ask('runLimit.set', { runLimit: 0 });
  heard.stop();
  return (a.length > 0 && first === 0 && alarmsIn(W2.heard || '').some(function (x) { return /^running everything took \d+ ms and runs on, past its limit 300$/.test(x); })) || false;
}, test.limit.slow, { why: 'it runs a fake twice and waits for each end' });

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
