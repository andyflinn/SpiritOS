'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/dateColumnRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/dateColumnRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
const ISO = 'to' + 'ISOString', UTC_S = 'to' + 'UTCString', LOC = 'to' + 'LocaleString', LOC_D = 'to' + 'LocaleDateString';
const run = function (name, sql) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.join(root, 'spirit', 'zz'), { recursive: true }); fs.writeFileSync(path.join(root, 'spirit', 'zz', 'script.js'), "'use strict';\nmodule.exports = function (db) {\n  db.exec(" + sql + ");\n};\n"); return root; };
const KEEPS = run('keeps', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, at INTEGER NOT NULL,' +\n    ' body TEXT, timeoutMs TEXT)'");
const BREAKS = run('breaks', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, at TEXT NOT NULL,' +\n    ' body TEXT)'");
const BREAKS_NAME = run('breaksName', "'CREATE TABLE IF NOT EXISTS rows (id TEXT, createdAt TEXT)'");
const EMPTY = run('empty', "'select 1'");
const runAt = function (name, rel, sql) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), "'use strict';\nmodule.exports = function (db) {\n  db.exec(" + sql + ");\n};\n"); return root; };
const listed = function (name, body) { const root = path.join(tempFolder(ROUTE + '/' + name), 'spirit', 'run'); fs.mkdirSync(path.join(root, 'spirit', 'zz'), { recursive: true }); fs.writeFileSync(path.join(root, 'spirit', 'zz', 'script.js'), "'use strict';\n" + body + "\n"); return root; };
const MAP_TEXT = listed('mapText', "const TYPES = { at: 'text', dir: 'text', ms: 'int' };");
const MAP_INT = listed('mapInt', "const TYPES = { at: 'int', dir: 'text', ms: 'int' };");
const PAIR_TEXT = listed('pairText', "const COLS = [['label', \"TEXT NOT NULL DEFAULT ''\"], ['claimedAt', \"TEXT NOT NULL DEFAULT ''\"]];");
const PAIR_INT = listed('pairInt', "const COLS = [['label', \"TEXT NOT NULL DEFAULT ''\"], ['claimedAt', 'INTEGER NOT NULL DEFAULT 0']];");
const OLD_KEPT = runAt('oldKept', 'spirit/app/chat/engine/script.js', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, created INTEGER)'");
const OLD_ONLY = runAt('oldOnly', 'spirit/app/chat/engine/script.js', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, at TEXT NOT NULL)'");
const OLD_NEW = runAt('oldNew', 'spirit/app/chat/engine/script.js', "'CREATE TABLE IF NOT EXISTS lines (peer TEXT NOT NULL, at TEXT NOT NULL, created TEXT)'");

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
const HAND_TREE = handTree('handed', { 'spirit/zz/script.js': "'use strict';\nmodule.exports = function (db) { db.exec('CREATE TABLE IF NOT EXISTS lines (peer TEXT, at TEXT)'); };\n", 'spirit/yy/script.js': "'use strict';\nmodule.exports = function (db) { db.exec('CREATE TABLE IF NOT EXISTS lines (peer TEXT, at INTEGER)'); };\n" });
const HAND_CLEAN = 'spirit/yy/script.js', HAND_BROKEN = 'spirit/zz/script.js', HAND_TITLE = TITLE, HAND_OWN = ['spirit/yy/script.js'];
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
