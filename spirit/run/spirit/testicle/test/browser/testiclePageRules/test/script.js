'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/testiclePageRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/testiclePageRules/test/script';
const ROOT = tempFolder(ROUTE);
const REPO = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..', '..');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const git = function (side, args) { return require('child_process').execFileSync('git', args, { cwd: path.join(ROOT, side), encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] }); };
const gitOk = function (side, args) { try { git(side, args); return true; } catch (e) { return false; } };
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function gitTree(side) { return gitOk(side, ['init', '-q']) && gitOk(side, ['add', '-A']); }
async function verdict(side, rel, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { return true; } }); } };
  RULE.checks(rel, { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

plant('good', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nmodule.exports = {};\n");
plant('nul', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nmodule.exports = '\\u0000';\n");
fs.mkdirSync(path.join(runOf('nulbyte'), 'spirit/app/testicle/zz'), { recursive: true });
fs.writeFileSync(path.join(runOf('nulbyte'), 'spirit/app/testicle/zz/script.js'), Buffer.from([0x27, 0x75, 0x00, 0x27, 0x0a]));
plant('throws', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nthrow new Error('at the top');\n");
plant('empty', 'spirit/run/spirit/app/testicle/zz/other.js', "'use strict';\n");
const MADE = { good: gitTree('good'), nul: gitTree('nul'), nulbyte: gitTree('nulbyte'), throws: gitTree('throws'), empty: gitTree('empty') };
const REL = 'spirit/app/testicle/zz/script.js';
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it applies to a product script under spirit/app/testicle, and not to a test file, a temp file, another branch or a file that is no .js', 0.4, function () {
  return (RULE.appliesTo('spirit/app/testicle/zz/script.js') === true && RULE.appliesTo('spirit/app/testicle/test/script.js') === false && RULE.appliesTo('spirit/app/testicle/temp/x/script.js') === false &&
    RULE.appliesTo('spirit/element/zz/script.js') === false && RULE.appliesTo('spirit/app/testicle/zz/note.md') === false && RULE.appliesTo('') === false) || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return Object.keys(MADE).every(function (k) { return MADE[k]; }) || false;
}, test.limit.quick);
test.run('a script with no NUL byte passes, and one holding a real NUL byte, or none there, is red; the text of an escape is no NUL byte', 0.8, async function () {
  const t = 'it holds no NUL byte, so a page can load it as text';
  return ((await verdict('good', REL, t)) === true && (await verdict('nul', REL, t)) === true && (await verdict('nulbyte', REL, t)) === false && (await verdict('empty', REL, t)) === false) || false;
}, test.limit.quick);
test.run('a script that throws at its top level is red, and one that does not passes', 0.8, async function () {
  const t = 'it throws nothing at its top level';
  return ((await verdict('good', REL, t)) === true && (await verdict('throws', REL, t)) === false && (await verdict('empty', REL, t)) === false) || false;
}, test.limit.quick);
