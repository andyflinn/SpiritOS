'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/verbNameRules/test/script';
const ROOT = tempFolder(ROUTE);
const PLANT = path.join(ROOT, 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, value) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, typeof value === 'string' ? value : JSON.stringify(value)); return rel; }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/verbNameRules/script.js'); } catch (e) { return null; } }

const WORD = 'spirit/type/string/word/script.js';
const ROUTE_T = 'spirit/type/string/route/script.js';
const verb = function (request) { return { description: 'a verb', request: request, reply: {} }; };
const GOOD = plant('spirit/zz/ok/run.all.json', verb({ id: WORD }));
const GOOD_PLAIN = plant('spirit/zz/ok/add.json', verb({ id: WORD }));
const CAPITAL = plant('spirit/zz/bad/runAll.json', verb({ id: WORD }));
const DASH = plant('spirit/zz/bad/bring-back.json', verb({ id: WORD }));
const SHOUT = plant('spirit/zz/bad/DEBUG.json', verb({ id: WORD }));
const DOTTED_CAPITAL = plant('spirit/zz/bad/runLimit.get.json', verb({ id: WORD }));
const DIGIT = plant('spirit/zz/bad/lab1.json', verb({ id: WORD }));
const NOT_A_VERB = plant('spirit/zz/data/someRows.json', { id: 'x' });
const IN_TEST = plant('spirit/zz/ok/test/runAll.json', verb({ id: WORD }));
const OWNER_WORD = plant('spirit/zz/own/get.json', verb({ owner: WORD, label: 'spirit/type/string/label/script.js' }));
const OWNER_OPTIONAL = plant('spirit/zz/own/search.json', verb({ owner: WORD + '?' }));
const OWNER_ROUTE = plant('spirit/zz/own/add.json', verb({ owner: ROUTE_T, label: 'spirit/type/string/label/script.js' }));
const OTHER_WORD = plant('spirit/zz/own/create.json', verb({ name: WORD, type: WORD + '?' }));

const NAMES = 'every verb file is named by a route: each step of its name, split at the dots, is a word, a to z';
const OWNER = 'no verb file types its owner argument as a word: an owner is a route';
const GONE = 'the verb name type is gone, its folder and every tracked file naming its path';
const kept = function (scriptPath, run) {
  const RULE = module_();
  if (!RULE) return null;
  const list = [];
  const T = { limit: test.limit, run: function (t, severity, body) { list.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { list.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; for (const f of l || []) { if ((await judge(f)) !== true) return false; } return true; } }); } };
  RULE.checks(scriptPath, { test: T, run: run || PLANT, spirit: SPIRIT, node: { node: null } });
  return list;
};
async function verdict(scriptPath, title, run) {
  const list = kept(scriptPath, run);
  const one = list && list.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('handed a verb file it says the names test and the owner test, and no other', 0.4, function () {
  const list = kept(GOOD);
  return (!!list && list.length === 2 && list[0].title === NAMES && list[1].title === OWNER) || false;
}, test.limit.quick);
test.run('handed no file it says a third test, that the verb name type is gone', 0.4, function () {
  const list = kept('');
  return (!!list && list.length === 3 && list[2].title === GONE) || false;
}, test.limit.quick);
test.run('a verb file named run.all or add is green for the names test', 0.4, async function () {
  return ((await verdict(GOOD, NAMES)) === true && (await verdict(GOOD_PLAIN, NAMES)) === true) || false;
}, test.limit.quick);
test.run('a verb file named runAll, with a capital, is red for the names test', 0.4, async function () { return (await verdict(CAPITAL, NAMES)) === false; }, test.limit.quick);
test.run('a verb file named bring-back, with a dash, is red for the names test', 0.4, async function () { return (await verdict(DASH, NAMES)) === false; }, test.limit.quick);
test.run('a verb file named DEBUG, in capitals, is red for the names test', 0.4, async function () { return (await verdict(SHOUT, NAMES)) === false; }, test.limit.quick);
test.run('a verb file named runLimit.get, a capital in one step, is red for the names test', 0.4, async function () { return (await verdict(DOTTED_CAPITAL, NAMES)) === false; }, test.limit.quick);
test.run('a verb file named lab1, with a digit, is red for the names test', 0.4, async function () { return (await verdict(DIGIT, NAMES)) === false; }, test.limit.quick);
test.run('a json that is no verb file, and a file in a test folder, are not judged by the names test', 0.4, async function () {
  return ((await verdict(NOT_A_VERB, NAMES)) === true && (await verdict(IN_TEST, NAMES)) === true) || false;
}, test.limit.quick);
test.run('handed no file the names test judges every verb file of the tree: red while one holds a capital', 0.4, async function () { return (await verdict('', NAMES)) === false; }, test.limit.quick);
test.run('an owner argument that is a word, optional or not, is red for the owner test', 0.4, async function () {
  return ((await verdict(OWNER_WORD, OWNER)) === false && (await verdict(OWNER_OPTIONAL, OWNER)) === false) || false;
}, test.limit.quick);
test.run('an owner argument that is a route is green for the owner test, and a word named name or type is not judged', 0.4, async function () {
  return ((await verdict(OWNER_ROUTE, OWNER)) === true && (await verdict(OTHER_WORD, OWNER)) === true) || false;
}, test.limit.quick);
test.run('the verb name type test is red while the folder of the type stands, and green on a planted tree without it', 0.4, async function () {
  const withType = plant('spirit/type/string/' + ['verb', 'Name'].join('') + '/script.js', "'use strict';\n");
  const red = await verdict('', GONE);
  fs.rmSync(path.join(PLANT, 'spirit', 'type'), { recursive: true, force: true });
  void withType;
  const green = await verdict('', GONE);
  return (red === false && green === true) || false;
}, test.limit.quick);
