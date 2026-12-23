'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const planter = SPIRIT.requireScript('spirit/testicle/planter/script.js').planter;
const CALLED = SPIRIT.requireScript('spirit/testicle/called/script.js');
const CLS = SPIRIT.requireScript('spirit/testicle/scriptClassify/script.js');

const TITLE = 'it loads, so it can be classified';
const DIGIT_TITLE = 'no folder of its path is named with a digit';
const NODE = 'spirit/zzclassify/nodeside/script.js';
const PAGE = 'spirit/zzclassify/pageSide.js';
const PAGE_HELPER = 'spirit/zzclassify/pageHelper.js';
const BOTH = 'spirit/zzclassify/bothSides.js', NODE_ONLY_HELPER = 'spirit/zzclassify/nodeHelper.js', PAGE_ONLY_HELPER = 'spirit/zzclassify/pageOnlyHelper.js';
const BROKEN = 'spirit/zzclassify/broken.js';
const UNHANDED = 'spirit/zzclassify/unhanded.js';
const NEVER = 'spirit/zzclassify/test/never.js';
const DIGIT = 'spirit/zzclassify/digitName.js';
const CAMEL = 'spirit/zzclassify/camelName.js';
const FOLDER = 'spirit/zzclassify/dir2/inner.js';
const BUILT = 'spirit/zzclassify/builtName.js';
const SERVED = 'spirit/zzclassify/served/script.js';
const IMMEDIATE = 'spirit/zzclassify/immediate.js';
const PLANTED = {};
PLANTED[NODE] = "'use strict';\nconst os = require('os');\nmodule.exports = { cpus: os.cpus().length, pid: process.pid };\n";
PLANTED[PAGE] = "'use strict';\nwindow.spirit.requireScript('" + PAGE_HELPER + "');\nmodule.exports = { title: window.document.title };\n";
PLANTED[BOTH] = "'use strict';\nconst S = typeof window === 'undefined' ? require('../script.js') : window.spirit;\nS.requireScript(typeof window === 'undefined' ? '" + NODE_ONLY_HELPER + "' : '" + PAGE_ONLY_HELPER + "');\nmodule.exports = typeof window === 'undefined' ? { both: 1, onNode: 1 } : { both: 1, inPage: 1 };\n";
PLANTED[NODE_ONLY_HELPER] = "'use strict';\nmodule.exports = { inNode: 1 };\n";
PLANTED[PAGE_ONLY_HELPER] = "'use strict';\nmodule.exports = { inPage: 1 };\n";
PLANTED[PAGE_HELPER] = "'use strict';\nmodule.exports = { helps: 1 };\n";
PLANTED[BROKEN] = "'use strict';\nthrow new Error('it fails to load');\n";
PLANTED[DIGIT] = "'use strict';\nmodule.exports = { base64: 1 };\n";
PLANTED[FOLDER] = "'use strict';\nmodule.exports = { plain: 1 };\n";
PLANTED[CAMEL] = "'use strict';\nmodule.exports = { camelCase: 1, UpperCase: 2 };\n";
PLANTED[BUILT] = "'use strict';\nconst o = {};\n['al' + 'pha', 'be' + 'ta'].forEach(function (k) { o[k] = 1; });\nmodule.exports = o;\n";
PLANTED[SERVED] = "'use strict';\nconst spirit = require('../../script.js');\nspirit.requireScript('spirit/server/app/script.js').serve({ 'item.get': { handler: function () { return {}; } }, 'model.add': { handler: function () { return {}; } } });\n";
PLANTED[NEVER] = "'use strict';\nfunction later() { return 1; }\nmodule.exports = {\n  unused: 1,\n  later: later,\n  shorthand,\n  nested: { inner: 2 },\n};\nfunction shorthand() {}\nthrow new Error('never run');\n";
PLANTED[IMMEDIATE] = "'use strict';\nsetImmediate(function () {});\nmodule.exports = { soon: 1 };\n";
PLANTED[UNHANDED] = "'use strict';\nmodule.exports = {};\n";
const HANDED = [NODE, PAGE, BROKEN, NEVER, DIGIT, CAMEL, FOLDER, BUILT, SERVED, BOTH, IMMEDIATE];
const MARKS = path.join(require('os').tmpdir(), 'zzclassify-marks-' + process.pid);
const markLine = function (name) { return "require('fs').writeFileSync(require('path').join(" + JSON.stringify(MARKS) + ", " + JSON.stringify(name) + "), String(Date.now()));"; };
const holding = function (name, ms) { return "'use strict';\nif (typeof window === 'undefined') { require('fs').mkdirSync(" + JSON.stringify(MARKS) + ", { recursive: true }); " + markLine(name + '.start') + " Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, " + ms + "); " + markLine(name + '.end') + " }\nmodule.exports = { held: 1 };\n"; };
const QUICK = 'spirit/zzclassify/quick.js';
PLANTED[QUICK] = "'use strict';\nmodule.exports = { quick: 1 };\n";
const SLOW = 'spirit/zzclassify/slow.js';
PLANTED[SLOW] = holding('slow', 400);
const ONE_AT_A_TIME = ['spirit/zzclassify/first.js', 'spirit/zzclassify/second.js'];
ONE_AT_A_TIME.forEach(function (rel) { PLANTED[rel] = holding(path.posix.basename(rel, '.js'), 300); });
const APP_ELEMENTS = ['spirit/app/desk/element/script.js', 'spirit/app/contact/element/script.js'];
const recordOf = function (run, rel) { return path.join(run, path.posix.dirname(rel), 'test', path.posix.basename(rel, '.js') + '.json'); };
const jsonOf = function (file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } };
const marks = function () { const at = {}; try { fs.readdirSync(MARKS).forEach(function (f) { at[f] = Number(fs.readFileSync(path.join(MARKS, f), 'utf8')); }); } catch (e) {  } return at; };
const dropMarks = function () { try { fs.rmSync(MARKS, { recursive: true, force: true }); } catch (e) {  } };

function standInTesticle() {
  const kept = { classify: [], exposed: [] };
  kept['script.set'] = function (row) {
    const kind = Object.assign({}, row);
    kind.at = Date.now();
    kept.classify.push(kind);
    return Promise.resolve({ name: kind.script, hash: 'abc123', deleted: false, changed: 0, reClassify: false, browserOnly: kind.browserOnly === true, nodeOnly: kind.nodeOnly === true });
  };
  kept['exposed.set'] = function (row) { kept.exposed.push(JSON.parse(JSON.stringify(row))); return Promise.resolve({}); };
  return kept;
}

const SCR = { node: null, run: '', plants: null, testicle: standInTesticle(), started: [], runs: [] };
const OWN_FOLDER = 'spirit/zzclassify';
async function provided() {
  if (SCR.node) return SCR.node.up;
  SCR.node = await LABH.providedNode();
  if (!SCR.node.up || !SCR.node.run) return false;
  SCR.run = SCR.node.run;
  SCR.plants = planter(SCR.run, test);
  return true;
}
const takeAway = function () {
  if (!SCR.run) return;
  try { fs.rmSync(path.join(SCR.run, OWN_FOLDER), { recursive: true, force: true }); } catch (e) {  }
  if (SCR.plants) SCR.plants.restore();
  SCR.plants = null;
};
test.after(function () { takeAway(); dropMarks(); });

function classifying(scripts) {
  if (SCR.runs.some(function (r) { return !r.ended; })) return null;
  const R = CALLED.called(CLS.main, scripts, { limit: test.limit, run: SCR.run, testicle: SCR.testicle });
  SCR.runs.push(R);
  R.done.then(function () { R.started.forEach(function (s) { SCR.started.push(s); }); });
  return R;
}
const W = { R: null };
const classOf = function (rel) { return SCR.testicle.classify.filter(function (c) { return c && c.script === rel; }); };
const exposedOf = function (rel) { return SCR.testicle.exposed.filter(function (e) { return e && e.script && e.script.name === rel; }); };
const verdictsOf = function (rel, title) { return W.R ? W.R.of(rel).filter(function (v) { return v.title === title; }) : []; };
const reportedOnce = function (rel, want) { const s = verdictsOf(rel, TITLE); return s.length === 1 && s[0].severity === 0.8 && s[0].pass === want; };
const digitRow = function (rel, want) { const s = verdictsOf(rel, DIGIT_TITLE); return s.length === 1 && s[0].severity === 0.9 && s[0].pass === want; };
function judged(rel) {
  const R = W.R;
  if (!R) return Promise.resolve(false);
  return test.waits(R.until(function () { return R.ended || verdictsOf(rel, TITLE).length > 0; })).then(function () { return verdictsOf(rel, TITLE).length > 0; });
}

test.run('the scripts to classify are planted in the provided node\'s tree, with a test/<name>.json beside the node script', 0.2, async function () {
  if (!(await provided())) return false;
  Object.keys(PLANTED).forEach(function (rel) { SCR.plants.plant(rel, PLANTED[rel]); });
  SCR.plants.plant(path.relative(SCR.run, recordOf(SCR.run, NODE)), JSON.stringify({ spec: { title: 'kept' } }));
  return HANDED.concat([UNHANDED]).every(function (rel) { return fs.existsSync(path.join(SCR.run, rel)); }) || false;
}, test.limit.slow, { why: 'it waits for the provided node' });

test.run('the classifier is called inside this test on the handed scripts, on the provided node and browser', 0.4, async function () {
  if (!SCR.plants) return false;
  W.R = classifying(HANDED);
  if (!W.R) return false;
  await test.waits(W.R.until(function () { return W.R.ended || W.R.verdicts.length > 0; }));
  return W.R.verdicts.length > 0 || false;
}, test.limit.quick);

test.run('a script that is never loaded (one under a test folder) is handed by exposed.set with the keys of its module.exports, read from its text without running it: unused, later, shorthand and nested, no inner key', 0.8, async function () {
  if (!(await judged(NEVER))) return false;
  const e = exposedOf(NEVER);
  const want = ['unused', 'later', 'shorthand', 'nested'].map(function (k) { return 'spirit.zzclassify.test.never.' + k; });
  return (e.length === 1 && Array.isArray(e[0].exposed) && JSON.stringify(e[0].exposed) === JSON.stringify(want)) || false;
}, test.limit.quick);

test.run('the node script is reported classifyable and told node-only', 0.8, async function () {
  if (!(await judged(NODE))) return false;
  const c = classOf(NODE);
  return (reportedOnce(NODE, true) && c.length === 1 && c[0].nodeOnly === true && c[0].browserOnly === false) || false;
}, test.limit.quick);
test.run('the node script\'s members, cpus and pid, are handed to testicle by exposed.set as exact spirit paths: spirit.zzclassify.nodeside.cpus and spirit.zzclassify.nodeside.pid, once', 0.8, function () {
  const e = exposedOf(NODE);
  const list = e.length === 1 && Array.isArray(e[0].exposed) ? e[0].exposed.slice().sort() : null;
  return (!!list && JSON.stringify(list) === JSON.stringify(['spirit.zzclassify.nodeside.cpus', 'spirit.zzclassify.nodeside.pid'])) || false;
}, test.limit.quick);
test.run('exposed.set is told the script as it was loaded: its name, the hash the node named for that file, and its size in bytes', 0.8, function () {
  const e = exposedOf(NODE);
  const sz = SCR.run ? fs.statSync(path.join(SCR.run, NODE)).size : -1;
  return (e.length === 1 && e[0].script.name === NODE && e[0].script.hash === 'abc123' && e[0].script.size === sz) || false;
}, test.limit.quick);
test.run('the classifier writes no file: the node script\'s test/<name>.json is as it was planted, spec only, byte for byte', 0.8, function () {
  const file = SCR.run ? recordOf(SCR.run, NODE) : null;
  return (!!file && fs.readFileSync(file, 'utf8') === JSON.stringify({ spec: { title: 'kept' } })) || false;
}, test.limit.quick);

test.run('the page script is reported classifyable and told browser-only', 0.8, async function () {
  if (!(await judged(PAGE))) return false;
  const c = classOf(PAGE);
  return (reportedOnce(PAGE, true) && c.length === 1 && c[0].browserOnly === true && c[0].nodeOnly === false) || false;
}, test.limit.quick);
test.run('the page script, which fails to load on the node, has the scripts its code names filed as its requires: its helper, named in a call, is among them', 0.8, function () {
  const c = classOf(PAGE)[0];
  let got = null;
  try { got = JSON.parse(String((c && c.requires) || 'null')); } catch (e) { got = null; }
  return (Array.isArray(got) && got.indexOf(PAGE_HELPER) !== -1 && got.indexOf(PAGE) === -1) || false;
}, test.limit.quick);
test.run('the page script is handed to testicle by exposed.set with the names its page load answered, as exact spirit paths: spirit.zzclassify.pageSide.title, once', 0.8, function () {
  const e = exposedOf(PAGE);
  const list = e.length === 1 && Array.isArray(e[0].exposed) ? e[0].exposed.slice().sort() : null;
  return (!!list && list.length === 1 && list[0] === 'spirit.zzclassify.pageSide.title') || false;
}, test.limit.quick);

test.run('the script that fails to load is reported not classifyable and told no class', 0.8, async function () {
  if (!(await judged(BROKEN))) return false;
  return (reportedOnce(BROKEN, false) && classOf(BROKEN).length === 0) || false;
}, test.limit.quick);
test.run('the script that fails to load gets no file and no exposed.set', 0.8, function () {
  if (!SCR.run) return false;
  return (!fs.existsSync(recordOf(SCR.run, BROKEN)) && exposedOf(BROKEN).length === 0) || false;
}, test.limit.quick);
test.run('a member whose name holds a digit is allowed (Andy: "a function is allowed digits"): the script with base64 has that test verified', 0.8, async function () {
  if (!(await judged(DIGIT))) return false;
  return (digitRow(DIGIT, true) && reportedOnce(DIGIT, true)) || false;
}, test.limit.quick);
test.run('a script in folders with no digit has that test verified, whatever the case of its members', 0.8, async function () {
  if (!(await judged(CAMEL))) return false;
  return (digitRow(CAMEL, true) && digitRow(NODE, true) && reportedOnce(CAMEL, true)) || false;
}, test.limit.quick);
test.run('a script in a folder whose name holds a digit gets a test of its own, "no folder of its path is named with a digit", at severity 0.9, not verified (Andy: "a digit in a folder name is 0.9")', 0.8, async function () {
  if (!(await judged(FOLDER))) return false;
  return digitRow(FOLDER, false) || false;
}, test.limit.quick);

test.run('a script whose names exist only once it is loaded (built by code, written nowhere in its text) has them handed by exposed.set from the loaded object: spirit.zzclassify.builtName.alpha and spirit.zzclassify.builtName.beta', 0.8, async function () {
  if (!(await judged(BUILT))) return false;
  const e = exposedOf(BUILT);
  const list = e.length === 1 && Array.isArray(e[0].exposed) ? e[0].exposed.slice().sort() : null;
  return (!!list && JSON.stringify(list) === JSON.stringify(['spirit.zzclassify.builtName.alpha', 'spirit.zzclassify.builtName.beta'])) || false;
}, test.limit.quick);
test.run('a server script that gives appServer.serve the verbs item.get and model.add has them handed by exposed.set as the exact spirit paths spirit.zzclassify.served.item.get and spirit.zzclassify.served.model.add: its path, then the verb name as it is written', 0.8, async function () {
  if (!(await judged(SERVED))) return false;
  const e = exposedOf(SERVED);
  const list = e.length === 1 && Array.isArray(e[0].exposed) ? e[0].exposed.slice().sort() : null;
  return (!!list && JSON.stringify(list) === JSON.stringify(['spirit.zzclassify.served.item.get', 'spirit.zzclassify.served.model.add'])) || false;
}, test.limit.quick);
test.run('a script that names one helper for the node and one for a page has both filed as its requires, though each load pulls in only one', 0.8, async function () {
  if (!(await judged(BOTH))) return false;
  const c = classOf(BOTH)[0];
  let got = null;
  try { got = JSON.parse(String((c && c.requires) || 'null')); } catch (e) { got = null; }
  return (Array.isArray(got) && got.indexOf(NODE_ONLY_HELPER) !== -1 && got.indexOf(PAGE_ONLY_HELPER) !== -1) || false;
}, test.limit.quick);
test.run('a script that loads on the node and in a page has both loads\' exposed names filed, joined, each once', 0.8, function () {
  const e = exposedOf(BOTH)[0];
  const names = ((e && e.exposed) || []).map(function (x) { return String(x).split('.').pop(); });
  return (names.indexOf('onNode') !== -1 && names.indexOf('inPage') !== -1 && names.filter(function (n) { return n === 'both'; }).length === 1) || false;
}, test.limit.quick);
test.run('a script that calls setImmediate as it loads, which a page lacks, is reported classifyable, told node-only and has its names handed: spirit.zzclassify.immediate.soon', 0.8, async function () {
  if (!(await judged(IMMEDIATE))) return false;
  const c = classOf(IMMEDIATE);
  const e = exposedOf(IMMEDIATE);
  return (reportedOnce(IMMEDIATE, true) && c.length === 1 && c[0].nodeOnly === true && c[0].browserOnly === false && e.length === 1 && e[0].exposed.indexOf('spirit.zzclassify.immediate.soon') !== -1) || false;
}, test.limit.quick);

test.run('the classifier called on the handed scripts ends by itself', 0.4, async function () {
  if (!W.R) return false;
  await test.waits(W.R.until(function () { return W.R.ended; }));
  return W.R.ended || false;
}, test.limit.quick);
test.run('nothing is reported for a script it was not handed', 0.4, function () {
  const all = SCR.testicle.classify.concat(SCR.testicle.exposed.map(function (e) { return { script: e.script && e.script.name }; }), W.R ? W.R.verdicts : []);
  return (!!W.R && W.R.ended && all.length > 0 && all.every(function (r) { return r && HANDED.indexOf(r.script) !== -1; })) || false;
}, test.limit.quick);

test.run('the node script classified a second time leaves its test/<name>.json as it was and has exposed.set told its list again', 0.8, async function () {
  if (!SCR.plants) return false;
  const file = recordOf(SCR.run, NODE);
  const was = fs.readFileSync(file, 'utf8');
  const before = exposedOf(NODE).length;
  const R = classifying([NODE]);
  if (!R) return false;
  await test.waits(R.done);
  const j = jsonOf(file);
  return (R.ended && fs.readFileSync(file, 'utf8') === was && !!j && j.fact === undefined && exposedOf(NODE).length === before + 1) || false;
}, test.limit.quick);


const QS = { R: null, told: null };
test.run('the classifier classifies a script as soon as its own load on the node is done, not after every handed script has loaded: handed one quick script and then one whose node load holds 400 ms, the quick one is told its class', 0.6, async function () {
  if (!SCR.plants) return false;
  dropMarks();
  QS.R = classifying([QUICK, SLOW]);
  if (!QS.R) return false;
  await test.waits(QS.R.until(function () { return QS.R.ended || classOf(QUICK).length > 0; }));
  QS.told = classOf(QUICK)[0] || null;
  return !!QS.told || false;
}, test.limit.quick);
test.run('the classifier classifies a script as soon as its own load on the node is done: the quick one was told its class before the slow load ended', 0.6, async function () {
  if (!QS.R) return false;
  await test.waits(QS.R.done);
  const at = marks();
  dropMarks();
  return (!!QS.told && isFinite(at['slow.end']) && QS.told.at < at['slow.end']) || false;
}, test.limit.quick);
const SPANS = { R: null };
test.run('the classifier loads one script at a time: handed two scripts that each hold their node load 300 ms, the first is told its class', 0.6, async function () {
  if (!SCR.plants) return false;
  dropMarks();
  SPANS.R = classifying(ONE_AT_A_TIME);
  if (!SPANS.R) return false;
  await test.waits(SPANS.R.until(function () { return SPANS.R.ended || classOf(ONE_AT_A_TIME[0]).length > 0; }));
  return classOf(ONE_AT_A_TIME[0]).length > 0 || false;
}, test.limit.quick);
test.run('the classifier loads one script at a time: the second is told its class', 0.6, async function () {
  if (!SPANS.R) return false;
  await test.waits(SPANS.R.until(function () { return SPANS.R.ended || classOf(ONE_AT_A_TIME[1]).length > 0; }));
  return classOf(ONE_AT_A_TIME[1]).length > 0 || false;
}, test.limit.quick);
test.run('the classifier loads one script at a time: the second load starts only after the first has ended', 0.6, async function () {
  if (!SPANS.R) return false;
  await test.waits(SPANS.R.done);
  const at = marks();
  dropMarks();
  const spans = ['first', 'second'].map(function (n) { return { start: at[n + '.start'], end: at[n + '.end'] }; });
  if (!spans.every(function (s) { return isFinite(s.start) && isFinite(s.end); })) return false;
  spans.sort(function (x, y) { return x.start - y.start; });
  return spans[1].start >= spans[0].end || false;
}, test.limit.quick);

const APPS = { R: null };
function appTold(rel, first) {
  if (!SCR.plants) return Promise.resolve(false);
  if (first) APPS.R = classifying(APP_ELEMENTS);
  if (!APPS.R) return Promise.resolve(false);
  return test.waits(APPS.R.until(function () { return APPS.R.ended || classOf(rel).length > 0; })).then(function () { return classOf(rel).length === 1; });
}
test.run('the desk app element, classified inside this test, is told a class', 0.6, async function () {
  return (await appTold(APP_ELEMENTS[0], true)) || false;
}, test.limit.quick);
test.run('the contact app element, classified inside this test, is told a class', 0.6, async function () {
  return (await appTold(APP_ELEMENTS[1], false)) || false;
}, test.limit.quick);
test.run('the classifier called on the two app elements ends by itself', 0.6, async function () {
  if (!APPS.R) return false;
  await test.waits(APPS.R.done);
  return APPS.R.ended || false;
}, test.limit.quick);
test.run('no run of the classifier in this suite starts a node or a Chrome: it takes the ones provided', 0.9, function () {
  const ended = SCR.runs.length > 0 && SCR.runs.every(function (R) { return R.ended; });
  const PATHS = SPIRIT.requireScript('spirit/path/script.js');
  return (ended && !SCR.started.some(function (s) { return PATHS.startsNode(s) || (/chrom/i.test(s) && /--headless/.test(s)); })) || false;
}, test.limit.quick);
test.run('the suite leaves the provided node\'s tree as it found it: no spirit/zzclassify left', 0.4, function () {
  if (!SCR.plants) return false;
  takeAway();
  return !fs.existsSync(path.join(SCR.run, OWN_FOLDER)) || false;
}, test.limit.quick);
