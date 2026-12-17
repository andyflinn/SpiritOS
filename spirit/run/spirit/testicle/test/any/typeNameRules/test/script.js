'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/typeNameRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/typeNameRules/test/script';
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

['zzA', 'zzB', 'zzC'].forEach(function (b) {
  ['keeps', 'breaks'].forEach(function (side) {
    const arg = side === 'breaks' && b === 'zzC' ? 'text?' : 'spirit/type/zz/script.js';
    plant(side, 'spirit/' + b + '/script.js', "'use strict';\nmodule.exports = { verbs: { get: { id: '" + arg + "' } } };\n");
    plant(side, 'spirit/' + b + '/client/script.js', "'use strict';\nmodule.exports = {};\n");
  });
});
plant('keeps', 'spirit/app/zzapp/type/string/zzT/script.js', "'use strict';\nmodule.exports = {};\n");
for (let i = 0; i < 20; i++) {
  plant('keeps', 'spirit/app/zzapp/v' + i + '.json', JSON.stringify({ description: 'a verb', request: { id: 'spirit/app/zzapp/type/string/zzT/script.js' } }));
  plant('breaks', 'spirit/app/zzapp/v' + i + '.json', JSON.stringify({ description: 'a verb', request: { id: 'spirit/app/zzapp/type/string/zzGone/script.js' } }));
}
['zzA', 'zzB', 'zzC'].forEach(function (b) {
  ['typed', 'typeGone'].forEach(function (side) {
    const ask = side === 'typeGone' && b === 'zzC' ? 'spirit/type/zz/gone/script.js' : 'spirit/type/zz/ask/script.js?';
    plant(side, 'spirit/' + b + '/script.js', "'use strict';\nmodule.exports = { verbs: { get: '" + ask + "' } };\n");
    plant(side, 'spirit/' + b + '/client/script.js', "'use strict';\nmodule.exports = {};\n");
  });
});
['typed', 'typeGone'].forEach(function (side) { plant(side, 'spirit/type/zz/ask/script.js', "'use strict';\nmodule.exports = { members: { id: 'spirit/type/zz/script.js', ids: ['spirit/type/zz/script.js'] } };\n"); });
const MADE = { keeps: gitTree('keeps'), breaks: gitTree('breaks'), typed: gitTree('typed'), typeGone: gitTree('typeGone') };

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted runs are git trees', 0.2, function () {
  return (MADE.keeps && MADE.breaks) || false;
}, test.limit.quick);
const RULE_TITLE = 'every argument of every branch\'s verbs is a type script by its path';
test.run('three planted branches whose every argument is a type script by its path keep the rule', 0.4, async function () {
  return (await verdict('keeps', '', RULE_TITLE)) === true;
}, test.limit.quick);
test.run('the same with one argument named by a word of its own is red', 0.4, async function () {
  return (await verdict('breaks', '', RULE_TITLE)) === false;
}, test.limit.quick);
const JSON_TITLE = 'every argument of a verb\'s .json names its type file by its full path, spirit/type/<...>/script.js, and that file is there';
test.run('verb .json files naming an app\'s own type file, there, keep the rule', 0.4, async function () {
  return (await verdict('keeps', '', JSON_TITLE)) === true;
}, test.limit.quick);
test.run('verb .json files naming an app\'s own type file that is not there are red', 0.4, async function () {
  return (await verdict('breaks', '', JSON_TITLE)) === false;
}, test.limit.quick);
test.run('three planted branches whose every verb names one request type by its path, its members type scripts, keep the rule', 0.4, async function () {
  return MADE.typed && (await verdict('typed', '', RULE_TITLE)) === true;
}, test.limit.quick);
test.run('the same with one verb naming a type file that is not there is red', 0.4, async function () {
  return MADE.typeGone && (await verdict('typeGone', '', RULE_TITLE)) === false;
}, test.limit.quick);
