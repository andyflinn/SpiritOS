'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/dateColumnRules/test/script.js
// THE DATECOLUMNRULES MODULE ON A TREE OF ITS OWN (goal/G49.59, box v21; spec: ./script.md). The box: "Each module has its own test ... planting a tiny script
// breaking a rule and one keeping it, so a module that passes everything is red." Files are planted in a scratch run; ../script.js judges the tree,
// its tests kept here and not reported, and the verdict of the rule's title is read.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dateColumnRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/dateColumnRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
// Words built from parts, so this file holds no call that a rule over the tree would judge.
const ISO = 'to' + 'ISOString', UTC_S = 'to' + 'UTCString', LOC = 'to' + 'LocaleString', LOC_D = 'to' + 'LocaleDateString';
const run = function (name, sql) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.join(root, 'spirit', 'zz'), { recursive: true }); fs.writeFileSync(path.join(root, 'spirit', 'zz', 'script.js'), "'use strict';\nmodule.exports = function (db) {\n  db.exec(" + sql + ");\n};\n"); return root; };
const KEEPS = run('keeps', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, at INTEGER NOT NULL,' +\n    ' body TEXT, timeoutMs TEXT)'");
const BREAKS = run('breaks', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, at TEXT NOT NULL,' +\n    ' body TEXT)'");
const BREAKS_NAME = run('breaksName', "'CREATE TABLE IF NOT EXISTS rows (id TEXT, createdAt TEXT)'");
const EMPTY = run('empty', "'select 1'");
// The old TEXT time columns are migrated and gone (Andy 12:18): one left is red.
const runAt = function (name, rel, sql) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), "'use strict';\nmodule.exports = function (db) {\n  db.exec(" + sql + ");\n};\n"); return root; };
const listed = function (name, body) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.join(root, 'spirit', 'zz'), { recursive: true }); fs.writeFileSync(path.join(root, 'spirit', 'zz', 'script.js'), "'use strict';\n" + body + "\n"); return root; };
const MAP_TEXT = listed('mapText', "const TYPES = { at: 'text', dir: 'text', ms: 'int' };");
const MAP_INT = listed('mapInt', "const TYPES = { at: 'int', dir: 'text', ms: 'int' };");
const PAIR_TEXT = listed('pairText', "const COLS = [['label', \"TEXT NOT NULL DEFAULT ''\"], ['claimedAt', \"TEXT NOT NULL DEFAULT ''\"]];");
const PAIR_INT = listed('pairInt', "const COLS = [['label', \"TEXT NOT NULL DEFAULT ''\"], ['claimedAt', 'INTEGER NOT NULL DEFAULT 0']];");
const OLD_KEPT = runAt('oldKept', 'spirit/app/chat/engine/script.js', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, created INTEGER)'");
const OLD_ONLY = runAt('oldOnly', 'spirit/app/chat/engine/script.js', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, at TEXT NOT NULL)'");
const OLD_NEW = runAt('oldNew', 'spirit/app/chat/engine/script.js', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, at TEXT NOT NULL, created TEXT)'");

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
const TITLE_LIST = 'no column list types a time as text';
const TITLE = 'every table column that holds a time is INTEGER';

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a table whose time column is INTEGER, and whose duration column is TEXT, keeps the rule', 0.4, async function () {
  return (await verdict(TITLE, KEEPS)) === true;
}, test.limit.quick);
test.run('a table whose column at is TEXT is red on the rule, its statement split over joined strings', 0.4, async function () {
  return (await verdict(TITLE, BREAKS)) === false;
}, test.limit.quick);
test.run('a table whose column createdAt is TEXT is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, BREAKS_NAME)) === false;
}, test.limit.quick);
test.run('a run with no table has nothing to judge, and the rule is red: never green on nothing', 0.4, async function () {
  return (await verdict(TITLE, EMPTY)) === false;
}, test.limit.quick);
test.run('the chat engine whose old TEXT column at is migrated to an INTEGER created keeps the rule', 0.4, async function () {
  return (await verdict(TITLE, OLD_KEPT)) === true;
}, test.limit.quick);
test.run('a chat engine that still holds its old TEXT column at is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, OLD_ONLY)) === false;
}, test.limit.quick);
test.run('a TEXT created beside a left-over TEXT at is red on the rule', 0.4, async function () {
  return (await verdict(TITLE, OLD_NEW)) === false;
}, test.limit.quick);
test.run('a run holding none of the new numbers is red on the rule that asks for them', 0.4, async function () {
  return (await verdict('every old TEXT time column has its INTEGER: created, received, refusedMs, born', EMPTY)) === false;
}, test.limit.quick);
test.run('a name to type map that types at as text is red on the rule', 0.4, async function () {
  return (await verdict(TITLE_LIST, MAP_TEXT)) === false;
}, test.limit.quick);
test.run('a name to type map that types at as a number keeps the rule', 0.4, async function () {
  return (await verdict(TITLE_LIST, MAP_INT)) === true;
}, test.limit.quick);
test.run('a list of name and type pairs that types claimedAt as TEXT is red on the rule', 0.4, async function () {
  return (await verdict(TITLE_LIST, PAIR_TEXT)) === false;
}, test.limit.quick);
test.run('a list of name and type pairs that types claimedAt as INTEGER keeps the rule', 0.4, async function () {
  return (await verdict(TITLE_LIST, PAIR_INT)) === true;
}, test.limit.quick);
