'use strict';
const SPIRIT = require('../../../../../../script.js');

// spirit/run/spirit/testicle/test/app/any/folderRules/test/script.js
// THE APP FOLDER RULES MODULE ON A TREE OF ITS OWN (goal/G49.27, step 2b; spec: ./script.md). The box: "Each module has its own test ...
// planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red." A scratch run, a git
// tree of its own (the module reads the tree from git), is planted with what keeps the rule, then with what breaks it;
// ../script.js judges it each time, its tests kept here and not reported, and the verdict of the rule's title is read.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/app/any/folderRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/app/any/folderRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
const GIT = { made: false };
fs.mkdirSync(PLANT, { recursive: true });
try { require('child_process').execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

// What checks says for one path, kept and not reported; the verdict of one title, true, false, or null when it was not said.
const RULE_TITLE = "the app's manifest is valid";
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, forbids: {} });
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
// THE NEW FORMAT (goal/G49.29, box v15; goal/G49.31): an app of <app>/manifest.json, its kind told by its folders. zznewgood's face,
// element/script.js, is an element; zznewflat's is a script with no create. A new-format manifest that breaks its type makes the
// folder no app at all (spirit.isAppPath), so it is not judged here.
const THERE = "the app's manifest is there";
const FACE = 'the app has a face, and its main element is element.js, or element/script.js in the new format, placed by its path';
test.run('a new-format app with its manifest.json has its manifest there, valid', 0.4, async function () {
  plant('spirit/app/zznewgood/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz New', intrinsic: false }));
  plant('spirit/app/zznewgood/element/script.js', "'use strict';\nmodule.exports = { create: function () { return {}; } };\n");
  return ((await verdict('spirit/app/zznewgood/manifest.json', THERE)) === true && (await verdict('spirit/app/zznewgood/manifest.json', RULE_TITLE)) === true) || false;
}, test.limit.quick);
test.run('a new-format app whose element/script.js is an element keeps the face rule', 0.4, async function () {
  return (await verdict('spirit/app/zznewgood/manifest.json', FACE)) === true;
}, test.limit.quick);
test.run('a new-format app whose element/script.js has no create is red on the face rule', 0.4, async function () {
  plant('spirit/app/zznewflat/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz Flat', intrinsic: false }));
  plant('spirit/app/zznewflat/element/script.js', "'use strict';\nmodule.exports = {};\n");
  return (await verdict('spirit/app/zznewflat/manifest.json', FACE)) === false;
}, test.limit.quick);

// NO OLD FORMAT (goal/G49.38; Andy: "eliminate ALL support and documentation for legacy app support"): a folder whose <name>.json
// says all an old manifest said (identity, mount, shell, node) is no app: spirit.isAppPath takes it for none, so the rules judge none
// of it, and no rule of this module runs for it.
test.run('a planted folder of the old format, its <name>.json saying all an old manifest said, is no app: no rule of the module is run for it', 0.4, async function () {
  plant('spirit/app/zzold/zzold.json', '{"identity":{"icon":"z","label":"Zz","intrinsic":false},"mount":{},"shell":{"mount":false,"tile":false},"node":{"mount":false}}\n');
  plant('spirit/app/zzold/element.js', "'use strict';\nmodule.exports = { create: function () { return {}; } };\n");
  return (await verdict('spirit/app/zzold/zzold.json', THERE)) === null;
}, test.limit.quick);

// A FILE OF THE APP BRANCH THAT IS NO APP'S (goal/G49.32, cw's find: spirit/app/manager/ was taken for an app): spirit/app/manager/
// script.js is judged with every app, as the module says, never as an app of its own that has no manifest.
test.run("a file of spirit/app/manager/, no app's folder, is judged with every app, and not as an app with no manifest", 0.4, async function () {
  plant('spirit/app/manager/script.js', "'use strict';\nmodule.exports = {};\n");
  const asked = await verdict('spirit/app/manager/script.js', 'the file asked about is in a sub-folder of spirit/app/ the tree holds');
  const there = await verdict('spirit/app/manager/script.js', THERE);
  return (asked !== false && there === true) || false;
}, test.limit.quick);
