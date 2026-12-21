'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/processRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/processRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(runOf(side), rel), text); }
function plantRepo(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
async function verdict(side, scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; for (const f of l) { if (!(await judge(f))) return false; } return true; } }); } };
  RULE.checks(scriptPath, { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}
function gitTree(side) {
  try { jobRun.output({ command: 'git', args: ['init', '-q'], cwd: path.join(ROOT, side) }); jobRun.output({ command: 'git', args: ['add', '-A'], cwd: path.join(ROOT, side) }); return true; } catch (e) { return false; }
}

const SPINNER = ['child', 'process'].join('_');
const CP = "'use strict';\nconst cp = require('" + SPINNER + "');\nmodule.exports = { go: function () { return cp.spawn('node', []); } };\n";
const CLEAN = "'use strict';\nmodule.exports = {};\n";
plant('outside', 'spirit/zzOutside/script.js', CP);
plant('inJob', 'spirit/job/zzJob/script.js', CP);
plant('inTest', 'spirit/zzTest/script.js', CLEAN);
plant('inTest', 'spirit/zzTest/test/script.js', CP);
plant('prefixed', 'spirit/zzPrefixed/script.js', CP.replace("'" + SPINNER + "'", "'node:" + SPINNER + "'"));
plant('plain', 'spirit/zzPlain/script.js', CLEAN);
const MADE = { outside: gitTree('outside'), inJob: gitTree('inJob'), inTest: gitTree('inTest'), prefixed: gitTree('prefixed'), plain: gitTree('plain') };

const TITLE = 'only the job system spins processes: no script outside spirit/job requires child_process, test files included, with no list and no exception';
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return (MADE.outside && MADE.inJob && MADE.inTest && MADE.prefixed && MADE.plain) || false;
}, test.limit.quick);
test.run('a production file outside spirit/job that requires child_process and is red, whatever else it is', 0.9, async function () {
  return (await verdict('outside', '', TITLE)) === false;
}, test.limit.quick);
test.run('the same file under spirit/job keeps the rule', 0.9, async function () {
  return (await verdict('inJob', '', TITLE)) === true;
}, test.limit.quick);
test.run('a test file that requires child_process is red too: testicle is the one that runs tests, a test that spawns is the loophole', 0.9, async function () {
  return (await verdict('inTest', '', TITLE)) === false;
}, test.limit.quick);
test.run('a production file requiring node:child_process outside spirit/job is red too', 0.9, async function () {
  return (await verdict('prefixed', '', TITLE)) === false;
}, test.limit.quick);
test.run('a repository with no child_process anywhere keeps the rule', 0.9, async function () {
  return (await verdict('plain', '', TITLE)) === true;
}, test.limit.quick);
