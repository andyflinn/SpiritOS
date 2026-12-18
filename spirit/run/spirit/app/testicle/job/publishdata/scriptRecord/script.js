'use strict';
require('../../../../../script.js');
const fs = require('fs');
const path = require('path');

const LABEL_MAX = 64;
const NOTHING = 'nothing written yet';

function letters(text) { return String(text).toLowerCase().replace(/[^a-z]/g, ''); }
function firstWords(text) {
  return String(text).toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^a-z]+/).filter(Boolean).slice(0, 3).join('');
}
function label(text) {
  let t = String(text).replace(/`/g, '').replace(/\s+/g, ' ').trim();
  while (Buffer.byteLength(t) > LABEL_MAX) t = t.slice(0, -1);
  return t.trim();
}
function headingsOf(md) {
  const found = [];
  let fenced = false;
  String(md).replace(/\r\n/g, '\n').split('\n').forEach(function (line) {
    if (/^```/.test(line)) { fenced = !fenced; return; }
    if (fenced) return;
    const m = /^(#{1,6})\s+(.*)$/.exec(line);
    if (m) found.push({ level: m[1].length, text: m[2] });
  });
  return found;
}

function specOf(md, script) {
  const heads = headingsOf(md);
  const folder = path.posix.basename(path.posix.dirname(String(script)));
  if (!heads.length) return { segment: letters(folder).slice(0, 32) || 'doc', title: label(folder) || 'script', paragraph: NOTHING };
  const root = { segment: letters(path.posix.basename(path.posix.dirname(String(script)))).slice(0, 32) || 'doc', title: label(heads[0].text) || 'untitled', paragraph: NOTHING };
  const stack = [{ level: heads[0].level, node: root }];
  heads.slice(1).forEach(function (h) {
    while (stack.length > 1 && stack[stack.length - 1].level >= h.level) stack.pop();
    const parent = stack[stack.length - 1].node;
    const siblings = parent.detail = parent.detail || [];
    const base = firstWords(h.text).slice(0, 30) || 'part';
    let segment = base;
    let n = 0;
    while (siblings.some(function (s) { return s.segment === segment; })) { n += 1; segment = base + String.fromCharCode(96 + n); }
    const node = { segment: segment, title: label(h.text) || 'part', paragraph: NOTHING };
    siblings.push(node);
    stack.push({ level: h.level, node: node });
  });
  return root;
}

function spelledOtherwise(run, script) {
  const file = path.join(run, script);
  if (!fs.existsSync(file)) return false;
  let real = '';
  try { real = fs.realpathSync.native(file); } catch (e) { return false; }
  return path.relative(fs.realpathSync.native(run), real).split(path.sep).join('/') !== script;
}

function specFor(run, script) {
  let md = '';
  try { md = fs.readFileSync(path.join(run, path.posix.join(path.posix.dirname(script), 'test', path.posix.basename(script, '.js') + '.md')), 'utf8'); } catch (e) { md = ''; }
  const doc = specOf(md, script);
  try { spirit.requireScript('spirit/type/object/doc/script.js').isValid(doc); } catch (e) { return null; }
  return doc;
}

const NOT_COGNITIVE = "NOT (suite LIKE '%.json' AND '/' || rtrim(suite, replace(suite, '/', '')) LIKE '%/cognitive/job/')";

function standsAsWritten(run, name) { return fs.existsSync(path.join(run, name)) && !spelledOtherwise(run, name); }
function sizeOf(run, file) {
  try { return fs.statSync(path.join(run, file)).size; } catch (e) { return 0; }
}
function ownTestOf(script) {
  return path.posix.join(path.posix.dirname(script), 'test', path.posix.basename(script));
}
function recordFile(run, script) {
  return path.join(run, path.posix.dirname(script), 'test', path.posix.basename(script, '.js') + '.json');
}
function testsOf(rows) {
  return rows.map(function (r) { return { title: r.test, green: r.verified === 1, severity: r.severity }; });
}

function exposedOf(db, script) {
  try { return db.prepare("SELECT entry FROM exposed WHERE script = ? AND entry <> '' ORDER BY entry").all(script).map(function (r) { return r.entry; }); } catch (e) { return []; }
}
function exposedStale(db, script, hash) {
  try { const r = db.prepare('SELECT hash FROM exposed WHERE script = ? LIMIT 1').get(script); return !r || r.hash !== hash; } catch (e) { return true; }
}

function factOf(db, script, run) {
  const row = db.prepare('SELECT hash, browserOnly, nodeOnly FROM script WHERE name = ?').get(script) || { hash: '', browserOnly: 0, nodeOnly: 0 };
  const own = ownTestOf(script);
  const current = db.prepare('SELECT suite, test, verified, severity FROM testicle WHERE script = ? AND current = 1 AND ' + NOT_COGNITIVE + ' ORDER BY id').all(script);
  const hashes = {};
  db.prepare('SELECT suite, hash FROM suite WHERE script = ? AND deleted = 0').all(script).forEach(function (s) { hashes[s.suite] = s.hash; });
  const general = [];
  const seen = {};
  current.filter(function (r) { return r.suite !== own; }).forEach(function (r) {
    if (!seen[r.suite]) { seen[r.suite] = []; general.push(r.suite); }
    seen[r.suite].push(r);
  });
  Object.keys(hashes).filter(function (s) { return s !== own && !seen[s] && s.slice(-5) !== '.json'; }).forEach(function (s) { seen[s] = []; general.push(s); });
  return {
    scriptFile: { name: script, hash: row.hash, size: sizeOf(run, script) },
    reds: current.filter(function (r) { return r.verified !== 1; }).length,
    browser: row.nodeOnly !== 1,
    node: row.browserOnly !== 1,
    exposed: exposedOf(db, script),
    requires: db.prepare('SELECT requires AS name FROM dependency WHERE script = ? ORDER BY requires').all(script).map(function (d) { return d.name; }).filter(function (n) { return standsAsWritten(run, n); }),
    requiredBy: db.prepare('SELECT script AS name FROM dependency WHERE requires = ? ORDER BY script').all(script).map(function (d) { return d.name; }).filter(function (n) { return standsAsWritten(run, n); }),
    testFile: { hash: hashes[own] || '', size: sizeOf(run, own) },
    tests: testsOf(current.filter(function (r) { return r.suite === own; })),
    generalTests: general.sort().map(function (s) { return { name: s, hash: hashes[s] || '', size: sizeOf(run, s), tests: testsOf(seen[s]) }; }),
  };
}

function specStands(spec) {
  if (spec === undefined) return false;
  try { return spirit.requireScript('spirit/type/object/doc/script.js').isValid(spec) === true; } catch (e) { return false; }
}

function mergeText(was, parts) {
  let held = {};
  try { held = JSON.parse(was); } catch (e) { held = {}; }
  if (held === null || typeof held !== 'object' || Array.isArray(held)) held = {};
  const given = parts && typeof parts === 'object' ? parts : {};
  if (given.spec !== undefined) held.spec = given.spec;
  else if (given.specMake && !specStands(held.spec)) held.spec = given.specMake;
  if (given.cognitive !== undefined) held.cognitive = given.cognitive;
  if (given.fact !== undefined) held.fact = Object.assign({}, held.fact && typeof held.fact === 'object' ? held.fact : {}, given.fact);
  spirit.requireScript('spirit/type/object/scriptJson/script.js').isValid(held);
  return JSON.stringify(held, null, 2) + '\n';
}

function writeRecord(run, script, parts) {
  const file = recordFile(run, script);
  let was = '';
  try { was = fs.readFileSync(file, 'utf8'); } catch (e) { was = ''; }
  const text = mergeText(was, parts);
  if (text === was) return { written: false };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
  return { written: true };
}

function writeAll(dbFile, run, out) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(dbFile, { readOnly: true });
  const told = { written: 0, left: 0 };
  try {
    db.prepare('SELECT name, reClassify FROM script WHERE deleted = 0 ORDER BY name').all().forEach(function (row) {
      if (row.reClassify === 1) { told.left += 1; return; }
      if (spelledOtherwise(run, row.name)) { told.left += 1; return; }
      const own = db.prepare('SELECT hash FROM script WHERE name = ?').get(row.name);
      if (exposedStale(db, row.name, own ? own.hash : '')) { told.left += 1; return; }
      try {
        if (writeRecord(out, row.name, { fact: factOf(db, row.name, run), specMake: specFor(run, row.name) }).written) told.written += 1;
      } catch (e) { told.refused = (told.refused || 0) + 1; }
    });
  } finally { db.close(); }
  return told;
}

module.exports = { specOf: specOf, factOf: factOf, writeRecord: writeRecord, writeAll: writeAll, mergeText: mergeText, recordFile: recordFile };
