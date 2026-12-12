'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/twigRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/twigRules/test/script';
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
plant('clean', 'spirit/run/spirit/zzApp/test/script.js', CLEAN);
plant('sibling', 'spirit/run/spirit/zzApp/script.js', CLEAN);
plant('sibling', 'spirit/run/spirit/zzApp/test/script-sibling-general.js', CLEAN);
plant('child', 'spirit/run/spirit/zzEl/script.js', CLEAN);
plant('child', 'spirit/run/spirit/zzEl/test/search-child-browser.js', CLEAN);
plant('words', 'spirit/run/spirit/zzApp/script.js', CLEAN);
plant('words', 'spirit/run/spirit/zzApp/test/script.js', "const note = 'a -child- or -sibling- word in a file is not a file name';\n");
plant('named', 'spirit/run/spirit/zzApp/script.js', CLEAN);
plant('named', 'spirit/run/spirit/zzApp/test/script-child-node.json', '{}');
plant('prod', 'spirit/run/spirit/zzTool/script.js', "const GENERAL = /-(child|sibling)-(general|node)\\.js$/;\n");
plant('prodLiteral', 'spirit/run/spirit/zzTool/script.js', "const m = name.indexOf('-sibling-');\n");
plant('prodTest', 'spirit/run/spirit/zzTool/test/script.js', "const f = 'x-sibling-general.js';\n");
const MADE = { prod: gitTree('prod'), prodLiteral: gitTree('prodLiteral'), prodTest: gitTree('prodTest'), clean: gitTree('clean'), sibling: gitTree('sibling'), child: gitTree('child'), words: gitTree('words'), named: gitTree('named') };

const READ = 'no production script tells a twig general test by its name: none holds -(child|sibling)-, -child- or -sibling-';
const TITLE = 'no file is a twig general test: none is named -child- or -sibling-, so every general test is a rule module of the product';
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return Object.keys(MADE).every(function (k) { return MADE[k]; }) || false;
}, test.limit.quick);
test.run('a repository with no -child- or -sibling- file keeps the rule, whatever its files say', 0.8, async function () {
  return ((await verdict('clean', TITLE)) === true && (await verdict('words', TITLE)) === true) || false;
}, test.limit.quick);
test.run('a suite named -sibling- under a test folder is red', 0.8, async function () {
  return (await verdict('sibling', TITLE)) === false;
}, test.limit.quick);
test.run('a suite named -child- under a test folder is red', 0.8, async function () {
  return (await verdict('child', TITLE)) === false;
}, test.limit.quick);
test.run('a file of any kind whose name carries -child- or -sibling- under a test folder is red', 0.8, async function () {
  return (await verdict('named', TITLE)) === false;
}, test.limit.quick);
test.run('a production script that holds the pattern -(child|sibling)- or the text -sibling- is red on the reading rule', 0.8, async function () {
  return ((await verdict('prod', READ)) === false && (await verdict('prodLiteral', READ)) === false) || false;
}, test.limit.quick);
test.run('a clean repository, and a test that only names such a file, keep the reading rule', 0.8, async function () {
  return ((await verdict('clean', READ)) === true && (await verdict('prodTest', READ)) === true && (await verdict('words', READ)) === true) || false;
}, test.limit.quick);
