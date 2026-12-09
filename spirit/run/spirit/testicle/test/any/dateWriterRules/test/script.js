'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/dateWriterRules/test/script.js
// THE DATEWRITERRULES MODULE ON A TREE OF ITS OWN (goal/G49.59, box v21; spec: ./script.md). The box: "Each module has its own test ... planting a tiny script
// breaking a rule and one keeping it, so a module that passes everything is red." Files are planted in a scratch run; ../script.js judges the tree,
// its tests kept here and not reported, and the verdict of the rule's title is read.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dateWriterRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/dateWriterRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
// Words built from parts, so this file holds no call that a rule over the tree would judge.
const ISO = 'to' + 'ISOString', UTC_S = 'to' + 'UTCString', LOC = 'to' + 'LocaleString', LOC_D = 'to' + 'LocaleDateString';
const run = function (name, files) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); Object.keys(files).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), files[f]); }); return root; };
const HELPER = "'use strict';\nfunction utc(ms) { return new Date(ms)." + ISO + "(); }\nmodule.exports = { utc: utc };\n";
const KEEPS = run('keeps', { 'spirit/time/script.js': HELPER, 'spirit/app/publishData/cgi/script.js': "'use strict';\nmodule.exports = function (t) { return new Date(t)." + UTC_S + "(); };\n", 'spirit/zz/script.js': "'use strict';\n// not " + ISO + "() here\nmodule.exports = 1;\n" });
const BREAKS = run('breaks', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return new Date(t)." + ISO + "(); };\n" });
const BREAKS_UTC = run('breaksUtc', { 'spirit/time/script.js': HELPER, 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return new Date(t)." + UTC_S + "(); };\n" });
const NO_HELPER = run('noHelper', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = 1;\n" });

// What checks says on the planted run, kept and not reported: the verdict of one title, every title before it run first, true, false, or null when it was not said.
async function verdict(title, run) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? files() : files; if (!l || !l.length) return false; for (const f of l) { if ((await judge(f)) !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  const write = process.stderr.write;
  process.stderr.write = function () { return true; };
  try {
    RULE.checks('', { test: T, run: run || PLANT, spirit: SPIRIT, node: { node: null } });
    for (const t of kept) {
      let v = null;
      try { v = (await t.body()) === true; } catch (e) { v = null; }
      if (t.title === title) return v;
    }
    return null;
  } finally { process.stderr.write = write; }
}
const TITLE = 'toISOString and toUTCString stand only in the doc writers';

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a doc writer of the list, the helper, and a script that names the call only in a comment, keep the rule', 0.4, async function () {
  return (await verdict(TITLE, KEEPS)) === true;
}, test.limit.quick);
test.run('a script outside the list that calls toISOString is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS)) === false;
}, test.limit.quick);
test.run('a script outside the list that calls toUTCString is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS_UTC)) === false;
}, test.limit.quick);
test.run('a run with no spirit/time/script.js is red on the rule: never green on nothing', 0.4, async function () {
  return (await verdict(TITLE, NO_HELPER)) === false;
}, test.limit.quick);
