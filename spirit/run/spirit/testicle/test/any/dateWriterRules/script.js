'use strict';
// spirit/run/spirit/testicle/test/any/dateWriterRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.59, box v21, "dates, everywhere"; Andy, 2026-12-09: "dates are always stored as UTC integer, and always
// painted as local time, and generated as utc string when in docs like the ones in publishData", "we clean up dates everywhere, at the end of THIS item").
// RULE (4): toISOString and toUTCString stand only in the doc writers, named in this module's own list.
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
// THE DOC WRITERS (box: "(4) toISOString and toUTCString stand only in the doc writers, named in the rule's own list, beginning with spirit/app/publishData/agentReadme,
// publishData/cgi, publishData/measure and backup/cgi, and written through utc(ms) of the same helper"). The list is this one, the helper beside them.
const WRITERS = ['spirit/app/publishData/agentReadme/script.js', 'spirit/app/publishData/cgi/script.js', 'spirit/app/publishData/measure/script.js', 'spirit/app/backup/cgi/script.js', 'spirit/time/script.js'];
const CALLS = /\.to(ISO|UTC)String\s*\(/;
function callers() {
  return FILES.filter(function (f) { return /\.js$/.test(f) && CALLS.test(code(read(f))); });
}
let all = null;
test.run('there are production scripts to judge', 0.2, function () { all = all || callers(); return FILES.filter(function (f) { return /\.js$/.test(f); }).length > 0 || false; }, test.limit.quick);
test.run('the one shared painter, spirit/time/script.js, is there, handing out utc', 0.2, function () {
  return /\butc\b/.test(read('spirit/time/script.js')) || false;
}, test.limit.quick);
// <script>: toISOString and toUTCString stand only in a doc writer of the list.
test.over('toISOString and toUTCString stand only in the doc writers', 0.4, function () {
  all = all || callers();
  return all.length ? all : (read('spirit/time/script.js') ? ['spirit/time/script.js'] : null);
}, function (f) { return WRITERS.indexOf(f) !== -1 || !CALLS.test(code(read(f))); }, test.limit.quick);
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
