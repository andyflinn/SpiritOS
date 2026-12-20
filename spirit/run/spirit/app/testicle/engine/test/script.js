'use strict';
const SPIRIT = spirit;
const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;


const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const RUN = path.resolve(__dirname, '../../../../..');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const VR = SPIRIT.requireScript('spirit/testicle/verbRequest/script.js');
const { until, sleep } = LABH;

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

const T = 'spirit/app/testicle/temp/spirit/';
const NONE = T + 'script.js', NONES = T + 'test/script.js';
const BR = T + 'browser/script.js', BRS = T + 'browser/test/script.js';
const ND = T + 'node/script.js', NDS = T + 'node/test/script.js';
const THREE = [NONE, BR, ND];
const OWN = {}; OWN[NONE] = NONES; OWN[BR] = BRS; OWN[ND] = NDS;
const CLS = 'spirit/app/testicle/temp/spirit/testicle/scriptClassify/script.js';
const GEN = T + 'testicle/run/none/script.js', GNODE = T + 'testicle/run/node/script.js', GBR = T + 'testicle/run/browser/script.js';
const GENERALS = [GEN, GNODE, GBR];
const CLASSIFYABLE = 'it loads, so it can be classified';

const head = function (paths) {
  return "'use strict';\nconst fs = require('fs');\n" +
    'const test = require(' + JSON.stringify(paths.reporter) + ');\n' +
    'const CTRL = ' + JSON.stringify(paths.ctrl) + ', LOG = ' + JSON.stringify(paths.log) + ';\n' +
    'const ME = ' + JSON.stringify(paths.me) + ';\n' +
    "const C = (function () { try { return JSON.parse(fs.readFileSync(CTRL, 'utf8'))[ME] || {}; } catch (e) { return {}; } }());\n" +
    "const given = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; });\n" +
    "function log(ev, more) { fs.appendFileSync(LOG, JSON.stringify(Object.assign({ suite: ME, ev: ev, at: Date.now(), pid: process.pid, given: given, job: !!process.env.SPIRIT_JOB_ID, lab: process.env.SPIRIT_LAB_SHA || '', labHead: process.env.SPIRIT_LAB_HEAD || '', timed: !!process.env.SPIRIT_TEST_TIMES, listed: (function () { try { return JSON.parse(fs.readFileSync(process.env.SPIRIT_SCRIPT_LIST, 'utf8')).length; } catch (e) { return -1; } }()) }, more || {})) + '\\n'); }\n" +
    "function alive() { let ls = []; try { ls = fs.readFileSync(LOG, 'utf8').split('\\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean); } catch (e) { return []; }\n" +
    "  const ended = {}; ls.forEach(function (l) { if (l.ev === 'end') ended[l.pid] = true; });\n" +
    "  return ls.filter(function (l) { if (l.ev !== 'start' || l.pid === process.pid || ended[l.pid]) return false; try { process.kill(l.pid, 0); return true; } catch (e) { return false; } }).map(function (l) { return l.suite; }); }\n" +
    "log('start', { alive: alive() });\ntest.after(function () { log('end'); });\n" +
    "function passed(ms) { const to = Date.now() + ms; return new Promise(function (r) { (function again() { if (Date.now() >= to) r(true); else setTimeout(again, 20); }()); }); }\n" +
    "function body(t) { return function () { if (t.outcome === 'throw') throw new Error('zz thrown, as a divide by zero would'); if (t.outcome === 'hang') return new Promise(function () {}); if (t.outcome === 'slow') return passed(t.ms || 300); return t.outcome !== 'red'; }; }\n";
};
const GRANDCHILD = "const c = require('child_process').spawn(process.execPath, ['-e', 'setTimeout(function () {}, 60000)'], { detached: true, stdio: 'ignore' }); c.unref(); console.log(c.pid);";
const OWN_FAKE = function (paths, name) {
  return head(paths) +
    "if (C.crash) process.exit(1);\n" +
    "if (C.startDelay) { const until = Date.now() + C.startDelay; while (Date.now() < until) {} }\n" +
    "if (C.orphan) { const k = require('child_process').spawn(process.execPath, ['-e', 'setTimeout(function () {}, 30000)'], { detached: true, stdio: 'ignore' }); k.unref(); log('orphan', { orphan: k.pid }); }\n" +
    "if (C.grandchild) { const k = require('child_process').spawn(process.execPath, ['-e', " + JSON.stringify(GRANDCHILD) + "], { stdio: ['ignore', 'pipe', 'ignore'] }); k.stdout.on('data', function (d) { log('grandchild', { grandchild: Number(String(d).trim()) }); }); }\n" +
    "if (C.litter) fs.mkdirSync(require('path').join(process.cwd(), 'zzLitter'), { recursive: true });\n" +
    "if (C.deep) fs.writeFileSync(require('path').join(process.cwd(), 'spirit', 'zzDeep.js'), 'left by a test\\n');\n" +
    "if (C.wholeLab) test.wholeLab();\n" +
    "if (C.stray) require(" + JSON.stringify(paths.temp) + ").tempFolder(ME.replace(/\\.js$/, '') + '/kept');\n" +
    "(C.tests || [{ title: " + JSON.stringify(name + ' answers') + ", outcome: 'green' }]).forEach(function (t) { if (t.ms > 900) test.run(t.title, t.severity || 0.5, body(t), test.limit.slow, { why: 'it waits on purpose' }); else test.run(t.title, t.severity || 0.5, body(t), test.limit.quick); });\n" +
    "if (C.throwTop) throw new Error('zz thrown at the top level');\n";
};
const GENERAL_FAKE = function (paths, kind) {
  return head(paths) +
    "const whole = " + JSON.stringify({ general: THREE, node: [ND, NONE], browser: [BR, NONE] }[kind]) + ";\n" +
    "if (C.stall) for (;;) {} (given.length ? given : whole).forEach(function (rel) { (C.tests || [{ title: " + JSON.stringify(kind + ' judges it') + ", outcome: 'green' }]).forEach(function (t) { const slow = (C.slowFor || {})[rel]; test.run(t.title, (C.severityFor || {})[rel] || t.severity || 0.5, body(slow ? { outcome: 'slow', ms: slow } : t), slow ? test.limit.slow : test.limit.quick, slow ? { script: rel, why: 'it waits on purpose' } : { script: rel }); }); });\n";
};
const CLS_PART = 'spirit/app/testicle/temp/zzClassifyPart/script.js';
const CLASSIFIER_FAKE = function (paths) {
  return head(paths) +
    'const spirit = require(' + JSON.stringify(paths.spirit) + ');\n' +
    'const PART = ' + JSON.stringify(CLS_PART) + ';\n' +
    "function classOf(rel) { return /\\/browser\\/script\\.js$/.test(rel) ? { browserOnly: true, nodeOnly: false } : /\\/node\\/script\\.js$/.test(rel) ? { browserOnly: false, nodeOnly: true } : { browserOnly: false, nodeOnly: false }; }\n" +
    "given.forEach(function (rel) { test.run(" + JSON.stringify(CLASSIFYABLE) + ", 0.8, async function () {\n" +
    "  if (C.wait) await passed(C.wait);\n" +
"  if ((C.unclassifyable || []).indexOf(rel) !== -1) return false;\n" +
    "  const f = await Promise.resolve(spirit.requireScript('spirit/app/testicle/script.js'));\n" +
    "  const req = (C.requires || {})[rel];\n" +
    "  await f['script.set'](Object.assign({ script: rel }, classOf(rel), req ? { requires: JSON.stringify(req) } : {}));\n" +
    "  return true;\n" +
    "}, (C.wait ? test.limit.slow : test.limit.quick), { script: rel }); });\n";
};

const RUNNERS = ['none', 'node', 'browser'].map(function (r) { return 'spirit/app/testicle/temp/spirit/testicle/run/' + r + '/script.js'; });
const WHOLE_TITLE = 'the fakes hold the whole rule';
const RUNNER_FAKE = function (paths, name, over) {
  return "'use strict';\nif (require('path').resolve(process.argv[1] || '') === __filename) {\n" + head(paths) +
    'const path = require(\'path\');\nconst RUN = ' + JSON.stringify(path.dirname(path.dirname(paths.spirit))) + ';\n' +
    "test.run(" + JSON.stringify('the stand-in ' + name + ' runs') + ", 0.2, function () { return true; }, test.limit.quick);\n" +
    (over ? "const judge = function (f) { return !fs.existsSync(path.join(RUN, f) + '.bad'); };\n" +
      "if (given.length) given.forEach(function (f) { test.forScript(f, function () { test.over(" + JSON.stringify(WHOLE_TITLE) + ", 0.4, [f], judge, test.limit.quick); }); });\n" +
      "else test.over(" + JSON.stringify(WHOLE_TITLE) + ", 0.4, " + JSON.stringify(THREE) + ", judge, test.limit.quick);\n" : '') +
    "}\n";
};

let s = null, N = null, DB = '', CTRL = '', LOG = '', PATHS = null;
const up = function () { return !!(N && N.up); };
const abs = function (rel) { return path.join(s.run, rel); };
const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');
let P = null;
const put = function (rel, text) { P.plant(rel, text); };
const touch = function (rel) { P.plant(rel, fs.readFileSync(abs(rel), 'utf8') + '// changed ' + Date.now() + '\n'); };
const unput = function (rel) { P.remove(rel); };
function scratch() {
  const root = s.root, run = s.run;
  CTRL = path.join(root, 'ctrl.json'); LOG = path.join(root, 'runlog.txt');
  PATHS = function (me) { return { reporter: path.join(run, 'spirit', 'testicle', 'testReport', 'script.js'), spirit: path.join(run, 'spirit', 'script.js'), temp: path.join(run, 'spirit', 'tempFolder', 'script.js'), ctrl: CTRL, log: LOG, me: me }; };
  const paths = PATHS;
  THREE.forEach(function (f) { put(f, "'use strict';\n// " + f + '\n'); put(OWN[f], OWN_FAKE(paths(OWN[f]), path.posix.basename(path.posix.dirname(f)))); });
  put(CLS, CLASSIFIER_FAKE(paths(CLS)));
  put(CLS_PART, "'use strict';\nmodule.exports = { part: 1 };\n");
  put(GEN, GENERAL_FAKE(paths(GEN), 'general')); put(GNODE, GENERAL_FAKE(paths(GNODE), 'node')); put(GBR, GENERAL_FAKE(paths(GBR), 'browser'));
  const on = path.join(run, 'spirit', 'state', 'app', 'testicle');
  put(path.relative(run, path.join(on, 'node.json')), JSON.stringify({ active: true }));
  put(path.relative(run, path.join(on, 'data', 'preferences.json')), JSON.stringify({ debug: true }));
  DB = path.join(on, 'data', 'testicle.db');
}
let ctrl = {};
const say = function (suite, what) { ctrl[suite] = what; fs.writeFileSync(CTRL, JSON.stringify(ctrl)); };
const runlog = function () { try { return fs.readFileSync(LOG, 'utf8').split('\n').filter(Boolean).map(parsed).filter(Boolean); } catch (e) { return []; } };
const starts = function (from) { return runlog().slice(from || 0).filter(function (l) { return l.ev === 'start'; }); };

async function call(verb, args) {
  try {
    const r = await fetch(N.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
}
const ask = function (verb, args) { return call('spirit.app.testicle.' + verb, args || {}); };
const judged = function (r) { return r.status >= 400 && !/no-such-verb|no-interface|no verb/.test(String(r.text)); };
const press = function (script, suite) { return call('spirit.app.testicle.run', { script: script, suite: suite }); };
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
  N.up = !!(await N.start()) && !!(await until(function () { return call('spirit.app.testicle.preferences', {}).then(function (r) { return r.status === 200; }); }, 60000));
  return N.up;
}
const notBusy = function () { return call('spirit.app.testicle.busy', {}).then(function (r) { return r.status === 200 && (r.body === false || (!!r.body && r.body.busy === false)); }); };
const idle = function (ms) { return until(notBusy, ms || 30000); };
const busyNow = function (ms) { return until(function () { return notBusy().then(function (a) { return !a; }); }, ms || 2000); };
const heardOn = function (heard) { return until(function () { return Promise.resolve(heard.text.length > 0); }, 5000); };
const heardAfter = function (heard, mark, re, ms) { return until(function () { return Promise.resolve(re.test(heard.text.slice(mark))); }, ms); };
const streamQuiet = function (heard, ms) { let len = -1, since = Date.now(); return until(function () { if (heard.text.length !== len) { len = heard.text.length; since = Date.now(); } return Promise.resolve(Date.now() - since >= 300); }, ms); };
const flagged = function (script, suite) { return function () { const r = suiteRow(tables(), script, suite); return Promise.resolve(!!r && yes(r.test)); }; };

function db() { return new DatabaseSync(DB, { readOnly: true, timeout: 5000 }); }
function tables() {
  let d = null;
  try { d = db(); return { script: d.prepare('SELECT * FROM script').all(), suite: d.prepare('SELECT * FROM suite').all(), test: d.prepare('SELECT * FROM testicle').all() }; }
  catch (e) { return { script: [], suite: [], test: [] }; } finally { try { if (d) d.close(); } catch (e) {  } }
}
const yes = function (v) { return v === 1 || v === true || v === '1'; };
const scriptRow = function (t, name) { return t.script.filter(function (r) { return r.name === name; })[0] || null; };
const suiteRow = function (t, name, suite) { return t.suite.filter(function (r) { return r.script === name && r.suite === suite; })[0] || null; };
const suitesOf = function (t, name) { return t.suite.filter(function (r) { return r.script === name && !yes(r.deleted); }).map(function (r) { return r.suite; }).sort(); };
const rowsOf = function (t, script, suite, title) { return t.test.filter(function (r) { return r.script === script && r.suite === suite && r.test === title; }); };
const current = function (t, script, suite, title) { return rowsOf(t, script, suite, title).filter(function (r) { return yes(r.current); })[0] || null; };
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
  } catch (e) { return null; } finally { try { if (d) d.close(); } catch (e) {  } }
}
const nothingLeft = function (name) { const l = leftOf(name); return !!l && !l.script && !l.suite && !l.test && !l.dependency; };
const ownStarts = function (from) { return starts(from).filter(function (l) { return [NONES, BRS, NDS].indexOf(l.suite) !== -1; }); };
const sameSet = function (a, b) { return JSON.stringify((a || []).slice().sort()) === JSON.stringify((b || []).slice().sort()); };

const STATE = path.join('spirit', 'state', 'app', 'testicle');
const PD_CGI = path.join('spirit', 'app', 'testicle', 'job', 'publishdata', 'cgi', 'script.js');
const PD_MODE = path.join('spirit', 'state', 'job', 'publishdata', 'mode.json');
const NODE_MADE = [path.join(STATE, 'data', 'testicle.db'), path.join(STATE, 'data', 'testicle.db-wal'), path.join(STATE, 'data', 'testicle.db-shm'), path.join(STATE, 'data', 'runAllResults.json'), PD_MODE, path.join('spirit', 'zzDeep.js')];
const filesUnder = function (rel) {
  const out = [];
  (function walk(r) {
    let list = [];
    try { list = fs.readdirSync(path.join(s.run, r), { withFileTypes: true }); } catch (e) { return; }
    list.forEach(function (d) { const x = path.join(r, d.name); if (d.isDirectory()) walk(x); else out.push(x); });
  }(rel));
  return out;
};
test.after(async function () {
  if (!N || !s || !P) return;
  await N.stop();
  P.restore();
  [NONES, BRS, NDS].forEach(dropTemp);
  try { fs.rmSync(path.join(s.run, 'zzLitter'), { recursive: true, force: true }); } catch (e) {  }
  [CTRL, LOG, CALLS].forEach(function (f) { try { if (f) fs.rmSync(f, { force: true }); } catch (e) {  } });
  await N.start();
});

test.run('the provided node comes up again on the planted tree, testicle on in debug mode, its own testicle state set aside', 0.2, async function () {
  N = await LABH.providedNode({});
  if (!N || !N.up || !N.run) return false;
  s = { root: N.root, run: N.run };
  P = planter(N.run, test);
  if (!(await N.stop())) return false;
  filesUnder(STATE).concat(NODE_MADE).forEach(unput);
  scratch();
  return (await boot()) || false;
}, test.limit.slow, { why: 'it stops the provided node, plants its tree and starts it again' });

test.run('preferences answers one object, preferences: interactive true and scriptJson false by default', 0.4, async function () {
  if (!up()) return false;
  const r = await call('spirit.app.testicle.preferences', {});
  const p = r.body && r.body.preferences;
  return (r.status === 200 && !!p && p.interactive === true && p.scriptJson === false) || false;
}, test.limit.quick);
test.run('preferences given scriptJson true sets it and answers it, interactive unchanged, and sets it back to false', 0.4, async function () {
  if (!up()) return false;
  const on = await call('spirit.app.testicle.preferences', { preferences: { scriptJson: true } });
  const again = await call('spirit.app.testicle.preferences', {});
  const off = await call('spirit.app.testicle.preferences', { preferences: { scriptJson: false } });
  const p = function (r) { return r.body && r.body.preferences; };
  return (!!p(on) && p(on).scriptJson === true && p(on).interactive === true && !!p(again) && p(again).scriptJson === true && !!p(off) && p(off).scriptJson === false) || false;
}, test.limit.slow, { why: 'testicle may still be reading the whole tree after its start' });
test.run('preferences refuses a name the object does not hold and a value of the wrong type, and changes nothing', 0.4, async function () {
  if (!up()) return false;
  const a = await call('spirit.app.testicle.preferences', { preferences: { auto: true } });
  const b = await call('spirit.app.testicle.preferences', { preferences: { scriptJson: 'yes' } });
  const now = await call('spirit.app.testicle.preferences', {});
  const p = now.body && now.body.preferences;
  return (a.status !== 200 && b.status !== 200 && !!p && p.scriptJson === false && p.interactive === true) || false;
}, test.limit.quick);
let classified = false;
let quietAtStart = false;
test.run('manual at the start, nothing pressed: no run of any kind starts, the classifier included, for five seconds', 0.8, async function () {
  if (!up()) return false;
  quietAtStart = !(await until(function () { return Promise.resolve(starts().length > 0); }, 5000));
  return quietAtStart || false;
}, test.limit.slow, { why: 'it waits to see whether anything starts by itself' });
let firstPress = null;
test.run('a job started by hand in manual starts the classifier first, which classifies everything outstanding, and the job runs after it', 0.8, async function () {
  if (!up()) return false;
  const from = runlog().length;
  const r = await press(NONE, NONES);
  const began = await until(function () { return Promise.resolve(startOf(NONES, from).length > 0); }, 30000);
  const cls = startOf(CLS, from)[0], own = startOf(NONES, from)[0];
  firstPress = { r: r, cls: cls, own: own };
  const all = await until(function () { const t = tables(); return Promise.resolve(THREE.every(function (f) { const row = scriptRow(t, f); return !!row && !yes(row.reClassify); })); }, 30000);
  return (r.status === 200 && !!began && !!cls && !!own && cls.at <= own.at && !!all) || false;
}, test.limit.slow, { why: 'it presses one suite and waits for the classifier and the run' });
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
test.run('each fake has its own test, the classifier and the general test; -node only where it runs on the node, -browser only in a page', 0.8, function () {
  if (!classified) return false;
  const t = tables();
  const base = function (f) { return [OWN[f], CLS, GEN]; };
  return (sameSet(suitesOf(t, NONE), base(NONE).concat([GNODE, GBR])) && sameSet(suitesOf(t, BR), base(BR).concat([GBR])) &&
    sameSet(suitesOf(t, ND), base(ND).concat([GNODE]))) || false;
}, test.limit.quick);
test.run('manual, only one job pressed: no fake test runs but the one pressed, and the classifier ran once for it', 0.8, async function () {
  if (!classified || !firstPress) return false;
  await idle(15000);
  return (starts().every(function (l) { return l.suite === CLS || l.suite === NONES; }) && startOf(CLS).length >= 1 && startOf(NONES).length >= 1 && quietAtStart) || false;
}, test.limit.slow, { why: 'it waits for testicle to come to rest' });
test.run('the node answers while testicle starts and ends a run: pressed, no answer to preferences takes as long as 600 ms until the run is over', 0.8, async function () {
  if (!classified) return false;
  const from = runlog().length;
  await press(NONE, NONES);
  let worst = 0, asked = 0;
  const over = await until(async function () {
    const at = Date.now();
    const r = await call('spirit.app.testicle.preferences', {});
    if (r.status === 200) { asked += 1; worst = Math.max(worst, Date.now() - at); }
    return runlog().slice(from).some(function (l) { return l.ev === 'end' && l.suite === NONES; }) && (await notBusy());
  }, 12000);
  return (!!over && asked > 3 && worst < 600) || false;
}, test.limit.slow, { why: 'it presses one suite and asks until its run is over' });
const LOITERERS = [];
const pressedWhole = async function () {
  const from = runlog().length;
  await press(NONE, NONES);
  return !!(await until(function () { const n = startOf(NONES, from)[0]; return Promise.resolve(!!n && !!endOf(n)); }, 8000));
};
test.after(function () { LOITERERS.forEach(function (f) { f(); }); });
test.run('after a run that found nothing to end, a stray node with a record in the lab and a stray Chrome with a profile folder turn up: the next run ends both', 0.8, async function () {
  if (!classified || !(await pressedWhole())) return false;
  const { spawn } = require('child_process');
  const ROUTE = SPIRIT.requireScript('spirit/app/testicle/job/headlessbrowser/script.js').ROUTE;
  const profile = path.join(SPIRIT.requireScript('spirit/tempFolder/script.js').path(ROUTE, { run: s.run }), 'chrome-zzstray');
  const record = path.join(SPIRIT.requireScript('spirit/testicle/labNodes/script.js').NODES, 'zzstray.pid');
  const stray = function (arg) { const k = spawn(process.execPath, ['-e', 'setTimeout(function () {}, 60000)', arg], { stdio: 'ignore', windowsHide: true }); LOITERERS.push(function () { k.kill(); }); return k; };
  const gone = function (k) { return k.exitCode !== null || k.signalCode !== null; };
  const node = stray('zzstray'), chrome = stray('--user-data-dir=' + profile);
  LOITERERS.push(function () { fs.rmSync(record, { force: true }); fs.rmSync(profile, { recursive: true, force: true }); });
  fs.mkdirSync(profile, { recursive: true });
  fs.writeFileSync(record, String(node.pid));
  const stood = !gone(node) && !gone(chrome);
  const ran = await pressedWhole();
  const both = await until(function () { return Promise.resolve(gone(node) && gone(chrome)); }, 3000);
  return (stood && ran && !!both && !fs.existsSync(record)) || false;
}, test.limit.long, { why: 'it presses a suite twice and waits for two processes to end' });
test.run('a suite that goes on reporting is never ended for its length: three checks of four seconds, over the limit of ten together, all green', 0.8, async function () {
  if (!classified) return false;
  const titles = ['the first of three', 'the second of three', 'the third of three'];
  say(NONES, { tests: titles.map(function (x) { return { title: x, outcome: 'slow', ms: 4000 }; }) });
  const from = runlog().length;
  await press(NONE, NONES);
  const n = await until(function () { return Promise.resolve(endOf(startOf(NONES, from)[0] || {})); }, 25000);
  await idle(10000);
  const t = tables(), row = suiteRow(t, NONE, NONES);
  const green = titles.every(function (x) { const c = current(t, NONE, NONES, x); return !!c && yes(c.verified); });
  say(NONES, {});
  await press(NONE, NONES);
  await until(function () { return Promise.resolve(startOf(NONES, from).length > 1); }, 5000);
  await idle(5000);
  return (!!n && green && !!row && row.outcome === 'green') || false;
}, test.limit.long, { why: 'the suite it presses takes twelve seconds' });
test.run('a change shows one second later: the script row has the new bytes, its suites flagged needs running', 0.8, async function () {
  if (!classified) return false;
  const was = scriptRow(tables(), NONE);
  touch(NONE);
  await until(function () { const t = tables(); const n = scriptRow(t, NONE); return Promise.resolve(!!n && n.hash !== was.hash && [NONES, GEN].every(function (x) { const r = suiteRow(t, NONE, x); return !!r && yes(r.test); })); }, 1000);
  const t = tables();
  const now = scriptRow(t, NONE);
  return (!!was && !!now && now.hash !== was.hash && [NONES, GEN].every(function (x) { const r = suiteRow(t, NONE, x); return !!r && yes(r.test); })) || false;
}, test.limit.slow, { why: 'it waits the one second the box gives' });

const W2 = {};
let autoFrom = 0, rested = false;
test.run('set to auto, preferences answers interactive false, and every owed fake runs until testicle rests', 0.8, async function () {
  if (!classified) return false;
  say(BRS, { tests: [{ title: 'browser answers', outcome: 'red' }] });
  say(NONES, { tests: [{ title: 'script answers', outcome: 'slow', ms: 1200 }] });
  autoFrom = runlog().length;
  const r = await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await until(function () { return Promise.resolve(ownStarts(autoFrom).length >= 3); }, 20000);
  rested = !!(await idle(30000));
  return (r.status === 200 && !!r.body && !!r.body.preferences && r.body.preferences.interactive === false && rested) || false;
}, test.limit.long, { why: 'it waits for every owed fake to run' });
test.run('the -general fake runs once, handed all three', 0.6, function () {
  if (!rested) return false;
  const g = starts(autoFrom).filter(function (l) { return l.suite === GEN && l.given.length; });
  return (g.length === 1 && THREE.every(function (f) { return g[0].given.indexOf(f) !== -1; })) || false;
}, test.limit.quick);
test.run('-node is handed node and none, never browser; -browser browser and none, never node', 0.6, function () {
  if (!rested) return false;
  const one = function (suite) { const g = starts(autoFrom).filter(function (l) { return l.suite === suite && l.given.length; }); return g.length === 1 ? g[0].given : null; };
  return (sameSet(one(GNODE), [ND, NONE]) && sameSet(one(GBR), [BR, NONE])) || false;
}, test.limit.quick);
test.run('the general tests run before the own tests', 0.6, function () {
  if (!rested) return false;
  const all = starts(autoFrom);
  const lastGeneral = Math.max.apply(null, all.map(function (l, i) { return GENERALS.indexOf(l.suite) !== -1 && l.given.length ? i : -1; }));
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
test.run('no suite testicle runs is handed its job id, SPIRIT_JOB_ID', 0.8, function () {
  if (!rested) return false;
  const all = starts();
  return (all.length > 0 && all.every(function (l) { return l.job === false; })) || false;
}, test.limit.quick);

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
  const g0 = genStarts(reFrom).filter(function (l) { return l.given.length === 3; })[0];
  await until(function () { const c = current(tables(), BR, GEN, 'general judges it'); return Promise.resolve(!!c && Number(c.tested) >= g0.at); }, 1000);
  pressAt = runlog().length;
  const r = await press(NONE, NONES);
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await until(function () { return Promise.resolve(starts(pressAt).some(function (l) { return l.suite === NONES; })); }, 10000);
  const g = genStarts(reFrom)[0];
  const end = runlog().filter(function (l) { return l.ev === 'end' && l.pid === g.pid; })[0];
  const n = starts(pressAt).filter(function (l) { return l.suite === NONES; })[0];
  stopped = (r.status === 200 && !!end && end.at - g.at < 1800 && !!n && Array.isArray(n.alive) && n.alive.indexOf(GEN) === -1);
  return stopped || false;
}, test.limit.slow, { why: 'it waits for a batch to start, then presses' });
test.run('the stopped run is re-assembled from the flags, interactive too: the next general run is handed node, never browser, which reported', 0.8, async function () {
  if (!stopped) return false;
  const next = await until(function () { return Promise.resolve(genStarts(reFrom).length >= 2); }, 15000);
  await idle(20000);
  say(GEN, {});
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await idle(20000);
  const g = genStarts(reFrom)[1];
  return (!!next && !!g && g.given.indexOf(ND) !== -1 && g.given.indexOf(BR) === -1) || false;
}, test.limit.slow, { why: 'it waits for the general run again' });
test.run('browser, which reported before the stop, is done: its general suite row green, its flag cleared', 0.6, function () {
  if (!stopped) return false;
  const row = suiteRow(tables(), BR, GEN);
  return (!!row && row.outcome === 'green' && !yes(row.test)) || false;
}, test.limit.quick);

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
  await busyNow();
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
  await busyNow();
  await press(ND, NDS);
  const jumped = await until(function () { return Promise.resolve(startOf(NDS, from).length > 0); }, 5000);
  const mid = current(tables(), NONE, NONES, 'script answers');
  const n0 = startOf(NONES, from)[0], e0 = endOf(n0);
  const again = await until(function () { return Promise.resolve(startOf(NONES, from).length >= 2); }, 15000);
  await idle(20000);
  say(NONES, { tests: [{ title: 'script answers', outcome: 'slow', ms: 400 }] });
  const nd = startOf(NDS, from)[0];
  return (!!jumped && !!was && !!mid && mid.id === was.id && !!e0 && e0.at - n0.at < 1700 && !!nd && nd.at >= e0.at && !!again) || false;
}, test.limit.slow, { why: 'it waits out a stopped run and its re-run' });
test.run('switched to interactive during a run it started itself, testicle stops that run, starts it no more while interactive, and runs it again once back in auto', 0.8, async function () {
  if (!slowRan) return false;
  await idle(20000);
  say(NONES, SLOW);
  const from = runlog().length;
  touch(NONE);
  if (!(await until(function () { return Promise.resolve(startOf(NONES, from).length > 0); }, 15000))) return false;
  await busyNow();
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await until(function () { return Promise.resolve(startOf(NONES, from).length > 1); }, 4000);
  const n = startOf(NONES, from)[0], e = endOf(n);
  const whileInteractive = startOf(NONES, from).length;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  const again = await until(function () { return Promise.resolve(startOf(NONES, from).length >= 2); }, 15000);
  await idle(20000);
  say(NONES, { tests: [{ title: 'script answers', outcome: 'slow', ms: 400 }] });
  return (!!e && e.at - n.at < 1700 && whileInteractive === 1 && !!again) || false;
}, test.limit.long, { why: 'it waits out a stopped run, a quiet spell and its re-run' });

test.run('switched to interactive during a classification run, testicle ends that run at once as well: its process is gone within four seconds, and the classifier is not started again while interactive', 0.8, async function () {
  if (!slowRan) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await idle(20000);
  say(CLS, { wait: 40000 });
  const from = runlog().length;
  touch(BR);
  if (!(await until(function () { return Promise.resolve(startOf(CLS, from).length > 0); }, 15000))) { say(CLS, {}); return false; }
  await busyNow();
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await until(function () { const x = startOf(CLS, from)[0]; return Promise.resolve(!!x && !!endOf(x)); }, 4000);
  const k = startOf(CLS, from)[0];
  await until(function () { try { process.kill(k.pid, 0); return Promise.resolve(false); } catch (e) { return Promise.resolve(true); } }, 300);
  let alive = false;
  try { process.kill(k.pid, 0); alive = true; } catch (e) { alive = false; }
  const e = endOf(k);
  await until(function () { return Promise.resolve(startOf(CLS, from).length > 1); }, 3000);
  const again = startOf(CLS, from).length;
  say(CLS, {});
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await idle(20000);
  return (!alive && !!e && e.at - k.at < 4500 && again === 1) || false;
}, test.limit.long, { why: 'it waits out a classification run, its stop and a quiet spell' });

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
const changeDuring = async function (runScript, runSuite, title, changed) {
  say(runSuite, { tests: [{ title: title + ', slowly', outcome: 'slow', ms: 2000 }] });
  const from = runlog().length;
  await press(runScript, runSuite);
  if (!(await until(function () { return Promise.resolve(startOf(runSuite, from).length > 0); }, 5000))) return null;
  await busyNow();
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
  say(GEN, {}); say(BRS, {}); say(NONES, { tests: [{ title: 'script answers', outcome: 'slow', ms: 400 }] });
  THREE.forEach(touch);
  await until(function () { const t = tables(); return Promise.resolve(THREE.every(function (f) { const c = current(t, f, GEN, 'general judges it'); return !!c && yes(c.verified); })); }, 20000);
  await idle(30000);
  return (!!r && !r.stopped) || false;
}, test.limit.long, { why: 'it waits out a slow run and what follows' });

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
}, test.limit.long, { why: 'it waits for two rounds of runs' });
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
test.run('a suite red by a test that answered false has no reason: its verdict was reached', 0.8, function () {
  if (!ordered) return false;
  const r = suiteRow(tables(), ND, NDS);
  return (!!r && r.outcome === 'red' && 'reason' in r && !r.reason) || false;
}, test.limit.quick);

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
const SHAPE = {};
test.run('a general batch that hangs is killed past its limit, its script red with the reason hung', 0.8, async function () {
  if (!hung) return false;
  say(GEN, { stall: true });
  touch(NONE);
  SHAPE.killed = await until(function () { const r = suiteRow(tables(), NONE, GEN); return Promise.resolve(!!r && r.outcome === 'red' && r.reason === 'hung' && !yes(r.test)); }, 25000);
  if (!SHAPE.killed) say(GEN, {});
  return SHAPE.killed || false;
}, test.limit.long, { why: 'it waits for a stalled batch to be killed past its limit' });
test.run('after that hung batch testicle rests again, the row still red with the reason hung', 0.8, async function () {
  if (!SHAPE.killed) return false;
  const rest = await idle(28000);
  const r = suiteRow(tables(), NONE, GEN);
  SHAPE.red = !!rest && !!r && r.outcome === 'red' && r.reason === 'hung' && !yes(r.test);
  if (!SHAPE.red) say(GEN, {});
  return SHAPE.red || false;
}, test.limit.long, { why: 'it waits for the stalled whole-tree run after the batch to be killed past its limit' });
test.run('a json written beside that hung script flags its general row for no second run', 0.8, async function () {
  if (!SHAPE.red) return false;
  const from = runlog().length;
  put(path.posix.join(path.posix.dirname(NONE), 'zzShape.json'), JSON.stringify({ at: Date.now() }));
  let flagged = false;
  const watchUntil = Date.now() + 6000;
  while (Date.now() < watchUntil && !flagged) {
    const row = suiteRow(tables(), NONE, GEN);
    if (row && yes(row.test)) flagged = true;
    await sleep(25);
  }
  await idle(20000);
  say(GEN, {});
  SHAPE.held = !flagged && !starts(from).some(function (l) { return l.suite === GEN && l.given.indexOf(NONE) !== -1; });
  return SHAPE.held || false;
}, test.limit.long, { why: 'it watches the row while the json is seen and the stalled whole-tree run is killed' });
test.run('that hung general red runs again when its own script changes', 0.8, async function () {
  if (!SHAPE.held) return false;
  const from = runlog().length;
  SHAPE.from = from;
  touch(NONE);
  const again = await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === GEN && l.given.indexOf(NONE) !== -1; })); }, 15000);
  const green = await until(function () { const r = suiteRow(tables(), NONE, GEN); return Promise.resolve(!!r && r.outcome === 'green' && !yes(r.test)); }, 15000);
  await idle(15000);
  return (!!again && !!green) || false;
}, test.limit.long, { why: 'it waits for the general batch to run again on the changed script, and testicle to rest' });
test.run('every run testicle starts is handed the lab snapshot it took and the commit it took it at, so no run takes one of its own', 0.6, function () {
  const runs = starts(SHAPE.from || 0);
  const LABN = SPIRIT.requireScript('spirit/testicle/labNodes/script.js');
  return (runs.length > 0 && runs.every(function (l) { return /^[0-9a-f]{40,64}$/.test(String(l.lab)) && l.labHead === LABN.headNow(); })) || false;
}, test.limit.quick);

test.run('a run that crashes before reporting erases nothing: the hang stays current, the same row', 0.8, async function () {
  if (!hung) return false;
  const was = current(tables(), ND, NDS, 'node hangs');
  const from = runlog().length;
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

test.run('every suite the engine starts is handed SPIRIT_SCRIPT_LIST, a file listing the scripts of testicle\'s table', 0.6, function () {
  const starts = runlog().filter(function (l) { return l.ev === 'start'; });
  return (starts.length > 0 && starts.every(function (l) { return l.listed > 0; })) || false;
}, test.limit.quick);

test.run('a suite run again after its tests were timed is handed SPIRIT_TEST_TIMES, their known times', 0.6, function () {
  const seen = Object.create(null);
  let again = false;
  runlog().filter(function (l) { return l.ev === 'start'; }).forEach(function (l) { if (seen[l.suite] && l.timed) again = true; seen[l.suite] = true; });
  return again || false;
}, test.limit.quick);
test.run('however many timed runs testicle starts, it keeps one temp folder for their times: one owner row for it, not one per run', 0.6, function () {
  const timed = runlog().filter(function (l) { return l.ev === 'start' && l.timed; }).length;
  const tf = SPIRIT.requireScript('spirit/tempFolder/script.js');
  const root = path.dirname(tf.path('x', { run: s.run }));
  let rows = [];
  try { rows = fs.readdirSync(path.join(root, '.owners')).map(function (n) { try { return JSON.parse(fs.readFileSync(path.join(root, '.owners', n), 'utf8')); } catch (e) { return null; } }).filter(Boolean); } catch (e) { rows = []; }
  const forTimes = rows.filter(function (r) { return String(r.dir).split(path.sep).join('/').indexOf('/spirit/app/testicle/times') !== -1; });
  return (timed >= 2 && forTimes.length === 1) || false;
}, test.limit.quick);

test.run('a best time holds for the script it was measured on: run again unchanged a suite is handed its times, once its script changed it is handed none, and none of a check whose last result was red', 0.8, async function () {
  if (!rested) return false;
  const timedNow = async function (start) {
    const from = runlog().length;
    await start();
    if (!(await until(function () { const n = startOf(NDS, from)[0]; return Promise.resolve(!!n && !!endOf(n)); }, 10000))) return null;
    await idle(10000);
    return startOf(NDS, from)[0].timed;
  };
  await idle(15000);
  await timedNow(function () { return press(ND, NDS); });
  const again = await timedNow(function () { return press(ND, NDS); });
  const changed = await timedNow(function () { touch(ND); });
  await timedNow(function () { return press(ND, NDS); });
  await ask('testicle.result', { script: ND, suite: NDS, test: 'node answers', verified: false, severity: 0.5, ms: 5 });
  const afterRed = await timedNow(function () { return press(ND, NDS); });
  return again === true && changed === false && afterRed === false;
}, test.limit.long, { why: 'it waits for five runs' });

const LITTER = 'it leaves nothing new in the run folder', STRAY = 'it leaves no temp folder behind';
const dropTemp = function (suite) {
  try {
    const at = require('child_process').execFileSync(process.execPath, ['-e', 'process.stdout.write(require("./spirit/tempFolder/script.js").path(' + JSON.stringify(suite.replace(/\.js$/, '')) + '))'], { cwd: s.run, encoding: 'utf8' });
    if (at) fs.rmSync(at, { recursive: true, force: true });
  } catch (e) {  }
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
test.run('a run leaving a new file one folder down in the run folder is red on "it leaves nothing new in the run folder"', 0.8, async function () {
  if (!hung) return false;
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
  unput(path.join('spirit', 'zzDeep.js'));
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

const classifyPartsIn = function (text) {
  const out = [];
  const re = /"ttlParts":\{"job":\d+,"classify":(\d+)/g;
  let m;
  while ((m = re.exec(text))) out.push(Number(m[1]));
  return out;
};
const ttlsIn = function (text) {
  const out = [];
  const re = /"ttl":\s*(\d+)/g;
  let m = re.exec(text);
  while (m) { out.push(Number(m[1])); m = re.exec(text); }
  return out;
};
let unclassified = false;
const BLOCKED = { idleAfterMs: -1, endsAll: false };
test.run('a script the classifier cannot classify is red on "it loads, so it can be classified", and its own test does not run', 0.8, async function () {
  if (!hung) return false;
  say(CLS, { unclassifyable: [BR] });
  const from = runlog().length;
  touch(BR);
  const red = await until(function () { const c = current(tables(), BR, CLS, CLASSIFYABLE); return Promise.resolve(!!c && !yes(c.verified)); }, 15000);
  const lastEnd = function () { const l = runlog().slice(from).filter(function (x) { return x.ev === 'end'; }); return l.length ? l[l.length - 1].at : 0; };
  const settled = await until(function () { return notBusy(); }, 15000);
  BLOCKED.idleAfterMs = settled ? Date.now() - lastEnd() : -1;
  BLOCKED.endsAll = runlog().slice(from).filter(function (x) { return x.ev === 'start'; }).every(function (x) { return !!endOf(x); });
  const ran = starts(from).some(function (l) { return l.suite === BRS; });
  say(CLS, {});
  unclassified = !!red && !ran;
  return unclassified || false;
}, test.limit.long, { why: 'it waits for a classifying run' });
test.run('a suite that cannot run, its script unclassifiable, is no work: testicle is idle within three seconds of its last run ending', 0.8, function () {
  return (unclassified && BLOCKED.endsAll && BLOCKED.idleAfterMs >= 0 && BLOCKED.idleAfterMs <= 3000) || false;
}, test.limit.quick);
const VENDORED_ROW = 'spirit/element/markdownIt/lib/zzPlanted.js';
test.run('a vendored script whose rows another testicle wrote into the database while this one runs is dropped, its rows with it, when testicle next picks what to classify, and the classifier is not handed it', 0.8, async function () {
  if (!up()) return false;
  await idle(15000);
  let d = null;
  try {
    d = new DatabaseSync(DB, { timeout: 5000 });
    d.prepare('INSERT INTO script (name, hash, deleted, changed, reClassify) VALUES (?, ?, 0, ?, 1)').run(VENDORED_ROW, 'zz', Date.now());
    d.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested) VALUES (?, ?, ?, 1, 0, ?)').run(VENDORED_ROW, CLS, CLASSIFYABLE, Date.now());
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) {  } }
  if (nothingLeft(VENDORED_ROW)) return false;
  const from = runlog().length;
  touch(NONE);
  const gone = await until(function () { return Promise.resolve(nothingLeft(VENDORED_ROW)); }, 15000);
  await idle(15000);
  const handed = runlog().slice(from).some(function (l) { return l.suite === CLS && (l.given || []).indexOf(VENDORED_ROW) !== -1; });
  return (gone && !handed) || false;
}, test.limit.long, { why: 'it waits for testicle to pick its next job and for that job to end' });
test.run('a database already holding a vendored script\'s rows, testicle restarted on it: no row of it is left once testicle is idle after its start, and none comes back', 0.8, async function () {
  if (!up()) return false;
  await idle(15000);
  await N.stop();
  let d = null;
  try {
    d = new DatabaseSync(DB, { timeout: 5000 });
    d.prepare('INSERT INTO script (name, hash, deleted, changed, reClassify) VALUES (?, ?, 0, ?, 1)').run(VENDORED_ROW, 'zz', Date.now());
    d.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested) VALUES (?, ?, ?, 1, 0, ?)').run(VENDORED_ROW, CLS, CLASSIFYABLE, Date.now());
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) {  } }
  if (nothingLeft(VENDORED_ROW)) return false;
  if (!(await boot())) return false;
  await idle(20000);
  const clearAfterStart = nothingLeft(VENDORED_ROW);
  touch(NONE);
  await idle(20000);
  return (clearAfterStart && nothingLeft(VENDORED_ROW)) || false;
}, test.limit.long, { why: 'it restarts the scratch node and waits for testicle to be idle twice' });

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
}, test.limit.long, { why: 'it waits for a classifying run' });

test.run('a change to a script the classifier names, one of its parts, classifies every fake again too, as a change to the classifier itself does', 0.8, async function () {
  if (!unclassified) return false;
  await idle(15000);
  const t0 = Date.now();
  touch(CLS_PART);
  const ok = await until(function () {
    const t = tables();
    return Promise.resolve(THREE.every(function (f) { const c = current(t, f, CLS, CLASSIFYABLE); return !!c && Number(c.tested) >= t0 && yes(c.verified); }));
  }, 15000);
  await idle(15000);
  return !!ok || false;
}, test.limit.long, { why: 'it waits for a classifying run' });

test.run('while the classifier runs testicle\'s own stream carries in ttlParts.classify the milliseconds left of the classify run, from above zero down to 0, once classifications of about a second are known', 0.9, async function () {
  if (!unclassified) return false;
  await idle(15000);
  say(CLS, { wait: 1000 });
  touch(CLS);
  await busyNow(5000);
  await idle(60000);
  const heard = listen();
  await heardOn(heard);
  touch(CLS);
  await busyNow(5000);
  await idle(60000);
  heard.stop();
  say(CLS, {});
  const all = classifyPartsIn(heard.text);
  const lead = all.findIndex(function (x) { return x > 0; });
  const seen = (lead === -1 ? [] : all.slice(lead)).filter(function (x, i, l) { return i === 0 || x !== l[i - 1]; });
  const totals = (heard.text.match(/classifier[^}]*?total\\*"?:\s*(\d+)/g) || []).map(function (m) { return Number(/(\d+)$/.exec(m)[1]); });
  const most = totals.length ? Math.max.apply(null, totals) : 0;
  return (most > 0 && seen.length >= 2 && seen.every(function (x) { return x >= 0 && x <= most * 1500 + 300000; }) && seen[0] >= (most - 1) * 800 && seen[seen.length - 1] === 0) || false;
}, test.limit.long, { why: 'it classifies the fakes once at a second each, then again while it listens to the stream' });

const depRows = function () { let d = null; try { d = db(); return d.prepare('SELECT * FROM dependency').all(); } catch (e) { return []; } finally { try { if (d) d.close(); } catch (e) {  } } };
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
test.run('a script\'s own test run adds nothing to its requires: none\'s own test loads spirit/tempFolder, and none still lists no tempFolder after it ran', 0.8, async function () {
  if (!up()) return false;
  await idle(15000);
  say(NONES, { stray: true });
  const from = runlog().length;
  await press(NONE, NONES);
  const ran = await until(function () { return Promise.resolve(runlog().slice(from).some(function (l) { return l.ev === 'end' && l.suite === NONES; })); }, 15000);
  await idle(15000);
  say(NONES, {});
  const added = depRows().filter(function (r) { return r.script === NONE && /tempFolder\/script\.js$/.test(String(r.requires)); });
  return (!!ran && added.length === 0) || false;
}, test.limit.long, { why: 'it runs none\'s own test and waits for testicle to be idle again' });
test.run('suite.whole.lab grants the whole lab to the running suite before its first result alone: refused suite-not-running when it is not running, started while its first test runs, refused suite-past-first-test after; the suite asking for it with test.wholeLab() runs green', 0.8, async function () {
  if (!up()) return false;
  await idle(15000);
  const idleAsk = await ask('suite.whole.lab', { suite: NONES });
  say(NONES, { wholeLab: true, tests: [{ title: 'zz first, slow', outcome: 'slow', ms: 3000 }, { title: 'zz second, slow', outcome: 'slow', ms: 3000 }] });
  const from = runlog().length;
  await press(NONE, NONES);
  await until(function () { return Promise.resolve(runlog().slice(from).some(function (l) { return l.ev === 'start' && l.suite === NONES; })); }, 15000);
  const during = await ask('suite.whole.lab', { suite: NONES });
  await until(function () { const c = current(tables(), NONE, NONES, 'zz first, slow'); return Promise.resolve(!!c); }, 15000);
  const after = await ask('suite.whole.lab', { suite: NONES });
  await idle(20000);
  say(NONES, {});
  const green = current(tables(), NONE, NONES, 'zz second, slow');
  return (idleAsk.status === 409 && /suite-not-running/.test(idleAsk.text) && during.status === 200 && !!during.body && during.body.started === true && after.status === 409 && /suite-past-first-test/.test(after.text) && !!green && yes(green.verified)) || false;
}, test.limit.long, { why: 'it runs a planted suite of two slow tests and asks during it' });
test.run('a change to browser re-runs the own test of none, which depends on it', 0.8, async function () {
  if (!linked) return false;
  const from = runlog().length;
  touch(BR);
  const again = await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === NONES; })); }, 15000);
  await idle(15000);
  return !!again || false;
}, test.limit.slow, { why: 'it waits for the dependent run' });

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
  unput(BAD);
  const ok = await until(function () { return Promise.resolve(wholeStarts(from).filter(function (l) { return !l.given.length; }).length >= 3); }, 20000);
  await idle(20000);
  const erased = rowsOf(tables(), BR, RUNNERS[0], WHOLE_TITLE).length === 0;
  RUNNERS.forEach(unput);
  await idle(20000);
  return (!!ok && erased) || false;
}, test.limit.slow, { why: 'it waits for the runners to run again' });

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
const VARIATIONS = [{}, { script: ND }, { suite: BRS }, { script: NONE, suite: NONES }, { result: 'red' }, { result: 'green' },
  { script: BR, result: 'green' }, { suite: NDS, result: 'green' }, { text: 'answers' }, { script: ND, text: 'node' }];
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
  await until(function () { const row = suiteRow(tables(), NONE, NONES); return Promise.resolve(!row || row.outcome !== 'green'); }, 500);
  const row = suiteRow(tables(), NONE, NONES);
  return (r.status === 200 && !!row && row.outcome === 'green') || false;
}, test.limit.quick);

test.run('a -browser result for the node-only fake is refused, and no row of it stands', 0.6, async function () {
  if (!up()) return false;
  const r = await ask('testicle.result', { script: ND, suite: GBR, test: 'node is no page', verified: false, severity: 0.8 });
  const t = tables();
  const srow = suiteRow(t, ND, GBR);
  return (judged(r) && !rowsOf(t, ND, GBR, 'node is no page').length && !(srow && !yes(srow.deleted))) || false;
}, test.limit.quick);

test.run('a title change is refused: no row of it, the same title, not once a literal in its suite file, a suite with edits of its own', 0.6, async function () {
  if (!up()) return false;
  const code = function (r) { return String((r.body && r.body.code) || ''); };
  const a = await ask('testicle.rename', { script: ND, suite: NDS, oldTitle: 'node never said this', title: 'node says it now' });
  const b = await ask('testicle.rename', { script: ND, suite: NDS, oldTitle: 'node answers', title: 'node answers' });
  const c = await ask('testicle.rename', { script: ND, suite: NDS, oldTitle: LEFTOVER, title: 'node left nothing' });
  const d = await ask('testicle.rename', { script: ND, suite: NDS, oldTitle: 'node answers', title: 'node answers renamed' });
  const t = tables();
  return (code(a) === 'no-such-test' && code(b) === 'same-title' && code(c) === 'not-found-once' && code(d) === 'suite-has-edits' &&
    !rowsOf(t, ND, NDS, 'node left nothing').length && !rowsOf(t, ND, NDS, 'node answers renamed').length) || false;
}, test.limit.quick);

const HOLD_RED = { script: NONE, suite: NONES, test: 'none is held' };
const refusedByHold = function (r) { return r.status >= 400 && !(r.body && /no-such-verb|no-interface/.test(String(r.body.code || ''))) && !/no verb/.test(r.text); };
const answers = function (r, v) { return r.body === v || (!!r.body && typeof r.body === 'object' && r.body.holder === v) || r.text === JSON.stringify(v); };
const heldRow = function () { let d = null; try { d = db(); return d.prepare('SELECT heldBy, heldSince FROM testicle WHERE current = 1 AND script = ? AND suite = ? AND test = ?').get(HOLD_RED.script, HOLD_RED.suite, HOLD_RED.test) || null; } catch (e) { return null; } finally { try { if (d) d.close(); } catch (e) {  } } };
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
  const d = new DatabaseSync(DB, { timeout: 5000 });
  try { d.prepare('UPDATE testicle SET heldSince = ? WHERE current = 1 AND script = ? AND suite = ? AND test = ?').run(Date.now() - 61 * 60000, HOLD_RED.script, HOLD_RED.suite, HOLD_RED.test); } finally { d.close(); }
  const r = await ask('testicle.hold', Object.assign({ holder: HOLD.me }, HOLD_RED));
  await ask('testicle.hold', HOLD_RED);
  return (r.status === 200 && answers(r, HOLD.me)) || false;
}, test.limit.quick);

const testicleAnswers = function () { return call('spirit.app.testicle.busy', {}).then(function (r) { return r.status === 200; }); };
let off = null;
test.run('testicle turned off, the node staying up; while it is off, browser\'s own test is removed and none changes', 0.6, async function () {
  if (!up()) return false;
  await idle(15000);
  await call('spirit.app.active', { key: 'spirit.app.testicle', active: false });
  const gone = await until(function () { return testicleAnswers().then(function (a) { return !a; }); }, 30000);
  if (!gone) return false;
  off = { hash: (scriptRow(tables(), NONE) || {}).hash };
  unput(BRS);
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
  unput(ND);
  return !!(await until(function () { return Promise.resolve(nothingLeft(ND)); }, 1000)) || false;
}, test.limit.slow, { why: 'it plants the rows, then waits the one second the box gives' });
test.run('a result reported for the removed node fake is refused "no such file", and no row of it comes back in any table', 0.6, async function () {
  if (!up()) return false;
  const r = await ask('testicle.result', { script: ND, suite: NDS, test: 'node answers late', verified: false, severity: 0.8 });
  await until(function () { return Promise.resolve(!nothingLeft(ND)); }, 500);
  return (r.status >= 400 && /no such file/.test(r.text) && nothingLeft(ND)) || false;
}, test.limit.quick);

test.run('the testicle table holds the columns ms and limitMs, whole numbers, 0 for every row that had none', 0.6, function () {
  if (!up()) return false;
  let d = null;
  try {
    d = db();
    const cols = d.prepare('PRAGMA table_info(testicle)').all();
    const ok = function (n) { const c = cols.filter(function (x) { return x.name === n; })[0]; return !!c && /INT/i.test(c.type) && String(c.dflt_value) === '0' && Number(c.notnull) === 1; };
    return (ok('ms') && ok('limitMs')) || false;
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) {  } }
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

test.run('testicle.timeLimit sets the limit of a test with a row by hand and answers its row holding it; ms 0 takes it off', 0.6, async function () {
  if (!up()) return false;
  const put = parsed((await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is limited by hand', verified: true, severity: 0.2, ms: 400 })).text);
  const set = await ask('testicle.time.limit', { script: NONE, suite: NONES, test: 'none is limited by hand', ms: 5000 });
  const a = parsed(set.text);
  const off = await ask('testicle.time.limit', { script: NONE, suite: NONES, test: 'none is limited by hand', ms: 0 });
  const b = parsed(off.text);
  return (!!put && set.status === 200 && !!a && a.limitMs === 5000 && a.ms === 400 && a.test === 'none is limited by hand' && off.status === 200 && !!b && b.limitMs === 0) || false;
}, test.limit.quick);
test.run('the limit set by hand is kept on the test\'s row in the table', 0.6, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is limited and kept', verified: true, severity: 0.2, ms: 300 });
  const set = await ask('testicle.time.limit', { script: NONE, suite: NONES, test: 'none is limited and kept', ms: 2500 });
  let d = null;
  try {
    d = db();
    const row = d.prepare('SELECT limitMs FROM testicle WHERE script = ? AND suite = ? AND test = ? AND current = 1').get(NONE, NONES, 'none is limited and kept');
    return (set.status === 200 && !!row && Number(row.limitMs) === 2500) || false;
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) {  } }
}, test.limit.quick);
test.run('testicle.timeLimit of a test with no current row is refused "no row of that script, suite and title"', 0.4, async function () {
  if (!up()) return false;
  const r = await ask('testicle.time.limit', { script: NONE, suite: NONES, test: 'none has no such test', ms: 1000 });
  return (r.status >= 400 && /no row of that script, suite and title/.test(r.text)) || false;
}, test.limit.quick);
test.run('testicle.timeLimit with an ms that is no count, a fraction or a negative, is refused, and a whole ms is taken', 0.4, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is limited badly', verified: true, severity: 0.2, ms: 10 });
  const good = await ask('testicle.time.limit', { script: NONE, suite: NONES, test: 'none is limited badly', ms: 1500 });
  if (good.status !== 200) return false;
  for (const ms of [-1, 1.5, 'x']) {
    const r = await ask('testicle.time.limit', { script: NONE, suite: NONES, test: 'none is limited badly', ms: ms });
    if (!(r.status >= 400)) return false;
  }
  return true;
}, test.limit.quick);
test.run('testicle.timeLimit has the suite run again for that script', 0.6, async function () {
  if (!up()) return false;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is limited then run', verified: true, severity: 0.2, ms: 20 });
  const starts = function () { return runlog().filter(function (e) { return e.suite === NONES && e.ev === 'start'; }).length; };
  const before = starts();
  const r = await ask('testicle.time.limit', { script: NONE, suite: NONES, test: 'none is limited then run', ms: 3000 });
  if (r.status !== 200) return false;
  return !!(await until(function () { const row = suiteRow(tables(), NONE, NONES); return Promise.resolve(starts() > before || (!!row && yes(row.test))); }, 8000));
}, test.limit.slow, { why: 'it waits for a run to start after the press' });

test.run('a failed row whose suite is flagged to run again is still in the red answer of testicle.search, which holds no pending word', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  const title = 'none is red and then flagged';
  await ask('testicle.result', { script: NONE, suite: NONES, test: title, verified: false, severity: 0.5 });
  const redBefore = items(await ask('testicle.search', { result: 'red', script: NONE, suite: NONES, text: '' })).some(function (r) { return r.test === title; });
  touch(NONE);
  await until(flagged(NONE, NONES), 1200);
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

test.run('red answers at most 10 failed rows, the most severe first, and leaves out the two least severe of twelve planted', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  for (let i = 0; i < 12; i++) await ask('testicle.result', { script: NONE, suite: NONES, test: 'node is red for the verb ' + i, verified: false, severity: 0.95 + i * 0.004 });
  await ask('suite.set', { script: NONE, suite: NONES, success: false });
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
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  const title = 'none is red and flagged for the verb';
  await ask('testicle.result', { script: NONE, suite: NONES, test: title, verified: false, severity: 0.999 });
  await ask('suite.set', { script: NONE, suite: NONES, success: false });
  const before = items(await ask('red', {})).some(function (x) { return x.test === title; });
  touch(NONE);
  await until(flagged(NONE, NONES), 1200);
  const after = items(await ask('red', {})).some(function (x) { return x.test === title; });
  const searched = items(await ask('testicle.search', { result: 'red', script: NONE, suite: NONES, text: '' })).some(function (x) { return x.test === title; });
  return (before && !after && searched) || false;
}, test.limit.slow, { why: 'it waits the second a change takes to flag its suites' });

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
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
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

test.run('runLimit.get answers the limit of the whole run in ms as runLimit, 0 for none, and runLimit.set sets it and answers it, 0 taking it off', 0.6, async function () {
  if (!up()) return false;
  const a = parsed((await ask('run.limit.get', {})).text);
  const set = await ask('run.limit.set', { runLimit: 600000 });
  const b = parsed(set.text);
  const c = parsed((await ask('run.limit.get', {})).text);
  const off = parsed((await ask('run.limit.set', { runLimit: 0 })).text);
  return (!!a && Number.isInteger(a.runLimit) && set.status === 200 && !!b && b.runLimit === 600000 && !!c && c.runLimit === 600000 && !!off && off.runLimit === 0) || false;
}, test.limit.quick);
test.run('runLimit.set with a runLimit that is no count is refused', 0.4, async function () {
  if (!up()) return false;
  const good = await ask('run.limit.set', { runLimit: 5000 });
  if (good.status !== 200) return false;
  for (const ms of [-1, 1.5, 'x']) { if (!((await ask('run.limit.set', { runLimit: ms })).status >= 400)) return false; }
  await ask('run.limit.set', { runLimit: 0 });
  return true;
}, test.limit.quick);

const settledOn = function (heard, read) { let was = null, since = Date.now(); return until(function () { const now = JSON.stringify(read(heard.text).slice(-1)); if (now !== was) { was = now; since = Date.now(); } return Promise.resolve(now !== '[]' && Date.now() - since >= 1500); }, 8000); };
const redsIn = function (text) { const out = []; const re = /"reds":(\d+)/g; let m; while ((m = re.exec(text))) out.push(Number(m[1])); return out; };
test.run('flagging the suite of a failed row to run again leaves the error count the stream tells as it was', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  const heard = listen();
  await heardOn(heard);
  const m0 = heard.text.length;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is red for the count', verified: false, severity: 0.5 });
  await settledOn(heard, redsIn);
  const before = redsIn(heard.text);
  const m1 = heard.text.length;
  touch(NONE);
  await until(function () { return flagged(NONE, NONES)().then(function (f) { return f && /"reds":/.test(heard.text.slice(m1)); }); }, 5000);
  const all = redsIn(heard.text);
  const stands = !!current(tables(), NONE, NONES, 'none is red for the count');
  heard.stop();
  return (stands && before.length > 0 && before[before.length - 1] >= 1 && all[all.length - 1] === before[before.length - 1]) || false;
}, test.limit.long, { why: 'it waits for the stream to tell the count, flags the suite, and waits for the flag' });
const COGNITIVE = 'spirit/app/testicle/zzjob/cognitive/job/zzjob.json';
test.run('a failed row of the cognitive suite, at any severity, leaves the error count the stream tells and the red search as they were, and a failed row of a code suite raises the count by one', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(60000);
  await busyNow(3000);
  await idle(60000);
  const heard = listen();
  await heardOn(heard);
  const m0 = heard.text.length;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is red for the count baseline', verified: false, severity: 0.5 });
  await settledOn(heard, redsIn);
  const base = redsIn(heard.text);
  const at = base[base.length - 1];
  const m1 = heard.text.length;
  await ask('testicle.result', { script: NONE, suite: COGNITIVE, test: 'cognitive: a gap of the documentation', verified: false, severity: 0.9 });
  await ask('testicle.result', { script: NONE, suite: COGNITIVE, test: 'cognitive: another gap', verified: false, severity: 0.1 });
  await settledOn(heard, redsIn);
  const afterCognitive = redsIn(heard.text);
  const searched = items(await ask('testicle.search', { result: 'red', script: NONE, text: '' })).map(function (r) { return r.suite; });
  const same = afterCognitive[afterCognitive.length - 1] === at;
  const m2 = heard.text.length;
  await ask('testicle.result', { script: NONE, suite: NONES, test: 'none is red for the count, a code red', verified: false, severity: 0.2 });
  await until(function () { const r = redsIn(heard.text.slice(m2)); return Promise.resolve(r.length > 0 && r[r.length - 1] === at + 1); }, 5000);
  const afterCode = redsIn(heard.text);
  heard.stop();
  return (base.length > 0 && at >= 1 && same && afterCode[afterCode.length - 1] === at + 1 && searched.indexOf(NONES) !== -1) || false;
}, test.limit.long, { why: 'it waits for the stream to tell the count three times' });
test.run('the red verb leaves out the rows of the cognitive suite, however severe, and keeps those of a test folder under cognitive/job', 0.8, async function () {
  if (!up()) return false;
  const OWNJOB = 'spirit/app/testicle/zz/cognitive/job/zz/test/script.js';
  await ask('testicle.result', { script: NONE, suite: OWNJOB, test: 'a job app\'s own test fails', verified: false, severity: 1 });
  await ask('testicle.result', { script: NONE, suite: COGNITIVE, test: 'cognitive: the most severe gap', verified: false, severity: 1 });
  const r = await ask('red', {});
  const rows = items(r);
  return (r.status === 200 && rows.some(function (x) { return x.suite === OWNJOB; }) && rows.every(function (x) { return x.suite !== COGNITIVE; })) || false;
}, test.limit.slow, { why: 'a node is asked' });
const bluesIn = function (text) { const out = []; const re = /"blues":(\d+)/g; let m; while ((m = re.exec(text))) out.push(Number(m[1])); return out; };
test.run('the stream tells as blues how many scripts hold a failed row of the cognitive suite: two on one script count once, passed ones leave it, and the red count never moves', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(60000);
  const heard = listen();
  await heardOn(heard);
  const last = function (list) { return list[list.length - 1]; };
  const tell = async function (title, verified) { await ask('testicle.result', { script: BR, suite: COGNITIVE, test: title, verified: verified, severity: verified ? 0 : 0.5 }); await settledOn(heard, bluesIn); return { blues: last(bluesIn(heard.text)), reds: last(redsIn(heard.text)) }; };
  const start = await tell('cognitive: blue one', true);
  const one = await tell('cognitive: blue one', false);
  const two = await tell('cognitive: blue two', false);
  await tell('cognitive: blue one', true);
  const none = await tell('cognitive: blue two', true);
  heard.stop();
  return (typeof start.blues === 'number' && one.blues === start.blues + 1 && two.blues === one.blues && none.blues === start.blues && [one, two, none].every(function (x) { return x.reds === start.reds; })) || false;
}, test.limit.long, { why: 'it waits for the stream to tell the counts five times' });
function listen() {
  const ctl = new AbortController();
  const got = { text: '', stop: function () { try { ctl.abort(); } catch (e) {  } } };
  fetch(N.base + '/spirit', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }) })
    .then(async function (r) { const rd = r.body.getReader(); const dec = new TextDecoder(); for (;;) { const c = await rd.read(); if (c.done) return; got.text += dec.decode(c.value, { stream: true }); } })
    .catch(function () {  });
  return got;
}
const alarmsIn = function (text) { const out = []; const re = /"alarm":"((?:[^"\\]|\\.)*)"/g; let m; while ((m = re.exec(text))) out.push(m[1]); return out; };
test.run('a run that ends past the whole run\'s limit has the engine tell "running everything took X ms, past its limit Y" in the stream', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  say(NONES, { tests: [{ title: 'none is slow for the alarm', outcome: 'slow', ms: 700 }] });
  const heard = listen();
  await heardOn(heard);
  await ask('run.limit.set', { runLimit: 300 });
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
  await heardOn(heard);
  await press(NONE, NONES);
  await idle(30000);
  await until(function () { return Promise.resolve(alarmsIn(heard.text).indexOf('') !== -1); }, 500);
  const a = alarmsIn(heard.text);
  const first = a.indexOf('');
  await ask('run.limit.set', { runLimit: 0 });
  heard.stop();
  return (a.length > 0 && first >= 0 && alarmsIn(W2.heard || '').some(function (x) { return /^running everything took \d+ ms and runs on, past its limit 300$/.test(x); })) || false;
}, test.limit.slow, { why: 'it runs a fake twice and waits for each end' });

test.run('testicle.db holds an index of the testicle table on script, suite, test and id, in that order, and a testHash column', 0.4, function () {
  if (!up()) return false;
  let d = null;
  try {
    d = db();
    const idx = d.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'testicle'").all().some(function (r) {
      return d.prepare('PRAGMA index_info(' + JSON.stringify(r.name) + ')').all().map(function (c) { return c.name; }).join() === 'script,suite,test,id';
    });
    return (idx && d.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'testHash'; })) || false;
  } catch (e) { return false; } finally { try { if (d) d.close(); } catch (e) {  } }
}, test.limit.quick);

test.run("testicle's manifest.json sets remote false, and its remote refuses every call with \"no remote support\"", 0.6, async function () {
  if (!up()) return false;
  let m = null;
  try { m = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'manifest.json'), 'utf8')); } catch (e) { return false; }
  const r = await call('spirit.app.testicle.remote', {});
  return (!!m && m.remote === false && r.status >= 400 && /no remote support/.test(r.text)) || false;
}, test.limit.quick);
const ZJ = 'spirit/app/testicle/zzjob/';
const JOB = COGNITIVE;
const JUDGES = 'zz judges the documentation';
let CALLS = '';
const jobCalls = function () { try { return fs.readFileSync(CALLS, 'utf8').split('\n').filter(Boolean).map(parsed); } catch (e) { return []; } };
function plantJob() {
  CALLS = path.join(s.root, 'jobcalls.txt');
  put(ZJ + 'script.js', "'use strict';\nif (typeof require === 'function') require('../../../script.js').requireScript('" + ZJ + "client/script.js'); else window.spirit.requireScript('" + ZJ + "client/script.js');\nmodule.exports = {\n  verbs: ['run'],\n};\n");
  put(ZJ + 'client/script.js', "'use strict';\n(function client(given, out) {\n  var OUT = out || {};\n  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;\n  var D = typeof require === 'function' ? require('../../../../script.js').requireScript('spirit/client/script.js') : given;\n  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }\n  D.makeStore(OUT, 'spirit.app.testicle.zzjob', function () { return {}; });\n}());\n");
  put(ZJ + 'manifest.json', JSON.stringify({ icon: 'z', label: 'zz job', intrinsic: false, runArguments: true }));
  put(ZJ + 'run.json', JSON.stringify({ description: 'A stand-in cognitive job: notes the call and reports one script passed.', request: { script: 'spirit/type/string/file/scriptSelect/script.js?' }, reply: {} }));
  put(ZJ + 'cgi/script.js', "'use strict';\nrequire('../../../../script.js');\nconst fs = require('fs');\nconst appServer = spirit.requireScript('spirit/server/app/script.js');\n" +
    "appServer.serve({ run: { handler: function (args) { fs.appendFileSync(" + JSON.stringify(CALLS) + ", JSON.stringify({ script: (args && args.script) || '' }) + '\\n');\n" +
    "  setImmediate(function () { Promise.resolve(spirit.requireScript('spirit/app/testicle/script.js')).then(function (t) { return t['testicle.result']({ script: " + JSON.stringify(NONE) + ", suite: " + JSON.stringify(JOB) + ", test: " + JSON.stringify(JUDGES) + ", verified: true, severity: 0 }); }).then(null, function () {}).then(function () { setTimeout(function () { process.exit(0); }, 250); }); });\n" +
    "  return {}; } } });\n");
  put(JOB, JSON.stringify({ prompt: 'zz' }));
  const on = path.join(s.run, ...SPIRIT.statePath(SPIRIT.slashedPath('spirit.app.testicle.zzjob')).split('/'));
  put(path.relative(s.run, path.join(on, 'node.json')), JSON.stringify({ active: true }));
}
const dueFor = async function (title, script) {
  const r = await ask('testicle.search', { script: script || '', suite: JOB, test: title, due: true, text: '' });
  return r.status === 200 ? ((r.body && r.body.items) || []).map(function (i) { return String(i.key || '').split('|')[0]; }) : null;
};
test.run('a node restarts with a stand-in cognitive job app planted, and the stand-in answers run', 0.2, async function () {
  if (!s) return false;
  await N.stop();
  ctrl = {}; fs.writeFileSync(CTRL, '{}');
  plantJob();
  const ok = await boot();
  if (!ok) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  const r = await call('spirit.app.testicle.zzjob.run', {});
  const heard = await until(function () { return Promise.resolve(jobCalls().length >= 1); }, 20000);
  await idle(30000);
  return (r.status === 200 && !!heard) || false;
}, test.limit.slow, { why: 'it restarts the provided node' });
test.run('testicle.search.json takes due, a boolean that may be left out', 0.4, function () {
  let j = null;
  try { j = VR.shaped(JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'testicle.search.json'), 'utf8'))); } catch (e) { return false; }
  return j.request.due === 'spirit/type/boolean/script.js?';
}, test.limit.quick);
test.run('testicle.search with due, a blank script, a suite and a test title answers the scripts never judged under that title', 0.8, async function () {
  if (!up()) return false;
  const keys = await dueFor('zz a title nothing was judged under');
  return (!!keys && [NONE, BR].every(function (f) { return keys.indexOf(f) !== -1; })) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('a script with a current row of that suite and title, red or green, is not due; one without is', 0.8, async function () {
  if (!up()) return false;
  const title = 'zz judged red and green';
  await ask('testicle.result', { script: NONE, suite: JOB, test: title, verified: false, severity: 0.5 });
  await ask('testicle.result', { script: BR, suite: JOB, test: title, verified: true, severity: 0 });
  const keys = await dueFor(title);
  return (!!keys && keys.indexOf(NONE) === -1 && keys.indexOf(BR) === -1 && keys.indexOf('spirit/app/testicle/client/script.js') !== -1) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('a judged script is due again once its script changes, and one that did not change is not', 0.8, async function () {
  if (!up()) return false;
  const title = 'zz judged then changed';
  await ask('testicle.result', { script: NONE, suite: JOB, test: title, verified: true, severity: 0 });
  await ask('testicle.result', { script: BR, suite: JOB, test: title, verified: true, severity: 0 });
  const before = await dueFor(title);
  touch(NONE);
  const back = await until(async function () { const k = await dueFor(title); return !!k && k.indexOf(NONE) !== -1; }, 10000);
  const after = await dueFor(title);
  return (!!before && before.indexOf(NONE) === -1 && !!back && !!after && after.indexOf(BR) === -1) || false;
}, test.limit.slow, { why: 'it waits for testicle to see the change' });
test.run('a change of a judged script never starts the job\'s run, interactive or auto: a cognitive job runs only when it is asked (Andy: "identifyGaps must never run automatically since it may affect the users wallet")', 0.9, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await ask('testicle.result', { script: NONE, suite: JOB, test: JUDGES, verified: true, severity: 0 });
  await idle(30000);
  fs.writeFileSync(CALLS, '');
  touch(NONE);
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  const settled = await idle(60000);
  const none = jobCalls().length === 0;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  return (!!settled && none) || false;
}, test.limit.slow, { why: 'it waits for testicle to see the change and to go idle in auto' });
test.run('due answers a script deeper under a test folder, a rule module, and never a file directly in one', 0.8, async function () {
  if (!up()) return false;
  const deep = 'spirit/app/testicle/zz/test/any/zzRule/script.js';
  const own = 'spirit/app/testicle/zz/test/any/zzRule/test/script.js';
  put(deep, "'use strict';\nmodule.exports = {};\n");
  put(own, "'use strict';\n");
  let keys = null;
  await until(function () { return dueFor('zz a title for the rule module', deep).then(function (k) { keys = k; return !!k && k.indexOf(deep) !== -1; }); }, 5000);
  const others = (await dueFor('zz a title for the rule module', own) || []).concat(await dueFor('zz a title for the rule module', NONES) || []);
  return (!!keys && keys.indexOf(deep) !== -1 && !others.length) || false;
}, test.limit.long, { why: 'the tree is scanned and a node is asked' });
const RALL = path.join('spirit', 'state', 'app', 'testicle', 'data', 'runAllResults.json');
const resultsOf = function () { try { return JSON.parse(fs.readFileSync(path.join(s.run, RALL), 'utf8')); } catch (e) { return null; } };
const isPidAlive = function (pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const OWNS = [NONES, BRS, NDS];
const RA = {};
test.run('run.all.json, the verb\'s description, sits beside run.json in testicle\'s folder and names a description', 0.4, function () {
  try { const d = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'run.all.json'), 'utf8')); return typeof d.description === 'string' && d.description.length > 0; } catch (e) { return false; }
}, test.limit.quick);
test.run('the three fakes and their own tests are planted again, as earlier checks removed two, and the engine holds a row for each own suite', 0.6, async function () {
  if (!up()) return false;
  THREE.forEach(function (f) {
    if (!fs.existsSync(abs(f))) put(f, "'use strict';\n// " + f + '\n');
    if (!fs.existsSync(abs(OWN[f]))) put(OWN[f], OWN_FAKE(PATHS(OWN[f]), path.posix.basename(path.posix.dirname(f))));
  });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(60000);
  const held = await until(function () { const t = tables(); return Promise.resolve(THREE.every(function (f) { return !!suiteRow(t, f, OWN[f]); })); }, 60000);
  await idle(60000);
  return !!held;
}, test.limit.long, { why: 'it plants two fakes and waits for the engine to register them and run them' });
test.run('runAll is a verb testicle serves: it is not refused as a verb it has not', 0.6, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  const r = await ask('run.all', {});
  RA.first = r;
  await idle(60000);
  return r.status === 200 || false;
}, test.limit.long, { why: 'it asks for a full run and waits for the end' });
test.run('runAll marks every suite as needing running: each of the three own suites runs again though nothing changed', 0.8, async function () {
  if (!up()) return false;
  await idle(30000);
  const from = runlog().length;
  await ask('run.all', {});
  const ran = await until(function () { return Promise.resolve(OWNS.every(function (o) { return starts(from).some(function (l) { return l.suite === o; }); })); }, 60000);
  await idle(60000);
  return !!ran;
}, test.limit.long, { why: 'it runs everything and waits for the end' });
test.run('runAll runs the own suites fastest first: the quickest of last time first, the slowest last', 0.8, async function () {
  if (!up()) return false;
  say(NONES, { tests: [{ title: 'none takes longest', outcome: 'slow', ms: 600 }] });
  say(BRS, { tests: [{ title: 'browser takes a while', outcome: 'slow', ms: 300 }] });
  say(NDS, { tests: [{ title: 'node is quick', outcome: 'green' }] });
  await idle(30000);
  for (const o of [[NONE, NONES], [BR, BRS], [ND, NDS]]) { await press(o[0], o[1]); await idle(30000); }
  const from = runlog().length;
  await ask('run.all', {});
  await until(function () { return Promise.resolve(OWNS.every(function (o) { return starts(from).some(function (l) { return l.suite === o; }); })); }, 60000);
  await idle(60000);
  const order = [];
  starts(from).forEach(function (l) { if (OWNS.indexOf(l.suite) !== -1 && order.indexOf(l.suite) === -1) order.push(l.suite); });
  return order.join() === [NDS, BRS, NONES].join();
}, test.limit.long, { why: 'it times three suites, runs them all and waits for the end' });
test.run('runAll asked while a run goes on ends that run\'s process, and the whole run follows', 0.8, async function () {
  if (!up()) return false;
  say(NONES, { tests: [{ title: 'none is slow so a run is on', outcome: 'slow', ms: 900 }] });
  await idle(30000);
  const from = runlog().length;
  await press(NONE, NONES);
  const on = await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === NONES; })); }, 20000);
  const pid = on ? starts(from).filter(function (l) { return l.suite === NONES; })[0].pid : 0;
  await ask('run.all', {});
  const ended = !!pid && await until(function () { return Promise.resolve(!isPidAlive(pid)); }, 10000);
  const again = await until(function () { return Promise.resolve(starts(from).filter(function (l) { return l.suite === NONES; }).length >= 2); }, 60000);
  await idle(60000);
  return (!!on && !!ended && !!again) || false;
}, test.limit.long, { why: 'it starts a slow run, asks for runAll in the middle and waits for the end' });
test.run('run.red runs again a pair that holds a red row, though nothing changed, and starts no suite that held no red row (Andy: "runRed")', 0.8, async function () {
  if (!up()) return false;
  say(NONES, { tests: [{ title: 'none is red for run red', outcome: 'red' }] });
  await idle(30000);
  await press(NONE, NONES);
  await idle(30000);
  let redSuites = [];
  try { const d = db(); redSuites = d.prepare('SELECT DISTINCT suite FROM testicle WHERE current = 1 AND verified = 0').all().map(function (x) { return x.suite; }); d.close(); } catch (e) { redSuites = []; }
  const from = runlog().length;
  const r = await ask('run.red', {});
  const ran = await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === NONES; })); }, 60000);
  await idle(60000);
  const others = starts(from).filter(function (l) { return redSuites.indexOf(l.suite) === -1; });
  say(NONES, { tests: [{ title: 'none takes longest', outcome: 'slow', ms: 600 }] });
  return (r.status === 200 && !!ran && others.length === 0) || false;
}, test.limit.long, { why: 'it turns one own suite red, asks for run red and waits for the end' });
test.run('run.red.json sits beside run.all.json in testicle\'s folder, names a description, takes no argument and answers started', 0.4, function () {
  try {
    const d = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'run.red.json'), 'utf8'));
    const all = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'run.all.json'), 'utf8'));
    return (typeof d.description === 'string' && d.description.length > 0 && d.request === all.request && d.reply === all.reply) || false;
  } catch (e) { return false; }
}, test.limit.quick);
test.run('run.all.cancel.json sits beside run.all.json in testicle\'s folder, names a description and takes no argument', 0.4, function () {
  try {
    const d = VR.shaped(JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'run.all.cancel.json'), 'utf8')));
    return (typeof d.description === 'string' && d.description.length > 0 && JSON.stringify(d.request || {}) === '{}') || false;
  } catch (e) { return false; }
}, test.limit.quick);
test.run('testicle declares run.all.cancel among its verbs, beside run.all', 0.4, function () {
  let m = null; try { m = require(path.join(RUN, 'spirit', 'app', 'testicle', 'script.js')); } catch (e) { m = null; }
  const names = !m ? [] : Array.isArray(m.verbs) ? m.verbs : Object.keys(m.verbs || {});
  return (names.indexOf('run.all.cancel') !== -1 && names.indexOf('run.all') !== -1) || false;
}, test.limit.quick);
test.run('run.all.cancel with no Run All going answers cancelled false and starts nothing', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  const from = runlog().length;
  const r = await ask('run.all.cancel', {});
  await until(function () { return Promise.resolve(starts(from).length > 0); }, 1500);
  return (r.status === 200 && /"cancelled":\s*false/.test(r.text) && starts(from).length === 0) || false;
}, test.limit.long, { why: 'it asks for a cancel while nothing runs' });
const CANCEL = {};
const cancelSetup = async function (mode) {
  say(NONES, { tests: [{ title: 'none takes a second', outcome: 'slow', ms: 1000 }] });
  say(BRS, { tests: [{ title: 'browser takes a second', outcome: 'slow', ms: 1000 }] });
  say(NDS, { tests: [{ title: 'node is quick', outcome: 'green' }] });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  for (const o of [[NONE, NONES], [BR, BRS], [ND, NDS]]) { await press(o[0], o[1]); await idle(30000); }
  say(NONES, { tests: [{ title: 'none is quick', outcome: 'green' }] });
  say(BRS, { tests: [{ title: 'browser is quick', outcome: 'green' }] });
  say(NDS, { tests: [{ title: 'node is slow now', outcome: 'slow', ms: 6000 }] });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: mode === 'manual' } });
  const from = runlog().length;
  await ask('run.all', {});
  const on = await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === NDS; })); }, 20000);
  return { from: from, on: !!on, pid: on ? starts(from).filter(function (l) { return l.suite === NDS; })[0].pid : 0 };
};
test.run('in manual, run.all.cancel ends the running suite of a Run All, answers cancelled true, and starts no other suite', 0.9, async function () {
  if (!up()) return false;
  CANCEL.m = await cancelSetup('manual');
  if (!CANCEL.m.on || !CANCEL.m.pid) return false;
  const r = await ask('run.all.cancel', {});
  CANCEL.mr = r;
  const ended = await until(function () { return Promise.resolve(!isPidAlive(CANCEL.m.pid)); }, 10000);
  await until(function () { return Promise.resolve(starts(CANCEL.m.from).some(function (l) { return l.suite === NONES || l.suite === BRS; })); }, 3000);
  const others = starts(CANCEL.m.from).filter(function (l) { return l.suite === NONES || l.suite === BRS; });
  return (r.status === 200 && /"cancelled":\s*true/.test(r.text) && !!ended && others.length === 0) || false;
}, test.limit.long, { why: 'it starts a Run All with a slow first suite, cancels it and waits to see nothing else start' });
test.run('after that cancel the suites the Run All had marked and not run stay marked, and nothing is running', 0.9, async function () {
  if (!CANCEL.m || !CANCEL.m.on) return false;
  const t = tables();
  const kept = [[NONE, NONES], [BR, BRS]].every(function (o) { const r = suiteRow(t, o[0], o[1]); return !!r && yes(r.test); });
  const busy = await ask('busy', {});
  return (kept && /false/.test(String(busy.text))) || false;
}, test.limit.quick);
test.run('a suite stopped by run.all.cancel leaves none of its process tree standing: the process its own child started, after that child ended, is ended too', 0.9, async function () {
  if (!up()) return false;
  say(NONES, { tests: [{ title: 'none is quick', outcome: 'green' }] });
  say(BRS, { tests: [{ title: 'browser is quick', outcome: 'green' }] });
  say(NDS, { grandchild: true, tests: [{ title: 'node is slow now', outcome: 'slow', ms: 25000 }] });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  const from = runlog().length;
  await ask('run.all', {});
  const on = await until(function () { return Promise.resolve(starts(from).some(function (l) { return l.suite === NDS; })); }, 40000);
  const spawned = await until(function () { return Promise.resolve(runlog().slice(from).some(function (l) { return l.ev === 'grandchild' && l.grandchild > 0; })); }, 10000);
  const pid = spawned ? runlog().slice(from).filter(function (l) { return l.ev === 'grandchild'; })[0].grandchild : 0;
  const stood = !!pid && isPidAlive(pid);
  await ask('run.all.cancel', {});
  const gone = !!pid && !!(await until(function () { return Promise.resolve(!isPidAlive(pid)); }, 12000));
  if (pid && isPidAlive(pid)) { try { process.kill(pid, 'SIGKILL'); } catch (e) {  } }
  say(NDS, {});
  await idle(30000);
  return (!!on && !!spawned && stood && gone) || false;
}, test.limit.long, { why: 'it stops a suite whose child started a process and ended, and waits to see that process gone' });
test.run('in auto, run.all.cancel drops the forced queue and testicle goes on in its own cycle: the marked suites still run', 0.9, async function () {
  if (!up()) return false;
  CANCEL.a = await cancelSetup('auto');
  if (!CANCEL.a.on || !CANCEL.a.pid) return false;
  const r = await ask('run.all.cancel', {});
  const ended = await until(function () { return Promise.resolve(!isPidAlive(CANCEL.a.pid)); }, 10000);
  const ran = await until(function () { return Promise.resolve([NONES, BRS].every(function (o) { return starts(CANCEL.a.from).some(function (l) { return l.suite === o; }); })); }, 60000);
  await idle(60000);
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  return (r.status === 200 && /"cancelled":\s*true/.test(r.text) && !!ended && !!ran) || false;
}, test.limit.long, { why: 'it cancels a Run All in auto and waits for the rest to run by need' });
test.run('during a Run All testicle\'s own stream carries ttl, the milliseconds left of the suite run, from above zero down to 0', 0.9, async function () {
  if (!up()) return false;
  say(NONES, { tests: [{ title: 'none takes a second', outcome: 'slow', ms: 1000 }] });
  say(BRS, { tests: [{ title: 'browser takes a second and a half', outcome: 'slow', ms: 1500 }] });
  say(NDS, { tests: [{ title: 'node takes two seconds', outcome: 'slow', ms: 2000 }] });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  for (const o of [[NONE, NONES], [BR, BRS], [ND, NDS]]) { await press(o[0], o[1]); await idle(30000); }
  const from = runlog().length;
  const heard = listen();
  await heardOn(heard);
  await ask('run.all', {});
  await until(function () { return starts(from).length >= 3 ? notBusy() : Promise.resolve(false); }, 40000);
  await idle(60000);
  heard.stop();
  const all = ttlsIn(heard.text);
  const lead = all.findIndex(function (x) { return x > 0; });
  const seen = (lead === -1 ? [] : all.slice(lead)).filter(function (x, i, l) { return i === 0 || x !== l[i - 1]; });
  return (seen.length >= 3 && seen.every(function (x) { return x >= 0; }) && seen[0] > 0 && seen[seen.length - 1] === 0) || false;
}, test.limit.long, { why: 'it runs three timed suites and reads testicle\'s stream while they run' });
test.run('the ttl is revised after every recorded result: a suite of four tests of a second each, pressed again, streams four or more different ttl values, the last below the first', 0.9, async function () {
  if (!up()) return false;
  const four = [1, 2, 3, 4].map(function (n) { return { title: 'zz revised test ' + n, outcome: 'slow', ms: 1000 }; });
  say(NONES, { tests: four });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  await press(NONE, NONES);
  await idle(30000);
  const heard = listen();
  await heardOn(heard);
  await press(NONE, NONES);
  await idle(60000);
  heard.stop();
  const all = ttlsIn(heard.text);
  const lead = all.findIndex(function (x) { return x > 0; });
  const seen = (lead === -1 ? [] : all.slice(lead)).filter(function (x, i, l) { return i === 0 || x !== l[i - 1]; });
  return (seen.length >= 4 && seen.every(function (x) { return x >= 0; }) && seen[0] > 0 && seen[seen.length - 1] < seen[0]) || false;
}, test.limit.long, { why: 'it presses a four-test suite twice and reads testicle\'s stream during the second run' });
test.run('a run slower than its stored times streams a ttl above what those times add up to: four tests of a second each, run again six seconds late, show more than 4.5 s left', 0.9, async function () {
  if (!up()) return false;
  const four = [1, 2, 3, 4].map(function (n) { return { title: 'zz stretched test ' + n, outcome: 'slow', ms: 1000 }; });
  say(NONES, { tests: four });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  await press(NONE, NONES);
  await idle(30000);
  say(NONES, { tests: four, startDelay: 6000 });
  const heard = listen();
  await heardOn(heard);
  await press(NONE, NONES);
  await idle(60000);
  heard.stop();
  say(NONES, {});
  const all = ttlsIn(heard.text);
  return (all.length > 0 && Math.max.apply(null, all) > 4500 && all[all.length - 1] === 0) || false;
}, test.limit.long, { why: 'it presses a four-test suite twice, the second time six seconds late, and reads testicle\'s stream' });
test.run('a run on its stored times, most of each suite its start, streams no ttl far above what is left: a suite of a three-second start and twelve tests of 200 ms, timed, then run again the same, never shows a ttl above one and a half times its parts', 0.9, async function () {
  if (!up()) return false;
  const twelve = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (n) { return { title: 'zz quick test ' + n, outcome: 'slow', ms: 200 }; });
  say(NONES, { tests: twelve, startDelay: 3000 });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  await press(NONE, NONES);
  await idle(30000);
  const heard = listen();
  await heardOn(heard);
  await press(NONE, NONES);
  await idle(30000);
  heard.stop();
  say(NONES, {});
  const re = /"ttl":\s*(\d+),\s*"ttlParts":\{"job":(\d+),"classify":(\d+),"queued":(\d+)/g;
  const pairs = [];
  let m;
  while ((m = re.exec(heard.text))) pairs.push([Number(m[1]), Number(m[2]) + Number(m[3]) + Number(m[4])]);
  const late = pairs.filter(function (p) { return p[1] > 0 && p[1] <= 600; });
  return (late.length > 0 && late.every(function (p) { return p[0] <= p[1] * 1.5; })) || false;
}, test.limit.long, { why: 'it presses a suite with a slow start twice and reads testicle\'s stream' });
const learnTimes = async function () {
  say(NONES, { tests: [{ title: 'none takes a second', outcome: 'slow', ms: 1000 }] });
  say(BRS, { tests: [{ title: 'browser takes a second and a half', outcome: 'slow', ms: 1500 }] });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true, labsHeld: false } });
  await idle(30000);
  const t = tables();
  const known = function (script, suite, title, ms) { const r = current(t, script, suite, title); return !!r && Number(r.ms) >= ms; };
  if (known(NONE, NONES, 'none takes a second', 900) && known(BR, BRS, 'browser takes a second and a half', 1400)) return;
  for (const o of [[NONE, NONES], [BR, BRS]]) { await press(o[0], o[1]); await idle(30000); }
};
const heardEnd = function (heard, ms) {
  const ended = function () { const t = heard.text; const i = t.search(/"busy":\s*true/); if (i === -1) return -1; const j = t.slice(i).search(/"busy":\s*false/); return j === -1 ? -1 : i + j; };
  return until(function () { return Promise.resolve(ended() !== -1); }, ms).then(function () { const at = ended(); return until(function () { return Promise.resolve(at !== -1 && /"ttl":\s*0[,}]/.test(heard.text.slice(at))); }, 1500); });
};
const heardTtls = async function (setup, wait) {
  const heard = listen();
  await heardOn(heard);
  await setup();
  await heardEnd(heard, wait);
  heard.stop();
  return ttlsIn(heard.text);
};
const settle = async function () {
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true, labsHeld: false } });
  await idle(60000);
};
test.run('in auto the ttl counts every suite flagged to run, less the one running: two scripts changed together, the first ttl heard holds both suites\' times, and the last is 0', 0.9, async function () {
  if (!up()) return false;
  await learnTimes();
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await idle(30000);
  const seen = await heardTtls(async function () { touch(NONE); touch(BR); }, 20000);
  await settle();
  return (seen.length >= 2 && Math.max.apply(null, seen) >= 2000 && Math.max.apply(null, seen) <= 12000 && seen[seen.length - 1] === 0) || false;
}, test.limit.long, { why: 'it changes two scripts in auto and listens to testicle\'s stream until it is idle again' });
test.run('in auto busy is one flag: with two suites flagged it is heard true from the first job and never false between them, and false at the end', 0.9, async function () {
  if (!up()) return false;
  await learnTimes();
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await idle(30000);
  const heard = listen();
  await heardOn(heard);
  touch(NONE);
  touch(BR);
  await heardEnd(heard, 20000);
  heard.stop();
  await settle();
  const flags = [];
  heard.text.replace(/"busy":\s*(true|false)/g, function (m, v, at) { flags.push({ at: at, busy: v === 'true' }); return m; });
  const lastRow = function (suite, title) { return heard.text.lastIndexOf('"suite":"' + suite + '","test":"' + title + '"'); };
  const none = lastRow(NONES, 'none takes a second');
  const browser = lastRow(BRS, 'browser takes a second and a half');
  const end = Math.max(none, browser);
  const first = flags.findIndex(function (f) { return f.busy; });
  if (first === -1 || none === -1 || browser === -1 || flags[first].at > end) return false;
  const between = flags.slice(first).filter(function (f) { return f.at <= end; });
  return (between.every(function (f) { return f.busy; }) && flags.length > 0 && !flags[flags.length - 1].busy) || false;
}, test.limit.long, { why: 'it changes two scripts in auto and reads the busy flags of testicle\'s stream until it is idle again' });
test.run('in auto while testicle is busy no message of the stream carries a ttl of 0, every status message carries busy, running and ttl, and its job row the reported owed, reds and blues', 0.9, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false, labsHeld: false } });
  await idle(30000);
  const heard = listen();
  await heardOn(heard);
  touch(NONE);
  touch(BR);
  await heardEnd(heard, 12000);
  heard.stop();
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  const lines = heard.text.split('\n').filter(function (l) { return /"testicle":\{"(busy|running|ttl)"/.test(l); });
  const parts = lines.map(function (l) { return l.split('"testicle":{')[1]; });
  const busy = parts.filter(function (x) { return /"busy":true/.test(x); });
  const whole = lines.every(function (l) { const x = l.split('"testicle":{')[1]; return ['"busy"', '"running"', '"ttl"'].every(function (f) { return x.indexOf(f) !== -1; }) && ['"owed"', '"reds"', '"blues"'].every(function (f) { return l.indexOf(f) !== -1; }); });
  const zero = busy.filter(function (x) { return /"ttl":0[,}]/.test(x); });
  return (busy.length >= 1 && whole && zero.length === 0) || false;
}, test.limit.slow, { why: 'it changes two scripts in auto, listens for twelve seconds and reads every status message of the stream' });
test.run('the red count of the stream counts only rows of scripts that are on the disc: a red row of a script gone from the disc is not counted', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  const put = function (script, suite, name) {
    const w = new DatabaseSync(DB, { timeout: 5000 });
    try { w.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested, judged, severity, suiteHash, testHash, ms, limitMs) VALUES (?, ?, ?, 1, 0, ?, ?, 0.5, ?, ?, 5, 1000)').run(script, suite, name, Date.now(), 'zz', 'zz', 'zz'); } finally { w.close(); }
  };
  const heard = listen();
  await heardOn(heard);
  const counts = function (t) { return (t.match(/"reds":\s*(\d+)/g) || []).map(function (m) { return Number(/(\d+)$/.exec(m)[1]); }); };
  put(NONE, NONES, 'zz a red row of a script on the disc');
  touch(NONE);
  await until(function () { const c = counts(heard.text); return Promise.resolve(c.length >= 1 && c[c.length - 1] >= 1); }, 6000);
  await streamQuiet(heard, 1000);
  const mark = heard.text.length;
  put(T + 'zzgone/script.js', T + 'zzgone/test/script.js', 'zz a red row of a script gone from the disc');
  touch(NONE);
  await heardAfter(heard, mark, /"reds":/, 1500);
  await streamQuiet(heard, 1500);
  put(NONE, NONES, 'zz a second red row of a script on the disc');
  touch(NONE);
  await until(function () { return Promise.resolve(counts(heard.text.slice(mark)).length >= 1); }, 4000);
  await until(function () { const c = counts(heard.text.slice(mark)); return Promise.resolve(c.length > 0 && c[c.length - 1] === counts(heard.text.slice(0, mark)).slice(-1)[0] + 1); }, 5000);
  heard.stop();
  const before = counts(heard.text.slice(0, mark));
  const after = counts(heard.text.slice(mark));
  const was = before[before.length - 1];
  return (before.length >= 1 && after.length >= 1 && after.every(function (x) { return x === was || x === was + 1; }) && after[after.length - 1] === was + 1) || false;
}, test.limit.slow, { why: 'it plants two red rows, one of a script on the disc and one of a script gone, and reads the red counts of the stream' });
test.run('in manual the ttl counts only the run in hand: two scripts changed and one suite pressed, no ttl heard above that suite\'s own time and a half', 0.9, async function () {
  if (!up()) return false;
  await learnTimes();
  const seen = await heardTtls(async function () { touch(NONE); touch(BR); await until(function () { return flagged(NONE, NONES)().then(function (a) { return a ? flagged(BR, BRS)() : false; }); }, 1500); await press(NONE, NONES); }, 8000);
  await settle();
  return (seen.length >= 1 && Math.max.apply(null, seen) > 0 && Math.max.apply(null, seen) <= 1800) || false;
}, test.limit.long, { why: 'it changes two scripts in manual, presses one suite and listens to testicle\'s stream' });
test.run('with the labs held the queue is not counted: scripts changed in auto while labsHeld is set, no ttl above zero is heard', 0.9, async function () {
  if (!up()) return false;
  await learnTimes();
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false, labsHeld: true } });
  await until(function () { return call('spirit.app.testicle.preferences', {}).then(function (r) { return !!r.body && !!r.body.preferences && r.body.preferences.labsHeld === true; }); }, 1500);
  const heard = listen();
  await heardOn(heard);
  touch(NONE);
  touch(BR);
  await until(function () { return Promise.resolve(ttlsIn(heard.text).some(function (x) { return x > 0; })); }, 3000);
  const held = ttlsIn(heard.text);
  const mark = heard.text.length;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false, labsHeld: false } });
  await until(function () { return Promise.resolve(ttlsIn(heard.text.slice(mark)).some(function (x) { return x > 0; })); }, 15000);
  heard.stop();
  const freed = ttlsIn(heard.text.slice(mark));
  await settle();
  return (held.every(function (x) { return x === 0; }) && freed.some(function (x) { return x > 0; })) || false;
}, test.limit.long, { why: 'it changes two scripts in auto with the labs held, then lets them go, and listens to testicle\'s stream' });
test.run('a runAll that ends is kept in runAllResults.json among the last runs, with suites, tests, hangs, crashes and ms', 0.8, async function () {
  if (!up()) return false;
  await idle(30000);
  say(NONES, { tests: [{ title: 'none answers for the results', outcome: 'green' }] });
  say(BRS, { tests: [{ title: 'browser answers for the results', outcome: 'red' }] });
  await ask('run.all', {});
  await idle(60000);
  const all = resultsOf();
  const last = Array.isArray(all) && all.length ? all[all.length - 1] : null;
  const counts = function (o) { return !!o && ['run', 'red', 'green'].every(function (k) { return Number.isInteger(o[k]) && o[k] >= 0; }); };
  RA.shape = !!last && counts(last.suites) && counts(last.tests) && Number.isInteger(last.hangs) && Number.isInteger(last.crashes) && typeof last.ms === 'number' && last.ms > 0;
  return !!RA.shape;
}, test.limit.long, { why: 'it runs everything with one red and waits for the end' });
test.run('runAllResults.json keeps the last ten runs: past ten, the oldest is gone', 0.8, async function () {
  if (!up()) return false;
  await idle(30000);
  const seeded = [];
  for (let i = 1; i <= 10; i++) seeded.push({ suites: { run: i, red: 0, green: i }, tests: { run: i, red: 0, green: i }, hangs: 0, crashes: 0, ms: i });
  put(RALL, JSON.stringify(seeded));
  await ask('run.all', {});
  await idle(60000);
  const all = resultsOf();
  const kept = Array.isArray(all) ? all.filter(function (r) { return r && r.tests && r.tests.run >= 1 && r.tests.run <= 10 && r.ms <= 10; }).length : -1;
  return (Array.isArray(all) && all.length === 10 && kept === 9) || false;
}, test.limit.long, { why: 'it seeds ten runs, runs one more and waits for the end' });
test.run('a write to a script\'s test json, <folder>/test/<name>.json, is no change of the tree: no whole-tree run is owed by it, while a change to a script still owes them', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  const planted = runlog().length;
  RUNNERS.forEach(function (r, i) { put(r, RUNNER_FAKE(PATHS(r), ['none', 'node', 'browser'][i], false)); });
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await until(function () { return Promise.resolve(wholeStarts(planted).filter(function (l) { return !l.given.length; }).length >= 3); }, 30000);
  await idle(60000);
  const from = runlog().length;
  put(T + 'test/script.json', JSON.stringify({ fact: { exposed: ['zz'] } }));
  await until(function () { return Promise.resolve(wholeStarts(from).length > 0); }, 3000);
  await idle(30000);
  const stayed = wholeStarts(from).length === 0;
  const again = runlog().length;
  touch(NONE);
  const owed = await until(function () { return Promise.resolve(wholeStarts(again).filter(function (l) { return !l.given.length; }).length >= 3); }, 30000);
  await idle(60000);
  RUNNERS.forEach(unput);
  unput(T + 'test/script.json');
  await idle(30000);
  return (stayed && !!owed) || false;
}, test.limit.long, { why: 'it plants the runners, writes a test json, waits, then changes a script and waits for the runs' });
test.run('script.json.clear.json sits beside runAll.json in testicle\'s folder, names a description and takes no argument', 0.4, function () {
  try {
    const d = VR.shaped(JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'script.json.clear.json'), 'utf8')));
    return (typeof d.description === 'string' && d.description.length > 0 && JSON.stringify(d.request || {}) === '{}') || false;
  } catch (e) { return false; }
}, test.limit.quick);
test.run('testicle declares scriptJson.clear among its verbs, beside runAll', 0.4, function () {
  let m = null; try { m = require(path.join(RUN, 'spirit', 'app', 'testicle', 'script.js')); } catch (e) { m = null; }
  const names = !m ? [] : Array.isArray(m.verbs) ? m.verbs : Object.keys(m.verbs || {});
  return (names.indexOf('script.json.clear') !== -1 && names.indexOf('run.all') !== -1) || false;
}, test.limit.quick);
const CLEARED = T + 'test/script.json', CLEAREDBR = T + 'browser/test/script.json';
const planted = function (rel) { try { return JSON.parse(fs.readFileSync(abs(rel), 'utf8')); } catch (e) { return undefined; } };
let cleared = null;
let notesKept = false;
const keepNotes = function () {
  if (notesKept) return;
  notesKept = true;
  (function walk(rel) {
    fs.readdirSync(abs(rel), { withFileTypes: true }).forEach(function (d) {
      const at = path.posix.join(rel, d.name);
      if (d.isDirectory()) { if (d.name !== 'state' && !isVendored(at)) walk(at); }
      else if (d.name === 'script.json' && path.posix.basename(rel) === 'test') P.plant(at, fs.readFileSync(abs(at)));
    });
  }('spirit'));
};
test.run('scriptJson.clear keeps the spec root of every test/script.json and drops all else it holds, fact, cognitive and an old gaps root; a file with no spec root is deleted', 0.8, async function () {
  if (!up()) return false;
  keepNotes();
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  put(CLEARED, JSON.stringify({ spec: { segment: 'zz', title: 'zz spec', paragraph: 'kept' }, fact: { exposed: ['spirit.fs.loadFile'] }, cognitive: { job: 'spirit.app.testicle.cognitive.job.gaps', hash: 'h', head: {}, gaps: [] }, gaps: { documentationJudged: { hash: 'old' } }, other: 'zz' }));
  put(CLEAREDBR, JSON.stringify({ fact: { exposed: ['zz'] }, cognitive: { job: 'j' } }));
  const r = await ask('script.json.clear', {});
  cleared = r;
  return (r.status === 200 && JSON.stringify(planted(CLEARED)) === JSON.stringify({ spec: { segment: 'zz', title: 'zz spec', paragraph: 'kept' } }) && !fs.existsSync(abs(CLEAREDBR))) || false;
}, test.limit.slow, { why: 'it waits for a quiet testicle and clears' });
test.run('scriptJson.clear takes no argument and answers {}', 0.4, function () {
  return (!!cleared && cleared.status === 200 && JSON.stringify(cleared.body) === '{}') || false;
}, test.limit.quick);
test.run('scriptJson.clear flags no suite and owes no classification: the script rows and suite rows are as they were, and in auto no run starts for five seconds after it', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await idle(60000);
  put(CLEARED, JSON.stringify({ spec: { title: 'zz spec' }, fact: { exposed: ['zz'] }, cognitive: { job: 'j' } }));
  await busyNow(3000);
  await idle(60000);
  const before = tables();
  const from = runlog().length;
  const r = await ask('script.json.clear', {});
  await until(function () { return Promise.resolve(starts(from).length > 0); }, 5000);
  const after = tables();
  const rows = function (t) { return JSON.stringify([t.script.map(function (x) { return [x.name, x.hash, x.reClassify]; }), t.suite.map(function (x) { return [x.script, x.suite, x.test]; })]); };
  const quiet = starts(from).length === 0;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  return (r.status === 200 && quiet && rows(before) === rows(after)) || false;
}, test.limit.long, { why: 'it clears in auto and waits to see whether anything is owed' });
test.run('scriptJson.clear leaves a classification run in flight as it is: that run ends by itself and the classifier\'s answer is kept', 0.8, async function () {
  if (!up()) return false;
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false } });
  await idle(30000);
  say(CLS, { wait: 3000 });
  const from = runlog().length;
  touch(BR);
  const began = await until(function () { return Promise.resolve(startOf(CLS, from).length > 0); }, 15000);
  if (!began) { say(CLS, {}); return false; }
  const k = startOf(CLS, from)[0];
  const cl = await ask('script.json.clear', {});
  const ended = await until(function () { return Promise.resolve(!!endOf(k)); }, 20000);
  const e = endOf(k);
  const kept = !!(await until(function () { const r = scriptRow(tables(), BR); return Promise.resolve(!!r && !yes(r.reClassify)); }, 15000));
  say(CLS, {});
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  await idle(30000);
  return (!!began && !!ended && !!e && e.at - k.at >= 2500 && kept && cl.status === 200) || false;
}, test.limit.slow, { why: 'it clears during a slow classification and waits for its end' });

const sha = function (rel) { try { return require('crypto').createHash('sha256').update(fs.readFileSync(abs(rel))).digest('hex'); } catch (e) { return ''; } };
const scriptArg = function (rel) { return { name: rel, hash: sha(rel), size: fs.statSync(abs(rel)).size }; };
const ZEXP = T + 'zzExposed/script.js';
test.run('exposed.set.json and exposed.get.json sit beside runAll.json: set takes script and exposed, get takes script and answers script, exposed and stale', 0.6, function () {
  const read = function (n) { try { return VR.shaped(JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', n), 'utf8'))); } catch (e) { return null; } };
  const set = read('exposed.set.json'), get = read('exposed.get.json');
  let m = null; try { m = require(path.join(RUN, 'spirit', 'app', 'testicle', 'script.js')); } catch (e) { m = null; }
  const keys = function (o) { return JSON.stringify(Object.keys((o && o.request) || {}).sort()); };
  const names = !m ? [] : Array.isArray(m.verbs) ? m.verbs : Object.keys(m.verbs || {});
  return (!!set && !!get && names.indexOf('exposed.set') !== -1 && names.indexOf('exposed.get') !== -1 &&
    keys(set) === '["exposed","script"]' && keys(get) === '["script"]' && JSON.stringify(Object.keys((get && get.reply) || {}).sort()) === '["exposed","script","stale"]') || false;
}, test.limit.quick);
test.run('exposed.get of a script the classifier never loaded answers an empty list and stale true', 0.8, async function () {
  if (!up()) return false;
  const r = await ask('exposed.get', { script: BR });
  return (r.status === 200 && !!r.body && r.body.script === BR && Array.isArray(r.body.exposed) && r.body.exposed.length === 0 && r.body.stale === true) || false;
}, test.limit.slow, { why: 'it asks the node' });
test.run('exposed.set files a script\'s list under its hash and answers {}, and exposed.get answers the same list as exact spirit paths with stale false', 0.8, async function () {
  if (!up()) return false;
  const set = await ask('exposed.set', { script: scriptArg(NONE), exposed: ['spirit.zz.one', 'spirit.zz.two'] });
  const got = await ask('exposed.get', { script: NONE });
  return (set.status === 200 && JSON.stringify(set.body) === '{}' && got.status === 200 && !!got.body && got.body.script === NONE && sameSet(got.body.exposed, ['spirit.zz.one', 'spirit.zz.two']) && got.body.stale === false) || false;
}, test.limit.slow, { why: 'it asks the node twice' });
test.run('exposed.set again replaces the list of that script and no other: the old entries are gone, another script\'s list stays', 0.8, async function () {
  if (!up()) return false;
  await ask('exposed.set', { script: scriptArg(ND), exposed: ['spirit.zz.node'] });
  const set = await ask('exposed.set', { script: scriptArg(NONE), exposed: ['spirit.zz.three'] });
  const none = await ask('exposed.get', { script: NONE });
  const node = await ask('exposed.get', { script: ND });
  return (set.status === 200 && sameSet(none.body && none.body.exposed, ['spirit.zz.three']) && sameSet(node.body && node.body.exposed, ['spirit.zz.node'])) || false;
}, test.limit.slow, { why: 'it asks the node four times' });
test.run('a script changed since its list was filed answers its old list with stale true, and a list filed again for its new hash is stale false', 0.8, async function () {
  if (!up()) return false;
  touch(NONE);
  await until(function () { return ask('exposed.get', { script: NONE }).then(function (r) { return !!r.body && r.body.stale === true; }); }, 1500);
  const old = await ask('exposed.get', { script: NONE });
  const again = await ask('exposed.set', { script: scriptArg(NONE), exposed: ['spirit.zz.four'] });
  const now = await ask('exposed.get', { script: NONE });
  return (!!old.body && old.body.stale === true && sameSet(old.body.exposed, ['spirit.zz.three']) && again.status === 200 && !!now.body && now.body.stale === false && sameSet(now.body.exposed, ['spirit.zz.four'])) || false;
}, test.limit.slow, { why: 'it changes a script and asks the node' });
test.run('exposed.set refuses an entry that is not a spirit path, a list that is no list, and a script that is not there, and changes nothing', 0.6, async function () {
  if (!up()) return false;
  const bare = await ask('exposed.set', { script: scriptArg(NONE), exposed: ['loadFile'] });
  const notList = await ask('exposed.set', { script: scriptArg(NONE), exposed: 'spirit.zz.x' });
  const gone = await ask('exposed.set', { script: { name: T + 'zzNoSuch/script.js', hash: 'h', size: 1 }, exposed: ['spirit.zz.x'] });
  const now = await ask('exposed.get', { script: NONE });
  return (bare.status >= 400 && notList.status >= 400 && gone.status >= 400 && sameSet(now.body && now.body.exposed, ['spirit.zz.four'])) || false;
}, test.limit.slow, { why: 'it asks the node four times' });
const anywhere = function (word) {
  let d = null;
  try {
    d = db();
    return d.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().some(function (t) {
      return d.prepare('SELECT * FROM "' + t.name + '"').all().some(function (r) { return Object.keys(r).some(function (k) { return String(r[k]).indexOf(word) !== -1; }); });
    });
  } catch (e) { return true; } finally { try { if (d) d.close(); } catch (e) { } }
};
test.run('a script deleted takes its exposed rows with it: no table of the database holds an entry of it, and exposed.get of it is refused', 0.8, async function () {
  if (!up()) return false;
  put(ZEXP, "'use strict';\n// zz exposed\n");
  const there = await until(function () { return Promise.resolve(!!scriptRow(tables(), ZEXP)); }, 20000);
  const set = await ask('exposed.set', { script: scriptArg(ZEXP), exposed: ['spirit.zz.dropword'] });
  const held = anywhere('spirit.zz.dropword');
  unput(ZEXP);
  const gone = await until(function () { return Promise.resolve(!scriptRow(tables(), ZEXP) || yes(scriptRow(tables(), ZEXP).deleted)); }, 20000);
  await until(function () { return Promise.resolve(!anywhere('spirit.zz.dropword')); }, 1500);
  const after = await ask('exposed.get', { script: ZEXP });
  return (!!there && set.status === 200 && held && !!gone && !anywhere('spirit.zz.dropword') && after.status >= 400) || false;
}, test.limit.slow, { why: 'it plants a script, files its list, deletes it and looks through the tables' });
const hold = function (on) { return call('spirit.app.testicle.preferences', { preferences: { labsHeld: on } }); };
test.run('while labsHeld is true a suite pressed by hand does not start, and when it is false the pressed suite runs: it waits its turn, it is not refused', 0.9, async function () {
  if (!up()) return false;
  const h = await hold(true);
  if (h.status !== 200) return false;
  const from = runlog().length;
  const r = await press(NONE, NONES);
  const quiet = !(await until(function () { return Promise.resolve(startOf(NONES, from).length > 0); }, 3000));
  await hold(false);
  const ran = await until(function () { return Promise.resolve(startOf(NONES, from).length > 0); }, 40000);
  return (r.status === 200 && quiet && !!ran) || false;
}, test.limit.slow, { why: 'it holds the lab nodes, presses a suite, waits, lets go and waits for the run' });
test.run('while labsHeld is true testicle in auto starts nothing by itself, and starts the flagged suite when it is false', 0.9, async function () {
  if (!up()) return false;
  await idle(30000);
  await call('spirit.app.testicle.preferences', { preferences: { interactive: false, labsHeld: true } });
  const from = runlog().length;
  touch(ND);
  const quiet = !(await until(function () { return Promise.resolve(starts(from).length > 0); }, 3000));
  await hold(false);
  const ran = await until(function () { return Promise.resolve(starts(from).length > 0); }, 40000);
  await call('spirit.app.testicle.preferences', { preferences: { interactive: true } });
  return (quiet && !!ran) || false;
}, test.limit.slow, { why: 'it holds the lab nodes in auto, changes a script, waits, lets go and waits for the run' });
test.run('a suite running when labsHeld turns true is stopped at once, not run to its end, and nothing starts while the hold lasts', 0.9, async function () {
  if (!up()) return false;
  await idle(30000);
  say(NONES, { tests: [{ title: 'script answers', outcome: 'slow', ms: 10000 }] });
  const from = runlog().length;
  await press(NONE, NONES);
  const began = await until(function () { return Promise.resolve(startOf(NONES, from).length > 0); }, 15000);
  if (!began) { say(NONES, {}); return false; }
  const held = await hold(true);
  const n = startOf(NONES, from)[0];
  const ended = await until(function () { return Promise.resolve(!!endOf(n)); }, 15000);
  const e = endOf(n);
  const stopped = !!ended && !!e && e.at - n.at < 6000;
  const was = starts(from).length;
  const quiet = !(await until(function () { return Promise.resolve(starts(from).length > was); }, 2000));
  say(NONES, {});
  await hold(false);
  await idle(30000);
  return (held.status === 200 && stopped && quiet) || false;
}, test.limit.long, { why: 'it runs a slow suite, holds the lab nodes during it and waits for its end' });
test.run('while labsHeld is true a pressed suite whose script is owed a class starts neither the classifier nor the suite; let go, the classifier runs first', 0.9, async function () {
  if (!up()) return false;
  await idle(30000);
  const h = await hold(true);
  if (h.status !== 200) return false;
  const from = runlog().length;
  touch(NONE);
  const r = await press(NONE, NONES);
  const quiet = !(await until(function () { return Promise.resolve(starts(from).length > 0); }, 3000));
  await hold(false);
  const ran = await until(function () { return Promise.resolve(startOf(NONES, from).length > 0); }, 40000);
  const first = starts(from)[0];
  await idle(30000);
  return (r.status === 200 && quiet && !!ran && !!first && first.suite === CLS) || false;
}, test.limit.long, { why: 'it holds the lab nodes, changes and presses a script, waits, lets go and waits for the classifier and the run' });
test.run('labsHeld is false again at every start of the node: a publishdata that died holding the lab nodes cannot hold testicle for good', 0.9, async function () {
  if (!s) return false;
  const h = await hold(true);
  if (h.status !== 200) return false;
  await N.stop();
  const ok = await boot();
  if (!ok) return false;
  const after = await call('spirit.app.testicle.preferences', {});
  return (after.status === 200 && !!after.body && !!after.body.preferences && after.body.preferences.labsHeld === false) || false;
}, test.limit.slow, { why: 'it holds the lab nodes, restarts the provided node and reads the preferences' });
const ENGINE_FILE = path.join(RUN, 'spirit', 'app', 'testicle', 'engine', 'script.js');
const ownSql = function (table) { let t = ''; try { t = fs.readFileSync(ENGINE_FILE, 'utf8'); } catch (e) { return null; } return new RegExp('(FROM|INTO|UPDATE|TABLE( IF NOT EXISTS)?|JOIN)\\s+' + table + '\\b', 'i').test(t); };
test.run('the exposed table has a branch of its own: spirit/app/testicle/exposed with a script.js and a test/script.js, and the engine holds no SQL on it (issue 11)', 0.9, function () {
  const dir = path.join(RUN, 'spirit', 'app', 'testicle', 'exposed');
  return (fs.existsSync(path.join(dir, 'script.js')) && fs.existsSync(path.join(dir, 'test', 'script.js')) && ownSql('exposed') === false) || false;
}, test.limit.quick);

const PD_APP = 'spirit.app.testicle.job.publishdata';
const PD_STUB = [
  "'use strict';",
  "require('../../../../../script.js');",
  "const fs = require('fs'); const path = require('path');",
  "const MODE = path.join(__dirname, '..', '..', '..', '..', '..', 'state', 'job', 'publishdata', 'mode.json');",
  "spirit.requireScript('spirit/server/app/script.js').serve({",
  "  run: { handler: function () { setImmediate(async function () {",
  "    const t = await spirit.requireScript('spirit/app/testicle/script.js');",
  "    const got = await t.preferences({});",
  "    fs.mkdirSync(path.dirname(MODE), { recursive: true });",
  "    fs.writeFileSync(MODE, JSON.stringify({ interactive: got.preferences.interactive }));",
  "    await t.preferences({ preferences: { interactive: !got.preferences.interactive, labsHeld: true } });",
  "    setInterval(function () {}, 1000);",
  "  }); return { started: true }; } },",
  "});",
  ""
].join('\n');
const PDN = {};
const pdDoor = async function (n, call, args) {
  try {
    const r = await fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, body: parsed(text) };
  } catch (e) { return { status: 0, body: null }; }
};
const pdPrefs = async function (n) { const r = await pdDoor(n, 'spirit.app.testicle.preferences', {}); return (r.body && r.body.preferences) || null; };
const pdHeld = function (n, held) {
  return until(async function () { const p = await pdPrefs(n); return !!p && p.labsHeld === held; }, 20000);
};
test.run('a publishdata job that holds the labs and is cancelled: testicle clears labsHeld, so its engine starts work again; the mode is left as the job set it', 0.9, async function () {
  if (!up()) return false;
  put(PD_CGI, PD_STUB);
  PDN.node = N;
  const n = PDN.node;
  const started = await pdDoor(n, PD_APP + '.run', {});
  if (started.status !== 200 || !(await pdHeld(n, true))) return false;
  const before = await pdPrefs(n);
  await pdDoor(n, 'spirit.job.cancel', { id: PD_APP });
  const cleared = await pdHeld(n, false);
  const after = await pdPrefs(n);
  return (!!cleared && !!after && after.interactive === before.interactive) || false;
}, test.limit.long, { why: 'the provided node runs a stand-in publishdata that holds the labs and hangs, and the job is cancelled' });
test.run('after that cancel a second publishdata run can hold the labs again and a second cancel clears them again', 0.9, async function () {
  if (!PDN.node || !PDN.node.up) return false;
  const n = PDN.node;
  let started = null;
  await until(async function () { started = await pdDoor(n, PD_APP + '.run', {}); return started.status === 200; }, 15000);
  if (!started || started.status !== 200 || !(await pdHeld(n, true))) return false;
  await pdDoor(n, 'spirit.job.cancel', { id: PD_APP });
  return !!(await pdHeld(n, false)) || false;
}, test.limit.long, { why: 'a second cancelled run on the same node' });
test.run('the sweep of a testicle run inside a world spares that world: its Chrome still answers after the runs above', 0.8, async function () {
  const port = process.env.SPIRIT_CHROME_PORT;
  if (!port) return false;
  try { const r = await fetch('http://127.0.0.1:' + port + '/json/version'); return r.status === 200 || false; } catch (e) { return false; }
}, test.limit.quick);
