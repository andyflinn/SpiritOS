'use strict';
// spirit/run/spirit/testicle/test/any/dateMigrationRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.59, box v21, "dates, everywhere"; Andy, 2026-12-09: "dates are always stored as UTC integer, and always
// painted as local time, and generated as utc string when in docs like the ones in publishData", "we clean up dates everywhere, at the end of THIS item").
// RULE (5): once every node runs the new times, the migration and the data rescue are gone. Andy, 2026-12-09 13:08: "lets take out the migration and data-rescue.
// go!" (after 12:57: "once all our nodes are migrated, we remove migration and data rescue"). No script of the tree, its tests too, names the migration, the
// helper that read old texts, or the copy it kept.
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
// The run's spirit/ scripts, tests included: no vendored folder, no state, no temp. The names are built from parts so this module does not name them itself.
const SKIP_DIRS = ['node_modules', 'state', 'temp', '.git'];
function walk(dir, rel, out) {
  let names = [];
  try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
  names.forEach(function (d) {
    const r = rel + '/' + d.name;
    if (d.isDirectory()) { if (SKIP_DIRS.indexOf(d.name) === -1 && !VENDORED.holds(r)) walk(path.join(dir, d.name), r, out); } else out.push(r);
  });
  return out;
}
const FILES = walk(path.join(RUN, 'spirit'), 'spirit', []).filter(function (f) { return /\.js$/.test(f); });
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } };
// The code without its comments, kept line for line.
function code(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); }).replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
}
// THE ONE MIGRATION LEFT, UNTIL ITS STEP (box v24, THE RELAY UPDATE, step 8; cw 14:02): the traffic table's migration of nodeStore, and the time helper it reads old texts with, stand until every node and
// relay is ticked on the new tag; then this list is emptied and the rule judges the whole tree again.
const LEFT_UNTIL_STEP_8 = ['spirit/nodeStore/', 'spirit/time/'];
const allowed = function (f) { return LEFT_UNTIL_STEP_8.some(function (p) { return f.indexOf(p) === 0; }); };
const GONE = new RegExp(['migrate' + 'Times', 'from' + 'Texts', 'before' + '-dates'].join('|'));
test.run('there are scripts to judge', 0.2, function () { return FILES.length > 0 || false; }, test.limit.quick);
// <script>: no migration of times, no helper that reads old texts, no copy kept before the dates.
test.over('no script names the migration of times, its helper of old texts, or its copy', 0.4, function () { return FILES.length ? FILES : null; }, function (f) { return allowed(f) || !GONE.test(code(read(f))); }, test.limit.quick);
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
