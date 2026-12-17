'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/elementHomeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/elementHomeRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(runOf(side), rel), text); }
function plantRepo(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
async function verdict(side, scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

const KEEPS = plant('one', 'spirit/zzKeeps/script.js', '\'use strict\';\nmodule.exports = {};\n');
const BREAKS = plant('one', 'spirit/zzBreaks/script.js', "'use strict';\n// it stood in " + 'shell' + '/js' + "\nmodule.exports = {};\n");

const EL = "'use strict';\nmodule.exports = { create: function () { return { destroy: function () {} }; } };\n";
const OWN_TITLE = 'an element in a branch\'s own element/ folder, its face apart, belongs to a branch that is not intrinsic: the elements of an intrinsic branch stand under spirit/element/';
const SHARED_TITLE = 'an element under spirit/element/ is not used by one non-intrinsic branch alone: such an element stands in that branch\'s own element/ folder';
['inOwn', 'outOwn', 'onlyOut', 'sharedUse'].forEach(function (side) {
  plant(side, 'spirit/app/zzin/manifest.json', JSON.stringify({ intrinsic: true }));
  plant(side, 'spirit/app/zzout/manifest.json', JSON.stringify({ intrinsic: false }));
  plant(side, 'spirit/app/zzin/element/script.js', EL);
  plant(side, 'spirit/app/zzout/element/script.js', EL);
});
plant('inOwn', 'spirit/app/zzin/element/zzpart/script.js', EL);
plant('outOwn', 'spirit/app/zzout/element/zzpart/script.js', EL);
['onlyOut', 'sharedUse'].forEach(function (side) { plant(side, 'spirit/element/zzpart/script.js', EL); });
plant('onlyOut', 'spirit/app/zzout/client/script.js', "'use strict';\nconst p = 'spirit/element/zzpart/script.js';\nmodule.exports = { p: p };\n");
plant('sharedUse', 'spirit/app/zzout/client/script.js', "'use strict';\nconst p = 'spirit/element/zzpart/script.js';\nmodule.exports = { p: p };\n");
plant('sharedUse', 'spirit/zzcore/script.js', "'use strict';\nconst p = 'spirit/element/zzpart/script.js';\nmodule.exports = { p: p };\n");
test.run('an element of its own, beside the face, of an intrinsic app is red: an intrinsic branch keeps its elements under spirit/element/', 0.6, async function () {
  return (await verdict('inOwn', '', OWN_TITLE)) === false;
}, test.limit.quick);
test.run('an element of its own, beside the face, of an app that is not intrinsic keeps the rule', 0.6, async function () {
  return (await verdict('outOwn', '', OWN_TITLE)) === true;
}, test.limit.quick);
test.run('an element under spirit/element/ that only a non-intrinsic app uses is red: it belongs in that app\'s own element folder', 0.6, async function () {
  return (await verdict('onlyOut', '', SHARED_TITLE)) === false;
}, test.limit.slow, { why: 'it reads every script of a planted tree' });
test.run('an element under spirit/element/ that a non-intrinsic app and a core script both use keeps the rule', 0.6, async function () {
  return (await verdict('sharedUse', '', SHARED_TITLE)) === true;
}, test.limit.slow, { why: 'it reads every script of a planted tree' });
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
const RULE_TITLE = 'it names no shell/js';
test.run('a planted script that names no old element home keeps the rule', 0.4, async function () {
  return (await verdict('one', KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted script whose comment names the old element home is red', 0.4, async function () {
  return (await verdict('one', BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);
