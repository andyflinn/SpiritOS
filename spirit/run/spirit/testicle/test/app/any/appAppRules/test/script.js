'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/app/any/appAppRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/app/any/appAppRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
fs.mkdirSync(PLANT, { recursive: true });

const RULE_TITLE = 'the shell app, spirit/app/appSelector.js and spirit/app/appSelector/ are gone';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, files: function () { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(PLANT); }, spirit: SPIRIT, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a planted tree with no spirit/app/appSelector.js keeps the rule', 0.4, async function () {
  plant('spirit/app/zz/manifest.json', JSON.stringify({ icon: 'z', label: 'Zz', intrinsic: false }));
  plant('spirit/app/zz/element/script.js', "'use strict';\n");
  return (await verdict('', RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted tree that holds spirit/app/appSelector.js is red', 0.4, async function () {
  plant('spirit/app/appSelector.js', "'use strict';\nmodule.exports = {};\n");
  return (await verdict('', RULE_TITLE)) === false;
}, test.limit.quick);

const SHELL_TITLE = 'no app manifest carries shell.true; mount and tile stay its own, and a new-format manifest.json has no shell';
const SHELL_ROUTE = 'spirit/testicle/test/app/any/appAppRules/test/shell';
test.after(function () { try { fs.rmSync(tempFolder.path(SHELL_ROUTE), { recursive: true, force: true }); } catch (e) {  } });
let shellRun = '';
function shellTree(files) {
  const root = path.join(tempFolder(SHELL_ROUTE), String(Date.now()) + Math.random().toString(36).slice(2), 'spirit', 'run');
  Object.keys(files).forEach(function (rel) { const at = path.join(root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, files[rel]); });
  shellRun = root;
  return root;
}
async function shellVerdict(root) {
  if (!root) return null;
  const kept = [];
  const T = { limit: test.limit, run: function () {}, over: function (t, severity, files, judge) { kept.push({ title: t, files: files, judge: judge }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks('', { test: T, run: root, files: function () { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(root); }, spirit: SPIRIT, forbids: {} });
  const one = kept.filter(function (k) { return k.title === SHELL_TITLE; })[0];
  if (!one) return null;
  const list = typeof one.files === 'function' ? await one.files() : one.files;
  if (!list || !list.length) return null;
  for (const f of list) { if ((await one.judge(f)) !== true) return false; }
  return true;
}
test.run('a manifest.json with no shell keeps the rule', 0.4, async function () {
  const root = shellTree({ 'spirit/app/zznew/manifest.json': JSON.stringify({ icon: 'n', label: 'New', intrinsic: false }) });
  return (await shellVerdict(root)) === true;
}, test.limit.quick);
test.run('a folder of the old format, its <name>.json carrying shell.true, is no manifest the rule judges', 0.4, async function () {
  const root = shellTree({ 'spirit/app/zzold/zzold.json': JSON.stringify({ identity: { icon: 'o', label: 'Old', intrinsic: false }, mount: {}, shell: { true: true, mount: true, tile: true }, node: { mount: false } }) });
  return (await shellVerdict(root)) === null;
}, test.limit.quick);
test.run('a manifest.json carrying a shell is red', 0.4, async function () {
  const root = shellTree({ 'spirit/app/zznew/manifest.json': JSON.stringify({ icon: 'n', label: 'New', intrinsic: false, shell: { mount: true, tile: true } }) });
  return (await shellVerdict(root)) === false;
}, test.limit.quick);

test.run('it starts no git for the tree: it reads the files it is handed in tools.files', 0.2, async function () {
  const jobs = spirit.requireScript('spirit/job/run/script.js');
  const was = { run: jobs.run, runSync: jobs.runSync, runAsync: jobs.runAsync, output: jobs.output };
  const S = require(require('path').join(__dirname, '../../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/app/any/appAppRules/script.js');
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
