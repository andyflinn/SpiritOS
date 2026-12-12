'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/labNodeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/labNodeRules/test/script';
const ROOT = tempFolder(ROUTE);
const REPO = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..', '..');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const git = function (side, args) { return require('child_process').execFileSync('git', args, { cwd: path.join(ROOT, side), encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] }); };
const gitOk = function (side, args) { try { git(side, args); return true; } catch (e) { return false; } };
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function gitTree(side) { return gitOk(side, ['init', '-q']) && gitOk(side, ['add', '-A']); }
async function verdict(side, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { return true; } }); } };
  RULE.checks('', { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

plant('clean', 'spirit/run/spirit/testicle/labNodes/script.js', "const NODES = path.join(LAB, 'lab', 'node');\n");
plant('clean', 'spirit/run/spirit/zzApp/script.js', "'use strict';\nmodule.exports = {};\n");
plant('named', 'spirit/run/spirit/testicle/labNodes/script.js', "const NODES = path.join(LAB, 'lab', 'node');\n");
plant('named', 'spirit/run/spirit/zzApp/script.js', "const at = path.join(HOME, 'lab', 'node', 'personal1');\n");
plant('slashed', 'spirit/run/spirit/zzApp/test/script.js', "const at = HOME + '/lab/node/personal2';\n");
plant('inside', 'spirit/run/spirit/testicle/labNodes/test/script.js', "const at = path.join(HOME, 'lab', 'node');\n");
plant('applab', 'spirit/run/spirit/app/testicle/lab/script.js', "const NODES = path.join(LAB, 'lab', 'node');\n");
plant('applab', 'spirit/run/spirit/app/testicle/lab/test/script.js', "const at = path.join(HOME, 'lab', 'node');\n");
const MADE = { clean: gitTree('clean'), named: gitTree('named'), slashed: gitTree('slashed'), inside: gitTree('inside'), applab: gitTree('applab') };

const TITLE = 'no script outside the lab module names the lab node folders';
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return (MADE.clean && MADE.named && MADE.slashed && MADE.inside && MADE.applab) || false;
}, test.limit.quick);
test.run('a repository whose only script naming the lab node folders is the lab module keeps the rule', 0.8, async function () {
  return (await verdict('clean', TITLE)) === true;
}, test.limit.quick);
test.run('a script outside the lab module that joins the folders lab and node is red', 0.8, async function () {
  return (await verdict('named', TITLE)) === false;
}, test.limit.quick);
test.run('a test outside the lab module that writes the path lab/node is red', 0.8, async function () {
  return (await verdict('slashed', TITLE)) === false;
}, test.limit.quick);
test.run('the lab module of the testicle app, spirit/app/testicle/lab, and its test may name the folders', 0.8, async function () {
  return (await verdict('applab', TITLE)) === true;
}, test.limit.quick);
test.run('the lab module and its own test may name the folders', 0.8, async function () {
  return (await verdict('inside', TITLE)) === true;
}, test.limit.quick);
