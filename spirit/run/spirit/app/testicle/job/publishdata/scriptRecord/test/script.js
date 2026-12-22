'use strict';
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const RUN = spirit.runRoot;
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const SUBJECT = 'spirit/app/testicle/job/publishdata/scriptRecord/script.js';

const X = 'spirit/zz/x.js', XT = 'spirit/zz/test/x.js', GA = 'spirit/test/zzA.js', GB = 'spirit/test/zzB.js';
const Y = 'spirit/zz/y.js', Z = 'spirit/zz/z.js', V = 'spirit/zz/v.js', W = 'spirit/zz/w.js', LONE = 'spirit/zz/lone.js';
const GONE = 'spirit/zzGone/Old.js';
const SIZES = { [X]: 11, [XT]: 22, [GA]: 33, [GB]: 44, [LONE]: 5, [Y]: 6, [Z]: 7 };
const SCHEMA = [
  "CREATE TABLE script (name TEXT PRIMARY KEY, hash TEXT NOT NULL DEFAULT '', deleted INTEGER NOT NULL DEFAULT 0, changed INTEGER NOT NULL, reClassify INTEGER NOT NULL DEFAULT 1, browserOnly INTEGER NOT NULL DEFAULT 0, nodeOnly INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE suite (script TEXT NOT NULL, suite TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, hash TEXT NOT NULL DEFAULT '', outcome TEXT NOT NULL DEFAULT '', changed INTEGER NOT NULL, reason TEXT NOT NULL DEFAULT '', ms INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (script, suite))",
  'CREATE TABLE dependency (script TEXT NOT NULL, requires TEXT NOT NULL, PRIMARY KEY (script, requires))',
  'CREATE TABLE exposed (script TEXT NOT NULL, hash TEXT NOT NULL, entry TEXT NOT NULL, PRIMARY KEY (script, entry))',
  "CREATE TABLE testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT '', severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT '', testHash TEXT NOT NULL DEFAULT '')"
];
const TESTS = [
  [X, XT, 'own green', 1, 1, 0.2],
  [X, XT, 'own red', 1, 0, 0.7],
  [X, XT, 'own old', 0, 0, 0.9],
  [X, GA, 'ga one', 1, 1, 0.1],
  [X, GB, 'gb red', 1, 0, 0.9],
  [X, GB, 'gb green', 1, 1, 0.3]
];
const W0 = {};
const writeAllAt = function (file, run, out) { const db = new DatabaseSync(file, { readOnly: true }); try { return W0.mod.writeAll(db, run, out); } finally { db.close(); } };
function plant(root) {
  Object.keys(SIZES).forEach(function (f) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), 'x'.repeat(SIZES[f]));
  });
  const dbFile = path.join(root, 'testicle.db');
  const db = new DatabaseSync(dbFile);
  SCHEMA.forEach(function (s) { db.exec(s); });
  [[X, 'hx', 0, 1], [Y, 'hy', 0, 0], [Z, 'hz', 0, 0], [V, 'hv', 1, 0], [W, 'hw', 0, 0], [LONE, 'hl', 0, 0]].forEach(function (r) {
    db.prepare('INSERT INTO script (name, hash, changed, browserOnly, nodeOnly) VALUES (?, ?, 1, ?, ?)').run(r[0], r[1], r[2], r[3]);
    db.prepare('INSERT INTO exposed (script, hash, entry) VALUES (?, ?, ?)').run(r[0], r[1], '');
  });
  [[X, XT, 'hxt'], [X, GA, 'hga'], [X, GB, 'hgb']].forEach(function (r) {
    db.prepare("INSERT INTO suite (script, suite, hash, changed) VALUES (?, ?, ?, 1)").run(r[0], r[1], r[2]);
  });
  [[X, Z], [Y, X], [X, GONE], [GONE, X]].forEach(function (d) { db.prepare('INSERT INTO dependency (script, requires) VALUES (?, ?)').run(d[0], d[1]); });
  TESTS.forEach(function (t) {
    db.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested, severity) VALUES (?, ?, ?, ?, ?, 1, ?)').run(t[0], t[1], t[2], t[3], t[4], t[5]);
  });
  db.close();
  return dbFile;
}
function recordPath(root, script) {
  return path.join(root, path.posix.dirname(script), 'test', path.posix.basename(script, '.js') + '.json');
}
function readRecord(root, script) { return JSON.parse(fs.readFileSync(recordPath(root, script), 'utf8')); }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
const byTitle = function (list, title) { return (list || []).filter(function (t) { return t && t.title === title; })[0]; };
const withDb = async function (fn) {
  const db = new DatabaseSync(W0.dbFile, { readOnly: true });
  try { return await fn(db); } finally { db.close(); }
};
const factFor = async function (script) {
  if (!W0.mod) return null;
  return withDb(function (db) { return W0.mod.factOf(db, script, W0.root); });
};

test.after(function () { try { fs.rmSync(tempFolder.path('spirit/app/testicle/job/publishdata/scriptRecord'), { recursive: true, force: true }); } catch (e) {  } });

test.run('the module is there and hands out factOf and writeRecord', 0.2, function () {
  if (!fs.existsSync(path.join(RUN, SUBJECT))) return false;
  W0.mod = S.requireScript(SUBJECT);
  return (typeof W0.mod.factOf === 'function' && typeof W0.mod.writeRecord === 'function') || false;
}, test.limit.quick);
test.run('a scratch run root holds planted files and a planted testicle.db', 0.2, function () {
  W0.root = tempFolder('spirit/app/testicle/job/publishdata/scriptRecord/world');
  W0.dbFile = plant(W0.root);
  return fs.existsSync(W0.dbFile) || false;
}, test.limit.slow, { why: 'it writes the planted files and creates a sqlite database with its tables and rows, past a second on Windows' });
test.run('factOf holds scriptFile, reds, browser, node, requires, requiredBy, testFile, tests and generalTests', 0.2, async function () {
  const f = await factFor(X);
  return !!f && ['scriptFile', 'reds', 'browser', 'node', 'requires', 'requiredBy', 'testFile', 'tests', 'generalTests'].every(function (k) { return k in f; });
}, test.limit.quick);
test.run('factOf: scriptFile names the script, carries the hash testicle holds and its size in bytes', 0.2, async function () {
  const f = await factFor(X);
  return !!f && !!f.scriptFile && f.scriptFile.name === X && f.scriptFile.hash === 'hx' && f.scriptFile.size === SIZES[X];
}, test.limit.quick);
test.run('factOf: reds is the number of its current red tests, whichever suite holds them', 0.2, async function () {
  const f = await factFor(X);
  return !!f && f.reds === 2;
}, test.limit.quick);
test.run('factOf: a script that loads on node only has node true and browser false', 0.2, async function () {
  const f = await factFor(X);
  return !!f && f.node === true && f.browser === false;
}, test.limit.quick);
test.run('factOf: a script that loads in a page only has browser true and node false', 0.2, async function () {
  const f = await factFor(V);
  return !!f && f.browser === true && f.node === false;
}, test.limit.quick);
test.run('factOf: a script that loads in both has both true', 0.2, async function () {
  const f = await factFor(W);
  return !!f && f.browser === true && f.node === true;
}, test.limit.quick);
test.run('factOf: requires lists what the script requires', 0.2, async function () {
  const f = await factFor(X);
  return !!f && same(f.requires, [Z]);
}, test.limit.quick);
test.run('factOf: requiredBy lists the scripts that require it', 0.2, async function () {
  const f = await factFor(X);
  return !!f && same(f.requiredBy, [Y]);
}, test.limit.quick);
test.run('factOf: a dependency row naming a file that is not on the disc as written, a script gone or renamed, is in neither list', 0.4, async function () {
  const f = await factFor(X);
  return !!f && f.requires.indexOf(GONE) === -1 && f.requiredBy.indexOf(GONE) === -1;
}, test.limit.quick);
test.run('factOf: a script nothing requires and requiring nothing has both lists empty', 0.2, async function () {
  const f = await factFor(LONE);
  return !!f && same(f.requires, []) && same(f.requiredBy, []);
}, test.limit.quick);
test.run('factOf: testFile carries the hash testicle holds for the script\'s own test and its size in bytes', 0.2, async function () {
  const f = await factFor(X);
  return !!f && !!f.testFile && f.testFile.hash === 'hxt' && f.testFile.size === SIZES[XT];
}, test.limit.quick);
test.run('factOf: tests holds the own suite\'s current tests, each with title, green and severity', 0.2, async function () {
  const f = await factFor(X);
  const g = byTitle(f && f.tests, 'own green');
  const r = byTitle(f && f.tests, 'own red');
  return !!f && f.tests.length === 2 && !!g && g.green === true && g.severity === 0.2 && !!r && r.green === false && r.severity === 0.7;
}, test.limit.quick);
test.run('factOf: a test that is no longer current is left out', 0.2, async function () {
  const f = await factFor(X);
  return !!f && !byTitle(f.tests, 'own old');
}, test.limit.quick);
test.run('factOf: generalTests holds one entry per general suite, never the own one', 0.2, async function () {
  const f = await factFor(X);
  const names = ((f && f.generalTests) || []).map(function (g) { return g.name; }).sort();
  return !!f && same(names, [GA, GB].sort());
}, test.limit.quick);
test.run('factOf: each general suite carries its hash, its size and its tests in the same form', 0.2, async function () {
  const f = await factFor(X);
  const b = ((f && f.generalTests) || []).filter(function (g) { return g.name === GB; })[0];
  const red = byTitle(b && b.tests, 'gb red');
  return !!b && b.hash === 'hgb' && b.size === SIZES[GB] && b.tests.length === 2 && !!red && red.green === false && red.severity === 0.9;
}, test.limit.quick);
test.run('factOf: a script with no general suite has an empty generalTests', 0.2, async function () {
  const f = await factFor(LONE);
  return !!f && same(f.generalTests, []);
}, test.limit.quick);

const SPEC = { segment: 'x', title: 'x', paragraph: 'what x is', detail: [{ segment: 'y', title: 'y', paragraph: 'a part' }] };
const FACT = { scriptFile: { name: X, hash: 'hx', size: 11 }, reds: 2, browser: true, node: true, exposed: [], requires: [], requiredBy: [], testFile: { hash: 'hxt', size: 22 }, tests: [], generalTests: [] };
const GAPS = { job: 'spirit.app.testicle.cognitive.job.gaps', hash: 'hx', head: { job: 'spirit/app/testicle/cognitive/job/gaps/cognitive/job/gaps.json', model: 'm', provider: 'p', mode: 'answered', startTime: 5, executionTime: 7 }, gaps: [] };
const write = async function (script, parts) { return W0.mod.writeRecord(W0.root, script, parts); };
test.run('writeRecord writes spec, fact and cognitive as the three roots of the script\'s test json', 0.2, async function () {
  if (!W0.mod) return false;
  await write(X, { spec: SPEC, fact: FACT, cognitive: GAPS });
  const r = readRecord(W0.root, X);
  return same(Object.keys(r).sort(), ['cognitive', 'fact', 'spec']) && same(r.spec, SPEC) && same(r.fact, FACT) && same(r.cognitive, GAPS);
}, test.limit.quick);
test.run('writeRecord given only fact leaves the spec and cognitive already there as they are', 0.2, async function () {
  if (!W0.mod) return false;
  await write(X, { fact: { scriptFile: { name: X, hash: 'hx2', size: 11 }, reds: 0 } });
  const r = readRecord(W0.root, X);
  return r.fact.scriptFile.hash === 'hx2' && same(r.spec, SPEC) && same(r.cognitive, GAPS);
}, test.limit.quick);
test.run('writeRecord given a fact with one key, exposed, keeps the other keys of the fact already there', 0.2, async function () {
  if (!W0.mod) return false;
  await write(X, { fact: FACT });
  await write(X, { fact: { exposed: ['create', 'refresh'] } });
  const r = readRecord(W0.root, X);
  return same(r.fact.exposed, ['create', 'refresh']) && same(r.fact.scriptFile, FACT.scriptFile) && r.fact.reds === FACT.reds;
}, test.limit.quick);
test.run('writeRecord given a fact key already there replaces that key and no other', 0.2, async function () {
  if (!W0.mod) return false;
  await write(X, { fact: { reds: 9 } });
  const r = readRecord(W0.root, X);
  return r.fact.reds === 9 && same(r.fact.exposed, ['create', 'refresh']) && same(r.fact.scriptFile, FACT.scriptFile);
}, test.limit.quick);
const attempt = async function (fn) { try { await fn(); return true; } catch (e) { return false; } };
test.run('writeRecord refuses a file that would hold a root scriptJson does not hold, and the file stays as it was', 0.2, async function () {
  if (!W0.mod) return false;
  const p = recordPath(W0.root, X);
  const held = JSON.parse(fs.readFileSync(p, 'utf8'));
  const clean = JSON.stringify(held, null, 2) + '\n';
  held.documentationJudged = { runs: [{ hash: 'old' }] };
  const dirty = JSON.stringify(held, null, 2) + '\n';
  fs.writeFileSync(p, dirty);
  await attempt(function () { return write(X, { fact: Object.assign({}, FACT, { reds: 7 }) }); });
  const after = fs.readFileSync(p, 'utf8');
  fs.writeFileSync(p, clean);
  return after === dirty;
}, test.limit.quick);
test.run('writeRecord creates the file for a script that has none, with only the parts given', 0.2, async function () {
  if (!W0.mod) return false;
  await write(LONE, { fact: FACT });
  return fs.existsSync(recordPath(W0.root, LONE)) && same(Object.keys(readRecord(W0.root, LONE)), ['fact']);
}, test.limit.quick);
test.run('writeRecord writes nothing when the bytes would be the same', 0.2, async function () {
  if (!W0.mod) return false;
  const p = recordPath(W0.root, X);
  await write(X, { spec: SPEC, fact: FACT, cognitive: GAPS });
  const old = new Date(Date.now() - 3600000);
  fs.utimesSync(p, old, old);
  const before = fs.statSync(p).mtimeMs;
  await write(X, { spec: SPEC, fact: FACT, cognitive: GAPS });
  return fs.statSync(p).mtimeMs === before;
}, test.limit.quick);
test.run('writeRecord writes again when a part has changed', 0.2, async function () {
  if (!W0.mod) return false;
  const p = recordPath(W0.root, X);
  const old = new Date(Date.now() - 3600000);
  fs.utimesSync(p, old, old);
  const before = fs.statSync(p).mtimeMs;
  await write(X, { fact: { scriptFile: { name: X, hash: 'hx3', size: 11 }, reds: 1 } });
  return fs.statSync(p).mtimeMs !== before && readRecord(W0.root, X).fact.reds === 1;
}, test.limit.quick);
const W1 = {};
const outRecord = function (script) { try { return readRecord(W1.out, script); } catch (e) { return null; } };
test.run('writeAll is there, and a copy of the planted database has v deleted and every script but w cleared of reClassify', 0.2, function () {
  if (!W0.mod || !W0.dbFile) return false;
  W1.db = path.join(tempFolder('spirit/app/testicle/job/publishdata/scriptRecord/copy'), 'testicle.db');
  fs.copyFileSync(W0.dbFile, W1.db);
  const db = new DatabaseSync(W1.db);
  db.prepare('UPDATE script SET reClassify = 0 WHERE name != ?').run(W);
  db.prepare('UPDATE script SET deleted = 1 WHERE name = ?').run(V);
  db.close();
  W1.out = tempFolder('spirit/app/testicle/job/publishdata/scriptRecord/out');
  return typeof W0.mod.writeAll === 'function' || false;
}, test.limit.quick);
test.run('writeAll(db, run, out), handed an open database, answers how many scripts it wrote and how many it left out as still flagged reClassify', 0.2, async function () {
  if (!W0.mod || typeof W0.mod.writeAll !== 'function' || !W1.out) return false;
  W1.told = await writeAllAt(W1.db, W0.root, W1.out);
  return !!W1.told && W1.told.written === 4 && W1.told.left === 1;
}, test.limit.quick);
test.run('writeAll: every script of the database that is not deleted and not flagged reClassify has its fact in out, laid out like the run root', 0.2, function () {
  return [X, Y, Z, LONE].every(function (s) { const r = outRecord(s); return !!r && !!r.fact && r.fact.scriptFile.name === s; }) || false;
}, test.limit.quick);
test.run('writeAll: a deleted script and a script still flagged reClassify get no file in out', 0.2, function () {
  return (!!W1.told && !fs.existsSync(recordPath(W1.out, V)) && !fs.existsSync(recordPath(W1.out, W))) || false;
}, test.limit.quick);
test.run('writeAll: the fact it files is what factOf gives for the script against the run root', 0.2, async function () {
  const f = await factFor(X);
  const r = outRecord(X);
  return !!f && !!r && same(r.fact, f);
}, test.limit.quick);
test.run('writeAll writes into out only: the run root gets no file for a script it did not have one for', 0.2, function () {
  return (!!W1.told && !fs.existsSync(recordPath(W0.root, Y))) || false;
}, test.limit.quick);
test.run('writeAll run again on the same database writes none: the bytes are the same', 0.2, async function () {
  if (!W1.told) return false;
  const again = await writeAllAt(W1.db, W0.root, W1.out);
  return !!again && again.written === 0 && again.left === 1;
}, test.limit.quick);
test.run('writeRecord given a part named gaps writes no gaps root: the old name is no part of the file any more', 0.4, async function () {
  if (!W0.mod) return false;
  await write(LONE, { gaps: { documentationJudged: { runs: [] } } });
  return !('gaps' in readRecord(W0.root, LONE)) || false;
}, test.limit.quick);
const bytesOf = function (script) { try { return fs.readFileSync(recordPath(W0.root, script), 'utf8'); } catch (e) { return null; } };
const refused = async function (script, parts) {
  const before = bytesOf(script);
  await attempt(function () { return write(script, parts); });
  return bytesOf(script) === before;
};
test.run('writeRecord given a fact that is no scriptFact writes nothing: a wrong type of reds and a missing member', 0.4, async function () {
  if (!W0.mod) return false;
  await write(X, { fact: FACT });
  return (await refused(X, { fact: { reds: 'many' } })) && (await refused(X, { fact: { tests: [{ title: 'x' }] } })) && JSON.parse(bytesOf(X)).fact.reds === FACT.reds;
}, test.limit.quick);
test.run('writeRecord given a spec that is no doc writes nothing', 0.4, async function () {
  if (!W0.mod) return false;
  await write(X, { spec: SPEC });
  return (await refused(X, { spec: { segment: 'x', title: 5, paragraph: 'p' } })) && (await refused(X, { spec: { segment: 'x', paragraph: 'p' } })) && same(JSON.parse(bytesOf(X)).spec, SPEC);
}, test.limit.quick);
const SPEC_LINKED = { segment: 'x', title: 'x', paragraph: 'back to {link:x}, and the part {link:x.y:the part}', detail: [{ segment: 'y', title: 'y', paragraph: 'a part, see {link:x:the top}' }] };
const SPEC_DEAD = { segment: 'x', title: 'x', paragraph: 'see {link:x.nothing:a part that is not there}', detail: [{ segment: 'y', title: 'y', paragraph: 'a part' }] };
const SPEC_DEAD_DEEP = { segment: 'x', title: 'x', paragraph: 'p', detail: [{ segment: 'y', title: 'y', paragraph: 'see {link:x.y.z}' }] };
const SPEC_RELATIVE = { segment: 'x', title: 'x', paragraph: 'see {link:y}', detail: [{ segment: 'y', title: 'y', paragraph: 'a part' }] };
test.run('writeRecord given a spec whose links all reach a section of it writes the spec', 0.6, async function () {
  if (!W0.mod) return false;
  const one = 'spirit/zz/linked.js';
  await write(one, { spec: SPEC_LINKED });
  const r = readRecord(W0.root, one);
  return same(r.spec, SPEC_LINKED);
}, test.limit.quick);
test.run('writeRecord given a spec with a dead link writes nothing, and the file stays as it was', 0.6, async function () {
  if (!W0.mod) return false;
  await write(X, { spec: SPEC });
  return (await refused(X, { spec: SPEC_DEAD })) && same(JSON.parse(bytesOf(X)).spec, SPEC);
}, test.limit.quick);
test.run('writeRecord given a spec with a dead link deep down, or a relative link, writes nothing', 0.6, async function () {
  if (!W0.mod) return false;
  await write(X, { spec: SPEC });
  return (await refused(X, { spec: SPEC_DEAD_DEEP })) && (await refused(X, { spec: SPEC_RELATIVE })) && same(JSON.parse(bytesOf(X)).spec, SPEC);
}, test.limit.quick);
test.run('writeRecord given a spec with a dead link for a script with no file creates no file', 0.6, async function () {
  if (!W0.mod) return false;
  const none = 'spirit/zz/neverlinked.js';
  return (await refused(none, { spec: SPEC_DEAD })) && bytesOf(none) === null;
}, test.limit.quick);
test.run('writeRecord given a fact only, over a file whose spec holds a dead link, refuses: the whole file is judged', 0.6, async function () {
  if (!W0.mod) return false;
  const one = 'spirit/zz/olddead.js';
  const file = recordPath(W0.root, one);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ spec: SPEC_DEAD }, null, 2) + '\n');
  const before = bytesOf(one);
  await attempt(function () { return write(one, { fact: FACT }); });
  return bytesOf(one) === before;
}, test.limit.quick);
test.run('writeRecord given a cognitive that is no judgement writes nothing', 0.4, async function () {
  if (!W0.mod) return false;
  await write(X, { cognitive: GAPS });
  return (await refused(X, { cognitive: Object.assign({}, GAPS, { gaps: [{ sentence: 's', severity: 2, confidence: 0.5, quote: 'q' }] }) })) && same(JSON.parse(bytesOf(X)).cognitive, GAPS);
}, test.limit.quick);
test.run('writeRecord given a bad part for a script with no file creates no file', 0.4, async function () {
  if (!W0.mod) return false;
  const none = 'spirit/zz/never.js';
  return (await refused(none, { fact: { reds: 'many' } })) && bytesOf(none) === null;
}, test.limit.quick);

const E = { root: null, db: null, out: null, told: null };
const EA = 'spirit/zz/ea.js', EB = 'spirit/zz/eb.js', EC = 'spirit/zz/ec.js', ED = 'spirit/zz/ed.js', EE = 'spirit/zz/ee.js';
test.run('a scratch database holds five scripts, each with the exposed rows of its own case', 0.2, function () {
  if (!W0.mod) return false;
  E.root = tempFolder('spirit/app/testicle/job/publishdata/scriptRecord/exposedWorld');
  E.db = path.join(E.root, 'testicle.db');
  const db = new DatabaseSync(E.db);
  SCHEMA.forEach(function (s) { db.exec(s); });
  [[EA, 'ha'], [EB, 'hb'], [EC, 'hc'], [ED, 'hd'], [EE, 'he']].forEach(function (r) {
    db.prepare('INSERT INTO script (name, hash, changed, reClassify) VALUES (?, ?, 1, 0)').run(r[0], r[1]);
  });
  [[EA, 'ha', 'zeta'], [EA, 'ha', 'alpha'], [ED, 'hd', 'dee'], [EB, 'OLD', 'bee'], [EE, 'he', '']].forEach(function (r) {
    db.prepare('INSERT INTO exposed (script, hash, entry) VALUES (?, ?, ?)').run(r[0], r[1], r[2]);
  });
  db.close();
  return fs.existsSync(E.db) || false;
}, test.limit.quick);
test.run('factOf: exposed is the entries of the exposed table for that script, in order, and no other script\'s', 0.4, async function () {
  if (!E.db) return false;
  const a = await withDbOf(E.db, function (db) { return W0.mod.factOf(db, EA, E.root); });
  const d = await withDbOf(E.db, function (db) { return W0.mod.factOf(db, ED, E.root); });
  return (same(a.exposed, ['alpha', 'zeta']) && same(d.exposed, ['dee'])) || false;
}, test.limit.quick);
test.run('factOf: a script whose exposed table holds only the empty entry of its hash has exposed []', 0.4, async function () {
  if (!E.db) return false;
  const e = await withDbOf(E.db, function (db) { return W0.mod.factOf(db, EE, E.root); });
  return same(e.exposed, []) || false;
}, test.limit.quick);
test.run('writeAll: a script whose exposed rows carry another hash than its own, and one with no exposed row, are left out and counted; the others are written', 0.6, async function () {
  if (!E.db || typeof W0.mod.writeAll !== 'function') return false;
  E.out = tempFolder('spirit/app/testicle/job/publishdata/scriptRecord/exposedOut');
  E.told = await writeAllAt(E.db, E.root, E.out);
  const has = function (s) { return fs.existsSync(recordPath(E.out, s)); };
  return (!!E.told && E.told.written === 3 && E.told.left === 2 && has(EA) && has(ED) && has(EE) && !has(EB) && !has(EC)) || false;
}, test.limit.quick);
test.run('writeAll: the file of a script it writes holds the entries of the exposed table in fact.exposed', 0.4, function () {
  if (!E.told) return false;
  const r = JSON.parse(fs.readFileSync(recordPath(E.out, EA), 'utf8'));
  return same(r.fact.exposed, ['alpha', 'zeta']) || false;
}, test.limit.quick);
function withDbOf(file, fn) {
  const db = new DatabaseSync(file, { readOnly: true });
  return Promise.resolve().then(function () { return fn(db); }).then(function (v) { db.close(); return v; }, function (e) { db.close(); throw e; });
}

const MDX = ['# The x', '', 'What x is.', '', '## What it is for', '', 'It is for x.', '', '### Why the second part', '', 'A part.', '', '## What it is not', '', '## What it is not', '', '### A heading that is far too long to be a title of a section in a doc because it goes on and on past the cut'].join('\n') + '\n';
const mdFile = function (script) { return path.posix.join(path.posix.dirname(script), 'test', path.posix.basename(script, '.js') + '.md'); };
const DOC = function () { return S.requireScript('spirit/type/object/doc/script.js'); };
const spec = function (md, script) { return typeof W0.mod.specOf === 'function' ? W0.mod.specOf(md, script) : null; };
const kid = function (d, n) { return d && Array.isArray(d.detail) ? d.detail[n] : undefined; };
test.run('specOf is exported: the doc a script.md outlines, its headings the titles and their depth the nesting', 0.2, function () {
  return (!!W0.mod && typeof W0.mod.specOf === 'function') || false;
}, test.limit.quick);
test.run('specOf: the root segment is the last folder of the script, lower case letters only, and its title the first heading', 0.2, function () {
  const a = spec(MDX, X);
  const b = spec(MDX, 'spirit/element/rowForm/script.js');
  return (!!a && a.segment === 'zz' && a.title === 'The x' && !!b && b.segment === 'rowform') || false;
}, test.limit.quick);
test.run('specOf: a heading under the first is a section, and a lower heading is a section of the nearest heading above it', 0.2, function () {
  const a = spec(MDX, X);
  const first = kid(a, 0);
  return (!!first && first.title === 'What it is for' && Array.isArray(first.detail) && first.detail.length === 1 && first.detail[0].title === 'Why the second part') || false;
}, test.limit.quick);
test.run('specOf: a section\'s segment is the first three words of its heading, letters only, lower case', 0.2, function () {
  const a = spec(MDX, X);
  const first = kid(a, 0);
  return (!!first && first.segment === 'whatitis' && first.detail[0].segment === 'whythesecond') || false;
}, test.limit.quick);
test.run('specOf: two headings with the same segment under one parent get a letter: the first keeps its segment, the next ones get a and b', 0.2, function () {
  const a = spec(MDX, X);
  const segs = (a && a.detail ? a.detail : []).map(function (d) { return d.segment; });
  return (segs.length === 3 && segs[0] === 'whatitis' && segs[1] === 'whatitisa' && segs[2] === 'whatitisb') || false;
}, test.limit.quick);
test.run('specOf: a title is cut to 64 bytes', 0.2, function () {
  const a = spec(MDX, X);
  const last = kid(a, 2) && kid(kid(a, 2), 0);
  return (!!last && Buffer.byteLength(last.title) <= 64 && last.title.length > 40) || false;
}, test.limit.quick);
test.run('specOf: every paragraph is a paragraph the doc type accepts, none empty', 0.2, function () {
  const a = spec(MDX, X);
  const walk = function (d) { return typeof d.paragraph === 'string' && d.paragraph.length > 0 && (d.detail || []).every(walk); };
  return (!!a && walk(a)) || false;
}, test.limit.quick);
test.run('specOf: the whole outline is a valid spirit.type.object.doc', 0.2, function () {
  const a = spec(MDX, X);
  return (!!a && DOC().isValid(a) === true) || false;
}, test.limit.quick);
test.run('specOf: a script.md with no heading, or no script.md at all, still gives an outline: the root alone, its segment the last folder, its title the folder, one paragraph, valid', 0.2, function () {
  if (!W0.mod || typeof W0.mod.specOf !== 'function') return false;
  const none = W0.mod.specOf('just words\n', X);
  const gone = W0.mod.specOf('', X);
  const ok = function (d) { return !!d && d.segment === 'zz' && d.title === 'zz' && typeof d.paragraph === 'string' && d.paragraph.length > 0 && d.detail === undefined && DOC().isValid(d) === true; };
  return (ok(none) && ok(gone)) || false;
}, test.limit.quick);
const W2 = {};
test.run('writeAll with a script.md beside a script files its spec in out: specOf of that markdown', 0.4, async function () {
  if (!W0.mod || typeof W0.mod.writeAll !== 'function') return false;
  fs.mkdirSync(path.dirname(path.join(W0.root, mdFile(X))), { recursive: true });
  fs.writeFileSync(path.join(W0.root, mdFile(X)), MDX);
  W2.db = path.join(tempFolder('spirit/app/testicle/job/publishdata/scriptRecord/specdb'), 'testicle.db');
  fs.copyFileSync(W0.dbFile, W2.db);
  const db = new DatabaseSync(W2.db);
  db.prepare('UPDATE script SET reClassify = 0 WHERE 1 = 1').run();
  db.close();
  W2.out = tempFolder('spirit/app/testicle/job/publishdata/scriptRecord/specout');
  await writeAllAt(W2.db, W0.root, W2.out);
  const r = readRecord(W2.out, X);
  return !!r && same(r.spec, spec(MDX, X)) && !!r.fact;
}, test.limit.quick);
test.run('writeAll: a script with no script.md gets an outline in out all the same: the root alone, with its fact', 0.2, function () {
  if (!W2.out) return false;
  let r = null;
  try { r = readRecord(W2.out, Y); } catch (e) { r = null; }
  return (!!r && !!r.fact && !!r.spec && r.spec.segment === 'zz' && r.spec.detail === undefined && DOC().isValid(r.spec) === true) || false;
}, test.limit.quick);
test.run('writeAll: a spec already in out that is a valid doc is kept as it is, not made again from the markdown', 0.4, async function () {
  if (!W2.out) return false;
  const keep = { segment: 'zz', title: 'Kept', paragraph: 'by hand' };
  await W0.mod.writeRecord(W2.out, X, { spec: keep });
  await writeAllAt(W2.db, W0.root, W2.out);
  return same(readRecord(W2.out, X).spec, keep);
}, test.limit.quick);
test.run('writeAll: a spec in out that is no valid doc (no segment) is made again from the markdown', 0.4, async function () {
  if (!W2.out) return false;
  const file = recordPath(W2.out, X);
  const held = JSON.parse(fs.readFileSync(file, 'utf8'));
  held.spec = { title: 'old', paragraph: 'no segment' };
  fs.writeFileSync(file, JSON.stringify(held, null, 2) + '\n');
  await writeAllAt(W2.db, W0.root, W2.out);
  return same(readRecord(W2.out, X).spec, spec(MDX, X));
}, test.limit.quick);
test.run('orphans names a test/<name>.json whose own <name>.js is not in the tree, and only that: a record with its script stays, as does a json outside a test folder or under another root', 0.8, function () {
  const out = S.requireScript(SUBJECT).orphans([
    'spirit/run/spirit/zz/x.js', 'spirit/run/spirit/zz/test/x.json', 'spirit/run/spirit/zz/test/script.json',
    'spirit/run/spirit/zz/data.json', 'spirit/run/spirit/zzGone/test/Old.json', 'platform/windows/test/a.json',
  ], 'spirit/run/');
  return (out.length === 2 && out[0] === 'spirit/run/spirit/zz/test/script.json' && out[1] === 'spirit/run/spirit/zzGone/test/Old.json') || false;
}, test.limit.quick);
