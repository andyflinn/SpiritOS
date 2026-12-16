'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/verbOpRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/verbOpRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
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

const ONE = 'none of its verbs takes an op: each action is a verb of its own';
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
test.run('a planted verb that reads when given nothing and sets when given a field is not judged: no get-and-set title is said, and the op check keeps it', 0.4, async function () {
  const oneTitle = 'none of its verbs gets and sets in one: a read verb and a set verb are two';
  const treeTitle = 'no verb gets and sets in one: a whole-optional request its reply echoes is a read verb and a set verb';
  return (await verdict(SETS, oneTitle)) === null && (await verdict('', treeTitle)) === null && (await verdict(SETS, ONE)) === true;
}, test.limit.quick);

test.run('in a batch it asks git for the tree once, however many scripts it judges; outside a batch it asks again for every script', 0.2, async function () {
  const cp = require('child_process');
  const was = cp.execFileSync;
  const S = require(require('path').join(__dirname, '../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/any/verbOpRules/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../..', 'script.js')), '..', '..');
  const TWO = ['spirit/app/desk/element/deskDetails/script.js', 'spirit/app/file/element/script.js'];
  let asked = 0;
  cp.execFileSync = function (cmd) { if (cmd === 'git') asked += 1; return was.apply(this, arguments); };
  const judge = async function (batch) {
    const tools = { run: RUN_AT, spirit: S, node: { node: null }, batch: batch, forbids: {} };
    for (const one of TWO) {
      const bodies = [];
      tools.test = { limit: test.limit, run: function (t, sev, body) { bodies.push(body); }, over: function (t, sev, files, judgeOne) { bodies.push(async function () { const l = typeof files === 'function' ? await files() : files; if (Array.isArray(l)) for (const f of l.slice(0, 3)) await judgeOne(f); }); }, hold: function () {}, release: function () {}, after: function () {}, forScript: function (s, fn) { fn(); } };
      try { RULE.checks(one, tools); } catch (e) {  }
      for (const b of bodies) { try { await b(); } catch (e) {  } }
    }
  };
  try {
    asked = 0; await judge(true); const inBatch = asked;
    asked = 0; await judge(false); const outside = asked;
    return (inBatch > 0 && outside === inBatch * 2) || false;
  } finally { cp.execFileSync = was; }
}, test.limit.slow, { why: 'it judges two scripts of the checkout four times, reading the tree' });
