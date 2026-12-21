'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/app/any/folderRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/app/any/folderRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
fs.mkdirSync(PLANT, { recursive: true });

const RULE_TITLE = "the app's manifest is valid";
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, files: function () { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(PLANT); }, spirit: SPIRIT, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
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

test.run('a planted folder of the old format, its <name>.json saying all an old manifest said, is no app: no rule of the module is run for it', 0.4, async function () {
  plant('spirit/app/zzold/zzold.json', '{"identity":{"icon":"z","label":"Zz","intrinsic":false},"mount":{},"shell":{"mount":false,"tile":false},"node":{"mount":false}}\n');
  plant('spirit/app/zzold/element.js', "'use strict';\nmodule.exports = { create: function () { return {}; } };\n");
  return (await verdict('spirit/app/zzold/zzold.json', THERE)) === null;
}, test.limit.quick);

const OWN = 'the intrinsic app has no element of its own but element.js, the rest standing in spirit/element/';
test.run('an app within an intrinsic app, with a manifest of its own, has its own face: the app around it stays green', 0.5, async function () {
  const face = "'use strict';\nmodule.exports = { create: function () { return {}; } };\n";
  plant('spirit/app/zzouter/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz Outer', intrinsic: true }));
  plant('spirit/app/zzouter/element/script.js', face);
  plant('spirit/app/zzouter/job/inner/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz Inner', intrinsic: true }));
  plant('spirit/app/zzouter/job/inner/element/script.js', face);
  return (await verdict('spirit/app/zzouter/manifest.json', OWN)) === true;
}, test.limit.quick);
test.run('an element left in an intrinsic app where no app of its own stands is still red, and so is a second one in the app within', 0.5, async function () {
  const face = "'use strict';\nmodule.exports = { create: function () { return {}; } };\n";
  plant('spirit/app/zzstray/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz Stray', intrinsic: true }));
  plant('spirit/app/zzstray/element/script.js', face);
  plant('spirit/app/zzstray/job/bare/element/script.js', face);
  plant('spirit/app/zzouter/job/inner/other/script.js', face);
  return (await verdict('spirit/app/zzstray/manifest.json', OWN)) === false && (await verdict('spirit/app/zzouter/manifest.json', OWN)) === false;
}, test.limit.quick);

test.run("a file of spirit/app/manager/, no app's folder, is judged with every app, and not as an app with no manifest", 0.4, async function () {
  plant('spirit/app/manager/script.js', "'use strict';\nmodule.exports = {};\n");
  const asked = await verdict('spirit/app/manager/script.js', 'the file asked about is in a sub-folder of spirit/app/ the tree holds');
  const there = await verdict('spirit/app/manager/script.js', THERE);
  return (asked !== false && there === true) || false;
}, test.limit.quick);

test.run('it starts no git for the tree: it reads the files it is handed in tools.files', 0.2, async function () {
  const jobs = spirit.requireScript('spirit/job/run/script.js');
  const was = { run: jobs.run, runSync: jobs.runSync, runAsync: jobs.runAsync, output: jobs.output };
  const S = require(require('path').join(__dirname, '../../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/app/any/folderRules/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../../..', 'script.js')), '..', '..');
  const TWO = ['spirit/app/desk/element/deskDetails/script.js', 'spirit/app/file/element/script.js'];
  let asked = 0;
  let listed = 0;
  Object.keys(was).forEach(function (k) { jobs[k] = function (o) { if (o && o.command === 'git') asked += 1; return was[k].apply(this, arguments); }; });
  const judge = async function (batch) {
    const tools = { files: function () { listed += 1; return S.requireScript('spirit/testicle/run/none/script.js').filesOf(RUN_AT); }, run: RUN_AT, spirit: S, node: { node: null }, batch: batch, forbids: {} };
    for (const one of TWO) {
      const bodies = [];
      tools.test = { limit: test.limit, run: function (t, sev, body) { bodies.push(body); }, over: function (t, sev, files, judgeOne) { bodies.push(async function () { const l = typeof files === 'function' ? await files() : files; if (Array.isArray(l)) for (const f of l.slice(0, 3)) await judgeOne(f); }); }, hold: function () {}, release: function () {}, after: function () {}, forScript: function (s, fn) { fn(); } };
      try { RULE.checks(one, tools); } catch (e) {  }
      for (const b of bodies) { try { await b(); } catch (e) {  } }
    }
  };
  try {
    await judge(true); await judge(false);
    return (asked === 0 && listed > 0) || false;
  } finally { Object.assign(jobs, was); }
}, test.limit.slow, { why: 'it judges two scripts of the checkout four times, reading the tree' });
