'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/childRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/childRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { } });

const OWN = "'use strict';\nconst r = jobRun.runSync({ command: process.execPath, args: ['-e', 'x'] });\n";
const SPACED = "'use strict';\nconst r = jobRun.run({ command :process.execPath });\n";
const CHILD = "'use strict';\nconst r = child.run({ code: 'x' });\n";
const STRUNG = "'use strict';\nconst SRC = \"jobRun.runSync({ command: process.execPath })\";\n";
const COMPARED = "'use strict';\nconst same = m.node.path === process.execPath;\n";

function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
async function verdict(scriptPath) {
  const kept = [];
  const T = { limit: test.limit, run: function () { }, over: function (t, severity, files, judge) { kept.push(async function () { const l = typeof files === 'function' ? await files() : files; if (!l) return null; for (const f of l) { if (!(await judge(f))) return false; } return true; }); } };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null }, forbids: {}, files: function () { return { all: ['spirit/zzOwn/test/script.js', 'spirit/zzChild/test/script.js', 'spirit/zzPlain/script.js', 'spirit/job/zz/test/script.js'] }; } });
  return kept.length === 1 ? kept[0]() : null;
}

plant('spirit/zzOwn/test/script.js', OWN);
plant('spirit/zzChild/test/script.js', CHILD);
plant('spirit/zzPlain/script.js', OWN);
plant('spirit/job/zz/test/script.js', OWN);

test.run('it hands out appliesTo, resource none, own false, its forbids, checks and launches', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function' && typeof RULE.launches === 'function') || false;
}, test.limit.quick);
test.run('it applies to the whole tree, spirit/script.js standing for it, and to suites and product scripts outside spirit/job', 0.4, function () {
  return (RULE.appliesTo('') === true && RULE.appliesTo('spirit/script.js') === true && RULE.appliesTo('spirit/zz/test/script.js') === true && RULE.appliesTo('spirit/zz/script.js') === true && RULE.appliesTo('spirit/job/run/test/script.js') === false && RULE.appliesTo('spirit/job/run/script.js') === false) || false;
}, test.limit.quick);
test.run('handed a product script, it judges that script\'s suite: red when the suite launches by itself', 0.8, async function () {
  return (await verdict('spirit/zzOwn/script.js')) === false || false;
}, test.limit.quick);
test.run('a suite writing command: process.execPath is red, spaced any way', 0.8, function () {
  return (RULE.launches(OWN) === true && RULE.launches(SPACED) === true) || false;
}, test.limit.quick);
test.run('a suite asking spirit/testicle/child, naming process.execPath in a string or comparing it is green', 0.8, function () {
  return (RULE.launches(CHILD) === false && RULE.launches(STRUNG) === false && RULE.launches(COMPARED) === false) || false;
}, test.limit.quick);
test.run('handed one suite that launches by itself, the check is red; handed one that asks the tool, green', 0.8, async function () {
  return ((await verdict('spirit/zzOwn/test/script.js')) === false && (await verdict('spirit/zzChild/test/script.js')) === true) || false;
}, test.limit.quick);
test.run('on the whole tree, a launching suite is red, while a product script and a job suite launching the same way are not', 0.8, async function () {
  const red = await verdict('');
  fs.writeFileSync(path.join(PLANT, 'spirit/zzOwn/test/script.js'), CHILD);
  const green = await verdict('');
  fs.writeFileSync(path.join(PLANT, 'spirit/zzOwn/test/script.js'), OWN);
  return (red === false && green === true) || false;
}, test.limit.quick);
