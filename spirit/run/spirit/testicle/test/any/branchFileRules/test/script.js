'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/branchFileRules/test/script.js
// THE BRANCH FILE RULES MODULE ON A TREE OF ITS OWN (goal/G49.27; spec: ./script.md). The box: "Each module has its own test ... planting a
// tiny script breaking a rule and one keeping it, so a module that passes everything is red." ../script.js judges what
// is planted, its tests kept here and not reported, and the verdict of the rule's title is read. Its checks came from the
// one general rules module, the old general rules module (split into the rule modules with goal/G49.27), with the checks of its own test that judge them.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/branchFileRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/branchFileRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });

// A planted repository each side, <root>/<side>/, its run <root>/<side>/spirit/run: plant(side, rel, text) writes rel under
// that run, plantRepo(side, rel, text) under the repository.
function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(runOf(side), rel), text); }
function plantRepo(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
// What checks says for one path, kept and not reported; the verdict of one title, true, false, or null when it was not said.
async function verdict(side, scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

const KEEPS = plant('one', 'spirit/zzKeeps/script.js', '\'use strict\';\nmodule.exports = {};\n');
const BREAKS = plant('one', 'spirit/zzBreaks/script.js', '\'use strict\';\nconst S = require(\'../../script.js\');\nmodule.exports = S.cacheManager(\'zz\');\n');

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
const RULE_TITLE = 'it loads no branch file by the branch name, only by its full path';
test.run('a planted script that loads nothing by a branch name keeps the rule', 0.4, async function () {
  return (await verdict('one', KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted script that calls cacheManager with a branch name is red', 0.4, async function () {
  return (await verdict('one', BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);
// NO api.js AND NO data.js ANY MORE (goal/G49.41): the old branch shape is gone, and a file named so is red.
const OLD_TITLE = 'its file is no api.js and no data.js';
const OLD_API = plant('one', 'spirit/zzOld/api.js', '\'use strict\';\nmodule.exports = {};\n');
const OLD_DATA = plant('one', 'spirit/zzOld/data.js', '\'use strict\';\nmodule.exports = {};\n');
test.run('a planted api.js or data.js is red on the old branch file names; a script.js keeps it', 0.4, async function () {
  return ((await verdict('one', OLD_API, OLD_TITLE)) === false && (await verdict('one', OLD_DATA, OLD_TITLE)) === false && (await verdict('one', KEEPS, OLD_TITLE)) === true) || false;
}, test.limit.quick);
