'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = spirit.runRoot;
const SUBJECT = 'spirit/app/testicle/testicle/script.js';
const A = 'spirit/a/script.js';
const B = 'spirit/b/script.js';
const AT = 'spirit/a/test/script.js';
const BT = 'spirit/b/test/script.js';
const G1 = 'spirit/test/g1.js';
const COG = 'spirit/a/cognitive/job/gaps.json';
const VERBS = ['add', 'tested', 'retire', 'shed', 'shedAll', 'row', 'current', 'history', 'ofSuite', 'currentOf', 'titlesOf', 'rowsOf', 'erase', 'titlesElsewhere', 'titleInSuite', 'ofTitle', 'eraseTitle', 'currents', 'reds', 'redsBySeverity', 'redSuitesOf', 'redCount', 'blueCount', 'topTest', 'topScript', 'timed', 'classifiedBy', 'redScriptsOf', 'testsSince', 'retireOfPair', 'dropPair', 'dropScript', 'dropNamed', 'named'];

let E = null;
const fresh = function () { const db = new DatabaseSync(':memory:'); return { db: db, x: E.open(db) }; };
const json = function (v) { return JSON.stringify(v); };
const ROW = { verified: 1, tested: 1, judged: '', severity: 0.4, suiteHash: '', testHash: '', ms: 0 };
const add = function (f, script, suite, title, o) { return f.x.add(script, suite, title, Object.assign({}, ROW, o || {})); };
const red = { verified: 0 };

test.run('spirit/app/testicle/testicle/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open makes the table testicle (id, script, suite, test, current, verified, tested, judged, severity, suiteHash, testHash, ms, slow) with its two indexes when it is not there, and answers every verb of the doc; it holds no hand limit', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const cols = f.db.prepare('PRAGMA table_info(testicle)').all().map(function (c) { return c.name; }).sort().join();
  const idx = f.db.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND tbl_name = 'testicle' AND name LIKE 'testicle_%'").all().map(function (r) { return r.name; }).sort().join();
  return (cols === 'current,id,judged,ms,script,severity,slow,suite,suiteHash,test,testHash,tested,verified' && typeof f.x.setLimit === 'undefined' && idx === 'testicle_current,testicle_key' && VERBS.every(function (k) { return typeof f.x[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('open adds testHash and ms to a table of the oldest shape, and keeps its rows; it adds no limitMs', 0.6, function () {
  if (!E) return false;
  const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT '', severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT '')");
  db.prepare('INSERT INTO testicle (script, suite, test, verified, tested) VALUES (?, ?, ?, 1, 5)').run(A, AT, 'old');
  const x = E.open(db);
  const r = x.current(A, AT, 'old');
  return (!!r && r.testHash === '' && r.ms === 0 && !('limitMs' in r)) || false;
}, test.limit.quick);
test.run('open takes heldBy and heldSince off a table that holds them, and keeps its rows: a hold is on a script, not on a test row', 0.6, function () {
  if (!E) return false;
  const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT '', severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT '', heldBy TEXT NOT NULL DEFAULT '', heldSince INTEGER NOT NULL DEFAULT 0)");
  db.prepare("INSERT INTO testicle (script, suite, test, verified, tested, heldBy, heldSince) VALUES (?, ?, ?, 0, 5, 'who', 55)").run(A, AT, 'held');
  const x = E.open(db);
  const cols = db.prepare('PRAGMA table_info(testicle)').all().map(function (c) { return c.name; });
  const r = x.current(A, AT, 'held');
  return (!!r && r.test === 'held' && cols.indexOf('heldBy') === -1 && cols.indexOf('heldSince') === -1 && !('heldBy' in r)) || false;
}, test.limit.quick);
test.run('add files a current test row and answers its id; row answers it by id, and null for an id never given', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const id = add(f, A, AT, 'one', { verified: 0, tested: 9, judged: 'j', severity: 0.7, suiteHash: 'sh', testHash: 'th', ms: 12 });
  const r = f.x.row(id);
  return (typeof id === 'number' && !!r && r.id === id && r.script === A && r.suite === AT && r.test === 'one' && r.current === 1 && r.verified === 0 && r.tested === 9 && r.judged === 'j' && r.severity === 0.7 && r.suiteHash === 'sh' && r.testHash === 'th' && r.ms === 12 && !('heldBy' in r) && !('heldSince' in r) && f.x.row(id + 99) === null) || false;
}, test.limit.quick);
test.run('open takes the dead column limitMs off a table that has it, and keeps its rows', 0.6, function () {
  if (!E) return false;
  const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT '', severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT '', limitMs INTEGER NOT NULL DEFAULT 0)");
  db.prepare('INSERT INTO testicle (script, suite, test, verified, tested, limitMs) VALUES (?, ?, ?, 1, 5, 900)').run(A, AT, 'limited of old');
  const x = E.open(db);
  const cols = db.prepare('PRAGMA table_info(testicle)').all().map(function (c) { return c.name; });
  const r = x.current(A, AT, 'limited of old');
  return (cols.indexOf('limitMs') === -1 && !!r && r.tested === 5 && !('limitMs' in r)) || false;
}, test.limit.quick);
test.run('current answers the current row of a script, suite and title, and null when none is current', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const id = add(f, A, AT, 'one');
  const first = f.x.current(A, AT, 'one').id === id && f.x.current(A, AT, 'two') === null;
  f.x.retire(id);
  return (first && f.x.current(A, AT, 'one') === null) || false;
}, test.limit.quick);
test.run('tested sets tested, judged, severity, suiteHash, testHash and ms of one row by id, and nothing else of it nor of another row', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const a = add(f, A, AT, 'one');
  const b = add(f, A, AT, 'two');
  f.x.tested(a, { tested: 20, judged: 'jj', severity: 0.9, suiteHash: 'S', testHash: 'T', ms: 33 });
  const r = f.x.row(a);
  return (r.tested === 20 && r.judged === 'jj' && r.severity === 0.9 && r.suiteHash === 'S' && r.testHash === 'T' && r.ms === 33 && r.verified === 1 && f.x.row(b).tested === 1) || false;
}, test.limit.quick);
test.run('retire makes one row no longer current and touches that row only', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const a = add(f, A, AT, 'one');
  const b = add(f, A, AT, 'two');
  f.x.retire(a);
  const ra = f.x.row(a); const rb = f.x.row(b);
  return (ra.current === 0 && rb.current === 1) || false;
}, test.limit.quick);
test.run('shed keeps the ten newest retired rows of a title and deletes every older one completely; the current row and every other title are untouched', 0.8, function () {
  if (!E) return false;
  const f = fresh();
  const flips = [];
  for (let i = 0; i < 14; i++) { const id = add(f, A, AT, 'flipping', { verified: i % 2 }); flips.push(id); if (i < 13) f.x.retire(id); }
  const other = add(f, A, AT, 'other'); f.x.retire(other);
  const gone = f.x.shed(A, AT, 'flipping', 10);
  const left = f.x.history(A, AT, 'flipping').map(function (r) { return r.id; });
  const want = [flips[13]].concat(flips.slice(3, 13).reverse());
  return (gone.length === 3 && gone.every(function (r) { return f.x.row(r.id) === null; }) && json(left) === json(want) && !!f.x.row(other)) || false;
}, test.limit.quick);
test.run('shedAll keeps the ten newest retired rows of every title and deletes every older one completely, and answers how many it deleted', 0.8, function () {
  if (!E) return false;
  const f = fresh();
  const many = function (title, n) { const ids = []; for (let i = 0; i < n; i++) { const id = add(f, A, AT, title); ids.push(id); f.x.retire(id); } return ids; };
  const a = many('fourteen', 14), b = many('three', 3), c = add(f, A, AT, 'current');
  const n = f.x.shedAll(10);
  const ids = function (t) { return f.x.history(A, AT, t).map(function (r) { return r.id; }); };
  return (n === 4 && json(ids('fourteen')) === json(a.slice(4).reverse()) && json(ids('three')) === json(b.slice().reverse()) && !!f.x.row(c)) || false;
}, test.limit.quick);
test.run('history answers every row of a script, suite and title, the newest id first, retired ones too; rowsOf answers the same rows in id order', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const a = add(f, A, AT, 'one'); f.x.retire(a);
  const b = add(f, A, AT, 'one');
  add(f, A, AT, 'other');
  return (json(f.x.history(A, AT, 'one').map(function (r) { return r.id; })) === json([b, a]) && json(f.x.rowsOf(A, AT, 'one').map(function (r) { return r.id; })) === json([a, b])) || false;
}, test.limit.quick);
test.run('ofSuite answers the current rows of a script and suite, and no retired one, no other suite\'s', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const a = add(f, A, AT, 'one'); const b = add(f, A, AT, 'two'); f.x.retire(b);
  add(f, A, G1, 'three');
  return json(f.x.ofSuite(A, AT).map(function (r) { return r.id; })) === json([a]);
}, test.limit.quick);
test.run('currentOf answers the current rows of a script in every suite, and no retired one, no other script\'s, no cognitive job\'s', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const a = add(f, A, AT, 'one'); const b = add(f, A, AT, 'two'); f.x.retire(b);
  const c = add(f, A, G1, 'three');
  add(f, B, AT, 'four');
  add(f, A, COG, 'five');
  return json(f.x.currentOf(A).map(function (r) { return r.id; }).sort()) === json([a, c].sort()) || false;
}, test.limit.quick);
test.run('titlesOf answers {test, last} of each title of a script and suite, retired rows counted, last the greatest tested, whatever the rows\' state', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const a = add(f, A, AT, 'one', { tested: 12 }); f.x.retire(a);
  add(f, A, AT, 'one', { tested: 8 });
  add(f, A, AT, 'two', { tested: 2 });
  add(f, A, G1, 'x', { tested: 99 });
  const t = f.x.titlesOf(A, AT).sort(function (p, q) { return p.test < q.test ? -1 : 1; });
  return json(t) === json([{ test: 'one', last: 12 }, { test: 'two', last: 2 }]);
}, test.limit.quick);
test.run('titlesElsewhere answers {script, test, last} of the titles the suite holds under every other script', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, G1, 'one', { tested: 4 }); add(f, B, G1, 'one', { tested: 6 }); add(f, B, G1, 'two', { tested: 2 }); add(f, B, BT, 'three');
  const t = f.x.titlesElsewhere(G1, A).sort(function (p, q) { return p.test < q.test ? -1 : 1; });
  return json(t) === json([{ script: B, test: 'one', last: 6 }, { script: B, test: 'two', last: 2 }]);
}, test.limit.quick);
test.run('titleInSuite answers whether a suite holds a title under any script; ofTitle answers the rows of that title in the suite, every script, every state; eraseTitle deletes them all, completely, and no other title or suite', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, G1, 'old'); add(f, B, G1, 'old'); add(f, A, G1, 'keep'); add(f, A, AT, 'old');
  const there = f.x.titleInSuite(G1, 'old') === true && f.x.titleInSuite(G1, 'nope') === false;
  const rows = f.x.ofTitle(G1, 'old').length === 2;
  f.x.eraseTitle(G1, 'old');
  return (there && rows && f.x.ofTitle(G1, 'old').length === 0 && f.x.titleInSuite(G1, 'old') === false && f.x.ofTitle(AT, 'old').length === 1 && f.x.ofTitle(G1, 'keep').length === 1) || false;
}, test.limit.quick);
test.run('erase deletes every row of a script, suite and title, whatever its state, and no other', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const a = add(f, A, AT, 'one'); f.x.retire(a); add(f, A, AT, 'one'); add(f, A, AT, 'two'); add(f, B, AT, 'one');
  f.x.erase(A, AT, 'one');
  return (f.x.rowsOf(A, AT, 'one').length === 0 && f.x.rowsOf(A, AT, 'two').length === 1 && f.x.rowsOf(B, AT, 'one').length === 1) || false;
}, test.limit.quick);
test.run('currents answers every current row, the red ones first, then by severity, the highest first, then by tested, the latest first', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const g = add(f, A, AT, 'green', { severity: 0.9, tested: 5 });
  const r1 = add(f, A, AT, 'red low', { verified: 0, severity: 0.2, tested: 5 });
  const r2 = add(f, A, AT, 'red high', { verified: 0, severity: 0.8, tested: 1 });
  const r3 = add(f, A, AT, 'red high later', { verified: 0, severity: 0.8, tested: 7 });
  const gone = add(f, A, AT, 'retired', { verified: 0 }); f.x.retire(gone);
  return json(f.x.currents().map(function (r) { return r.id; })) === json([r3, r2, r1, g]);
}, test.limit.quick);
test.run('reds answers the current red rows by severity, the highest first, then tested, the latest first, and leaves out the cognitive ones: those of a json suite under a cognitive/job folder', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  const a = add(f, A, AT, 'low', { verified: 0, severity: 0.2 });
  const b = add(f, A, AT, 'high', { verified: 0, severity: 0.9 });
  add(f, A, COG, 'cognitive', { verified: 0, severity: 1 });
  add(f, A, AT, 'green');
  return json(f.x.reds().map(function (r) { return r.id; })) === json([b, a]);
}, test.limit.quick);
test.run('redsBySeverity(n) answers {script, suite, severity} of the first n of those reds', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, AT, 'low', { verified: 0, severity: 0.2 }); add(f, B, BT, 'high', { verified: 0, severity: 0.9 }); add(f, A, G1, 'mid', { verified: 0, severity: 0.5 });
  return json(f.x.redsBySeverity(2)) === json([{ script: B, suite: BT, severity: 0.9 }, { script: A, suite: G1, severity: 0.5 }]);
}, test.limit.quick);
test.run('redSuitesOf answers {suite, worst} of the suites of one script that hold a current red, the worst severity each, the worst first then by suite', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, AT, 'x', { verified: 0, severity: 0.3 }); add(f, A, AT, 'y', { verified: 0, severity: 0.6 }); add(f, A, G1, 'z', { verified: 0, severity: 0.8 });
  add(f, B, BT, 'q', { verified: 0, severity: 1 }); add(f, A, 'spirit/test/g2.js', 'ok');
  return json(f.x.redSuitesOf(A)) === json([{ suite: G1, worst: 0.8 }, { suite: AT, worst: 0.6 }]);
}, test.limit.quick);
test.run('redCount counts the current red rows that are not cognitive, and blueCount counts the scripts that hold a current red of a cognitive suite', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, AT, 'x', { verified: 0 }); add(f, B, BT, 'y', { verified: 0 }); add(f, A, AT, 'ok');
  add(f, A, COG, 'c1', { verified: 0 }); add(f, A, COG, 'c2', { verified: 0 }); add(f, B, 'spirit/b/cognitive/job/other.json', 'c3', { verified: 0 });
  return (f.x.redCount() === 2 && f.x.blueCount() === 2) || false;
}, test.limit.quick);
test.run('topTest answers {suite, test, n} of the title that is red in the most rows, and topScript {script, n} of the script with the most red rows; both null when nothing is red', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  const none = f.x.topTest() === null && f.x.topScript() === null;
  add(f, A, G1, 'common', { verified: 0 }); add(f, B, G1, 'common', { verified: 0 }); add(f, A, AT, 'own', { verified: 0 }); add(f, A, AT, 'own2', { verified: 0 });
  return (none && json(f.x.topTest()) === json({ suite: G1, test: 'common', n: 2 }) && json(f.x.topScript()) === json({ script: A, n: 3 })) || false;
}, test.limit.quick);
test.run('timed answers {script, test, ms, judged, suiteHash, testHash, verified} of the current rows of a suite that have a measured time', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, G1, 'timed', { ms: 5 }); add(f, B, G1, 'timed too', { ms: 7 }); add(f, A, G1, 'plain'); add(f, A, AT, 'other suite', { ms: 9 });
  const gone = add(f, A, G1, 'retired', { ms: 3 }); f.x.retire(gone);
  const t = f.x.timed(G1).map(function (r) { return r.test; }).sort();
  return (json(t) === json(['timed', 'timed too']) && Object.keys(f.x.timed(G1)[0]).sort().join() === 'judged,ms,script,suiteHash,test,testHash,verified') || false;
}, test.limit.quick);
test.run('classifiedBy answers the scripts, once each, that hold a current row of a suite whose suiteHash is not the one given; redScriptsOf answers the scripts, once each, that hold a current red of a suite', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, G1, 'x', { suiteHash: 'old', verified: 0 }); add(f, A, G1, 'y', { suiteHash: 'old' }); add(f, B, G1, 'z', { suiteHash: 'new' });
  add(f, 'spirit/c/script.js', G1, 'w', { suiteHash: 'old', verified: 0 }); const r = add(f, 'spirit/d/script.js', G1, 'v', { suiteHash: 'old' }); f.x.retire(r);
  return (json(f.x.classifiedBy(G1, 'new').sort()) === json([A, 'spirit/c/script.js']) && json(f.x.redScriptsOf(G1).sort()) === json([A, 'spirit/c/script.js'])) || false;
}, test.limit.quick);
test.run('testsSince(ms) answers {verified} of every current row tested at or after ms', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, AT, 'early', { tested: 5 }); add(f, A, AT, 'at', { tested: 10, verified: 0 }); add(f, A, AT, 'late', { tested: 20 });
  const gone = add(f, A, AT, 'retired', { tested: 30 }); f.x.retire(gone);
  return json(f.x.testsSince(10).map(function (r) { return r.verified; }).sort()) === json([0, 1]);
}, test.limit.quick);
test.run('retireOfPair makes every current row of a script and suite no longer current, and no other row', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, AT, 'x'); add(f, A, AT, 'y'); add(f, A, G1, 'z'); add(f, B, AT, 'w');
  f.x.retireOfPair(A, AT);
  return (f.x.ofSuite(A, AT).length === 0 && f.x.ofSuite(A, G1).length === 1 && f.x.ofSuite(B, AT).length === 1 && f.x.rowsOf(A, AT, 'x').length === 1) || false;
}, test.limit.quick);
test.run('dropPair deletes every row of a script and suite, dropScript every row of a script, dropNamed every row whose script or suite is the name; each leaves the others', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  const count = function () { return f.db.prepare('SELECT COUNT(*) AS n FROM testicle').get().n; };
  add(f, A, AT, 'x'); add(f, A, G1, 'y'); add(f, B, G1, 'z'); add(f, B, BT, 'w');
  f.x.dropPair(A, AT);
  const afterPair = count() === 3 && f.x.rowsOf(A, G1, 'y').length === 1;
  f.x.dropScript(A);
  const afterScript = count() === 2 && f.x.rowsOf(A, G1, 'y').length === 0;
  f.x.dropNamed(G1);
  return (afterPair && afterScript && count() === 1 && f.x.rowsOf(B, BT, 'w').length === 1) || false;
}, test.limit.quick);
test.run('named answers every script and suite name the table holds, retired rows too, once each', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  add(f, A, AT, 'x'); const r = add(f, B, G1, 'y'); f.x.retire(r); add(f, A, G1, 'z');
  return json(f.x.named().sort()) === json([A, AT, B, G1].sort());
}, test.limit.quick);
test.run('the rows are the engine\'s own: a row written raw is read by current, and open on a database that holds the table keeps it', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.db.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested, judged, severity, suiteHash, testHash, ms) VALUES (?, ?, ?, 1, 0, 8, ?, 0.5, ?, ?, 4)').run(A, AT, 'raw', 'j', 's', 't');
  const again = E.open(f.db);
  return (f.x.current(A, AT, 'raw').ms === 4 && again.current(A, AT, 'raw').testHash === 't') || false;
}, test.limit.quick);
test.run('the branch never reads a file: its script requires no fs, path or child_process', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/require\(\s*['"](node:)?(fs|path|child_process)['"]\s*\)/.test(c)) || false;
}, test.limit.quick);
