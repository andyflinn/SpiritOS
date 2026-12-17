'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/typeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/typeRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }

const KEEPS = 'spirit/type/zz/keeps/script.js';
const BREAKS = 'spirit/type/zz/breaks/script.js';
plant(KEEPS, "'use strict';\nmodule.exports = { defaultValue: function () { return 'a'; }, isValid: function (v) { if (v === null || v === undefined) throw new Error('none'); return typeof v === 'string'; }, ruleDescription: function () { return 'a string'; } };\n");
plant(BREAKS, "'use strict';\nmodule.exports = { defaultValue: function () { return 'a'; }, isValid: function (v) { return typeof v === 'string'; }, ruleDescription: function () { return 'a string'; } };\n");
const LOADER = { requireScript: function (rel) { return require(path.join(PLANT, rel)); } };

const RULE_TITLE = 'for every type file, isValid throws an error for null and for undefined';
async function verdict(scriptPath, title, forbids) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: LOADER, node: { node: null }, forbids: forbids || {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

const STRING_TYPE = "'use strict';\nmodule.exports = { defaultValue: function () { return 'a'; }, isValid: function (v) { if (v === null || v === undefined) throw new Error('none'); return typeof v === 'string'; }, ruleDescription: function () { return 'a string'; } };\n";
plant('spirit/app/zzin/manifest.json', JSON.stringify({ intrinsic: true }));
plant('spirit/app/zzout/manifest.json', JSON.stringify({ intrinsic: false }));
const IN_OWN = 'spirit/app/zzin/type/zzinrow/script.js';
const OUT_OWN = 'spirit/app/zzout/type/zzoutrow/script.js';
const ONLY_OUT = 'spirit/type/zz/onlyout/script.js';
const SHARED = 'spirit/type/zz/shared/script.js';
[IN_OWN, OUT_OWN, ONLY_OUT, SHARED].forEach(function (rel) { plant(rel, STRING_TYPE); });
plant('spirit/app/zzout/thing.get.json', JSON.stringify({ description: 'a verb', request: { a: ONLY_OUT, b: SHARED }, reply: {} }));
plant('spirit/zzcore/do.json', JSON.stringify({ description: 'a verb', request: { b: SHARED }, reply: {} }));
const OWN_TITLE = 'a type under a branch\'s own type/ folder belongs to a branch that is not intrinsic: the types of an intrinsic branch stand under spirit/type/';
const TOP_TITLE = 'a type under spirit/type/ is not used by one non-intrinsic branch alone, in its verb files, its code or its types: such a type stands in that branch\'s own type/ folder';
test.run('judged alone, a type stands under one placement check only: an app\'s own type under the own-folder check, a spirit/type type under the spirit/type check, so neither stands red with nothing to judge', 0.6, function () {
  const titles = function (rel) { const kept = []; RULE.checks(rel, { test: { limit: test.limit, run: function () {}, over: function (t) { kept.push(t); } }, run: PLANT, spirit: LOADER, node: { node: null }, forbids: {} }); return kept; };
  const own = titles(OUT_OWN), top = titles(SHARED);
  return (own.indexOf(OWN_TITLE) !== -1 && own.indexOf(TOP_TITLE) === -1 && top.indexOf(TOP_TITLE) !== -1 && top.indexOf(OWN_TITLE) === -1) || false;
}, test.limit.quick);
test.run('a type in the own type/ folder of an intrinsic app is red: an intrinsic branch keeps its types under spirit/type/', 0.6, async function () {
  return (await verdict(IN_OWN, OWN_TITLE)) === false;
}, test.limit.quick);
test.run('a type in the own type/ folder of an app that is not intrinsic keeps the rule', 0.6, async function () {
  return (await verdict(OUT_OWN, OWN_TITLE)) === true;
}, test.limit.quick);
test.run('a type under spirit/type/ that only a non-intrinsic app uses is red: it belongs in that app\'s own type/ folder', 0.6, async function () {
  return (await verdict(ONLY_OUT, TOP_TITLE)) === false;
}, test.limit.slow, { why: 'it reads every verb file and type of a planted tree' });
test.run('a type under spirit/type/ that a non-intrinsic app and a core branch both use keeps the rule', 0.6, async function () {
  return (await verdict(SHARED, TOP_TITLE)) === true;
}, test.limit.slow, { why: 'it reads every verb file and type of a planted tree' });
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it applies to a type file and to no script outside spirit/type/', 0.4, function () {
  return (RULE.appliesTo(KEEPS) === true && RULE.appliesTo('spirit/fs/script.js') === false) || false;
}, test.limit.quick);
test.run('a planted type file whose isValid throws for null and undefined keeps the rule', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted type file whose isValid answers false for null is red', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);

const FACE_TITLE = 'for every type file that names a face, the face is an element script that exists';
const FACE_KEEPS = 'spirit/type/zz/faceKeeps/script.js';
const FACE_BREAKS = 'spirit/type/zz/faceBreaks/script.js';
const faced = function (path_) { return "'use strict';\nmodule.exports = { defaultValue: function () { return 'a'; }, isValid: function (v) { if (v === null || v === undefined) throw new Error('none'); return typeof v === 'string'; }, ruleDescription: function () { return 'a string'; }, face: '" + path_ + "' };\n"; };
plant('spirit/element/zzFaceThere/script.js', "'use strict';\nmodule.exports = { create: function () { return { destroy: function () {} }; } };\n");
plant(FACE_KEEPS, faced('spirit/element/zzFaceThere/script.js'));
plant(FACE_BREAKS, faced('spirit/element/zzFaceGone/script.js'));
test.run('a planted type that names a face that is an element script there keeps the face rule', 0.4, async function () {
  return (await verdict(FACE_KEEPS, FACE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted type that names no face keeps the face rule: the member is optional', 0.4, async function () {
  return (await verdict(KEEPS, FACE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted type that names a face with no element script there is red', 0.4, async function () {
  return (await verdict(FACE_BREAKS, FACE_TITLE)) === false;
}, test.limit.quick);

const APP_KEEPS = 'spirit/app/zzapp/type/string/keeps/script.js';
const APP_BREAKS = 'spirit/app/zzapp/type/string/breaks/script.js';
plant(APP_KEEPS, fs.readFileSync(path.join(PLANT, KEEPS), 'utf8'));
plant(APP_BREAKS, fs.readFileSync(path.join(PLANT, BREAKS), 'utf8'));
test.run('it applies to a type file under an app\'s own type folder', 0.4, function () {
  return (RULE.appliesTo(APP_KEEPS) === true && RULE.appliesTo('spirit/app/zzapp/script.js') === false) || false;
}, test.limit.quick);
test.run('a planted app type whose isValid throws for null and undefined keeps the rule', 0.4, async function () {
  return (await verdict(APP_KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted app type whose isValid answers false for null is red', 0.4, async function () {
  return (await verdict(APP_BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);

const NAME_TITLE = 'no script of the tree names spirit.type.string.line or spirit.type.string.lineSelect';
const OWN = { dir: 'spirit/testicle/test/zzRule' };
const GIT = { made: false };
try { require('child_process').execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }
test.run('the planted run is a git tree', 0.2, function () {
  return GIT.made || false;
}, test.limit.quick);
test.run('a planted rule module that names a type it forbids, in its forbids, keeps the name rule', 0.4, async function () {
  plant(OWN.dir + '/script.js', "'use strict';\n// it forbids spirit.type.string.line\nmodule.exports = {};\n");
  const forbids = {}; forbids[OWN.dir] = ['spirit.type.string.line'];
  return (await verdict('', NAME_TITLE, forbids)) === true;
}, test.limit.quick);
test.run('the same name in a script outside that module is red', 0.4, async function () {
  plant('spirit/zz/other/script.js', "'use strict';\n// it names spirit.type.string.line\nmodule.exports = {};\n");
  const forbids = {}; forbids[OWN.dir] = ['spirit.type.string.line'];
  return (await verdict('', NAME_TITLE, forbids)) === false;
}, test.limit.quick);
