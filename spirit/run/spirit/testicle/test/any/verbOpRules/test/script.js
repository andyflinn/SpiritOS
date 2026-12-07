'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/verbOpRules/test/script.js
// THE VERB OP RULES MODULE ON A TREE OF ITS OWN (goal/G49.49; spec: ./script.md). Two branches are planted in a scratch run
// made a git tree (the module reads the verb files from git), one whose verb takes no op and one whose verb does; ../script.js
// judges each, its tests kept here and not reported, and the verdict of the rule's title is read.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/verbOpRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/verbOpRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const KEEPS = 'spirit/zz/keeps/script.js';
const BREAKS = 'spirit/zz/breaks/script.js';
plant(KEEPS, "module.exports = { verbs: ['add'] };\n");
plant('spirit/zz/keeps/add.json', '{ "request": { "id": "x", "options": "x" } }\n');
plant(BREAKS, "module.exports = { verbs: ['table'] };\n");
plant('spirit/zz/breaks/table.json', '{ "request": { "op": "x", "id": "x?" } }\n');
const SETS = 'spirit/zz/sets/script.js';
plant(SETS, "module.exports = { verbs: ['flag'] };\n");
plant('spirit/zz/sets/flag.json', '{ "request": { "on": "x?" }, "reply": { "on": "x" } }\n');
const GIT = { made: false };
try { execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); execFileSync('git', ['add', '-A'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

// What checks says for one path, kept and not reported; the verdict of one title, true, false, or null when it was not said.
const ONE = 'none of its verbs takes an op: each action is a verb of its own';
const ONE2 = 'none of its verbs gets and sets in one: a read verb and a set verb are two';
const TREE2 = 'no verb gets and sets in one: a whole-optional request its reply echoes is a read verb and a set verb';
const TREE = 'no verb takes an op: each action is a verb of its own, with its own verb file';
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
test.run('a planted branch whose verb takes no op keeps the rule', 0.4, async function () {
  return (await verdict(KEEPS, ONE)) === true;
}, test.limit.quick);
test.run('a planted branch whose verb takes an op is red', 0.4, async function () {
  return (await verdict(BREAKS, ONE)) === false;
}, test.limit.quick);
test.run('the verb file itself is judged the same', 0.4, async function () {
  return ((await verdict('spirit/zz/breaks/table.json', ONE)) === false && (await verdict('spirit/zz/keeps/add.json', ONE)) === true) || false;
}, test.limit.quick);
test.run('a script with no verb file beside it is told nothing', 0.4, async function () {
  plant('spirit/zz/none/script.js', "module.exports = {};\n");
  return (await verdict('spirit/zz/none/script.js', ONE)) === null;
}, test.limit.quick);
test.run('judging the tree, one verb with an op turns it red', 0.4, async function () {
  return (await verdict('', TREE)) === false;
}, test.limit.quick);
test.run('judging the tree with no verb taking an op, it is green', 0.4, async function () {
  plant('spirit/zz/breaks/table.json', '{ "request": { "id": "x?" } }\n');
  return (await verdict('', TREE)) === true;
}, test.limit.quick);
test.run('a planted verb that reads when given nothing and sets when given a field is red', 0.4, async function () {
  return (await verdict(SETS, ONE2)) === false && (await verdict(KEEPS, ONE2)) === true;
}, test.limit.quick);
test.run('a verb with one required field, or a reply that echoes none, is not taken for get and set', 0.4, async function () {
  plant('spirit/zz/sets/flag.json', '{ "request": { "on": "x?", "id": "x" }, "reply": { "on": "x" } }\n');
  const required = await verdict('spirit/zz/sets/flag.json', ONE2);
  plant('spirit/zz/sets/flag.json', '{ "request": { "on": "x?" }, "reply": { "ok": "x" } }\n');
  return required === true && (await verdict('spirit/zz/sets/flag.json', ONE2)) === true;
}, test.limit.quick);
test.run('judging the tree, a get-and-set verb turns the tree red', 0.4, async function () {
  plant('spirit/zz/sets/flag.json', '{ "request": { "on": "x?" }, "reply": { "on": "x" } }\n');
  return (await verdict('', TREE2)) === false;
}, test.limit.quick);
