'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const RUN = spirit.runRoot;
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const H = S.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = path.join(RUN, 'spirit', 'app', 'testicle', 'job', 'analyze', 'script.js');

const TM = 1000000000000 - 60000, T0 = 1000000000000, T1 = T0 + 60000, T2 = T0 + 120000;
const GEN = 'spirit/test/zzRule.js';
const X = 'spirit/zz/x.js';
const RED = 'it holds';
const SETUP = 'a scratch node with its DEBUG on and a Chrome page are ready';
const NEIGHBOUR = 'it says no error';
const Z = 'spirit/zz/z.js', ZS = 'spirit/zz/test/z.js', ZT = 'z works';
const WS = 'spirit/zz/w.js', WSS = 'spirit/zz/test/w.js', WT = 'w turns green once';
const U = 'spirit/zz/u.js', US = 'spirit/zz/test/u.js', UT = 'u takes turns, sharing nothing';
const Q = 'spirit/zz/q.js', QS = 'spirit/zz/test/q.js', QT = 'q, whose own block changed';
const R = 'spirit/zz/r.js', RS = 'spirit/zz/test/r.js', RT = 'r, whose required file changed';
const D = 'spirit/zz/d.js';
const HS = 'spirit/zz/h.js', HSS = 'spirit/zz/test/h.js', HT = 'h, whose run hung';
const N = 'spirit/zz/n.js', NS = 'spirit/zz/test/n.js', NT = 'n, never green';
const C = ['spirit/zz/c1.js', 'spirit/zz/c2.js', 'spirit/zz/c3.js'], CS = 'spirit/test/zzClassify.js', CT = 'it loads, so it can be classified';
const E = ['spirit/zz/e1.js', 'spirit/zz/e2.js', 'spirit/zz/e3.js'], ES = 'spirit/test/zzApart.js', ET = 'it is red, apart';
const F = 'spirit/zz/f.js', FS_ = 'spirit/zz/test/f.js', FT = 'f wobbles';
const OTHERS = Array.from({ length: 25 }, function (v, i) { return 'spirit/zz/y' + i + '.js'; });
const SCHEMA = [
  "CREATE TABLE script (name TEXT PRIMARY KEY, hash TEXT NOT NULL DEFAULT '', deleted INTEGER NOT NULL DEFAULT 0, changed INTEGER NOT NULL, reClassify INTEGER NOT NULL DEFAULT 1, browserOnly INTEGER NOT NULL DEFAULT 0, nodeOnly INTEGER NOT NULL DEFAULT 0)",
  "CREATE TABLE suite (script TEXT NOT NULL, suite TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, hash TEXT NOT NULL DEFAULT '', outcome TEXT NOT NULL DEFAULT '', changed INTEGER NOT NULL, reason TEXT NOT NULL DEFAULT '', ms INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (script, suite))",
  'CREATE TABLE dependency (script TEXT NOT NULL, requires TEXT NOT NULL, PRIMARY KEY (script, requires))',
  "CREATE TABLE testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT '', severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT '', testHash TEXT NOT NULL DEFAULT '')"
];
const DEPS = [[X, Z], [R, D], [N, D]];
function plant(root, rows) {
  const dir = path.join(root, 'spirit', 'state', 'app', 'testicle', 'data');
  fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'testicle.db'));
  SCHEMA.forEach(function (s) { db.exec(s); });
  const put = db.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested, judged, severity, suiteHash, testHash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  rows.forEach(function (r) { put.run(r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9] || ''); });
  [X, Z, WS, U, Q, R, D, HS, N, F].concat(C, E, OTHERS).forEach(function (n) { db.prepare('INSERT INTO script (name, hash, changed) VALUES (?, ?, ?)').run(n, n === X ? 'h2' : 'h', n === D ? T1 : T0); });
  DEPS.forEach(function (d) { db.prepare('INSERT INTO dependency (script, requires) VALUES (?, ?)').run(d[0], d[1]); });
  [[X, GEN, ''], [Q, QS, ''], [R, RS, ''], [HS, HSS, 'hung'], [N, NS, '']].forEach(function (x) { db.prepare('INSERT INTO suite (script, suite, outcome, changed, reason) VALUES (?, ?, ?, ?, ?)').run(x[0], x[1], 'red', T2, x[2]); });
  db.close();
}
const WORLD = [
  [X, GEN, RED, 0, 0, TM, 'h0', 0.6, 's1', 't1'],
  [X, GEN, RED, 0, 1, T0, 'h1', 0.6, 's1', 't1'],
  [X, GEN, RED, 1, 0, T2, 'h2', 0.6, 's2', 't1'],
  [X, GEN, NEIGHBOUR, 1, 0, T2, 'h2', 0.3, 's1'],
  [X, GEN, SETUP, 1, 0, T2, 'h2', 0.2, 's1'],
  [Z, ZS, ZT, 0, 1, TM, 'hz', 0.4, 'sz'],
  [Z, ZS, ZT, 0, 0, T1, 'hz', 0.4, 'sz'],
  [Z, ZS, ZT, 1, 1, T2, 'hz', 0.4, 'sz'],
  [U, US, UT, 0, 1, TM, 'hu', 0.4, 'su'],
  [U, US, UT, 0, 0, T1, 'hu', 0.4, 'su'],
  [U, US, UT, 1, 1, T2, 'hu', 0.4, 'su'],
  [Q, QS, QT, 0, 1, T0, 'hq', 0.35, 'sq1', 'tq1'],
  [Q, QS, QT, 1, 0, T2, 'hq', 0.35, 'sq2', 'tq2'],
  [R, RS, RT, 0, 1, T0, 'hr', 0.35, 'sr1', 'tr'],
  [R, RS, RT, 1, 0, T2, 'hr', 0.35, 'sr2', 'tr'],
  [HS, HSS, HT, 0, 1, T0, 'hh1', 0.35, 'sh', 'th'],
  [HS, HSS, HT, 1, 0, T2, 'hh2', 0.35, 'sh', 'th'],
  [N, NS, NT, 1, 0, T2, 'hn', 0.35, 'sn', 'tn'],
  [WS, WSS, WT, 0, 0, T1, 'hw', 0.4, 'sw'],
  [WS, WSS, WT, 1, 1, T2, 'hw', 0.4, 'sw'],
  [F, FS_, FT, 0, 1, T0, 'hf', 0.4, 'sf'],
  [F, FS_, FT, 1, 0, T2, 'hf', 0.4, 'sf']
].concat(OTHERS.map(function (n, i) { return [n, GEN, RED, 1, 0, T2 - (i + 1) * 5000, 'h', 0.5, 's1']; }))
  .concat([
    [C[0], CS, CT, 0, 1, T0, 'hc1', 0.35, 'sc', 'tc'], [C[0], CS, CT, 1, 0, T2, 'hc2', 0.35, 'sc', 'tc'],
    [C[1], CS, CT, 1, 0, T2 + 200, 'h', 0.35, 'sc', 'tc'], [C[2], CS, CT, 1, 0, T2 + 400, 'h', 0.35, 'sc', 'tc'],
    [E[0], ES, ET, 0, 1, T0, 'he1', 0.35, 'se', 'te'], [E[0], ES, ET, 1, 0, T2, 'he2', 0.35, 'se', 'te'],
    [E[1], ES, ET, 1, 0, T2 + 5000, 'h', 0.35, 'se', 'te'], [E[2], ES, ET, 1, 0, T2 + 10000, 'h', 0.35, 'se', 'te']
  ]);

const W = {};
const REL = 'spirit/app/testicle/job/analyze/script.js';
function startedAt(root) { return ['-e', 'require(' + JSON.stringify(path.join(root, 'spirit', 'script.js')) + '); require(require("path").resolve(process.argv[1]));', REL]; }
function run(root, args) {
  const copy = path.join(root, REL);
  if (!fs.existsSync(copy) && fs.existsSync(SUBJECT)) { fs.mkdirSync(path.dirname(copy), { recursive: true }); fs.copyFileSync(SUBJECT, copy); }
  const spiritHere = path.join(root, 'spirit', 'script.js');
  if (!fs.existsSync(spiritHere)) fs.writeFileSync(spiritHere, "'use strict';\nmodule.exports = require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ");\nmodule.exports.runRoot = " + JSON.stringify(root) + ';\n');
  const r = jobRun.runSync({ command: process.execPath, args: startedAt(root).concat(args || []), cwd: root, limitMs: 60000 });
  let json = null;
  try { json = JSON.parse(r.stdout); } catch (e) { json = null; }
  return { code: r.exitCode, out: r.stdout || '', err: r.stderr || '', json: json };
}
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/app/testicle/job'), { recursive: true, force: true }); } catch (e) {  } });

test.run('the tool script spirit/app/testicle/job/analyze/script.js is there', 0.2, function () {
  return fs.existsSync(SUBJECT);
}, test.limit.quick);
test.run('a scratch run root holds a planted testicle.db, and the tool is started in it with no red', 0.2, function () {
  W.root = tempFolder('spirit/app/testicle/job/analyze/test/world');
  plant(W.root, WORLD);
  W.a = run(W.root, []);
  W.b = run(W.root, []);
  return !!W.a && !!W.b;
}, test.limit.slow, { why: 'it plants a testicle.db and starts the tool twice' });
test.run('it prints one JSON object on stdout and nothing else there', 0.6, function () {
  return !!W.a && W.a.code === 0 && !!W.a.json && typeof W.a.json === 'object' && !Array.isArray(W.a.json);
}, test.limit.quick);
const KEYS = ['said', 'red', 'lastGreen', 'blame', 'suspects', 'fixFirst', 'sameTestElsewhere', 'flaky', 'contradicts', 'world', 'unknown'];
test.run('its keys come in the box order: said, red, lastGreen, blame, suspects, fixFirst, sameTestElsewhere, flaky, contradicts, world, unknown', 0.4, function () {
  if (!W.a || !W.a.json) return false;
  const keys = Object.keys(W.a.json).filter(function (k) { return KEYS.indexOf(k) !== -1; });
  return keys.join() === KEYS.join();
}, test.limit.quick);
test.run('handed none, it analyzes the most severe red: it holds on x.js, severity 0.6', 0.6, function () {
  const r = W.a && W.a.json && W.a.json.red;
  return !!r && r.script === X && r.suite === GEN && r.test === RED && Number(r.severity) === 0.6;
}, test.limit.quick);
test.run('the red itself carries its reason and when it ran', 0.4, function () {
  const r = W.a && W.a.json && W.a.json.red;
  return !!r && typeof r.reason === 'string' && r.reason.length > 0 && Number(r.tested) === T2;
}, test.limit.quick);
test.run('its last green is the one at T0, which had another script hash', 0.4, function () {
  const g = W.a && W.a.json && W.a.json.lastGreen;
  return !!g && Number(g.tested) === T0 && g.sameHashes === false;
}, test.limit.quick);
test.run('what to fix first is the setup check of the same run alone, never the script\'s other red', 0.6, function () {
  const f = W.a && W.a.json && W.a.json.fixFirst;
  if (!Array.isArray(f) || !f.length) return false;
  return f.every(function (x) { return x && x.test === SETUP; });
}, test.limit.quick);
test.run('the same test red on 25 other scripts is listed 5, with 20 counted as left out', 0.4, function () {
  const j = W.a && W.a.json;
  return !!j && Array.isArray(j.sameTestElsewhere) && j.sameTestElsewhere.length === 5 && Number(j.sameTestElsewhereMore) === 20;
}, test.limit.quick);
test.run('z.js, sharing a file with the red and taking turns twice, contradicts it; w.js, green once, and u.js, sharing nothing, do not', 0.4, function () {
  const c = W.a && W.a.json && W.a.json.contradicts;
  return Array.isArray(c) && c.some(function (x) { return x && x.script === Z && x.test === ZT; }) && !c.some(function (x) { return x && (x.script === WS || x.script === U); });
}, test.limit.quick);
test.run('the red, whose script hash changed, is not flaky', 0.4, function () {
  return !!W.a && !!W.a.json && W.a.json.flaky === false;
}, test.limit.quick);
test.run('what it does not know is a list of plain sentences', 0.2, function () {
  const u = W.a && W.a.json && W.a.json.unknown;
  return Array.isArray(u) && u.every(function (x) { return typeof x === 'string' && x.length > 0; });
}, test.limit.quick);
test.run('said is plain words, the same both times the same red is analyzed', 0.4, function () {
  const a = W.a && W.a.json, b = W.b && W.b.json;
  return !!a && !!b && typeof a.said === 'string' && a.said.length > 0 && a.said === b.said;
}, test.limit.quick);
test.run('x.js\'s red, its script changed and its own test not, is blamed on the script', 0.6, function () {
  const b = W.a && W.a.json && W.a.json.blame;
  return !!b && b.where === 'in the script';
}, test.limit.quick);
function handed(script, suite, title) {
  const db = new DatabaseSync(path.join(W.root, 'spirit', 'state', 'app', 'testicle', 'data', 'testicle.db'), { readOnly: true });
  try { return db.prepare('SELECT * FROM testicle WHERE current = 1 AND script = ? AND suite = ? AND test = ?').get(script, suite, title); } finally { db.close(); }
}
function verdictOf(script, suite, title) {
  if (!W.root) return null;
  const r = run(W.root, [JSON.stringify(handed(script, suite, title))]);
  return r.code === 0 && r.json ? r.json : null;
}
test.run('q.js\'s red, its own test changed and its script not, is blamed on the test', 0.6, function () {
  const j = verdictOf(Q, QS, QT);
  return !!j && !!j.blame && j.blame.where === 'in the test';
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('r.js\'s red, neither changed and d.js it requires changed after the green, is blamed on a script it requires, d.js named', 0.6, function () {
  const j = verdictOf(R, RS, RT);
  return !!j && !!j.blame && j.blame.where === 'in a script it requires' && JSON.stringify(j.blame).indexOf(D) !== -1;
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('h.js\'s red, in a run that hung, is not in this test, ahead of its changed script hash', 0.6, function () {
  const j = verdictOf(HS, HSS, HT);
  return !!j && !!j.blame && /^not in this test/.test(String(j.blame.where)) && /hung/.test(JSON.stringify(j.blame));
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('n.js\'s red, never green, has no suspects though it requires d.js', 0.4, function () {
  const j = verdictOf(N, NS, NT);
  return !!j && Array.isArray(j.suspects) && j.suspects.length === 0;
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('handed x.js\'s red by its id alone, it analyzes that red', 0.4, function () {
  if (!W.root) return false;
  const row = handed(X, GEN, RED);
  const r = run(W.root, [JSON.stringify({ id: row && row.id })]);
  return r.code === 0 && !!r.json && !!r.json.red && r.json.red.script === X && r.json.red.test === RED;
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('c1.js\'s red, red with c2.js and c3.js within a second, is not in this test: one run red on all', 0.6, function () {
  const j = verdictOf(C[0], CS, CT);
  return !!j && !!j.blame && /^not in this test/.test(String(j.blame.where)) && /one run/.test(String(j.blame.where) + ' ' + String(j.blame.because));
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('e1.js\'s red, red with e2.js and e3.js 5 s apart, is no one run: blamed on its changed script', 0.4, function () {
  const j = verdictOf(E[0], ES, ET);
  return !!j && !!j.blame && j.blame.where === 'in the script';
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('started while testicle.db is held by a write for 2 s, it waits and answers, never failing on a lock', 0.6, async function () {
  if (!W.root) return false;
  const copy = path.join(W.root, REL);
  if (!fs.existsSync(copy)) return false;
  const db = new DatabaseSync(path.join(W.root, 'spirit', 'state', 'app', 'testicle', 'data', 'testicle.db'));
  db.exec('BEGIN EXCLUSIVE');
  db.exec('UPDATE testicle SET severity = severity WHERE id = (SELECT min(id) FROM testicle)');
  const kid = require('child_process').spawn(process.execPath, startedAt(W.root), { cwd: W.root });
  let out = '';
  kid.stdout.on('data', function (d) { out += d; });
  let closed = false;
  const ended = new Promise(function (r) { kid.on('close', function (code) { closed = true; r(code); }); });
  await H.until(function () { return closed; }, 2000);
  db.exec('ROLLBACK');
  db.close();
  const code = await ended;
  let j = null;
  try { j = JSON.parse(out); } catch (e) { j = null; }
  return code === 0 && !!j && !!j.red;
}, test.limit.slow, { why: 'it holds a write on the database for 2 s' });
test.run('handed f.js\'s red row, it analyzes that one, and finds it flaky: green and red with the same hashes', 0.6, function () {
  if (!W.root) return false;
  const row = JSON.stringify({ script: F, suite: FS_, test: FT, current: 1, verified: 0, tested: T2, judged: 'hf', severity: 0.4, suiteHash: 'sf' });
  const r = run(W.root, [row]);
  const j = r.json;
  return r.code === 0 && !!j && !!j.red && j.red.script === F && j.red.test === FT && j.flaky === true;
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('with --all, the same test on other scripts is listed whole: 25', 0.2, function () {
  if (!W.root) return false;
  const r = run(W.root, ['--all']);
  return r.code === 0 && !!r.json && Array.isArray(r.json.sameTestElsewhere) && r.json.sameTestElsewhere.length === 25;
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('on a testicle.db with nothing red it answers { red: null } and exits 0', 0.4, function () {
  W.empty = tempFolder('spirit/app/testicle/job/analyze/test/empty');
  plant(W.empty, [[X, GEN, RED, 1, 1, T2, 'h2', 0.6, 's1']]);
  const r = run(W.empty, []);
  return r.code === 0 && !!r.json && r.json.red === null;
}, test.limit.slow, { why: 'it plants a testicle.db and starts the tool' });
test.run('with no testicle.db it says why on stderr, prints nothing on stdout, and exits 1', 0.6, function () {
  W.none = tempFolder('spirit/app/testicle/job/analyze/test/none');
  const r = run(W.none, []);
  return r.code === 1 && r.out.trim() === '' && r.err.trim().length > 0 && !/Cannot find module/.test(r.err);
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('handed a red that is not in testicle.db it says why on stderr and exits 1', 0.4, function () {
  if (!W.root) return false;
  const r = run(W.root, [JSON.stringify({ script: 'spirit/zz/gone.js', suite: 'spirit/zz/test/gone.js', test: 'not there' })]);
  return r.code === 1 && r.out.trim() === '' && r.err.trim().length > 0 && !/Cannot find module/.test(r.err);
}, test.limit.slow, { why: 'it starts the tool as a process' });
test.run('it leaves testicle.db as it found it', 0.4, function () {
  if (!W.root || !W.a || W.a.code !== 0) return false;
  const db = new DatabaseSync(path.join(W.root, 'spirit', 'state', 'app', 'testicle', 'data', 'testicle.db'), { readOnly: true });
  try { return db.prepare('SELECT count(*) n FROM testicle').get().n === WORLD.length; } finally { db.close(); }
}, test.limit.quick);
