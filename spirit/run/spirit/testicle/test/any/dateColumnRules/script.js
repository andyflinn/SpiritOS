'use strict';
// spirit/run/spirit/testicle/test/any/dateColumnRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.59, box v21, "dates, everywhere"; Andy, 2026-12-09: "dates are always stored as UTC integer, and always
// painted as local time, and generated as utc string when in docs like the ones in publishData", "we clean up dates everywhere, at the end of THIS item").
// RULE (2): a table column that holds a time is INTEGER.
// Its runner is spirit/testicle/run/none/script.js. Its own test: ./test/script.js. A rule module hands out { appliesTo, resource, own, forbids, checks }
// (the shape spirit/testicle/test/any/searchRules/script.js says).
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  // Every path: the tree is judged whole, whatever file is handed.
  return true;
}

function checks(scriptPath, tools) {
const test = tools.test;
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const SKIP_DIRS = ['test', 'node_modules', 'state', 'temp', '.git'];
// Every file of the run's spirit/ that is production: no test/ folder, no vendored folder, no state, no temp.
function walk(dir, rel, out) {
  let names = [];
  try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
  names.forEach(function (d) {
    const r = rel + '/' + d.name;
    if (d.isDirectory()) { if (SKIP_DIRS.indexOf(d.name) === -1 && !VENDORED.holds(r)) walk(path.join(dir, d.name), r, out); } else out.push(r);
  });
  return out;
}
const FILES = walk(path.join(RUN, 'spirit'), 'spirit', []);
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } };
// The code without its comments, kept line for line.
function code(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); }).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
// A NAME THAT HOLDS A TIME: at, time, date, when, until, modified, created, updated, or ending At, Time, Date, Ms, Modified. A name that says a
// length of time, not a moment (timeout, interval, duration, delay, elapsed, ttl, age, wait, limit, granted, patience), is none.
const TIMEY = /^(at|time|date|ts|when|until|modified|created|updated|claimed|received|born|seen|expires|stamp)$|(At|Time|Date|Ms|Modified)$/;
const SPAN = /execution|timeout|interval|duration|delay|elapsed|ttl|age|wait|limit|budget|granted|patience/i;
const holdsTime = function (name) { return TIMEY.test(name) && !SPAN.test(name); };
// THE OLD TEXT TIME COLUMNS ARE MIGRATED ONCE AND GONE (Andy, 2026-12-09 12:18 and 12:19: "can the old strings be transferred once to the new integers so that no code ever references the strings anymore", a row that does not parse "set it to its neighbour"): no column is left alone, the old name is judged like any other.
// Every column of every CREATE TABLE in a production script that holds a time, with its declared type.
function columns() {
  const out = [];
  FILES.filter(function (f) { return /\.js$/.test(f); }).forEach(function (f) {
    const src = read(f);
    const re = /CREATE TABLE[^(]*\(/g;
    let m;
    while ((m = re.exec(src))) {
      // The statement: its string pieces joined, up to the first closing parenthesis that ends a quote or a statement.
      let rest = src.slice(re.lastIndex, re.lastIndex + 2500).replace(/['"`]\s*\+\s*['"`]/g, '');
      const end = rest.search(/\)\s*['"`;]/);
      if (end !== -1) rest = rest.slice(0, end);
      const c = /(?:^|[,(]\s*)(\w+)\s+(TEXT|INTEGER|REAL|BLOB|NUMERIC)\b/g;
      let k;
      while ((k = c.exec(rest))) if (holdsTime(k[1])) out.push({ key: f + ' ' + k[1], type: k[2] });
    }
  });
  return out;
}
// THE NEW INTEGERS EACH OLD TEXT COLUMN BECOMES (Andy, 2026-12-09 12:15, 12:16 and 12:29, box v22): the table's column that must be there, INTEGER.
const EXPECTED = { 'spirit/app/chat/engine/script.js': { lines: ['created', 'received', 'refusedMs'], peers: ['born'] }, 'spirit/app/desk/engine/script.js': { items: ['created'], chat: ['created'], box: ['created'] } };
function expected() {
  const out = [];
  Object.keys(EXPECTED).forEach(function (f) {
    const src = read(f).replace(/['"`]\s*\+\s*['"`]/g, '');
    Object.keys(EXPECTED[f]).forEach(function (table) {
      const m = new RegExp('CREATE TABLE[^(]*\\b' + table + '\\s*\\(([^;]*?)\\)\\s*[\'"`;]').exec(src);
      EXPECTED[f][table].forEach(function (col) {
        const c = m ? new RegExp('(?:^|[,(]\\s*)' + col + '\\s+(\\w+)').exec(m[1]) : null;
        out.push({ key: f + ' ' + table + '.' + col, type: c ? c[1] : '' });
      });
    });
  });
  return out;
}
let all = null;
test.run('there are production scripts to judge', 0.2, function () { all = all || columns(); return FILES.filter(function (f) { return /\.js$/.test(f); }).length > 0 || false; }, test.limit.quick);
// <script> <column>: a column that holds a time is INTEGER (Andy: "(2) a table column that holds a time is INTEGER").
test.over('every table column that holds a time is INTEGER', 0.4, function () { all = all || columns(); return all.length ? all.map(function (x) { return x.key; }) : null; }, function (key) {
  const hit = (all || []).filter(function (x) { return x.key === key; })[0];
  return !!hit && hit.type === 'INTEGER';
}, test.limit.quick);
// <script> <table>.<column>: the integer an old text time becomes is there.
test.over('every old TEXT time column has its INTEGER: created, received, refusedMs, born', 0.4, function () { return expected().map(function (x) { return x.key; }); }, function (key) {
  const hit = expected().filter(function (x) { return x.key === key; })[0];
  return !!hit && hit.type === 'INTEGER';
}, test.limit.quick);
// NO TIME IS TYPED TEXT IN A COLUMN LIST (Andy, 2026-12-09 13:44: "i want date stuff EVERYWHERE as integers"): a table made from a list of names and types, as nodeStore's
// traffic table is from a name to type map and its contact table from pairs, names its time columns as numbers: not at: 'text', not ['claimedAt', 'TEXT ...'].
const TYPED_MAP = /([A-Za-z_$][\w$]*)\s*:\s*['"]text['"]/g;
const TYPED_PAIR = /\[\s*['"]([A-Za-z_$][\w$]*)['"]\s*,\s*["'`]\s*TEXT\b/g;
function typedTexts(f) {
  const src = code(read(f));
  const out = [];
  [TYPED_MAP, TYPED_PAIR].forEach(function (re) { re.lastIndex = 0; let m; while ((m = re.exec(src))) if (holdsTime(m[1])) out.push(m[1]); });
  return out;
}
// <script>: a column list of it names no time as text.
test.over('no column list types a time as text', 0.4, function () { const l = FILES.filter(function (f) { return /\.js$/.test(f); }); return l.length ? l : null; }, function (f) { return typedTexts(f).length === 0; }, test.limit.quick);
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
