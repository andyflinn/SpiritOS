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
const CAMEL_FOLDER = plant('spirit/zz/cognitiveJob/add.json', verb({ id: WORD }));
const DEEP_CAMEL = plant('spirit/zz/ok2/introSpector/deep/get.json', verb({ id: WORD }));
const OWNER_WORD = plant('spirit/zz/own/get.json', verb({ owner: WORD, label: 'spirit/type/string/label/script.js' }));
const OWNER_OPTIONAL = plant('spirit/zz/own/search.json', verb({ owner: WORD + '?' }));
const OWNER_ROUTE = plant('spirit/zz/own/add.json', verb({ owner: ROUTE_T, label: 'spirit/type/string/label/script.js' }));
const OTHER_WORD = plant('spirit/zz/own/create.json', verb({ name: WORD, type: WORD + '?' }));

const FOLDERS = 'every folder on the way down to a verb file is a word, a to z';
const HOLDERS = 'every app folder and every job folder is a word, a to z';
const NAMES = 'every verb file is named by a route: each step of its name, split at the dots, is a word, a to z';
const OWNER = 'no verb file types its owner argument as a word: an owner is a route';
const GONE = 'the verb name type is gone, its folder and every tracked file naming its path';
const LISTED = 'every verb a verbs list of a script names is a verb file of exactly that spelling, capitals included';
const BRANCHES = 'every branch is reached by folders that are words, from spirit down to and including the branch folder';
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
test.run('handed a verb file it says the names test, the folders test and the owner test, and no other', 0.4, function () {
  const list = kept(GOOD);
  return (!!list && list.length === 3 && list[0].title === NAMES && list[1].title === FOLDERS && list[2].title === OWNER) || false;
}, test.limit.quick);
test.run('handed no file it says the holders test and the gone test too', 0.4, function () {
  const list = kept('');
  return (!!list && list.length === 7 && list[2].title === HOLDERS && list[4].title === BRANCHES && list[5].title === LISTED && list[6].title === GONE) || false;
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
test.run('a verb file under a folder with a capital, at any depth, is red for the folders test; a folder of words is green', 0.4, async function () {
  return ((await verdict(CAMEL_FOLDER, FOLDERS)) === false && (await verdict(DEEP_CAMEL, FOLDERS)) === false && (await verdict(GOOD, FOLDERS)) === true && (await verdict(GOOD_PLAIN, FOLDERS)) === true) || false;
}, test.limit.quick);
test.run('handed no file the folders test judges every verb file of the tree: red while one sits under a folder that is no word', 0.4, async function () { return (await verdict('', FOLDERS)) === false; }, test.limit.quick);
const APPS = path.join(ROOT, 'apps', 'spirit', 'run');
function plantApp(root, rel) { const at = path.join(root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, "'use strict';\n"); }
const holdersVerdict = async function (root) {
  const RULE = module_();
  if (!RULE) return null;
  const list = [];
  const T = { limit: test.limit, run: function (t, severity, body) { list.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { list.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; for (const f of l || []) { if ((await judge(f)) !== true) return false; } return true; } }); } };
  RULE.checks('', { test: T, run: root, spirit: SPIRIT, node: { node: null } });
  const one = list.filter(function (t) { return t.title === HOLDERS; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
};
const GOODAPPS = path.join(ROOT, 'goodapps', 'spirit', 'run');
const BADAPP = path.join(ROOT, 'badapp', 'spirit', 'run');
const BADJOB = path.join(ROOT, 'badjob', 'spirit', 'run');
const TESTDIR = path.join(ROOT, 'testdir', 'spirit', 'run');
plantApp(GOODAPPS, 'spirit/app/desk/script.js'); plantApp(GOODAPPS, 'spirit/app/testicle/job/publishdata/script.js'); plantApp(GOODAPPS, 'spirit/app/desk/clientSide/script.js');
plantApp(BADAPP, 'spirit/app/introSpector/script.js'); plantApp(BADAPP, 'spirit/app/desk/script.js');
plantApp(BADJOB, 'spirit/app/testicle/job/joinStepsJob/script.js'); plantApp(BADJOB, 'spirit/app/desk/script.js');
plantApp(TESTDIR, 'spirit/app/desk/script.js'); plantApp(TESTDIR, 'spirit/app/desk/test/scratchPad/script.js'); plantApp(TESTDIR, 'spirit/app/desk/state/oldJob/script.js');
test.run('apps and jobs in words, with a folder below an app that is no word, are green for the holders test', 0.4, async function () { return (await holdersVerdict(GOODAPPS)) === true; }, test.limit.quick);
test.run('an app folder with a capital is red for the holders test', 0.4, async function () { return (await holdersVerdict(BADAPP)) === false; }, test.limit.quick);
test.run('a job folder with a capital, below any app, is red for the holders test', 0.4, async function () { return (await holdersVerdict(BADJOB)) === false; }, test.limit.quick);
test.run('a test folder and a state folder are not judged by the holders test', 0.4, async function () { return (await holdersVerdict(TESTDIR)) === true; }, test.limit.quick);
const listRoot = function (side) { return path.join(ROOT, side, 'spirit', 'run'); };
const putList = function (side, names, files) {
  const dir = path.join(listRoot(side), 'spirit', 'zz', 'verbs');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = {\n  verbs: [" + names.map(function (n) { return "'" + n + "'"; }).join(', ') + '],\n};\n');
  files.forEach(function (n) { fs.writeFileSync(path.join(dir, n + '.json'), JSON.stringify(verb({ id: WORD }))); });
};
putList('listGood', ['debug', 'listener'], ['debug', 'listener']);
putList('listCase', ['DEBUG', 'listener'], ['debug', 'listener']);
putList('listMissing', ['debug', 'remote'], ['debug']);
putList('listCaseFile', ['debug'], ['DEBUG']);
const listVerdict = async function (side) { return verdict('', LISTED, listRoot(side)); };
test.run('a verbs list whose every name is a verb file of that exact spelling is green for the spelling test', 0.4, async function () { return (await listVerdict('listGood')) === true; }, test.limit.quick);
test.run('a verbs list naming DEBUG while the file is debug.json is red for the spelling test, a case slip', 0.4, async function () { return (await listVerdict('listCase')) === false; }, test.limit.quick);
test.run('a verbs list naming a verb with no file is red for the spelling test', 0.4, async function () { return (await listVerdict('listMissing')) === false; }, test.limit.quick);
test.run('a verbs list naming debug while the file is DEBUG.json is red for the spelling test', 0.4, async function () { return (await listVerdict('listCaseFile')) === false; }, test.limit.quick);
test.run('on the real tree the spelling test is green: every verbs list names verb files of exactly that spelling', 0.4, async function () { return (await verdict('', LISTED, path.resolve(__dirname, '..', '..', '..', '..', '..', '..'))) === true; }, test.limit.quick);
const putBranch = function (side, rel, withClient) {
  const dir = path.join(ROOT, side, 'spirit', 'run', ...rel.split('/'));
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\n");
  if (withClient !== false) fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\n");
};
const branchRoot = function (side) { return path.join(ROOT, side, 'spirit', 'run'); };
putBranch('brGood', 'spirit/app/desk'); putBranch('brGood', 'spirit/fs'); putBranch('brGood', 'spirit/app/desk/clientSide/deep', false);
putBranch('brBranchCamel', 'spirit/app/cognitiveJob'); putBranch('brBranchCamel', 'spirit/fs');
putBranch('brMiddleCamel', 'spirit/zzMiddle/leaf'); putBranch('brMiddleCamel', 'spirit/fs');
putBranch('brNoClient', 'spirit/app/camelCase', false); putBranch('brNoClient', 'spirit/fs');
putBranch('brInside', 'spirit/app/desk'); fs.mkdirSync(path.join(branchRoot('brInside'), 'spirit', 'app', 'desk', 'clientSide'), { recursive: true }); fs.writeFileSync(path.join(branchRoot('brInside'), 'spirit', 'app', 'desk', 'clientSide', 'script.js'), "'use strict';\n");
const branchVerdict = async function (side) { return verdict('', BRANCHES, branchRoot(side)); };
test.run('branches reached by folders that are words, a folder below a branch with a capital left alone, are green for the branches test', 0.4, async function () { return (await branchVerdict('brGood')) === true && (await branchVerdict('brInside')) === true; }, test.limit.quick);
test.run('a branch folder with a capital, reached through folders of words, is red for the branches test', 0.4, async function () { return (await branchVerdict('brBranchCamel')) === false; }, test.limit.quick);
test.run('a folder with a capital on the way down to a branch is red for the branches test', 0.4, async function () { return (await branchVerdict('brMiddleCamel')) === false; }, test.limit.quick);
test.run('a folder with a script.js and no client script is no branch and is not judged by the branches test', 0.4, async function () { return (await branchVerdict('brNoClient')) === true; }, test.limit.quick);
test.run('on the real tree every branch is reached by folders that are words', 0.4, async function () { return (await verdict('', BRANCHES, path.resolve(__dirname, '..', '..', '..', '..', '..', '..'))) === true; }, test.limit.quick);
putBranch('brDeep', 'spirit/app/testicle/job/joinStepsJob'); putBranch('brDeep', 'spirit/fs');
putBranch('brDeepGood', 'spirit/app/testicle/job/joinsteps'); putBranch('brDeepGood', 'spirit/fs');
test.run('a branch folder with a capital deep down a job folder is red for the branches test, the same in lower case is green', 0.4, async function () { return (await branchVerdict('brDeep')) === false && (await branchVerdict('brDeepGood')) === true; }, test.limit.quick);
