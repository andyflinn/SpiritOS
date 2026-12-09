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
// NO TIME IS KEPT OR SENT AS TEXT (Andy, 2026-12-09 13:44: "i want date stuff EVERYWHERE as integers"; cw: "iso(ms) leaves spirit/time"): the helper hands out no iso, and no script calls it.
// The places that made a time text with it (the relay and its status, the seal, peer.post, the fs stream, the traffic log, the console's wait pointer) hand a number, a doc writer writes utc(ms).
const ISO_CALL = /(^|[^\w$])(?:[\w$]+\.)?iso\s*\(/;
let isoAll = null;
function isoCallers() {
  return isoAll || (isoAll = FILES.filter(function (f) { return /\.js$/.test(f) && f !== 'spirit/time/script.js' && code(read(f)).split('\n').some(function (l) { return ISO_CALL.test(l) && !/function\s+iso\s*\(/.test(l); }); }));
}
test.run('the shared helper hands out no iso: no time is made text through it', 0.4, function () {
  const src = code(read('spirit/time/script.js'));
  return (!!src && !/module\.exports\s*=\s*\{[^}]*\biso\b/.test(src) && !/exports\.iso\b/.test(src)) || false;
}, test.limit.quick);
// <script>: no call of iso(ms), the time made a text, stands in it.
test.over('no script makes a time text with iso(ms)', 0.4, function () { return FILES.filter(function (f) { return /\.js$/.test(f); }); }, function (f) { return isoCallers().indexOf(f) === -1; }, test.limit.quick);
// NO TIME IS MADE BY HAND (Andy, 2026-12-09 14:09: "I NEED THIS DATE SHIT COMPLETELY CLEANED UP AND ASSERTED"; the name-free rule wsl and cw offered at 14:07): new Date(, Date.parse(, Date.UTC( and the calls getFullYear, getMonth, getDate, getDay, getHours, getMinutes, getSeconds, getMilliseconds, getTimezoneOffset, setHours, setDate, setMonth, setFullYear stand only in
// spirit/time/script.js, the one helper. A script reads a moment as a number (Date.now()) and gives it to the helper to paint or write; it never builds or parses a date itself.
const BY_HAND = /(^|[^\w$.])(new\s+Date\s*\(|Date\s*\.\s*(parse|UTC)\s*\()|\.(getFullYear|getMonth|getDate|getDay|getHours|getMinutes|getSeconds|getMilliseconds|getTimezoneOffset|setHours|setDate|setMonth|setFullYear)\s*\(/;
let handAll = null;
function byHand() {
  return handAll || (handAll = FILES.filter(function (f) { return /\.js$/.test(f) && f !== 'spirit/time/script.js' && BY_HAND.test(code(read(f))); }));
}
// <script>: no date is built or parsed in it.
test.over('no script builds or parses a date by hand: new Date and Date.parse stand only in spirit/time', 0.4, function () { return FILES.filter(function (f) { return /\.js$/.test(f); }); }, function (f) { return byHand().indexOf(f) === -1; }, test.limit.quick);
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
