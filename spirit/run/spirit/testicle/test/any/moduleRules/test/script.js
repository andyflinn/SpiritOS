'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/moduleRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
const PLANT = path.join(ROOT, 'spirit', 'run');
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const KEEPS = plant('spirit/zz/keeps/script.js', "'use strict';\nrequire('../../script.js');\nconst fs = require('fs');\nmodule.exports = { fs: fs };\n");
const BREAKS = plant('spirit/zz/breaks/script.js', "const fs = require('fs');\nmodule.exports = { fs: fs };\n");

const RULE_TITLE = 'it starts with \'use strict\', takes spirit first, and loads the tree only through spirit.requireScript';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it hands out codeOf and moduleRulesAt, the code reader and the module reading the other rule modules ask', 0.4, function () {
  if (typeof RULE.codeOf !== 'function' || typeof RULE.moduleRulesAt !== 'function') return false;
  const blanked = RULE.codeOf("var a = 'require(1)'; // b\n", true);
  return (blanked === "var a = '          ';     \n" && RULE.moduleRulesAt(PLANT, KEEPS).early === false && RULE.moduleRulesAt(PLANT, BREAKS).early === true) || false;
}, test.limit.quick);
test.run('a planted script with use strict that takes spirit first keeps the shape', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted script that starts with a plain require is red', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);

const { execSync, execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const REPO = path.resolve(RUN, '..', '..');
const TREE_ROUTE = 'spirit/testicle/test/moduleRules/test/tree';
test.after(function () { try { fs.rmSync(tempFolder.path(TREE_ROUTE), { recursive: true, force: true }); } catch (e) {  } });
const TREE_PLANT = {};
const LATE = 'spirit/zzGarbage/late.js';
TREE_PLANT[LATE] = '\'use strict\';\nconst fs = require(\'fs\');\nrequire(\'../spirit.js\');\n';

let root = null, run = null;
function lineOf(arg, check, env) {
  let out = '';
  try { out = execFileSync(process.execPath, [path.join(run, 'spirit', 'testicle', 'run', 'none', 'script.js')].concat(arg ? [arg] : []), { cwd: run, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'], env: Object.assign({}, process.env, { SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/moduleRules' }, env || {}) }); } catch (e) { out = String((e && e.stdout) || ''); }
  let script = '';
  let found = null;
  out.split('\n').forEach(function (l) {
    const t = l.replace(/^\*+\s*/, '').trim();
    const m = /^(.*) ([✅❌])$/.exec(t);
    if (!m) { if (t && !/^\*|Test completed/.test(t)) script = t; return; }
    if (!found && m[1] === check) found = { red: m[2] === '❌', script: script };
  });
  return found;
}

test.run('a scratch tree is made of the tracked files and the planted scripts, in a git index of its own', 0.2, function () {
  root = tempFolder(TREE_ROUTE);
  execSync('git ls-files -- spirit/run', { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean)
    .filter(function (f) { return fs.existsSync(path.join(REPO, f)); })
    .forEach(function (f) { const d = path.join(root, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(REPO, f), d); });
  run = path.join(root, 'spirit', 'run');
  Object.keys(TREE_PLANT).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(run, f)), { recursive: true }); fs.writeFileSync(path.join(run, f), TREE_PLANT[f]); });
  execSync('git init -q && git add -A', { cwd: root, stdio: 'ignore' });
  const listed = Object.keys(TREE_PLANT).filter(function (f) { return execSync('git ls-files -- ' + JSON.stringify('spirit/run/' + f), { cwd: root, encoding: 'utf8' }).trim() !== ''; });
  return listed.length === Object.keys(TREE_PLANT).length || false;
}, test.limit.long, { why: 'it copies every tracked file into a scratch tree' });

test.run('the general rules pass spirit.js itself: it sets the global spirit before its first require', 0.2, function () {
  if (!run) return false;
  const l = lineOf('spirit/script.js', 'it sets the global spirit before its first require');
  return (!!l && !l.red) || false;
}, test.limit.slow, { why: 'it runs the none runner in the scratch tree' });
test.run('a module whose first require is not spirit.js goes red', 0.2, function () {
  if (!run) return false;
  const l = lineOf(LATE, 'it requires spirit.js first');
  return (!!l && l.red && l.script.indexOf(LATE) !== -1) || false;
}, test.limit.slow, { why: 'it runs the none runner in the scratch tree' });

const PRELOAD = 'spirit/testicle/hidden/script.js';
const PRELOAD_TITLE = 'it is the preload every process testicle starts loads first: it takes no spirit object, so no lab node holds a second tree, and needs only child_process, fs and path';
test.run('judged alone, the preload stands under its own check and under none that wants spirit first: plain, it is green', 0.6, async function () {
  const at = plant(PRELOAD, "'use strict';\nconst cp = require('child_process');\nconst fs = require('fs');\nconst path = require('path');\nmodule.exports = { cp: cp, fs: fs, path: path };\n");
  return ((await verdict(at, PRELOAD_TITLE)) === true && (await verdict(at, RULE_TITLE)) === null && (await verdict(at, 'it requires spirit.js first')) === null) || false;
}, test.limit.quick);
test.run('a preload that takes anything beyond child_process, fs and path is red on its own check', 0.6, async function () {
  const at = plant(PRELOAD, "'use strict';\nconst os = require('os');\nmodule.exports = { os: os };\n");
  return (await verdict(at, PRELOAD_TITLE)) === false;
}, test.limit.quick);
