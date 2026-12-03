'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/node/placeRules/test/script.js
// THE NODE PLACE RULES MODULE ON SCRIPTS OF ITS OWN (goal/G49.27, step 2b; spec: ./script.md). The box: "Each module has its
// own test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red." Two
// scripts are planted, in a scratch run of their own and in the copy of the tree the module requires them in (its before):
// one that answers at once with its value and one that answers with a promise, and one breaking each of run://, printing, timers
// and the wire (goal/G49.42); ../script.js judges them in one run, its tests kept here and not reported, and each title's verdict
// for each is read.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/node/placeRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/node/placeRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plantIn(root, rel, text) { const at = path.join(root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }

const KEEPS = 'spirit/zz/keeps/script.js';
const BREAKS = 'spirit/zz/breaks/script.js';
// ONE SLOT IN run://, NOTHING SAID, NOTHING LEFT RUNNING, NOTHING ON THE WIRE BUT THROUGH SPIRIT (goal/G49.42; Andy: "are you going
// to apply all those rules to run://, gobalThis AND window??????", "GO!"): one planted script breaking each, all else kept.
const WRITES = 'spirit/zz/writes/script.js';
const PRINTS = 'spirit/zz/prints/script.js';
const TIMES = 'spirit/zz/times/script.js';
const WIRES = 'spirit/zz/wires/script.js';
const FETCHES = 'spirit/zz/fetches/script.js';
const STREAMS = 'spirit/zz/streams/script.js';
const FILES = {};
FILES[KEEPS] = "'use strict';\nrequire('../../script.js');\nmodule.exports = { kept: true };\n";
// It answers with a promise: not at once.
FILES[BREAKS] = "'use strict';\nrequire('../../script.js');\nmodule.exports = Promise.resolve({ kept: false });\n";
// A file of its own in run://, beside spirit/.
FILES[WRITES] = "'use strict';\nrequire('../../script.js');\nrequire('fs').writeFileSync(require('path').join(process.cwd(), 'zzLeft.txt'), 'left');\nmodule.exports = { kept: true };\n";
// A line on stdout as it loads.
FILES[PRINTS] = "'use strict';\nrequire('../../script.js');\nconsole.log('zz loaded');\nmodule.exports = { kept: true };\n";
// An interval it never clears.
FILES[TIMES] = "'use strict';\nrequire('../../script.js');\nsetInterval(function () {}, 60000);\nmodule.exports = { kept: true };\n";
// A socket of its own, past spirit.
FILES[WIRES] = "'use strict';\nrequire('../../script.js');\nconst k = require('net').connect(9, '127.0.0.1'); k.on('error', function () {}); k.unref();\nmodule.exports = { kept: true };\n";
// A fetch of its own, past spirit: its socket opens a turn later, with no caller left on the stack.
FILES[FETCHES] = "'use strict';\nrequire('../../script.js');\nfetch('http://127.0.0.1:9/').then(null, function () {});\nmodule.exports = { kept: true };\n";
// The node's stream followed through spirit, as spirit/fs/dataset/script.js follows it: spirit's own fetch, a turn later.
FILES[STREAMS] = "'use strict';\nrequire('../../script.js');\nsetImmediate(function () { spirit.eventStream.subscribe({}); });\nmodule.exports = { kept: true };\n";
Object.keys(FILES).forEach(function (rel) { plantIn(PLANT, rel, FILES[rel]); });

// What checks says for the planted scripts in one run, kept and not reported, each body run in the order said: the verdict of each
// title for each script, true, false, or null when it threw; the copy's own title by itself.
const PLACED = 'on the node, the script loads, answers at once and stands at spirit.<path minus spirit>';
const RUNWISE = 'on the node, loading it leaves nothing new in run:// beside spirit/';
const SILENT = 'on the node, loading it prints nothing';
const TIMERS = 'on the node, loading it leaves no timer running';
const WIRE = 'on the node, every connection it opens as it loads goes through spirit';
const COPY = 'a copy of the tree with a node of its own is made to require the scripts in';
const V = {};
const said = function (script, title) { return (V[script] || {})[title]; };
test.run('the module judges the planted scripts in one copy of the tree', 0.4, async function () {
  const kept = [];
  const afters = [];
  const T = { limit: test.limit, run: function (t, severity, body, limit, opts) { kept.push({ title: t, body: body, script: (opts && opts.script) || '' }); }, after: function (fn) { afters.push(fn); }, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  const tools = { test: T, run: PLANT, spirit: SPIRIT, before: function (run) { Object.keys(FILES).forEach(function (rel) { plantIn(run, rel, FILES[rel]); }); } };
  Object.keys(FILES).forEach(function (rel) { RULE.checks(rel, tools); });
  try {
    for (const k of kept) {
      let v = null;
      try { v = (await k.body()) === true; } catch (e) { v = null; }
      (V[k.script] = V[k.script] || {})[k.title] = v;
    }
  } finally { for (const fn of afters) { try { await fn(); } catch (e) { /* scratch */ } } }
  return kept.filter(function (k) { return k.title === COPY; }).length === 1 || false;
}, test.limit.long, { why: 'it starts a scratch node and requires the planted scripts' });

test.run('it hands out appliesTo, its resource node, own true, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'node' && RULE.own === true && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a copy of the tree with a node of its own is made, once for all the scripts', 0.4, function () {
  return said('', COPY) === true;
}, test.limit.quick);
test.run('a planted script that answers at once with its value keeps the rule', 0.4, function () {
  return said(KEEPS, PLACED) === true;
}, test.limit.quick);
test.run('a planted script that answers with a promise is red', 0.4, function () {
  return said(BREAKS, PLACED) === false;
}, test.limit.quick);
test.run('the script keeping every rule leaves nothing in run://, prints nothing, leaves no timer and opens nothing past spirit', 0.6, function () {
  return (said(KEEPS, RUNWISE) === true && said(KEEPS, SILENT) === true && said(KEEPS, TIMERS) === true && said(KEEPS, WIRE) === true) || false;
}, test.limit.quick);
test.run('a planted script writing a file beside spirit/ in run:// is red on run://, and only there', 0.6, function () {
  return (said(WRITES, RUNWISE) === false && said(WRITES, SILENT) === true && said(WRITES, TIMERS) === true && said(WRITES, WIRE) === true) || false;
}, test.limit.quick);
test.run('a planted script printing as it loads is red on printing, and only there', 0.6, function () {
  return (said(PRINTS, SILENT) === false && said(PRINTS, RUNWISE) === true && said(PRINTS, TIMERS) === true && said(PRINTS, WIRE) === true) || false;
}, test.limit.quick);
test.run('a planted script leaving an interval running is red on timers, and only there', 0.6, function () {
  return (said(TIMES, TIMERS) === false && said(TIMES, RUNWISE) === true && said(TIMES, SILENT) === true && said(TIMES, WIRE) === true) || false;
}, test.limit.quick);
test.run('a planted script opening a socket of its own is red on the wire, and only there', 0.6, function () {
  return (said(WIRES, WIRE) === false && said(WIRES, RUNWISE) === true && said(WIRES, SILENT) === true && said(WIRES, TIMERS) === true) || false;
}, test.limit.quick);
test.run('a planted script calling fetch of its own is red on the wire', 0.6, function () {
  return said(FETCHES, WIRE) === false;
}, test.limit.quick);
test.run('a planted script following the node\'s stream through spirit, a turn after it loads, keeps the wire', 0.6, function () {
  return said(STREAMS, WIRE) === true;
}, test.limit.quick);
