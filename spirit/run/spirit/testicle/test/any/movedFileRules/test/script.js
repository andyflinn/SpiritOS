'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/movedFileRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/movedFileRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(runOf(side), rel), text); }
function plantRepo(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
async function verdict(side, scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

plant('keeps', 'spirit/app/manager/script.js', "'use strict';\nfunction createApp() { return 1; }\nmodule.exports = { createApp: createApp };\n");
plant('breaks', 'spirit/app/manager/script.js', "'use strict';\nmodule.exports = {};\n");

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
const RULE_TITLE = 'spirit/app/manager/script.js is the manager: it holds createApp';
test.run('a planted manager that holds createApp keeps the rule', 0.4, async function () {
  return (await verdict('keeps', '', RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted manager without createApp is red', 0.4, async function () {
  return (await verdict('breaks', '', RULE_TITLE)) === false;
}, test.limit.quick);
const JOB_TITLE = 'spirit/script.js requires spirit/job/processjob/script.js by its path';
plant('keeps', 'spirit/script.js', "'use strict';\nfunction load() { return requireScript('spirit/job/processjob/script.js'); }\nmodule.exports = { load: load };\n");
plant('breaks', 'spirit/script.js', "'use strict';\nfunction load() { return requireScript('spirit/job/processJob/script.js'); }\nmodule.exports = { load: load };\n");
test.run('a planted spirit.js that requires spirit/job/processjob/script.js by its path keeps the rule', 0.4, async function () {
  return (await verdict('keeps', '', JOB_TITLE)) === true;
}, test.limit.quick);
test.run('a planted spirit.js that requires the job by an old spelling, processJob, is red', 0.4, async function () {
  return (await verdict('breaks', '', JOB_TITLE)) === false;
}, test.limit.quick);
