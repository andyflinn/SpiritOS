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
const TIMEY = /^(at|time|date|ts|when|until|modified|created|updated)$|(At|Time|Date|Ms|Modified)$/;
const SPAN = /timeout|interval|duration|delay|elapsed|ttl|age|wait|limit|budget|granted|patience/i;
const holdsTime = function (name) { return TIMEY.test(name) && !SPAN.test(name); };
// THE DEPRECATED TIME COLUMNS, LEFT ALONE FOR NOW (Andy, 2026-12-09 12:11: "let deprecated date fields in database tables alone for now. we don't want to loose
// our dataSets right now"): the chat's lines and the desk's items, chat, box and checks keep the TEXT time columns they have; new rows stay as they were.
// A new table, or a new column, is judged.
const DEPRECATED = { 'spirit/app/chat/engine/script.js': ['at', 'receivedAt', 'refusedAt', 'bornAt'], 'spirit/app/desk/engine/script.js': ['at'] };
const deprecated = function (f, col) { return (DEPRECATED[f] || []).indexOf(col) !== -1; };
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
      const table = (/CREATE TABLE\s+(?:IF NOT EXISTS\s+)?(\w+)/.exec(src.slice(m.index, re.lastIndex)) || [])[1] || '';
      const cols = {};
      while ((k = c.exec(rest))) cols[k[1]] = k[2];
      Object.keys(cols).forEach(function (name) {
        if (holdsTime(name) && !deprecated(f, name)) out.push({ key: f + ' ' + name, type: cols[name] });
        // THE NUMBER BESIDE THE OLD TEXT (Andy, 12:15 and 12:16: "claimedAt becomes claimed, use that pattern", "desk's at becomes created"): the old name
        // without its At, and a bare at is created, an INTEGER in the same table.
        if (deprecated(f, name)) { const num = name === 'at' ? 'created' : name.replace(/At$/, ''); out.push({ key: f + ' ' + table + '.' + num, type: cols[num] || '' }); }
      });
    }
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
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
