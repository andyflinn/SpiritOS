'use strict';
const SPIRIT = require('../../../../script.js');

const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const SKIP_DIRS = ['test', 'state', 'temp', '.git'];
const PAINTER = 'spirit/time/script.js';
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
const CALLS = /\.toLocale(Date|Time|Lower|Upper)?(String)?\s*\(/;
function callers() {
  return FILES.filter(function (f) { return /\.js$/.test(f) && f !== PAINTER && CALLS.test(code(read(f))); });
}
let all = null;
test.run('there are production scripts to judge for the dates they paint', 0.2, function () { all = all || callers(); return FILES.filter(function (f) { return /\.js$/.test(f); }).length > 0 || false; }, test.limit.quick);
if (!scriptPath || scriptPath === PAINTER) test.run('the one shared painter, spirit/time/script.js, is there, handing out local', 0.2, function () {
  return /\blocal\b/.test(read(PAINTER)) || false;
}, test.limit.quick);
test.over('a script paints a time only through the one shared painter, spirit/time/script.js local(ms)', 0.4, function () {
  if (scriptPath) return FILES;
  all = all || callers();
  return all.length ? all : (read(PAINTER) ? [PAINTER] : null);
}, function (f) { return f === PAINTER || !CALLS.test(code(read(f))); }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
