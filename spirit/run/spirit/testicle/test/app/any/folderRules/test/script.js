'use strict';
const SPIRIT = require('../../../../../../script.js');


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/app/any/folderRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/app/any/folderRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
const GIT = { made: false };
fs.mkdirSync(PLANT, { recursive: true });
try { require('child_process').execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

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

test.run("a file of spirit/app/manager/, no app's folder, is judged with every app, and not as an app with no manifest", 0.4, async function () {
  plant('spirit/app/manager/script.js', "'use strict';\nmodule.exports = {};\n");
  const asked = await verdict('spirit/app/manager/script.js', 'the file asked about is in a sub-folder of spirit/app/ the tree holds');
  const there = await verdict('spirit/app/manager/script.js', THERE);
  return (asked !== false && there === true) || false;
}, test.limit.quick);

test.run('in a batch it asks git for the tree once, however many scripts it judges; outside a batch it asks again for every script', 0.2, async function () {
  const cp = require('child_process');
  const was = cp.execFileSync;
  const S = require(require('path').join(__dirname, '../../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/app/any/folderRules/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../../..', 'script.js')), '..', '..');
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
