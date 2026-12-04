'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/searchFileRules/test/script.js
// THE SEARCH FILE RULES MODULE ON A TREE OF ITS OWN (goal/G49.27; spec: ./script.md). The box: "Each module has its own test ... planting a
// tiny script breaking a rule and one keeping it, so a module that passes everything is red." ../script.js judges what
// is planted, its tests kept here and not reported, and the verdict of the rule's title is read. Its checks came from the
// one general rules module, the old general rules module (split into the rule modules with goal/G49.27), with the checks of its own test that judge them.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/searchFileRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/searchFileRules/test/script';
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
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

const KEEPS = plant('one', 'spirit/zzKeeps/list.js', '\'use strict\';\nmodule.exports = {};\n');
const BREAKS = plant('one', 'spirit/zzBreaks/' + 'list' + 'Element.js', '\'use strict\';\nmodule.exports = {};\n');

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
const RULE_TITLE = 'its file is named by its word, never by an old search part name';
test.run('a planted list.js keeps the rule', 0.4, async function () {
  return (await verdict('one', KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted script with an old search part name is red', 0.4, async function () {
  return (await verdict('one', BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);

// EVERY FORM, AS A FOLDER TOO (goal/G49.41; Andy: "assert in the test that it won't happend again", "\"tile\" is optional, but when
// used it can't be tileElement...."): a script is <name>/script.js, so its old name is its folder's. The old names built from
// their parts, as the rule's own are.
const OLD = function (a, b) { return a + b; };
const FOLDER_TITLE = 'no folder on its path is named by an old part name';
const TREE_TITLE = 'no folder or file under spirit/ is named by an old part name';
const CODE_TITLE = 'its code names no old search part name';
const IN_ROW = plant('two', 'spirit/zzTable/zzJob/' + OLD('element', 'Row') + '/script.js', '\'use strict\';\nmodule.exports = {};\n');
const IN_TABLE = plant('two', 'spirit/zzTable/' + OLD('table', 'Element') + '/script.js', '\'use strict\';\nmodule.exports = {};\n');
const IN_TILE = plant('two', 'spirit/zzSearch/' + OLD('tile', 'Element') + '/script.js', '\'use strict\';\nmodule.exports = {};\n');
const TILE = plant('two', 'spirit/zzSearch/tile/script.js', '\'use strict\';\nmodule.exports = {};\n');
const NAMES_ONE = plant('two', 'spirit/zzSearch/row/script.js', '\'use strict\';\nrequire(\'./' + OLD('element', 'Table') + '/script.js\');\n');
test.run('a script in a folder elementRow, or tableElement, or tileElement is red', 0.6, async function () {
  return ((await verdict('two', IN_ROW, FOLDER_TITLE)) === false && (await verdict('two', IN_TABLE, FOLDER_TITLE)) === false &&
    (await verdict('two', IN_TILE, FOLDER_TITLE)) === false) || false;
}, test.limit.quick);
test.run('a script in a folder tile keeps it: a tile is allowed, by its word', 0.4, async function () {
  return (await verdict('two', TILE, FOLDER_TITLE)) === true;
}, test.limit.quick);
test.run('code naming elementTable is red', 0.4, async function () {
  return (await verdict('two', NAMES_ONE, CODE_TITLE)) === false;
}, test.limit.quick);
// The whole tree, given no file, read from git: a planted repository with one tracked file keeping the rule, and one with a
// folder named so.
const gitRepo = function (side, rel) {
  plant(side, rel, '\'use strict\';\nmodule.exports = {};\n');
  const cp = require('child_process');
  const at = path.join(ROOT, side);
  cp.execFileSync('git', ['init', '-q'], { cwd: at });
  cp.execFileSync('git', ['add', '--', 'spirit/run/' + rel], { cwd: at });
};
gitRepo('treeKeeps', 'spirit/zzSearch/row/script.js');
gitRepo('treeBreaks', 'spirit/zzSearch/' + OLD('row', 'Element') + '/script.js');
test.run('given no file, a tree with a folder rowElement is red, and one without keeps it', 0.6, async function () {
  return ((await verdict('treeBreaks', '', TREE_TITLE)) === false && (await verdict('treeKeeps', '', TREE_TITLE)) === true) || false;
}, test.limit.quick);
