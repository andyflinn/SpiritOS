'use strict';
const SPIRIT = require('../../../../script.js');

const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const SKIP_DIRS = ['state', 'temp', '.git'];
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
const OWN_TESTS = scriptPath ? path.posix.dirname(scriptPath) + '/test' : '';
const FILES = (scriptPath ? [scriptPath].concat(walk(path.join(RUN, OWN_TESTS), OWN_TESTS, [])) : walk(path.join(RUN, 'spirit'), 'spirit', [])).filter(function (f) { return /\.js$/.test(f); });
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } };
function code(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); }).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
const GONE = new RegExp(['migrate' + 'Times', 'from' + 'Texts', 'before' + '-dates'].join('|'));
test.run('there are scripts to judge', 0.2, function () { return FILES.length > 0 || false; }, test.limit.quick);
test.over('no script names the migration of times, its helper of old texts, or its copy', 0.4, function () { return FILES.length ? FILES : null; }, function (f) { return !GONE.test(code(read(f))); }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
