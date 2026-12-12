'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/debugRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/debugRules/test/script';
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

const CLEAN = "'use strict';\nmodule.exports = {};\n";
plant('clean', 'spirit/run/spirit/zzApp/script.js', CLEAN);
plant('clean', 'spirit/run/spirit/zzApp/test/script.js', "const page = '/spirit/element/zz/page.html';\n");
plant('folder', 'spirit/run/spirit/DEBUG/script.js', CLEAN);
plant('names', 'spirit/run/spirit/zzApp/script.js', "const D = require('x').requireScript('spirit/DEBUG/script.js');\n");
plant('route', 'spirit/run/spirit/zzApp/test/script.js', "const url = base + '/DEBUG/spirit/element/zz/headLessBrowser.html';\n");
plant('routePage', 'spirit/run/spirit/zzApp/page.html', "<script src=\"/DEBUG/x.js\"></script>\n");
plant('rule', 'spirit/run/spirit/testicle/test/any/debugRules/script.js', "const GONE = 'spirit/DEBUG/';\n");
plant('rule', 'spirit/run/spirit/testicle/test/any/debugRules/test/script.js', "const url = '/DEBUG/x';\n");
const MADE = { clean: gitTree('clean'), folder: gitTree('folder'), names: gitTree('names'), route: gitTree('route'), routePage: gitTree('routePage'), rule: gitTree('rule') };

const GONE = 'spirit/DEBUG is gone: no tracked file stands under it';
const NAMED = 'no script or page names spirit/DEBUG or fetches from its /DEBUG/ route';
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return Object.keys(MADE).every(function (k) { return MADE[k]; }) || false;
}, test.limit.quick);
test.run('a repository with no spirit/DEBUG and no script naming it keeps both rules', 0.8, async function () {
  return ((await verdict('clean', GONE)) === true && (await verdict('clean', NAMED)) === true) || false;
}, test.limit.quick);
test.run('a repository with a tracked file under spirit/DEBUG is red on the folder rule', 0.8, async function () {
  return (await verdict('folder', GONE)) === false;
}, test.limit.quick);
test.run('a script that requires spirit/DEBUG/script.js is red on the naming rule', 0.8, async function () {
  return (await verdict('names', NAMED)) === false;
}, test.limit.quick);
test.run('a test that fetches from the /DEBUG/ route is red on the naming rule', 0.8, async function () {
  return (await verdict('route', NAMED)) === false;
}, test.limit.quick);
test.run('a page that loads from the /DEBUG/ route is red on the naming rule too', 0.8, async function () {
  return (await verdict('routePage', NAMED)) === false;
}, test.limit.quick);
test.run('the rule module and its own test may name the folder and the route they judge', 0.8, async function () {
  return (await verdict('rule', NAMED)) === true;
}, test.limit.quick);
