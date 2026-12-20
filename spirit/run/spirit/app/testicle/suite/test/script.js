'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = spirit.runRoot;
const SUBJECT = 'spirit/app/testicle/suite/script.js';
const A = 'spirit/a/script.js';
const B = 'spirit/b/script.js';
const AT = 'spirit/a/test/script.js';
const BT = 'spirit/b/test/script.js';
const G1 = 'spirit/test/g1.js';
const G2 = 'spirit/test/g2.js';
const VERBS = ['put', 'get', 'ofScript', 'ofSuite', 'goneOfScript', 'goneOfSuite', 'drop', 'judge', 'reason', 'ms', 'reds', 'everySuite', 'flagged', 'owed', 'liveNames', 'live', 'named', 'goneRows', 'purge', 'dropNamed'];

let E = null;
const fresh = function () { const db = new DatabaseSync(':memory:'); return { db: db, x: E.open(db) }; };
const json = function (v) { return JSON.stringify(v); };
const rows = function (db) { return db.prepare('SELECT script, suite FROM suite ORDER BY script, suite').all().map(function (r) { return r.script + '>' + r.suite; }); };

test.run('spirit/app/testicle/suite/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open makes the table suite (script, suite, test, deleted, hash, outcome, changed, reason, ms) when it is not there, and answers put, get, ofScript, ofSuite, goneOfScript, goneOfSuite, drop, judge, reason, ms, reds, everySuite, flagged, owed, liveNames, live, named, goneRows, purge and dropNamed', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const cols = f.db.prepare('PRAGMA table_info(suite)').all().map(function (c) { return c.name; }).sort().join();
  return (cols === 'changed,deleted,hash,ms,outcome,reason,script,suite,test' && VERBS.every(function (k) { return typeof f.x[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('open adds reason and ms to a table of the older shape that holds neither, and keeps its rows', 0.6, function () {
  if (!E) return false;
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE suite (script TEXT NOT NULL, suite TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, hash TEXT NOT NULL DEFAULT \'\', outcome TEXT NOT NULL DEFAULT \'\', changed INTEGER NOT NULL, PRIMARY KEY (script, suite))');
  db.prepare('INSERT INTO suite (script, suite, hash, changed) VALUES (?, ?, ?, 1)').run(A, AT, 'old');
  const x = E.open(db);
  const r = x.get(A, AT);
  return (!!r && r.hash === 'old' && r.reason === '' && r.ms === 0) || false;
}, test.limit.quick);
test.run('put files a suite of a script as owing a run, live, with its hash, and get answers the row; get of a pair never filed answers null', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h1', 7);
  const r = f.x.get(A, AT);
  return (!!r && r.script === A && r.suite === AT && r.test === 1 && r.deleted === 0 && r.hash === 'h1' && r.outcome === '' && r.changed === 7 && r.reason === '' && r.ms === 0 && f.x.get(A, BT) === null) || false;
}, test.limit.quick);
test.run('put again owes the run again, brings a dropped row back, takes the new hash and changed, and keeps the outcome, the reason and the ms of the last run', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h1', 1);
  f.x.judge(A, AT, 'red', 2);
  f.x.reason(A, AT, 'cut');
  f.x.ms(A, AT, 450);
  f.x.drop(A, AT, 3);
  f.x.put(A, AT, 'h2', 4);
  const r = f.x.get(A, AT);
  return (r.test === 1 && r.deleted === 0 && r.hash === 'h2' && r.changed === 4 && r.outcome === 'red' && r.reason === 'cut' && r.ms === 450) || false;
}, test.limit.quick);
test.run('judge ends the owed run of one row: test 0, the outcome, changed, and the reason emptied; no other row moves', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h', 1); f.x.put(B, BT, 'h', 1);
  f.x.reason(A, AT, 'old');
  f.x.judge(A, AT, 'green', 5);
  const a = f.x.get(A, AT);
  const b = f.x.get(B, BT);
  return (a.test === 0 && a.outcome === 'green' && a.changed === 5 && a.reason === '' && b.test === 1 && b.outcome === '') || false;
}, test.limit.quick);
test.run('reason and ms set that one field of one row and nothing else', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h', 1); f.x.put(A, G1, 'h', 1);
  f.x.reason(A, AT, 'why');
  f.x.ms(A, AT, 12);
  const a = f.x.get(A, AT);
  const g = f.x.get(A, G1);
  return (a.reason === 'why' && a.ms === 12 && a.test === 1 && a.changed === 1 && g.reason === '' && g.ms === 0) || false;
}, test.limit.quick);
test.run('ofScript answers every row of a script, dropped ones too, sorted by suite; ofSuite answers every row of a suite, one per script that holds it', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, G2, 'h', 1); f.x.put(A, AT, 'h', 1); f.x.put(A, G1, 'h', 1); f.x.put(B, G1, 'h', 1);
  f.x.drop(A, G2, 2);
  return (json(f.x.ofScript(A).map(function (r) { return r.suite; })) === json([AT, G1, G2]) && json(f.x.ofSuite(G1).map(function (r) { return r.script; }).sort()) === json([A, B])) || false;
}, test.limit.quick);
test.run('goneOfScript drops every live row of a script and moves changed; goneOfSuite drops every live row of a suite, whatever script holds it; each leaves the other rows', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h', 1); f.x.put(A, G1, 'h', 1); f.x.put(B, BT, 'h', 1); f.x.put(B, G1, 'h', 1);
  f.x.goneOfScript(A, 2);
  const a = f.x.ofScript(A);
  const afterScript = a.every(function (r) { return r.deleted === 1 && r.changed === 2; }) && f.x.get(B, BT).deleted === 0 && f.x.get(B, G1).deleted === 0;
  f.x.goneOfSuite(G1, 3);
  return (afterScript && f.x.get(B, G1).deleted === 1 && f.x.get(B, G1).changed === 3 && f.x.get(B, BT).deleted === 0) || false;
}, test.limit.quick);
test.run('drop marks one live row deleted and moves changed; a row already dropped keeps its changed', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h', 1); f.x.put(A, G1, 'h', 1);
  f.x.drop(A, AT, 2);
  f.x.drop(A, AT, 9);
  return (f.x.get(A, AT).deleted === 1 && f.x.get(A, AT).changed === 2 && f.x.get(A, G1).deleted === 0) || false;
}, test.limit.quick);
test.run('drop answers true when it dropped a live row, and false for a row already dropped and for a pair never filed', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h', 1);
  return (f.x.drop(A, AT, 2) === true && f.x.drop(A, AT, 3) === false && f.x.drop(B, BT, 3) === false) || false;
}, test.limit.quick);
test.run('reds answers {script, suite} of every live row judged red, sorted, and no row still owing a run', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(B, BT, 'h', 1); f.x.put(A, AT, 'h', 1); f.x.put(A, G1, 'h', 1); f.x.put(A, G2, 'h', 1);
  f.x.judge(B, BT, 'red', 2); f.x.judge(A, AT, 'red', 2); f.x.judge(A, G1, 'green', 2);
  f.x.put(A, G2, 'h', 3);
  f.x.judge(A, G2, 'red', 3); f.x.drop(A, G2, 4);
  f.x.put(B, G1, 'h', 1); f.x.judge(B, G1, 'red', 2); f.x.put(B, G1, 'h2', 3);
  return json(f.x.reds()) === json([{ script: A, suite: AT }, { script: B, suite: BT }]);
}, test.limit.quick);
test.run('everySuite answers one row per suite name, sorted: test the highest, deleted the lowest, changed the latest, and the outcome red if any row is red, green if all are, else empty', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, G1, 'h', 1); f.x.put(B, G1, 'h', 1);
  f.x.judge(A, G1, 'green', 4); f.x.judge(B, G1, 'green', 5);
  f.x.put(A, G2, 'h', 1); f.x.put(B, G2, 'h', 1);
  f.x.judge(A, G2, 'red', 2); f.x.judge(B, G2, 'green', 3);
  f.x.put(A, AT, 'h', 1);
  f.x.put(A, BT, 'h', 1); f.x.put(B, BT, 'h', 1); f.x.judge(A, BT, 'green', 6);
  const r = f.x.everySuite();
  const by = {}; r.forEach(function (x) { by[x.suite] = x; });
  return (json(r.map(function (x) { return x.suite; })) === json([AT, BT, G1, G2]) && by[BT].outcome === '' && by[BT].changed === 6 && by[G1].outcome === 'green' && by[G1].test === 0 && by[G1].changed === 5 && by[G2].outcome === 'red' && by[AT].outcome === '' && by[AT].test === 1 && by[AT].deleted === 0) || false;
}, test.limit.quick);
test.run('owedRows counts the live rows owing a run that testicle runs itself: a row of a gaps-job suite (a .json in a cognitive/job folder), run only by its button, is not counted (Andy: the Windows testicle seemed to stop with 19 owed)', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  const GAPS = 'spirit/app/zz/cognitive/job/zz.json';
  f.x.put(A, G1, 'h', 1); f.x.put(B, G1, 'h', 1); f.x.put(A, GAPS, 'h', 1); f.x.put(B, GAPS, 'h', 1);
  f.x.judge(B, G1, 'green', 2);
  return f.x.owedRows() === 1 || false;
}, test.limit.quick);
test.run('flagged answers {script, suite, outcome, ms} of every live row owing a run, and owed counts the suite names among them, once each', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, G1, 'h', 1); f.x.put(B, G1, 'h', 1); f.x.put(A, AT, 'h', 1); f.x.put(B, BT, 'h', 1);
  f.x.judge(B, BT, 'green', 2); f.x.drop(A, AT, 2);
  const fl = f.x.flagged().map(function (r) { return r.script + '>' + r.suite; }).sort();
  return (json(fl) === json([A + '>' + G1, B + '>' + G1]) && f.x.owed() === 1 && Object.keys(f.x.flagged()[0]).sort().join() === 'ms,outcome,script,suite') || false;
}, test.limit.quick);
test.run('liveNames answers the suite names of live rows, once each, sorted; live answers {script, suite, ms} of every live row; named answers every script and suite name the table holds, dropped rows too, once each', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, G1, 'h', 1); f.x.put(B, G1, 'h', 1); f.x.put(A, AT, 'h', 1); f.x.drop(A, AT, 2);
  return (json(f.x.liveNames()) === json([G1]) && f.x.live().length === 2 && Object.keys(f.x.live()[0]).sort().join() === 'ms,script,suite' && json(f.x.named().sort()) === json([A, AT, B, G1].sort())) || false;
}, test.limit.quick);
test.run('goneRows answers {script, suite} of every row marked deleted, and nothing else', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h', 1); f.x.put(A, G1, 'h', 1); f.x.put(B, G1, 'h', 1);
  f.x.drop(A, AT, 2); f.x.goneOfSuite(G1, 3);
  return json(f.x.goneRows().map(function (r) { return r.script + '>' + r.suite; }).sort()) === json([A + '>' + AT, A + '>' + G1, B + '>' + G1].sort());
}, test.limit.quick);
test.run('purge, given the names of gone scripts, deletes every row marked deleted and every row of those scripts, and answers the {script, suite} pairs it deleted', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h', 1); f.x.put(A, G1, 'h', 1); f.x.put(B, BT, 'h', 1); f.x.put(B, G1, 'h', 1);
  f.x.drop(B, G1, 2);
  const gone = f.x.purge([A]).map(function (r) { return r.script + '>' + r.suite; }).sort();
  return (json(gone) === json([A + '>' + AT, A + '>' + G1, B + '>' + G1].sort()) && json(rows(f.db)) === json([B + '>' + BT]) && json(f.x.purge([])) === json([])) || false;
}, test.limit.quick);
test.run('dropNamed deletes every row whose script or suite is the name, and no other', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, AT, 'h', 1); f.x.put(A, G1, 'h', 1); f.x.put(B, G1, 'h', 1); f.x.put(B, BT, 'h', 1);
  f.x.dropNamed(G1); f.x.dropNamed(BT);
  return json(rows(f.db)) === json([A + '>' + AT]);
}, test.limit.quick);
test.run('the rows are the engine\'s own: a row written raw is read by get, and open on a database that holds the table keeps it', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.db.prepare('INSERT INTO suite (script, suite, test, deleted, hash, outcome, changed, reason, ms) VALUES (?, ?, 0, 0, ?, ?, 5, ?, 30)').run(A, AT, 'raw', 'red', 'r');
  const again = E.open(f.db);
  return (f.x.get(A, AT).outcome === 'red' && again.get(A, AT).ms === 30 && again.get(A, AT).reason === 'r') || false;
}, test.limit.quick);
test.run('the branch never reads a file: its script requires no fs, path or child_process', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/require\(\s*['"](node:)?(fs|path|child_process)['"]\s*\)/.test(c)) || false;
}, test.limit.quick);
