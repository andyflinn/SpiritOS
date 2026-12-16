'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/titleRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/titleRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const KEEPS = 'spirit/zz/keeps/test/script.js';
const BREAKS = 'spirit/zz/breaks/test/script.js';
plant(KEEPS, "test.run('the row is drawn', 0.4, function () { return true; }, test.limit.quick);\n");
plant(BREAKS, "test.run('found ' + n + ' rows', 0.4, function () { return true; }, test.limit.quick);\n");
const FIELDS_KEEPS = 'spirit/testicle/test/any/zzFieldsKeeps/script.js';
const FIELDS_BREAKS = 'spirit/testicle/test/any/zzFieldsBreaks/script.js';
const NO_LIST = 'spirit/testicle/test/any/zzNoList/script.js';
const FIELDS_LIST = "const fields = [{ field: 'staleDocumentation', title: 'the documentation is up to date and true' }];\n";
plant(FIELDS_KEEPS, FIELDS_LIST + "function checks(p, tools) { fields.forEach(function (e) { tools.test.run('cognitive: ' + e.title, 0.5, function () { return true; }, tools.test.limit.quick); }); }\nmodule.exports = { fields: fields, checks: checks };\n");
plant(FIELDS_BREAKS, FIELDS_LIST + "function checks(p, tools) { fields.forEach(function (e) { tools.test.run('found ' + fields.length + ' fields', 0.5, function () { return true; }, tools.test.limit.quick); }); }\nmodule.exports = { fields: fields, checks: checks };\n");
plant(NO_LIST, FIELDS_LIST + "function checks(p, tools) { fields.forEach(function (e) { tools.test.run('cognitive: ' + e.title, 0.5, function () { return true; }, tools.test.limit.quick); }); }\nmodule.exports = { checks: checks };\n");
const GIT = { made: false };
try { execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

const RULE_TITLE = 'every title is one plain string, nothing built into it';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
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
test.run('a planted suite whose titles are plain strings keeps the rule', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted suite with a title built at run time is red', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('a module handing out a fields list may name its title from the list as cognitive: and the entry\'s title', 0.4, async function () {
  return (await verdict(FIELDS_KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a module handing out a fields list that builds any other title is red', 0.4, async function () {
  return (await verdict(FIELDS_BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('the same title form in a module with no fields list is red', 0.4, async function () {
  return (await verdict(NO_LIST, RULE_TITLE)) === false;
}, test.limit.quick);

test.run('in a batch it asks git for the tree once, however many scripts it judges; outside a batch it asks again for every script', 0.2, async function () {
  const cp = require('child_process');
  const was = cp.execFileSync;
  const S = require(require('path').join(__dirname, '../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/any/titleRules/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../..', 'script.js')), '..', '..');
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
