'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/dependency/script.js';
const A = 'spirit/a/script.js';
const B = 'spirit/b/script.js';
const C = 'spirit/c/script.js';
const X = 'spirit/x/script.js';

let E = null;
const fresh = function () { const db = new DatabaseSync(':memory:'); return { db: db, x: E.open(db) }; };
const pairs = function (db) { return db.prepare('SELECT script, requires FROM dependency ORDER BY script, requires').all().map(function (r) { return r.script + '>' + r.requires; }).join(); };

test.run('spirit/app/testicle/dependency/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open makes the table dependency (script, requires) when it is not there, and answers set, add, get, dependents, named and gone', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const cols = f.db.prepare('PRAGMA table_info(dependency)').all().map(function (c) { return c.name; }).sort().join();
  return (cols === 'requires,script' && ['set', 'add', 'get', 'dependents', 'named', 'gone'].every(function (k) { return typeof f.x[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('set files what a script requires, and get answers the same list, sorted', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set(A, [C, B]);
  return (JSON.stringify(f.x.get(A)) === JSON.stringify([B, C]) && f.x.get(X).length === 0) || false;
}, test.limit.quick);
test.run('set again replaces the whole list of that script and no other script\'s; an empty list clears it', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set(A, [B, C]);
  f.x.set(B, [C]);
  f.x.set(A, [X]);
  const after = JSON.stringify(f.x.get(A)) === JSON.stringify([X]) && JSON.stringify(f.x.get(B)) === JSON.stringify([C]);
  f.x.set(A, []);
  return (after && f.x.get(A).length === 0 && JSON.stringify(f.x.get(B)) === JSON.stringify([C])) || false;
}, test.limit.quick);
test.run('add files one pair and files it once: adding the same pair again changes nothing', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.add(A, B);
  f.x.add(A, B);
  f.x.add(A, C);
  return (pairs(f.db) === A + '>' + B + ',' + A + '>' + C) || false;
}, test.limit.quick);
test.run('dependents answers every script that requires the one asked, once each, sorted', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set(B, [A]);
  f.x.set(C, [A, X]);
  f.x.set(X, [B]);
  return (JSON.stringify(f.x.dependents(A)) === JSON.stringify([B, C]) && JSON.stringify(f.x.dependents(B)) === JSON.stringify([X]) && f.x.dependents(C).length === 0) || false;
}, test.limit.quick);
test.run('named answers every script name the table holds, as script or as required, once each', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set(A, [B, C]);
  f.x.set(B, [C]);
  return (JSON.stringify(f.x.named().slice().sort()) === JSON.stringify([A, B, C])) || false;
}, test.limit.quick);
test.run('gone deletes every pair a script is in, as script or as required, and no other pair', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set(A, [B, C]);
  f.x.set(B, [C]);
  f.x.set(X, [A]);
  f.x.gone(B);
  return (pairs(f.db) === A + '>' + C + ',' + X + '>' + A) || false;
}, test.limit.quick);
test.run('the rows are the engine\'s own: pairs written raw are read by get, and open on a database that holds the table keeps them', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.db.prepare('INSERT INTO dependency (script, requires) VALUES (?, ?)').run(A, B);
  const again = E.open(f.db);
  return (JSON.stringify(f.x.get(A)) === JSON.stringify([B]) && JSON.stringify(again.get(A)) === JSON.stringify([B])) || false;
}, test.limit.quick);
test.run('the branch never reads a file: its script requires no fs, path or child_process', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/require\(\s*['"](node:)?(fs|path|child_process)['"]\s*\)/.test(c)) || false;
}, test.limit.quick);
