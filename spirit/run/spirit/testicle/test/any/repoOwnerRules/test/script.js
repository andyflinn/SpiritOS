'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/repoOwnerRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/repoOwnerRules/test/script';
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
  try { require('child_process').execFileSync('git', ['init', '-q'], { cwd: path.join(ROOT, side), stdio: 'ignore' }); require('child_process').execFileSync('git', ['add', '-A'], { cwd: path.join(ROOT, side), stdio: 'ignore' }); return true; } catch (e) { return false; }
}

plant('owned', 'spirit/zzRepo/script.js', "'use strict';\nmodule.exports = {};\n");
plant('owned', 'spirit/zzRepo/test/script.json', JSON.stringify({ spec: { title: 'zz' } }));
plantRepo('owned', 'spirit/run/spirit/repo/owner.json', JSON.stringify({ key: 'zzKey' }));
plant('unowned', 'spirit/zzRepo/script.js', "'use strict';\nmodule.exports = {};\n");
plant('unowned', 'spirit/zzRepo/test/script.json', JSON.stringify({ spec: { title: 'zz' } }));
plant('plain', 'spirit/zzRepo/script.js', "'use strict';\nmodule.exports = {};\n");
const MADE = { owned: gitTree('owned'), unowned: gitTree('unowned'), plain: gitTree('plain') };

const TITLE = 'a committed test/script.json needs spirit/repo/owner.json, the owner\'s key';
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return (MADE.owned && MADE.unowned && MADE.plain) || false;
}, test.limit.quick);
test.run('a repository with a committed test/script.json and spirit/repo/owner.json keeps the rule', 0.8, async function () {
  return (await verdict('owned', '', TITLE)) === true;
}, test.limit.quick);
test.run('a repository with a committed test/script.json and no spirit/repo/owner.json is red', 0.8, async function () {
  return (await verdict('unowned', '', TITLE)) === false;
}, test.limit.quick);
test.run('a repository with no committed test/script.json needs no owner.json and keeps the rule', 0.8, async function () {
  return (await verdict('plain', '', TITLE)) === true;
}, test.limit.quick);
