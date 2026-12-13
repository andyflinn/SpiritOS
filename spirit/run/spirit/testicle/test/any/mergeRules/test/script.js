'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/mergeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/mergeRules/test/script';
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

plant('kept', 'spirit/run/spirit/zzRepo/test/script.json', JSON.stringify({ spec: { title: 'zz' } }));
plant('kept', '.gitattributes', '**/test/script.json merge=theirs\n');
plant('wrongline', 'spirit/run/spirit/zzRepo/test/script.json', JSON.stringify({ spec: { title: 'zz' } }));
plant('wrongline', '.gitattributes', '**/test/script.json merge=union\n');
plant('missing', 'spirit/run/spirit/zzRepo/test/script.json', JSON.stringify({ spec: { title: 'zz' } }));
plant('plain', 'spirit/run/spirit/zzRepo/script.js', "'use strict';\nmodule.exports = {};\n");
const MADE = { kept: gitTree('kept'), wrongline: gitTree('wrongline'), missing: gitTree('missing'), plain: gitTree('plain') };

const TITLE = 'a committed test/script.json is merged by the theirs driver: .gitattributes holds its line';
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return (MADE.kept && MADE.wrongline && MADE.missing && MADE.plain) || false;
}, test.limit.quick);
test.run('a repository with a committed test/script.json and the line **/test/script.json merge=theirs keeps the rule', 0.8, async function () {
  return (await verdict('kept', TITLE)) === true;
}, test.limit.quick);
test.run('a repository with a committed test/script.json and a line that names another merge is red', 0.8, async function () {
  return (await verdict('wrongline', TITLE)) === false;
}, test.limit.quick);
test.run('a repository with a committed test/script.json and no .gitattributes is red', 0.8, async function () {
  return (await verdict('missing', TITLE)) === false;
}, test.limit.quick);
test.run('a repository with no committed test/script.json needs no line and keeps the rule', 0.8, async function () {
  return (await verdict('plain', TITLE)) === true;
}, test.limit.quick);

const FILE = 'spirit/run/spirit/zzMerge/test/script.json';
const body = function (text) { return JSON.stringify({ spec: { segment: 'zz', title: text, paragraph: 'p' } }, null, 2) + '\n'; };
const merged = (function () {
  const side = 'merge';
  fs.mkdirSync(path.join(ROOT, side), { recursive: true });
  if (!fs.existsSync(path.join(REPO, '.gitattributes'))) return null;
  try {
    git(side, ['init', '-q', '-b', 'main']);
    git(side, ['config', 'user.email', 'a@b.c']);
    git(side, ['config', 'user.name', 'a']);
    git(side, ['config', 'merge.theirs.driver', 'cp %B %A']);
    write(path.join(ROOT, side, '.gitattributes'), fs.readFileSync(path.join(REPO, '.gitattributes'), 'utf8'));
    write(path.join(ROOT, side, FILE), body('base'));
    git(side, ['add', '-A']);
    git(side, ['commit', '-q', '-m', 'base']);
    git(side, ['checkout', '-q', '-b', 'b']);
    write(path.join(ROOT, side, FILE), body('from b'));
    git(side, ['commit', '-q', '-am', 'b edits']);
    git(side, ['checkout', '-q', 'main']);
    write(path.join(ROOT, side, FILE), body('from a'));
    git(side, ['commit', '-q', '-am', 'a edits']);
    git(side, ['merge', '-q', '--no-edit', 'b']);
    return fs.readFileSync(path.join(ROOT, side, FILE), 'utf8').replace(/\r\n/g, '\n');
  } catch (e) { return null; }
}());
test.run('the .gitattributes of the repository, with the theirs driver set in the test repository\'s own config, merges branch b into a: two edits of a test/script.json end as b had it', 0.8, function () {
  return merged === body('from b');
}, test.limit.quick);
