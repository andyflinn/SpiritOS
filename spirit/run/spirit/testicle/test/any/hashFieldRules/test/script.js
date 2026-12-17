'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/hashFieldRules/test/script';
const ROOT = tempFolder(ROUTE);
const PLANT = path.join(ROOT, 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, value) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, typeof value === 'string' ? value : JSON.stringify(value)); return rel; }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/hashFieldRules/script.js'); } catch (e) { return null; } }

const HEX = 'spirit/type/string/hex/script.js';
const WORD = 'spirit/type/string/word/script.js';
const CONTENT = 'spirit/type/string/fileContent/script.js';
const LABEL = 'spirit/type/string/label/script.js';
const verb = function (request, reply) { return { description: 'a verb', request: request || {}, reply: reply || {} }; };
const typeFile = function (members) { return "'use strict';\nmodule.exports = { members: " + JSON.stringify(members) + ' };\n'; };

const REQ_HEX = plant('spirit/zz/ok/a.json', verb({ testHash: HEX + '?', label: LABEL }));
const REP_HEX = plant('spirit/zz/ok/b.json', verb({}, { hash: HEX, suiteHash: HEX }));
const REQ_WORD = plant('spirit/zz/bad/c.json', verb({ testHash: WORD + '?' }));
const REP_CONTENT = plant('spirit/zz/bad/d.json', verb({}, { hash: CONTENT, label: LABEL }));
const REP_SECOND = plant('spirit/zz/bad/e.json', verb({}, { hash: HEX, suiteHash: CONTENT }));
const UPPER = plant('spirit/zz/bad/f.json', verb({ HASH: WORD }));
const NO_HASH = plant('spirit/zz/data/g.json', verb({ label: LABEL }));
const NOT_VERB = plant('spirit/zz/data/rows.json', { hash: 'x' });
const IN_TEST = plant('spirit/zz/bad/test/h.json', verb({ hash: CONTENT }));
const TYPE_HEX = plant('spirit/type/object/ok/script.js', typeFile({ job: LABEL, hash: HEX }));
const TYPE_CONTENT = plant('spirit/type/object/bad/script.js', typeFile({ hash: CONTENT }));
const TYPE_CASE = plant('spirit/zz/type/string/bad/script.js', typeFile({ sealedHash: WORD }));
const TYPE_NONE = plant('spirit/type/object/plain/script.js', typeFile({ job: LABEL }));
const BY_TYPE_HEX = plant('spirit/zz/ok/i.json', verb('spirit/type/object/ok/script.js', 'spirit/type/object/plain/script.js'));
const BY_TYPE_CONTENT = plant('spirit/zz/bad/j.json', verb('spirit/type/object/ok/script.js', 'spirit/type/object/bad/script.js?'));

const VERBS = 'every hash field of a verb file, request or reply, is typed spirit.type.string.hex';
const TYPES = 'every hash member of a type is typed spirit.type.string.hex';
const run = function (scriptPath, root) {
  const RULE = module_();
  if (!RULE) return null;
  const list = [];
  const T = { limit: test.limit, run: function (t, severity, body) { list.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { list.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!l || !l.length) return null; for (const f of l) { if ((await judge(f)) !== true) return false; } return true; } }); } };
  RULE.checks(scriptPath, { test: T, run: root || PLANT, spirit: SPIRIT, node: { node: null } });
  return list;
};
async function verdict(scriptPath, title, root) {
  const list = run(scriptPath, root);
  const one = list && list.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return await one.body(); } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it says the verbs test and the types test, and no other', 0.4, function () {
  const list = run(REQ_HEX);
  return (!!list && list.length === 2 && list[0].title === VERBS && list[1].title === TYPES) || false;
}, test.limit.quick);
test.run('a hash field typed hex, optional or not, request or reply, is green for the verbs test', 0.4, async function () {
  return ((await verdict(REQ_HEX, VERBS)) === true && (await verdict(REP_HEX, VERBS)) === true) || false;
}, test.limit.quick);
test.run('a hash field typed word, in a request, is red for the verbs test', 0.4, async function () { return (await verdict(REQ_WORD, VERBS)) === false; }, test.limit.quick);
test.run('a hash field typed fileContent, in a reply, is red for the verbs test', 0.4, async function () { return (await verdict(REP_CONTENT, VERBS)) === false; }, test.limit.quick);
test.run('one hash field typed hex does not excuse a second typed otherwise in the same verb', 0.4, async function () { return (await verdict(REP_SECOND, VERBS)) === false; }, test.limit.quick);
test.run('a field whose name holds hash in any case is a hash field: HASH typed word is red for the verbs test', 0.4, async function () { return (await verdict(UPPER, VERBS)) === false; }, test.limit.quick);
test.run('a verb with no hash field, a json that is no verb file and a file in a test folder are not judged by the verbs test: no row, no verdict', 0.4, async function () {
  return ((await verdict(NO_HASH, VERBS)) === null && (await verdict(NOT_VERB, VERBS)) === null && (await verdict(IN_TEST, VERBS)) === null) || false;
}, test.limit.quick);
test.run('a hash member of a type typed hex is green for the types test', 0.4, async function () { return (await verdict(TYPE_HEX, TYPES)) === true; }, test.limit.quick);
test.run('a hash member of a type typed fileContent, or typed word under any folder named type, is red for the types test', 0.4, async function () {
  return ((await verdict(TYPE_CONTENT, TYPES)) === false && (await verdict(TYPE_CASE, TYPES)) === false) || false;
}, test.limit.quick);
test.run('a type with no hash member is not judged by the types test', 0.4, async function () { return (await verdict(TYPE_NONE, TYPES)) !== false; }, test.limit.quick);
test.run('handed no file the verbs test judges every verb file of the planted tree: red while one hash field is no hex', 0.4, async function () { return (await verdict('', VERBS)) === false; }, test.limit.quick);
test.run('handed no file the types test judges every type of the planted tree: red while one hash member is no hex', 0.4, async function () { return (await verdict('', TYPES)) === false; }, test.limit.quick);
test.run('handed no file on a planted tree whose hash fields are all hex, both tests are green', 0.4, async function () {
  const root = path.join(ROOT, 'clean', 'spirit', 'run');
  const put = function (rel, v) { const at = path.join(root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, typeof v === 'string' ? v : JSON.stringify(v)); };
  put('spirit/zz/a.json', verb({ testHash: HEX + '?' }, { hash: HEX }));
  put('spirit/type/object/t/script.js', typeFile({ hash: HEX }));
  return ((await verdict('', VERBS, root)) === true && (await verdict('', TYPES, root)) === true) || false;
}, test.limit.quick);
test.run('a verb file whose request and reply name types is judged by their members: a hash member typed hex keeps the rule', 0.5, async function () {
  return (await verdict(BY_TYPE_HEX, VERBS)) === true;
}, test.limit.quick);
test.run('a verb file whose reply names a type with a hash member typed fileContent is red', 0.5, async function () {
  return (await verdict(BY_TYPE_CONTENT, VERBS)) === false;
}, test.limit.quick);
