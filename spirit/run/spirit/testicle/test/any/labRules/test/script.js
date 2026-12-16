'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/labRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/labRules/test/script';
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
function gitTree(side) {
  try { require('child_process').execFileSync('git', ['init', '-q'], { cwd: path.join(ROOT, side), stdio: 'ignore' }); require('child_process').execFileSync('git', ['add', '-A'], { cwd: path.join(ROOT, side), stdio: 'ignore' }); return true; } catch (e) { return false; }
}

plant('keeps', 'spirit/zzLab/script.js', "'use strict';\nmodule.exports = {};\n");
plant('breaks', 'spirit/zzLab/script.js', "'use strict';\nmodule.exports = {};\n");
plantRepo('keeps', 'README/HARNESS/HUMAN_TOOLS.md', '# The human tools\n');
plantRepo('breaks', 'README/HARNESS/HUMAN_TOOLS.md', '# The human tools\n\n- presenceShow.js\n');
plant('keeps', 'spirit/testicle/test/zz/zzRules/script.js', "'use strict';\nfunction checks(p, tools) { const n = tools.node.node; return n; }\nmodule.exports = { checks: checks };\n");
plant('keeps', 'spirit/testicle/test/zz/zzRules/test/script.js', "'use strict';\nconst H = {};\nif (H.scratchNode) H.scratchNode({});\n");
plant('breaks', 'spirit/testicle/test/zz/zzRules/script.js', "'use strict';\nfunction checks(p, tools) { if (!tools.node.node) return H.sharedChrome(); return tools.node.node; }\nmodule.exports = { checks: checks };\n");
plant('suites', 'spirit/relay/test/script.js', "'use strict';\nconst H = {};\nH.scratchRelay({});\n");
plant('suites', 'spirit/zzSuite/test/script.js', "'use strict';\nconst page = {};\nmodule.exports = page;\n");
plant('breaks', 'spirit/zzSuite/test/script.js', "'use strict';\nconst H = {};\nif (!process.env.SPIRIT_MOUNT_BASE) H.scratchNode({});\n");
const MADE = { keeps: gitTree('keeps'), breaks: gitTree('breaks'), suites: gitTree('suites') };

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return (MADE.keeps && MADE.breaks && MADE.suites) || false;
}, test.limit.quick);
const RULE_TITLE = 'README/HARNESS/HUMAN_TOOLS.md names neither visualScenarios.js nor presenceShow.js';
test.run('a planted HUMAN_TOOLS.md that names neither keeps the rule', 0.4, async function () {
  return (await verdict('keeps', '', RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted HUMAN_TOOLS.md that names presenceShow.js is red', 0.4, async function () {
  return (await verdict('breaks', '', RULE_TITLE)) === false;
}, test.limit.quick);
const STARTER_TITLE = 'no general test names a function that starts a lab node, a lab tree or a browser: no file under spirit/testicle/test/ holds scratchNode, scratchTree, startNodeOn, scratchRelay, scratchFaceRelay, sharedChrome, renewChrome, chromePage, handOut or ensure, anywhere in it';
test.run('a planted general rule that only takes the node it is handed keeps the starter rule, and its own test folder naming scratchNode is not judged', 0.6, async function () {
  return (await verdict('keeps', '', STARTER_TITLE)) === true;
}, test.limit.quick);
test.run('a planted general rule that starts a browser only inside an if, when no node is handed, is red', 0.6, async function () {
  return (await verdict('breaks', '', STARTER_TITLE)) === false;
}, test.limit.quick);
const SUITE_TITLE = 'no suite names a function that starts a lab node, a lab tree or a browser, but the relay suites, publishdata and the lab tool\'s own suites: no file in a test folder holds one of those words, anywhere in it';
test.run('a planted relay suite starting a relay, and a suite naming none of the words, keep the suite rule', 0.6, async function () {
  return (await verdict('suites', '', SUITE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted suite that starts its own node only inside an if, when none is handed, is red on the suite rule', 0.6, async function () {
  return (await verdict('breaks', '', SUITE_TITLE)) === false;
}, test.limit.quick);
