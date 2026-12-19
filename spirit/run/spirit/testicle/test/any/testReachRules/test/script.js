'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/testReachRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/testReachRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const KEEPS = 'spirit/zz/keeps/script.js';
const BREAKS = 'spirit/zz/breaks/script.js';
plant(KEEPS, "'use strict';\nconst helper = spirit.requireScript('spirit/zz/keeps/helper/script.js');\nconst report = 'spirit/testicle/testReport/script.js';\nmodule.exports = { helper: helper, report: report };\n");
plant(BREAKS, "'use strict';\nconst own = spirit.requireScript('spirit/zz/breaks/test/script.js');\nmodule.exports = { own: own };\n");
const NAMES = 'spirit/zz/names/script.js';
plant(NAMES, "'use strict';\nconst SUITE = 'spirit/zz/other/test/script.js';\nmodule.exports = { SUITE: SUITE };\n");

const RULE_TITLE = 'no production module names or loads a test file or a suite: its requires list holds none';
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
test.run('it applies to a production script and to no file in a test folder', 0.4, function () {
  return (RULE.appliesTo('spirit/fs/script.js') === true && RULE.appliesTo('spirit/fs/test/script.js') === false) || false;
}, test.limit.quick);
test.run('a planted script naming a product script and a test tool keeps the rule', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted script loading a file of its test folder is red', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('a planted script only naming a suite by its written path, to run it, is red: a name is in the requires list as a load is', 0.4, async function () {
  return (await verdict(NAMES, RULE_TITLE)) === false;
}, test.limit.quick);

const READS = 'spirit/zz/reads/script.js';
const ASKS = 'spirit/zz/asks/script.js';
plant(READS, "'use strict';\nconst fs = require('fs');\nconst path = require('path');\nconst record = JSON.parse(fs.readFileSync(path.join(__dirname, 'test', 'script.json'), 'utf8'));\nfs.readFile(path.join(__dirname, 'test', 'script.md'), function () {});\nfs.createReadStream(path.join(__dirname, 'test', 'script.js'));\nmodule.exports = { record: record };\n");
plant(ASKS, "'use strict';\nmodule.exports = spirit.requireScript('spirit/zz/asks/test/script.js');\n");
test.run('a planted script that only reads files of its test folder keeps the rule', 0.6, async function () {
  return (await verdict(READS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted script that takes code of a test folder through spirit.requireScript is red', 0.6, async function () {
  return (await verdict(ASKS, RULE_TITLE)) === false;
}, test.limit.quick);
