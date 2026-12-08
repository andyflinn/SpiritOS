'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/cognitiveRules/test/script.js
// THE COGNITIVE RULES MODULE ON A TREE OF ITS OWN (goal/G49.58, box v16: Andy, 2026-12-08, "one general test, the documentation
// is up to date and true, that checks { staleDocumentation } in script.json and if staleDocumentation is empty or missing, or the
// file is missing, then it's green, otherwise red", "other cognitive assertions will receive their own field in script.json with
// a general test that checks that field"; and "a generic format ... two arguments: the field name in script.json, the test's
// description"). The module ../script.js hands out the usual { appliesTo, resource, own, forbids, checks } and a list `fields`,
// one { field, title } per cognitive assertion, its first entry staleDocumentation with the title the box names. checks says
// one test.run for each entry, under its title, and judges the script.json beside each script it is handed (none handed: every
// script.json of the tree). Planted in a scratch run: a script whose script.json holds a complaint, one whose field is empty,
// one with no test/script.json, one whose test/script.json holds other fields only, one with a script.json beside the script itself (not read), and a second field given to checks by the list.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/cognitiveRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

// The module is loaded inside each test, so one that does not exist yet is each test red and not a suite that never ran.
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/cognitiveRules/script.js'); } catch (e) { return null; } }

const TITLE = 'the documentation is up to date and true';
const FILLS = 'spirit/zz/fills/script.js';
const EMPTY = 'spirit/zz/empty/script.js';
const NONE = 'spirit/zz/none/script.js';
const OTHER = 'spirit/zz/other/script.js';
for (const rel of [FILLS, EMPTY, NONE, OTHER]) {
  plant(rel, "'use strict';\n");
  plant(rel.replace(/script\.js$/, 'test/script.md'), '# it\n');
}
plant('spirit/zz/fills/test/script.json', JSON.stringify({ staleDocumentation: 'script.md says it answers 3 rows; the code answers 5' }));
plant('spirit/zz/empty/test/script.json', JSON.stringify({ staleDocumentation: '' }));
plant('spirit/zz/other/test/script.json', JSON.stringify({ somethingElse: 'a complaint of another kind' }));
// The old place, beside the production script itself: not read (Andy, 2026-12-08 21:46: "i SAID a file test/script.json beside the existing motherfucking test/script.md").
const BESIDE = 'spirit/zz/beside/script.js';
plant(BESIDE, "'use strict';\n");
plant('spirit/zz/beside/script.json', JSON.stringify({ staleDocumentation: 'a complaint in the wrong place' }));
// A TREE WITH NO COMPLAINT FILED (testicle's own test.over: a files function that answers no list is a red, an empty list is green): a git repository with a script and its test/script.md and no test/script.json.
const CLEAN = path.join(PLANT, '..', '..', 'clean', 'spirit', 'run');
fs.mkdirSync(path.join(CLEAN, 'spirit', 'zz', 'clean', 'test'), { recursive: true });
fs.writeFileSync(path.join(CLEAN, 'spirit', 'zz', 'clean', 'script.js'), "'use strict';\n");
fs.writeFileSync(path.join(CLEAN, 'spirit', 'zz', 'clean', 'test', 'script.md'), '# it\n');
const GIT = { made: false };
try { execFileSync('git', ['init', '-q'], { cwd: CLEAN, stdio: 'ignore' }); execFileSync('git', ['add', '-A'], { cwd: CLEAN, stdio: 'ignore' }); } catch (e) { /* the clean tree test says so */ }
try { execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); execFileSync('git', ['add', '-A'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

// What checks says for one path (fields given, or the module's own), kept and not reported; the verdict of one title: true,
// false, or null when it was not said or the module is missing.
async function verdict(scriptPath, title, fields, runRoot) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { if ((await judge(f)) !== true) return false; } return true; } }); } };
  RULE.checks(scriptPath, { test: T, run: runRoot || PLANT, spirit: SPIRIT, node: { node: null } }, fields);
  // The test is registered as 'cognitive: ' + the list's title (Andy, 09:04: the description 'cognitive: the documentation is up to date and true').
  const one = kept.filter(function (t) { return t.title === 'cognitive: ' + title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids, checks and fields', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function' && Array.isArray(RULE.fields)) || false;
}, test.limit.quick);
test.run('its first field is staleDocumentation, with the title the box names', 0.4, function () {
  const RULE = module_();
  const first = RULE && RULE.fields && RULE.fields[0];
  return (!!first && first.field === 'staleDocumentation' && first.title === TITLE) || false;
}, test.limit.quick);
test.run('the planted run is a git tree', 0.2, function () {
  return GIT.made || false;
}, test.limit.quick);
test.run('a script whose test/script.json holds a complaint in staleDocumentation is red', 0.5, async function () {
  return (await verdict(FILLS, TITLE)) === false;
}, test.limit.quick);
test.run('a script whose staleDocumentation is empty is green', 0.5, async function () {
  return (await verdict(EMPTY, TITLE)) === true;
}, test.limit.quick);
test.run('a script.json beside the production script itself, not in its test folder, is not read: green', 0.5, async function () {
  return (await verdict(BESIDE, TITLE)) === true;
}, test.limit.quick);
test.run('a script with no test/script.json is green', 0.5, async function () {
  return (await verdict(NONE, TITLE)) === true;
}, test.limit.quick);
test.run('a script.json without the field is green', 0.5, async function () {
  return (await verdict(OTHER, TITLE)) === true;
}, test.limit.quick);
test.run('a script.json of another script does not make this script red', 0.5, async function () {
  return (await verdict(EMPTY, TITLE)) === true && (await verdict(FILLS, TITLE)) === false;
}, test.limit.quick);
test.run('with no script handed, one complaint anywhere in the tree is red', 0.5, async function () {
  return (await verdict('', TITLE)) === false;
}, test.limit.quick);
test.run('with no script handed and no complaint filed anywhere (no test/script.json tracked), the whole-tree check is green, not red: nothing is red until a complaint is filed', 0.5, async function () {
  return (await verdict('', TITLE, undefined, CLEAN)) === true;
}, test.limit.quick);
test.run('a second field in the list gets its own test, under its own title', 0.5, async function () {
  const fields = [{ field: 'staleDocumentation', title: TITLE }, { field: 'somethingElse', title: 'the other thing is true' }];
  return (await verdict(OTHER, 'the other thing is true', fields)) === false
    && (await verdict(OTHER, TITLE, fields)) === true
    && (await verdict(FILLS, 'the other thing is true', fields)) === true;
}, test.limit.quick);
