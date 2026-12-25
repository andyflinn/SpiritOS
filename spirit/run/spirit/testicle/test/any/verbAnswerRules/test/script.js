'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/verbAnswerRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plantText(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
function plant(rel, value) { return plantText(rel, JSON.stringify(value)); }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/verbAnswerRules/script.js'); } catch (e) { return null; } }

const CARD = plantText('spirit/type/object/zzcard/script.js', "'use strict';\nmodule.exports = {};\n");
const EMPTY = plantText('spirit/type/object/script.js', "'use strict';\nmodule.exports = {};\n");
const verb = function (reply, request) { const v = { description: 'a verb', request: request === undefined ? {} : request }; if (reply !== undefined) v.reply = reply; return v; };
plantText('spirit/zzgood/script.js', "'use strict';\n");
const TYPED = plant('spirit/zzgood/card.json', verb(CARD, CARD));
const NOTHING = plant('spirit/zzgood/ping.json', verb(EMPTY, EMPTY));
plantText('spirit/zzbad/script.js', "'use strict';\n");
const FIELDS = plant('spirit/zzbad/card.json', verb({ ok: 'spirit/type/boolean/script.js', name: 'spirit/type/string/label/script.js' }));
const MISSING = plant('spirit/zzbad/gone.json', verb('spirit/type/object/zzgone/script.js'));
const NONE = plant('spirit/zzbad/none.json', verb());
const ELSEWHERE = plant('spirit/zzbad/other.json', verb('spirit/zz/notatype/script.js'));
const ASKGONE = plant('spirit/zzbad/ask.json', verb(CARD, 'spirit/type/object/zzgoneask/script.js'));
const ASKOUT = plant('spirit/zzbad/askout.json', verb(CARD, 'spirit/zz/notatype/script.js'));
plant('spirit/zzgood/rows.json', { rows: [] });
const APPROW = plantText('spirit/app/zzapp/type/object/zzrow/script.js', "'use strict';\nmodule.exports = {};\n");
plantText('spirit/app/zzapp/script.js', "'use strict';\n");
const APPVERB = plant('spirit/app/zzapp/row.get.json', verb(APPROW, APPROW));
plant('spirit/zzgood/test/card.json', verb({ ok: 'spirit/type/boolean/script.js' }));

const TITLE = 'every verb file answers one defined type: its reply is the path of a type script that is there, under spirit/type/ or the type/ folder of a branch, never a list of fields';
const ASKS = 'every verb file asks one defined type: its request is the path of a spirit/type script that is there, never a list of fields';
async function verdict(scriptPath, title) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function () {  }, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); } };
  const tools = { test: T, run: PLANT, spirit: SPIRIT, node: { node: null }, files: function () { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(PLANT); } };
  RULE.checks(scriptPath, tools);
  const one = kept.filter(function (t) { return t.title === (title || TITLE); })[0];
  if (!one) return null;
  const list = typeof one.files === 'function' ? await one.files() : one.files;
  if (!Array.isArray(list)) return { judged: null, failing: null };
  const failing = [];
  for (const f of list) { if ((await one.judge(f)) !== true) failing.push(f); }
  return { judged: list, failing: failing.sort() };
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it applies to the whole tree and to a script with verb files beside it, not to a script with none', 0.4, function () {
  const RULE = module_();
  return (!!RULE && RULE.appliesTo('') === true && RULE.appliesTo('spirit/fs/script.js') === true && RULE.appliesTo('spirit/element/busyButton/script.js') === false) || false;
}, test.limit.quick);
test.run('handed a script whose verbs each answer one type that is there, the empty object included, it is green', 0.6, async function () {
  const v = await verdict('spirit/zzgood/script.js');
  return (!!v && JSON.stringify(v.judged) === JSON.stringify([TYPED, NOTHING]) && v.failing.length === 0) || false;
}, test.limit.quick);
test.run('handed a branch whose verb answers a type of the branch\'s own type folder, it is green', 0.6, async function () {
  const v = await verdict('spirit/app/zzapp/script.js');
  return (!!v && JSON.stringify(v.judged) === JSON.stringify([APPVERB]) && v.failing.length === 0) || false;
}, test.limit.quick);
test.run('handed a script whose verbs answer a list of fields, a type that is not there, a path outside spirit/type or no answer at all, it is red on each of them', 0.6, async function () {
  const v = await verdict('spirit/zzbad/script.js');
  return (!!v && JSON.stringify(v.failing) === JSON.stringify([FIELDS, MISSING, NONE, ELSEWHERE].sort())) || false;
}, test.limit.quick);
test.run('in the whole-tree run it judges every verb file of the file list it is handed, a test folder and a file that is no verb left out, and is red on the bad ones alone', 0.6, async function () {
  const v = await verdict('');
  return (!!v && JSON.stringify(v.judged) === JSON.stringify([FIELDS, MISSING, NONE, ELSEWHERE, ASKGONE, ASKOUT, TYPED, NOTHING, APPVERB].sort()) && JSON.stringify(v.failing) === JSON.stringify([FIELDS, MISSING, NONE, ELSEWHERE].sort())) || false;
}, test.limit.quick);
test.run('handed a script whose verbs each ask one type that is there, the empty object included, it is green on the request rule', 0.6, async function () {
  const v = await verdict('spirit/zzgood/script.js', ASKS);
  return (!!v && JSON.stringify(v.judged) === JSON.stringify([TYPED, NOTHING]) && v.failing.length === 0) || false;
}, test.limit.quick);
test.run('handed a script whose verbs ask a list of fields, a type that is not there or a path outside spirit/type, it is red on the request rule on each of them', 0.6, async function () {
  const v = await verdict('spirit/zzbad/script.js', ASKS);
  return (!!v && JSON.stringify(v.failing) === JSON.stringify([FIELDS, MISSING, NONE, ELSEWHERE, ASKGONE, ASKOUT].sort())) || false;
}, test.limit.quick);

const ROUTE_OPEN = 'spirit/testicle/test/any/verbAnswerRules/test/script/open';
const OPEN_PLANT = path.join(tempFolder(ROUTE_OPEN), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE_OPEN), { recursive: true, force: true }); } catch (e) {  } });
function plantOpen(rel, text) { const at = path.join(OPEN_PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return rel; }
const PAYLOAD = plantOpen('spirit/type/object/payload/script.js', "'use strict';\nmodule.exports = { members: undefined };\n");
const typeWith = function (rel, members) { return plantOpen(rel, "'use strict';\nmodule.exports = { members: " + JSON.stringify(members) + " };\n"); };
const LABEL = typeWith('spirit/type/string/zzlabel/script.js', undefined);
const PLAIN = typeWith('spirit/type/object/zzplain/script.js', { name: LABEL, rows: [{ title: LABEL + '?' }] });
const DEEP = typeWith('spirit/type/object/zzdeep/script.js', { head: { job: LABEL }, rows: [{ answer: PAYLOAD + '?' }] });
const VIA = typeWith('spirit/type/object/zzvia/script.js', { wrapped: DEEP });
const LOOP = typeWith('spirit/type/object/zzloop/script.js', { self: 'spirit/type/object/zzloop/script.js', name: LABEL });
const askVerb = function (rel, request) { return plantOpen(rel, JSON.stringify({ description: 'a verb', request: request, reply: PLAIN })); };
plantOpen('spirit/zzopen/script.js', "'use strict';\n");
const ASKS_PLAIN = askVerb('spirit/zzopen/plain.json', PLAIN);
const ASKS_LOOP = askVerb('spirit/zzopen/loop.json', LOOP);
const ASKS_RAW = askVerb('spirit/zzopen/raw.json', PAYLOAD);
const ASKS_DEEP = askVerb('spirit/zzopen/deep.json', DEEP);
const ASKS_VIA = askVerb('spirit/zzopen/via.json', VIA);
plantOpen('spirit/script.js', "'use strict';\n");
const PUBLISH = askVerb('spirit/publish.json', PAYLOAD);
const TYPED_ASK = 'every verb file asks a typed request: no member of its request type, at any depth, is the untyped payload type, spirit.publish alone excepted';
async function openVerdict(scriptPath) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function () {  }, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); } };
  const tools = { test: T, run: OPEN_PLANT, spirit: SPIRIT, node: { node: null }, files: function () { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(OPEN_PLANT); } };
  RULE.checks(scriptPath, tools);
  const one = kept.filter(function (t) { return t.title === TYPED_ASK; })[0];
  if (!one) return null;
  const list = typeof one.files === 'function' ? await one.files() : one.files;
  if (!Array.isArray(list)) return { judged: null, failing: null };
  const failing = [];
  for (const f of list) { if ((await one.judge(f)) !== true) failing.push(f); }
  return { judged: list, failing: failing.sort() };
}
test.run('handed a script whose verbs ask the untyped payload type, directly, as a member deep in a list or through another type, it is red on each of them, and green on a typed request and on one whose type names itself', 0.6, async function () {
  const v = await openVerdict('spirit/zzopen/script.js');
  return (!!v && JSON.stringify(v.judged) === JSON.stringify([ASKS_DEEP, ASKS_LOOP, ASKS_PLAIN, ASKS_RAW, ASKS_VIA]) && JSON.stringify(v.failing) === JSON.stringify([ASKS_DEEP, ASKS_RAW, ASKS_VIA])) || false;
}, test.limit.quick);
test.run('spirit.publish alone may ask the untyped payload type: handed spirit/script.js, its publish verb is green', 0.6, async function () {
  const v = await openVerdict('spirit/script.js');
  return (!!v && JSON.stringify(v.judged) === JSON.stringify([PUBLISH]) && v.failing.length === 0) || false;
}, test.limit.quick);
