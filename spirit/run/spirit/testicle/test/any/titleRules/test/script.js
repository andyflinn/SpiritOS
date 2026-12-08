'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/titleRules/test/script.js
// THE TITLE RULES MODULE ON A TREE OF ITS OWN (goal/G49.27, step 2a; spec: ./script.md). The box: "Each module has its own
// test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red." Two suites
// are planted in a scratch run made a git tree (the module reads its suites from git), one whose titles are plain strings
// and one with a title built at run time; ../script.js judges each, its tests kept here and not reported, and the verdict
// of the rule's title is read.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/titleRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/titleRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const KEEPS = 'spirit/zz/keeps/test/script.js';
const BREAKS = 'spirit/zz/breaks/test/script.js';
plant(KEEPS, "test.run('the row is drawn', 0.4, function () { return true; }, test.limit.quick);\n");
plant(BREAKS, "test.run('found ' + n + ' rows', 0.4, function () { return true; }, test.limit.quick);\n");
// A RULE MODULE THAT HANDS OUT A LIST OF { field, title } (goal/G49.58, box v16: the generic cognitive test, "two arguments: the field
// name in script.json, the test's description"): its one test.run names its title from the list, 'cognitive: ' + the entry's
// title, which no literal can say. That one form keeps the rule in a module handing out a list called fields; any other built
// title there, and the same form in a module with no such list, stays red.
const FIELDS_KEEPS = 'spirit/testicle/test/any/zzFieldsKeeps/script.js';
const FIELDS_BREAKS = 'spirit/testicle/test/any/zzFieldsBreaks/script.js';
const NO_LIST = 'spirit/testicle/test/any/zzNoList/script.js';
const FIELDS_LIST = "const fields = [{ field: 'staleDocumentation', title: 'the documentation is up to date and true' }];\n";
plant(FIELDS_KEEPS, FIELDS_LIST + "function checks(p, tools) { fields.forEach(function (e) { tools.test.run('cognitive: ' + e.title, 0.5, function () { return true; }, tools.test.limit.quick); }); }\nmodule.exports = { fields: fields, checks: checks };\n");
plant(FIELDS_BREAKS, FIELDS_LIST + "function checks(p, tools) { fields.forEach(function (e) { tools.test.run('found ' + fields.length + ' fields', 0.5, function () { return true; }, tools.test.limit.quick); }); }\nmodule.exports = { fields: fields, checks: checks };\n");
plant(NO_LIST, FIELDS_LIST + "function checks(p, tools) { fields.forEach(function (e) { tools.test.run('cognitive: ' + e.title, 0.5, function () { return true; }, tools.test.limit.quick); }); }\nmodule.exports = { checks: checks };\n");
const GIT = { made: false };
try { execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

// What checks says for one path, kept and not reported; the verdict of one title, true, false, or null when it was not said.
const RULE_TITLE = 'every title is one plain string, nothing built into it';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted run is a git tree', 0.2, function () {
  return GIT.made || false;
}, test.limit.quick);
test.run('a planted suite whose titles are plain strings keeps the rule', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted suite with a title built at run time is red', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('a module handing out a fields list may name its title from the list as cognitive: and the entry\'s title', 0.4, async function () {
  return (await verdict(FIELDS_KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a module handing out a fields list that builds any other title is red', 0.4, async function () {
  return (await verdict(FIELDS_BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('the same title form in a module with no fields list is red', 0.4, async function () {
  return (await verdict(NO_LIST, RULE_TITLE)) === false;
}, test.limit.quick);
