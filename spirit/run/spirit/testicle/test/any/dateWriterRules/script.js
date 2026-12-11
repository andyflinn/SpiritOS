'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const test = tools.test;
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const SKIP_DIRS = ['test', 'node_modules', 'state', 'temp', '.git'];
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
function code(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); }).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
const WRITERS = ['spirit/app/testicle/job/publishData/agentReadme/script.js', 'spirit/app/testicle/job/publishData/cgi/script.js', 'spirit/app/testicle/job/publishData/measure/script.js', 'spirit/app/backup/cgi/script.js', 'spirit/time/script.js'];
const CALLS = /\.to(ISO|UTC)String\s*\(/;
function callers() {
  return FILES.filter(function (f) { return /\.js$/.test(f) && CALLS.test(code(read(f))); });
}
let all = null;
test.run('there are production scripts to judge', 0.2, function () { all = all || callers(); return FILES.filter(function (f) { return /\.js$/.test(f); }).length > 0 || false; }, test.limit.quick);
test.run('the one shared painter, spirit/time/script.js, is there, handing out utc', 0.2, function () {
  return /\butc\b/.test(read('spirit/time/script.js')) || false;
}, test.limit.quick);
test.over('toISOString and toUTCString stand only in the doc writers', 0.4, function () {
  all = all || callers();
  return all.length ? all : (read('spirit/time/script.js') ? ['spirit/time/script.js'] : null);
}, function (f) { return WRITERS.indexOf(f) !== -1 || !CALLS.test(code(read(f))); }, test.limit.quick);
const ISO_CALL = /(^|[^\w$])(?:[\w$]+\.)?iso\s*\(/;
let isoAll = null;
function isoCallers() {
  return isoAll || (isoAll = FILES.filter(function (f) { return /\.js$/.test(f) && f !== 'spirit/time/script.js' && code(read(f)).split('\n').some(function (l) { return ISO_CALL.test(l) && !/function\s+iso\s*\(/.test(l); }); }));
}
test.run('the shared helper hands out no iso: no time is made text through it', 0.4, function () {
  const src = code(read('spirit/time/script.js'));
  return (!!src && !/module\.exports\s*=\s*\{[^}]*\biso\b/.test(src) && !/exports\.iso\b/.test(src)) || false;
}, test.limit.quick);
test.over('no script makes a time text with iso(ms)', 0.4, function () { return FILES.filter(function (f) { return /\.js$/.test(f); }); }, function (f) { return isoCallers().indexOf(f) === -1; }, test.limit.quick);
const BY_HAND = /(^|[^\w$.])(new\s+Date\s*\(|Date\s*\.\s*(parse|UTC)\s*\()|\.(getFullYear|getMonth|getDate|getDay|getHours|getMinutes|getSeconds|getMilliseconds|getTimezoneOffset|setHours|setDate|setMonth|setFullYear)\s*\(/;
let handAll = null;
function byHand() {
  return handAll || (handAll = FILES.filter(function (f) { return /\.js$/.test(f) && f !== 'spirit/time/script.js' && BY_HAND.test(code(read(f))); }));
}
test.over('no script builds or parses a date by hand: new Date and Date.parse stand only in spirit/time', 0.4, function () { return FILES.filter(function (f) { return /\.js$/.test(f); }); }, function (f) { return byHand().indexOf(f) === -1; }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
