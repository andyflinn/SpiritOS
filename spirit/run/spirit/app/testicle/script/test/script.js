'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = spirit.runRoot;
const SUBJECT = 'spirit/app/testicle/script/script.js';
const A = 'spirit/a/script.js';
const B = 'spirit/b/script.js';
const C = 'spirit/c/script.js';
const X = 'spirit/x/script.js';
const VERBS = ['get', 'all', 'names', 'put', 'gone', 'unclassified', 'owed', 'classify', 'classified', 'reclassify', 'restricted', 'purge', 'drop', 'hold'];

let E = null;
const fresh = function () { const db = new DatabaseSync(':memory:'); return { db: db, x: E.open(db) }; };
const json = function (v) { return JSON.stringify(v); };
const raw = function (db, name) { return db.prepare('SELECT * FROM script WHERE name = ?').get(name) || null; };

test.run('spirit/app/testicle/script/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open makes the table script (name, hash, deleted, changed, reClassify, browserOnly, nodeOnly, heldBy, heldSince) when it is not there, and answers get, all, names, put, gone, unclassified, owed, classify, classified, reclassify, restricted, purge, drop and hold', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const cols = f.db.prepare('PRAGMA table_info(script)').all().map(function (c) { return c.name; }).sort().join();
  return (cols === 'browserOnly,changed,deleted,hash,heldBy,heldSince,name,nodeOnly,reClassify' && VERBS.every(function (k) { return typeof f.x[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('put files a script as live and owing classification, and get answers its row; get of a script never filed answers null', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'h1', 7);
  const r = f.x.get(A);
  return (!!r && r.name === A && r.hash === 'h1' && r.deleted === 0 && r.changed === 7 && r.reClassify === 1 && r.browserOnly === 0 && r.nodeOnly === 0 && f.x.get(X) === null) || false;
}, test.limit.quick);
test.run('put again with the same hash keeps a classification done and moves only changed; with another hash it owes the classification again; it brings a gone script back', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'h1', 1);
  f.x.classify(A, { browserOnly: 1, nodeOnly: 0, reClassify: 0, changed: 2 });
  f.x.put(A, 'h1', 3);
  const same = f.x.get(A);
  f.x.put(A, 'h2', 4);
  const moved = f.x.get(A);
  f.x.gone(A, 5);
  f.x.put(A, 'h2', 6);
  const back = f.x.get(A);
  return (same.reClassify === 0 && same.changed === 3 && same.browserOnly === 1 && moved.reClassify === 1 && moved.hash === 'h2' && moved.changed === 4 && back.deleted === 0 && back.changed === 6) || false;
}, test.limit.quick);
test.run('gone marks a script deleted and moves changed, and keeps its row; a script never filed is filed as gone with an empty hash', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'h1', 1);
  f.x.gone(A, 2);
  f.x.gone(X, 3);
  const a = f.x.get(A);
  const x = f.x.get(X);
  return (a.deleted === 1 && a.hash === 'h1' && a.changed === 2 && x.deleted === 1 && x.hash === '' && x.changed === 3) || false;
}, test.limit.quick);
test.run('all answers the live scripts, sorted by name, and no gone one; names answers every name the table holds, gone ones too, once each, sorted', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(C, 'c', 1); f.x.put(A, 'a', 1); f.x.put(B, 'b', 1); f.x.gone(B, 2);
  return (json(f.x.all().map(function (r) { return r.name; })) === json([A, C]) && json(f.x.names()) === json([A, B, C])) || false;
}, test.limit.quick);
test.run('unclassified answers {name, hash} of each live script that owes its classification, sorted, and owed counts them', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(C, 'c', 1); f.x.put(A, 'a', 1); f.x.put(B, 'b', 1); f.x.gone(C, 2);
  f.x.classify(B, { browserOnly: 0, nodeOnly: 0, reClassify: 0, changed: 3 });
  return (json(f.x.unclassified()) === json([{ name: A, hash: 'a' }]) && f.x.owed() === 1) || false;
}, test.limit.quick);
test.run('classify sets browserOnly, nodeOnly, reClassify and changed of a script in one write, and nothing else of it', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'h1', 1);
  f.x.classify(A, { browserOnly: 0, nodeOnly: 1, reClassify: 0, changed: 9 });
  const r = f.x.get(A);
  return (r.browserOnly === 0 && r.nodeOnly === 1 && r.reClassify === 0 && r.changed === 9 && r.hash === 'h1' && r.deleted === 0) || false;
}, test.limit.quick);
test.run('classified clears the owed classification only when the hash is still the one asked about, and answers whether it did', 0.6, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'h1', 1);
  const moved = f.x.classified(A, 'other', 2);
  const stillOwed = f.x.get(A).reClassify === 1 && f.x.get(A).changed === 1;
  const done = f.x.classified(A, 'h1', 3);
  const again = f.x.classified(A, 'h1', 4);
  const r = f.x.get(A);
  return (moved === false && stillOwed && done === true && again === false && r.reClassify === 0 && r.changed === 3) || false;
}, test.limit.quick);
test.run('reclassify makes a live script owe its classification again and moves changed; a gone script is left as it is', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'a', 1); f.x.put(B, 'b', 1);
  f.x.classify(A, { browserOnly: 0, nodeOnly: 0, reClassify: 0, changed: 2 });
  f.x.classify(B, { browserOnly: 0, nodeOnly: 0, reClassify: 0, changed: 2 });
  f.x.gone(B, 3);
  f.x.reclassify(A, 4); f.x.reclassify(B, 4);
  return (f.x.get(A).reClassify === 1 && f.x.get(A).changed === 4 && f.x.get(B).reClassify === 0 && f.x.get(B).changed === 3) || false;
}, test.limit.quick);
test.run('reclassify answers true when it made a live script owe its classification, and false for a gone script and for one never filed', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'a', 1); f.x.put(B, 'b', 1);
  f.x.gone(B, 2);
  return (f.x.reclassify(A, 3) === true && f.x.reclassify(B, 3) === false && f.x.reclassify(X, 3) === false) || false;
}, test.limit.quick);
test.run('restricted answers the names of live, classified scripts that run in the browser only or in node only, sorted', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  [A, B, C, X].forEach(function (n) { f.x.put(n, 'h', 1); });
  f.x.classify(C, { browserOnly: 1, nodeOnly: 0, reClassify: 0, changed: 2 });
  f.x.classify(A, { browserOnly: 0, nodeOnly: 1, reClassify: 0, changed: 2 });
  f.x.classify(B, { browserOnly: 0, nodeOnly: 0, reClassify: 0, changed: 2 });
  f.x.classify(X, { browserOnly: 1, nodeOnly: 0, reClassify: 1, changed: 2 });
  return json(f.x.restricted()) === json([A, C]);
}, test.limit.quick);
test.run('purge deletes the rows of gone scripts and answers their names, sorted; a live script keeps its row', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'a', 1); f.x.put(B, 'b', 1); f.x.put(C, 'c', 1);
  f.x.gone(C, 2); f.x.gone(B, 2);
  const names = f.x.purge();
  return (json(names) === json([B, C]) && raw(f.db, B) === null && raw(f.db, C) === null && raw(f.db, A) !== null && json(f.x.purge()) === json([])) || false;
}, test.limit.quick);
test.run('hold sets heldBy and heldSince of one script, and nothing else of it or of another; a script filed anew is held by nobody', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'a', 1); f.x.put(B, 'b', 1);
  const before = json(raw(f.db, A));
  f.x.hold(A, 'who', 55);
  const a = raw(f.db, A); const b = raw(f.db, B);
  const rest = Object.assign({}, a, { heldBy: '', heldSince: 0 });
  return (a.heldBy === 'who' && a.heldSince === 55 && json(rest) === before && b.heldBy === '' && b.heldSince === 0) || false;
}, test.limit.quick);
test.run('open adds heldBy and heldSince to a script table without them, and keeps its rows', 0.4, function () {
  if (!E) return false;
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE script (name TEXT PRIMARY KEY, hash TEXT NOT NULL DEFAULT \'\', deleted INTEGER NOT NULL DEFAULT 0, changed INTEGER NOT NULL, reClassify INTEGER NOT NULL DEFAULT 1, browserOnly INTEGER NOT NULL DEFAULT 0, nodeOnly INTEGER NOT NULL DEFAULT 0)');
  db.prepare('INSERT INTO script (name, hash, changed) VALUES (?, ?, 1)').run(A, 'a');
  const x = E.open(db);
  const r = x.get(A);
  return (!!r && r.hash === 'a' && r.heldBy === '' && r.heldSince === 0) || false;
}, test.limit.quick);
test.run('drop deletes the row of a script, live or gone, and no other', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.put(A, 'a', 1); f.x.put(B, 'b', 1); f.x.gone(B, 2);
  f.x.drop(A); f.x.drop(B); f.x.drop(X);
  return (raw(f.db, A) === null && raw(f.db, B) === null && json(f.x.names()) === json([])) || false;
}, test.limit.quick);
test.run('the rows are the engine\'s own: a row written raw is read by get, and open on a database that holds the table keeps it', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.db.prepare('INSERT INTO script (name, hash, deleted, changed, reClassify, browserOnly, nodeOnly) VALUES (?, ?, 0, 5, 0, 1, 0)').run(A, 'raw');
  const again = E.open(f.db);
  return (f.x.get(A).hash === 'raw' && again.get(A).browserOnly === 1 && again.get(A).reClassify === 0) || false;
}, test.limit.quick);
test.run('the branch never reads a file: its script requires no fs, path or child_process', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/require\(\s*['"](node:)?(fs|path|child_process)['"]\s*\)/.test(c)) || false;
}, test.limit.quick);
