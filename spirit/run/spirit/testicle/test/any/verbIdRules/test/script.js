'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/verbIdRules/test/script.js
// THE VERB-ID RULES MODULE ON A TREE OF ITS OWN (goal/G49.58, box v44, 5c; Andy, 2026-12-08 21:13: "WHAT THE FUCK, AN APP ID IS A MOTHERFUCKING
// SPIRIT-PATH YOU FUCKING MORONS!"; the box: "an app id, a branch id and a type are spirit paths; a verb file never declares one as a 32-byte word; a
// general test asserts it; the grant and bundle-entry verbs and anything the test finds are fixed"). The module ../script.js hands out the usual
// { appliesTo, resource, own, forbids, checks } and says one test, 'no verb file declares an app id, a branch id or an api path as a 32-byte word',
// judging the verb file handed (none handed: every verb file of the tree). A verb file is a .json outside any test folder whose "request" names
// its arguments, each a type path (a trailing ? makes it optional). An argument NAMED app, branch or path is such an id, and its type must not be
// spirit/type/string/word/script.js. Planted in a scratch run.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/verbIdRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, value) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, JSON.stringify(value)); return rel; }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/verbIdRules/script.js'); } catch (e) { return null; } }

const WORD = 'spirit/type/string/word/script.js';
const PATHT = 'spirit/type/string/path/script.js';
const verb = function (request) { return { description: 'a verb', request: request, reply: {} }; };
const PATH_WORD = plant('spirit/zz/grant/add.json', verb({ key: 'spirit/type/string/IDNew/script.js', path: WORD }));
const BRANCH_WORD = plant('spirit/zz/sub/subscribe.json', verb({ branch: WORD, since: 'spirit/type/number/integer/script.js?' }));
const APP_WORD = plant('spirit/zz/app/open.json', verb({ app: WORD }));
const OPTIONAL_WORD = plant('spirit/zz/opt/open.json', verb({ app: WORD + '?' }));
const PATH_OK = plant('spirit/zz/ok/add.json', verb({ key: 'spirit/type/string/IDNew/script.js', path: PATHT }));
const BRANCH_OK = plant('spirit/zz/ok/subscribe.json', verb({ branch: PATHT, run: WORD + '?' }));
const OTHER_WORD = plant('spirit/zz/other/create.json', verb({ command: 'spirit/type/string/description/script.js', type: WORD + '?', name: WORD, owner: WORD }));
const NOT_A_VERB = plant('spirit/zz/data/rows.json', { path: WORD, branch: WORD });
const IN_TEST = plant('spirit/zz/ok/test/add.json', verb({ path: WORD }));

const TITLE = 'no verb file declares an app id, a branch id or an api path as a 32-byte word';
async function verdict(scriptPath) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; for (const f of l || []) { if ((await judge(f)) !== true) return false; } return true; } }); } };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const one = kept.filter(function (t) { return t.title === TITLE; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it says one test, under the title of the box', 0.4, function () {
  const RULE = module_();
  if (!RULE) return false;
  const titles = [];
  RULE.checks(PATH_WORD, { test: { limit: test.limit, run: function (t) { titles.push(t); }, over: function (t) { titles.push(t); } }, run: PLANT, spirit: SPIRIT, node: { node: null } });
  return (titles.length === 1 && titles[0] === TITLE) || false;
}, test.limit.quick);
test.run('a verb file whose path argument is a word is red', 0.4, async function () { return (await verdict(PATH_WORD)) === false; }, test.limit.quick);
test.run('a verb file whose branch argument is a word is red', 0.4, async function () { return (await verdict(BRANCH_WORD)) === false; }, test.limit.quick);
test.run('a verb file whose app argument is a word is red', 0.4, async function () { return (await verdict(APP_WORD)) === false; }, test.limit.quick);
test.run('an optional word (a trailing ?) is a word too: red', 0.4, async function () { return (await verdict(OPTIONAL_WORD)) === false; }, test.limit.quick);
test.run('a verb file whose path and branch are the path type is green, an optional word beside them too', 0.4, async function () {
  return ((await verdict(PATH_OK)) === true && (await verdict(BRANCH_OK)) === true) || false;
}, test.limit.quick);
test.run('a word named type, name, owner or command is green: only app, branch and path name an id', 0.4, async function () { return (await verdict(OTHER_WORD)) === true; }, test.limit.quick);
test.run('a json that is no verb file (no request) is green, whatever it holds', 0.4, async function () { return (await verdict(NOT_A_VERB)) === true; }, test.limit.quick);
test.run('a file in a test folder is not judged', 0.4, async function () { return (await verdict(IN_TEST)) === true; }, test.limit.quick);
test.run('handed no file it judges every verb file of the tree: red while one declares an id as a word', 0.4, async function () { return (await verdict('')) === false; }, test.limit.quick);
