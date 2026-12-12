'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/testicleScriptRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/testicleScriptRules/test/script';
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
plant('commented', 'spirit/run/spirit/app/testicle/zz/script.js', "\n// a note first\n'use strict';\nmodule.exports = {};\n");
plant('loose', 'spirit/run/spirit/app/testicle/zz/script.js', "const a = 1;\n'use strict';\n");
plant('empty', 'spirit/run/spirit/app/testicle/zz/other.js', "'use strict';\n");
const MADE = { good: gitTree('good'), commented: gitTree('commented'), loose: gitTree('loose'), empty: gitTree('empty') };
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
test.run('a script on disc passes "it is a script on disc", and one that is not there is red', 0.8, async function () {
  return ((await verdict('good', REL, 'it is a script on disc')) === true && (await verdict('empty', REL, 'it is a script on disc')) === false) || false;
}, test.limit.quick);
test.run("a script headed by 'use strict' passes, whether a comment line comes first or not", 0.8, async function () {
  return ((await verdict('good', REL, "'use strict' heads it")) === true && (await verdict('commented', REL, "'use strict' heads it")) === true) || false;
}, test.limit.quick);
test.run("a script whose first line of code is not 'use strict' is red, and so is one that is not there", 0.8, async function () {
  return ((await verdict('loose', REL, "'use strict' heads it")) === false && (await verdict('empty', REL, "'use strict' heads it")) === false) || false;
}, test.limit.quick);
