'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dateMigrationRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/dateMigrationRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
const MIG = 'migrate' + 'Times', FROM = 'from' + 'Texts', BEFORE = 'before' + '-dates';
const run = function (name, files) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); Object.keys(files).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), files[f]); }); return root; };
const KEEPS = run('keeps', { 'spirit/zz/script.js': "'use strict';\n// the " + MIG + " is gone\nmodule.exports = 1;\n" });
const BREAKS = run('breaks', { 'spirit/zz/script.js': "'use strict';\nfunction " + MIG + "() {}\nmodule.exports = 1;\n" });
const BREAKS_HELPER = run('breaksHelper', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (t) { return t." + FROM + "(1); };\n" });
const BREAKS_COPY = run('breaksCopy', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = 'x.db." + BEFORE + "';\n" });
const BREAKS_TEST = run('breaksTest', { 'spirit/zz/test/script.js': "'use strict';\ntest.run('" + MIG + " runs once', 0.1, function () { return true; });\n" });
const LEFT_IN_NODESTORE = run('leftInNodeStore', { 'spirit/nodeStore/script.js': "'use strict';\nfunction " + MIG + "() {}\nmodule.exports = 1;\n", 'spirit/time/script.js': "'use strict';\nmodule.exports = { " + FROM + ": 1 };\n", 'spirit/zz/script.js': "'use strict';\nmodule.exports = 1;\n" });
const LEFT_IN_ENGINE = run('leftInEngine', { 'spirit/nodeStore/script.js': "'use strict';\nfunction " + MIG + "() {}\nmodule.exports = 1;\n", 'spirit/app/desk/engine/script.js': "'use strict';\nfunction " + MIG + "() {}\nmodule.exports = 1;\n" });
const EMPTY = run('empty', { 'spirit/zz/x.md': 'no script' });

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
test.run('the migration left in nodeStore or the helper left in spirit/time is red on the rule: no exception is left', 0.4, async function () {
  return (await verdict(TITLE, LEFT_IN_NODESTORE)) === false;
}, test.limit.quick);
test.run('the same migration left in a desk engine is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, LEFT_IN_ENGINE)) === false;
}, test.limit.quick);

const handTree = function (name, files) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); Object.keys(files).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), files[f]); }); return root; };
async function handed(run, scriptPath) {
  const kept = [];
  const seen = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; let ok = true; for (const f of l) { if ((await judge(f)) !== true) ok = false; } return ok; } }); }, after: function () {} };
  const readFile = fs.readFileSync, readDir = fs.readdirSync;
  const rel = function (p) { return path.relative(run, String(p)).split(path.sep).join('/'); };
  const inTree = function (r) { if (r.indexOf('..') !== 0) seen.push(r); };
  fs.readFileSync = function (p) { inTree(rel(p)); return readFile.apply(fs, arguments); };
  fs.readdirSync = function (p) { inTree(rel(p) + '/'); return readDir.apply(fs, arguments); };
  const verdicts = {};
  try {
    RULE.checks(scriptPath, { test: T, run: run, spirit: SPIRIT, node: { node: null } });
    for (const t of kept) { let v = null; try { v = (await t.body()) === true; } catch (e) { v = null; } verdicts[t.title] = v; }
  } finally { fs.readFileSync = readFile; fs.readdirSync = readDir; }
  return { verdicts: verdicts, seen: seen };
}
const HAND_GONE = 'migrate' + 'Times';
const HAND_TREE = handTree('handed', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = function () { return " + HAND_GONE + "(); };\n", 'spirit/yy/script.js': "'use strict';\nmodule.exports = 1;\n", 'spirit/yy/test/script.js': "'use strict';\nmodule.exports = 2;\n", 'spirit/xx/script.js': "'use strict';\nmodule.exports = 3;\n", 'spirit/xx/test/script.js': "'use strict';\nmodule.exports = function () { return " + HAND_GONE + "(); };\n" });
const HAND_CLEAN = 'spirit/yy/script.js', HAND_BROKEN = 'spirit/zz/script.js', HAND_TITLE = TITLE, HAND_OWN = ['spirit/yy/script.js', 'spirit/yy/test/', 'spirit/yy/test/script.js'];
test.run('handed one script, it judges that script alone: a broken script elsewhere in the tree leaves it green', 0.4, async function () {
  return (await handed(HAND_TREE, HAND_CLEAN)).verdicts[HAND_TITLE] === true;
}, test.limit.quick);
test.run('handed the broken script, it is red on the rule', 0.4, async function () {
  return (await handed(HAND_TREE, HAND_BROKEN)).verdicts[HAND_TITLE] === false;
}, test.limit.quick);
test.run('handed one script, it reads no file and no folder of the tree but its own', 0.4, async function () {
  const seen = (await handed(HAND_TREE, HAND_CLEAN)).seen;
  return (seen.indexOf(HAND_CLEAN) !== -1 && seen.every(function (s) { return HAND_OWN.indexOf(s) !== -1; })) || false;
}, test.limit.quick);
test.run('handed a script whose own test names the migration, it is red on the rule', 0.4, async function () {
  return (await handed(HAND_TREE, 'spirit/xx/script.js')).verdicts[HAND_TITLE] === false;
}, test.limit.quick);
