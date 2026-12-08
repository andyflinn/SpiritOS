'use strict';
// spirit/run/spirit/testicle/test/any/cognitiveRules/script.js
// A RULE MODULE OF THE GENERAL TEST: A COGNITIVE COMPLAINT FILED AGAINST A SCRIPT MAKES IT RED (goal/G49.58; Andy, 2026-12-08: "i prefer
// a script.json so sit next to a script.md and it (test) script.js, where a cognitive batch job can file a complaint that one general
// test "the documentation is up to date and true" that checks { "staleDocumentation":"" } in script.json and if staleDocumentation is
// empty or missing, or the file is missing, then it's green, otherwise red", "other cognitive assertions will receive their own field
// in script.json with a general test that checks that field", and "ever type of complain has only two arguments: 1) the field name in
// script.json 2) the test description"). Its runner is spirit/testicle/run/none/script.js; its own test ./test/script.js; spec ./test/script.md.
// A rule module hands out { appliesTo, resource, own, forbids, checks } (spirit/testicle/test/any/oldNameRules/script.js says each).
//
// THE LIST `fields` IS THE WHOLE OF IT: one { field, title } for each kind of complaint, the name of the field in script.json and the
// words of the test. A new kind of cognitive assertion is one more entry here, and nothing else. The test is registered as
// "cognitive: " + title, as Andy wrote it.
//
// WHAT IT JUDGES. Given a script, its test/script.json (beside test/script.md and the test script.js, Andy 21:46): green when the file is not there, holds no such field, or the field is
// empty; red, showing the complaint, when the field holds one. Given no script, every script.json the repository tracks, one row under
// each script that holds a complaint. It reads files and nothing else (no node, no browser): a complaint is filed by a batch job and
// cleared by whoever corrects the script or its documentation. NOTHING IS RED UNTIL A COMPLAINT IS FILED.
const SPIRIT = require('../../../../script.js');

// One entry for each kind of cognitive complaint.
const fields = [
  { field: 'staleDocumentation', title: 'the documentation is up to date and true' },
];

function appliesTo(scriptPath) {
  // Every script: its test/script.json is judged; given none, every script.json of the tree.
  return true;
}

// The complaint a script.json holds in a field, '' when the file is not there, holds no such field, or the field is empty.
function complaintOf(file, field) {
  const fs = require('fs');
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { return ''; }
  let value = null;
  try { value = JSON.parse(text); } catch (e) { return ''; }
  if (!value || typeof value !== 'object') return '';
  const said = value[field];
  return typeof said === 'string' ? said.trim() : '';
}

// The test/script.json of a script, by the script's path in the run (Andy 21:46: beside test/script.md and the test script.js).
function jsonBeside(RUN, scriptRel) {
  const path = require('path');
  return path.join(RUN, path.dirname(String(scriptRel)), 'test', 'script.json');
}

// checks(scriptPath, tools, list): tools { test, run, spirit }; scriptPath '' judges the whole tree; list is the fields to check
// (the module's own by default).
function checks(scriptPath, tools, list) {
  const test = tools.test;
  const RUN = tools.run;
  const asked = Array.isArray(list) ? list : fields;
  asked.forEach(function (entry) {
    if (String(scriptPath || '')) {
      test.run('cognitive: ' + entry.title, 0.5, function () { return complaintOf(jsonBeside(RUN, scriptPath), entry.field) === ''; }, test.limit.quick);
      return;
    }
    // THE WHOLE TREE: each test/script.json, tracked or not yet (a job files its complaint before anyone commits it; goal/G49.58), judged as the script beside it (its script.js is the row's script).
    const scripts = function () {
      // Asked of git from the run folder, so each path is the run's own (the path testicle keys a row by).
      let out = '';
      try { out = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', '*/test/script.json'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { return null; }
      const list2 = out.split('\n').filter(Boolean).map(function (f) { return f.replace(/test\/script\.json$/, 'script.js'); });
      return list2;
    };
    test.over('cognitive: ' + entry.title, 0.5, scripts, function (rel) { return complaintOf(jsonBeside(RUN, rel), entry.field) === ''; }, test.limit.slow,
      { why: 'it reads every tracked script.json of the repository' });
  });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, fields: fields };
