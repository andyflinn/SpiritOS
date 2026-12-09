'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/dateMigrationRules/test/script.js
// THE DATEMIGRATIONRULES MODULE ON A TREE OF ITS OWN (goal/G49.59, box v21; spec: ./script.md). The box: "Each module has its own test ... planting a tiny script
// breaking a rule and one keeping it, so a module that passes everything is red." Files are planted in a scratch run; ../script.js judges the tree,
// its tests kept here and not reported, and the verdict of the rule's title is read.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dateMigrationRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/dateMigrationRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
// Words built from parts, so this file holds no name that a rule over the tree would judge.
const MIG = 'migrate' + 'Times', FROM = 'from' + 'Texts', BEFORE = 'before' + '-dates';
const run = function (name, files) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); Object.keys(files).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), files[f]); }); return root; };
const KEEPS = run('keeps', { 'spirit/zz/script.js': "'use strict';\n// the " + MIG + " is gone\nmodule.exports = 1;\n" });
const BREAKS = run('breaks', { 'spirit/zz/script.js': "'use strict';\nfunction " + MIG + "() {}\nmodule.exports = 1;\n" });
const BREAKS_HELPER = run('breaksHelper', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return t." + FROM + "(1); };\n" });
const BREAKS_COPY = run('breaksCopy', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = 'x.db." + BEFORE + "';\n" });
const BREAKS_TEST = run('breaksTest', { 'spirit/zz/test/script.js': "'use strict';\ntest.run('" + MIG + " runs once', 0.1, function () { return true; });\n" });
const LEFT = run('left', { 'spirit/nodeStore/script.js': "'use strict';\nfunction " + MIG + "() {}\nmodule.exports = 1;\n", 'spirit/time/script.js': "'use strict';\nmodule.exports = { " + FROM + ": 1 };\n", 'spirit/zz/script.js': "'use strict';\nmodule.exports = 1;\n" });
const LEFT_BUT_ENGINE = run('leftButEngine', { 'spirit/nodeStore/script.js': "'use strict';\nfunction " + MIG + "() {}\nmodule.exports = 1;\n", 'spirit/app/desk/engine/script.js': "'use strict';\nfunction " + MIG + "() {}\nmodule.exports = 1;\n" });
const EMPTY = run('empty', { 'spirit/zz/x.md': 'no script' });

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
const TITLE = 'no script names the migration of times, its helper of old texts, or its copy';

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a script that names the migration only in a comment keeps the rule', 0.4, async function () {
  return (await verdict(TITLE, KEEPS)) === true;
}, test.limit.quick);
test.run('a script that holds the migration of times is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS)) === false;
}, test.limit.quick);
test.run('a script that calls the helper of old texts is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS_HELPER)) === false;
}, test.limit.quick);
test.run('a script that names the copy kept before the dates is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS_COPY)) === false;
}, test.limit.quick);
test.run('a test that names the migration is red on the rule: tests are judged too', 0.4, async function () {
  return (await verdict(TITLE, BREAKS_TEST)) === false;
}, test.limit.quick);
test.run('a run with no script is red on the rule: never green on nothing', 0.4, async function () {
  return (await verdict(TITLE, EMPTY)) === false;
}, test.limit.quick);
test.run('the traffic table\'s migration in nodeStore and the helper in spirit/time are left until the relay update\'s step 8, and keep the rule', 0.4, async function () {
  return (await verdict(TITLE, LEFT)) === true;
}, test.limit.quick);
test.run('the same migration left in a desk engine, outside nodeStore and spirit/time, is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, LEFT_BUT_ENGINE)) === false;
}, test.limit.quick);
