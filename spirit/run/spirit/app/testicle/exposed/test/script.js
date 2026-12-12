'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/exposed/script.js';

let E = null;
const fresh = function () { const db = new DatabaseSync(':memory:'); return { db: db, x: E.open(db) }; };
const rowsOf = function (db, script) { return db.prepare('SELECT script, hash, entry FROM exposed WHERE script = ? ORDER BY entry').all(script).map(function (r) { return { script: r.script, hash: r.hash, entry: r.entry }; }); };

test.run('spirit/app/testicle/exposed/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open makes the table exposed (script, hash, entry) when it is not there, and answers set, get and drop', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  const cols = f.db.prepare('PRAGMA table_info(exposed)').all().map(function (c) { return c.name; }).sort().join();
  return (cols === 'entry,hash,script' && typeof f.x.set === 'function' && typeof f.x.get === 'function' && typeof f.x.drop === 'function') || false;
}, test.limit.quick);
test.run('get of a script never filed answers an empty list and an empty hash', 0.4, function () {
  if (!E) return false;
  const g = fresh().x.get('spirit/zz/script.js');
  return (Array.isArray(g.exposed) && g.exposed.length === 0 && g.hash === '') || false;
}, test.limit.quick);
test.run('set files the list under the hash, and get answers the same list, sorted, and the same hash', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set('spirit/zz/script.js', 'h1', ['spirit.zz.two', 'spirit.zz.one']);
  const g = f.x.get('spirit/zz/script.js');
  return (JSON.stringify(g.exposed) === '["spirit.zz.one","spirit.zz.two"]' && g.hash === 'h1') || false;
}, test.limit.quick);
test.run('a script that exposes nothing is filed: set with an empty list, get answers an empty list and the hash, not the empty hash of a script never filed', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set('spirit/zz/script.js', 'h2', []);
  const g = f.x.get('spirit/zz/script.js');
  return (g.exposed.length === 0 && g.hash === 'h2') || false;
}, test.limit.quick);
test.run('set again replaces the whole list and the hash of that script, and no other script\'s', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set('spirit/zz/script.js', 'h1', ['spirit.zz.one', 'spirit.zz.two']);
  f.x.set('spirit/yy/script.js', 'k1', ['spirit.yy.one']);
  f.x.set('spirit/zz/script.js', 'h3', ['spirit.zz.three']);
  const g = f.x.get('spirit/zz/script.js');
  const o = f.x.get('spirit/yy/script.js');
  return (JSON.stringify(g.exposed) === '["spirit.zz.three"]' && g.hash === 'h3' && JSON.stringify(o.exposed) === '["spirit.yy.one"]' && o.hash === 'k1') || false;
}, test.limit.quick);
test.run('drop deletes the rows of that script and no other', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set('spirit/zz/script.js', 'h1', ['spirit.zz.one']);
  f.x.set('spirit/yy/script.js', 'k1', ['spirit.yy.one']);
  f.x.drop('spirit/zz/script.js');
  return (rowsOf(f.db, 'spirit/zz/script.js').length === 0 && f.x.get('spirit/zz/script.js').hash === '' && rowsOf(f.db, 'spirit/yy/script.js').length === 1) || false;
}, test.limit.quick);
test.run('the rows are the engine\'s own: a list written with raw rows is read by get, and a list set is raw rows of (script, hash, entry), the empty list one row with the entry empty', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.db.prepare('INSERT INTO exposed (script, hash, entry) VALUES (?, ?, ?)').run('spirit/ww/script.js', 'w1', 'spirit.ww.one');
  f.x.set('spirit/zz/script.js', 'h1', ['spirit.zz.one']);
  f.x.set('spirit/vv/script.js', 'v1', []);
  const vv = rowsOf(f.db, 'spirit/vv/script.js');
  return (JSON.stringify(f.x.get('spirit/ww/script.js').exposed) === '["spirit.ww.one"]' && JSON.stringify(rowsOf(f.db, 'spirit/zz/script.js')) === '[{"script":"spirit/zz/script.js","hash":"h1","entry":"spirit.zz.one"}]' && vv.length === 1 && vv[0].entry === '') || false;
}, test.limit.quick);
test.run('open on a database that already holds the table keeps its rows', 0.4, function () {
  if (!E) return false;
  const f = fresh();
  f.x.set('spirit/zz/script.js', 'h1', ['spirit.zz.one']);
  const again = E.open(f.db);
  return JSON.stringify(again.get('spirit/zz/script.js').exposed) === '["spirit.zz.one"]' || false;
}, test.limit.quick);
test.run('the branch never reads a file and never asks the clock: its script requires no fs, path or child_process', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/require\(\s*['"](node:)?(fs|path|child_process)['"]\s*\)/.test(c)) || false;
}, test.limit.quick);
