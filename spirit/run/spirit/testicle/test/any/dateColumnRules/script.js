'use strict';
const SPIRIT = require('../../../../script.js');

const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const SKIP_DIRS = ['test', 'state', 'temp', '.git'];
function inScope(rel) {
  const p = String(rel || '');
  return /^spirit\/.*\.js$/.test(p) && !p.split('/').slice(0, -1).some(function (d) { return SKIP_DIRS.indexOf(d) !== -1; }) && !VENDORED.holds(p);
}
function appliesTo(scriptPath) {
  return !scriptPath || inScope(scriptPath);
}

function checks(scriptPath, tools) {
const test = tools.test;
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
function walk(dir, rel, out) {
  let names = [];
  try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
  names.forEach(function (d) {
    const r = rel + '/' + d.name;
    if (d.isDirectory()) { if (SKIP_DIRS.indexOf(d.name) === -1 && !VENDORED.holds(r)) walk(path.join(dir, d.name), r, out); } else out.push(r);
  });
  return out;
}
const FILES = scriptPath ? [scriptPath] : walk(path.join(RUN, 'spirit'), 'spirit', []);
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } };
function code(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); }).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
const TIMEY = /^(at|time|date|ts|when|until|modified|created|updated|claimed|received|born|seen|expires|stamp)$|(At|Time|Date|Ms|Modified)$/;
const SPAN = /execution|timeout|interval|duration|delay|elapsed|ttl|age|wait|limit|budget|granted|patience/i;
const holdsTime = function (name) { return TIMEY.test(name) && !SPAN.test(name); };
function columns() {
  const out = [];
  FILES.filter(function (f) { return /\.js$/.test(f); }).forEach(function (f) {
    const src = read(f);
    const re = /CREATE TABLE[^(]*\(/g;
    let m;
    while ((m = re.exec(src))) {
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
const EXPECTED = { 'spirit/app/chat/engine/script.js': { lines: ['created', 'received', 'refusedMs'], peers: ['born'] }, 'spirit/app/desk/engine/script.js': { items: ['created'], chat: ['created'], box: ['created'] } };
function expected() {
  const out = [];
  Object.keys(EXPECTED).filter(function (f) { return !scriptPath || f === scriptPath; }).forEach(function (f) {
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
test.run('there are production scripts to judge for their date columns', 0.2, function () { all = all || columns(); return FILES.filter(function (f) { return /\.js$/.test(f); }).length > 0 || false; }, test.limit.quick);
test.over('every table column that holds a time is INTEGER', 0.4, function () { all = all || columns(); return scriptPath || all.length ? all.map(function (x) { return x.key; }) : null; }, function (key) {
  const hit = (all || []).filter(function (x) { return x.key === key; })[0];
  return !!hit && hit.type === 'INTEGER';
}, test.limit.quick);
if (!scriptPath || EXPECTED[scriptPath]) test.over('every old TEXT time column has its INTEGER: created, received, refusedMs, born', 0.4, function () { return expected().map(function (x) { return x.key; }); }, function (key) {
  const hit = expected().filter(function (x) { return x.key === key; })[0];
  return !!hit && hit.type === 'INTEGER';
}, test.limit.quick);
const TYPED_MAP = /([A-Za-z_$][\w$]*)\s*:\s*['"]text['"]/g;
const TYPED_PAIR = /\[\s*['"]([A-Za-z_$][\w$]*)['"]\s*,\s*["'`]\s*TEXT\b/g;
function typedTexts(f) {
  const src = code(read(f));
  const out = [];
  [TYPED_MAP, TYPED_PAIR].forEach(function (re) { re.lastIndex = 0; let m; while ((m = re.exec(src))) if (holdsTime(m[1])) out.push(m[1]); });
  return out;
}
test.over('no column list types a time as text', 0.4, function () { const l = FILES.filter(function (f) { return /\.js$/.test(f); }); return l.length ? l : null; }, function (f) { return typedTexts(f).length === 0; }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
