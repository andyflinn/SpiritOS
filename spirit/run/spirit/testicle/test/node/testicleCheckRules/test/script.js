'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/node/testicleCheckRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/testicleCheckRules/test/script';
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

plant('good', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nconst S = require('../../../script.js');\nmodule.exports = {};\n");
plant('plainFirst', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nconst fs = require('fs');\nmodule.exports = {};\n");
plant('syntax', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nconst = ;\n");
plant('noRequire', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nmodule.exports = {};\n");
plant('spiritPath', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nconst S = require('spirit/script.js');\n");
plant('runtime', 'spirit/run/spirit/app/testicle/zz/script.js', "'use strict';\nthrow new Error('only when it runs');\n");
plant('empty', 'spirit/run/spirit/app/testicle/zz/other.js', "'use strict';\n");
plant('good', 'spirit/run/spirit/script.js', "module.exports = {};\n");
plant('plainFirst', 'spirit/run/spirit/script.js', "module.exports = {};\n");
const MADE = { good: gitTree('good'), plainFirst: gitTree('plainFirst'), syntax: gitTree('syntax'), noRequire: gitTree('noRequire'), spiritPath: gitTree('spiritPath'), runtime: gitTree('runtime'), empty: gitTree('empty') };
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
test.run('a script node can read passes "node --check" even if it throws when run, and one with a syntax error, or none there, is red', 0.8, async function () {
  const t = 'node reads it as a script: node --check passes';
  return ((await verdict('good', REL, t)) === true && (await verdict('syntax', REL, t)) === false && (await verdict('runtime', REL, t)) === true && (await verdict('empty', REL, t)) === false) || false;
}, test.limit.quick);
test.run('a script whose first plain require is the spirit object, by its relative path or as spirit/script.js, passes, and so does one that requires nothing', 0.8, async function () {
  const t = 'its first plain require is the spirit object, spirit/script.js';
  return ((await verdict('good', REL, t)) === true && (await verdict('spiritPath', REL, t)) === true && (await verdict('noRequire', REL, t)) === true) || false;
}, test.limit.quick);
test.run('a script whose first plain require is another module is red', 0.8, async function () {
  return (await verdict('plainFirst', REL, 'its first plain require is the spirit object, spirit/script.js')) === false;
}, test.limit.quick);
