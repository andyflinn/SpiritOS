'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/node/placeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/node/placeRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plantIn(root, rel, text) { const at = path.join(root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }

const KEEPS = 'spirit/zz/keeps/script.js';
const BREAKS = 'spirit/zz/breaks/script.js';
const WRITES = 'spirit/zz/writes/script.js';
const PRINTS = 'spirit/zz/prints/script.js';
const TIMES = 'spirit/zz/times/script.js';
const WIRES = 'spirit/zz/wires/script.js';
const FETCHES = 'spirit/zz/fetches/script.js';
const STREAMS = 'spirit/zz/streams/script.js';
const FILES = {};
FILES[KEEPS] = "'use strict';\nrequire('../../script.js');\nmodule.exports = { kept: true };\n";
FILES[BREAKS] = "'use strict';\nrequire('../../script.js');\nmodule.exports = Promise.resolve({ kept: false });\n";
FILES[WRITES] = "'use strict';\nrequire('../../script.js');\nrequire('fs').writeFileSync(require('path').join(process.cwd(), 'zzLeft.txt'), 'left');\nmodule.exports = { kept: true };\n";
FILES[PRINTS] = "'use strict';\nrequire('../../script.js');\nconsole.log('zz loaded');\nmodule.exports = { kept: true };\n";
FILES[TIMES] = "'use strict';\nrequire('../../script.js');\nsetInterval(function () {}, 60000);\nmodule.exports = { kept: true };\n";
FILES[WIRES] = "'use strict';\nrequire('../../script.js');\nconst k = require('net').connect(9, '127.0.0.1'); k.on('error', function () {}); k.unref();\nmodule.exports = { kept: true };\n";
FILES[FETCHES] = "'use strict';\nrequire('../../script.js');\nfetch('http://127.0.0.1:9/').then(null, function () {});\nmodule.exports = { kept: true };\n";
FILES[STREAMS] = "'use strict';\nrequire('../../script.js');\nsetImmediate(function () { spirit.eventStream.subscribe({}); });\nmodule.exports = { kept: true };\n";
Object.keys(FILES).forEach(function (rel) { plantIn(PLANT, rel, FILES[rel]); });

const PLACED = 'on the node, the script loads, answers at once and stands at spirit.<path minus spirit>';
const RUNWISE = 'on the node, loading it leaves nothing new in run:// beside spirit/';
const SILENT = 'on the node, loading it prints nothing';
const TIMERS = 'on the node, loading it leaves no timer running';
const WIRE = 'on the node, every connection it opens as it loads goes through spirit';
const COPY = 'the node its runner hands it, with the apps of the scripts on, is the tree to require the scripts in';
const V = {};
const said = function (script, title) { return (V[script] || {})[title]; };
test.run('the module judges the planted scripts on the one node it is handed, as a runner hands it', 0.4, async function () {
  const N = await SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').scratchNode({});
  if (!N || !N.up) return false;
  const kept = [];
  const afters = [];
  const T = { limit: test.limit, run: function (t, severity, body, limit, opts) { kept.push({ title: t, body: body, script: (opts && opts.script) || '' }); }, after: function (fn) { afters.push(fn); }, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  const tools = { test: T, run: PLANT, spirit: SPIRIT, node: { node: N }, before: function (run) { Object.keys(FILES).forEach(function (rel) { plantIn(run, rel, FILES[rel]); }); } };
  Object.keys(FILES).forEach(function (rel) { RULE.checks(rel, tools); });
  try {
    for (const k of kept) {
      let v = null;
      try { v = (await k.body()) === true; } catch (e) { v = null; }
      (V[k.script] = V[k.script] || {})[k.title] = v;
    }
  } finally { for (const fn of afters) { try { await fn(); } catch (e) {  } } try { await N.release(); } catch (e) {  } }
  return kept.filter(function (k) { return k.title === COPY; }).length === 1 || false;
}, test.limit.long, { why: 'it starts the node a runner would hand and requires the planted scripts on it' });

test.run('it hands out appliesTo, its resource node, own false (it takes the node it is handed), its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'node' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the handed node is taken once for all the scripts, no node of its own started', 0.4, function () {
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
