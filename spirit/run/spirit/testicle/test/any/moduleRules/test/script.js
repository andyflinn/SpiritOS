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

const KEEPS = plant('spirit/zz/keeps/script.js', "'use strict';\nconst fs = require('fs');\nconst P = spirit.requireScript('spirit/path/script.js');\nmodule.exports = { fs: fs, P: P };\n");
const BREAKS = plant('spirit/zz/breaks/script.js', "const fs = require('fs');\nmodule.exports = { fs: fs };\n");
const CLIMBS = plant('spirit/zz/climbs/script.js', "'use strict';\nrequire('../../script.js');\nconst fs = require('fs');\nmodule.exports = { fs: fs };\n");
const STARTED = plant('spirit/zz/started/script.js', "'use strict';\nrequire('../../script.js');\nconst fs = require('fs');\nif (require.main === module) fs.statSync('.');\nmodule.exports = { fs: fs };\n");
const PLAIN = plant('spirit/zz/plain/script.js', "'use strict';\nconst other = require('../keeps/script.js');\nmodule.exports = { other: other };\n");

const RULE_TITLE = 'it starts with \'use strict\', loads no spirit/script.js unless node starts it, and loads the tree only through spirit.requireScript';
const LOAD_TITLE = 'it loads no spirit/script.js itself unless node starts it; a test loads it first';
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
  return (blanked === "var a = '          ';     \n" && RULE.moduleRulesAt(PLANT, KEEPS).early === false && RULE.moduleRulesAt(PLANT, CLIMBS).early === true) || false;
}, test.limit.quick);
test.run('quotesTitles is true for a script record, test/<name>.json, and the four published files quoting titles, false for the rest', 0.4, function () {
  if (typeof RULE.quotesTitles !== 'function') return false;
  const yes = ['spirit/app/adapter/test/script.json', 'spirit/element/codeEditor/test/script.json', 'spirit/run/spirit/server/test/script.json', 'platform/windows/testState.json', 'platform/windows/testState.md', 'platform/wsl/generalTests.md', 'platform/wsl/ownSuites.md'];
  const no = ['spirit/app/adapter/script.json', 'spirit/element/codeEditor/script.json', 'spirit/app/adapter/test/sub/script.json', 'spirit/server/test/script.js', 'spirit/server/test/script.md', 'platform/windows/packets.md', 'platform/windows/README.md', 'platform/windows/sub/testState.md', 'xplatform/windows/testState.md', ''];
  return (yes.every(RULE.quotesTitles) && !no.some(RULE.quotesTitles)) || false;
}, test.limit.quick);
const SAYS = plant('spirit/zz/says/script.js', "'use strict';\nfunction checks(t) {\n  t.test.run('it names no zz\\'s word', 0.4, function () { return true; }, t.test.limit.quick);\n}\nmodule.exports = { checks: checks };\n");
test.run('titlesOut takes every title a rule module says out of a text, as written, JSON-escaped or cut, every rule module given none', 0.4, function () {
  if (typeof RULE.titlesOut !== 'function') return false;
  const text = '{"title": "it names no zz\'s word", "note": "the word stays"}\n| it names no zz\'s word | 1 |\n';
  const out = RULE.titlesOut(text, SAYS);
  return (out.indexOf("it names no zz's word") === -1 && out.indexOf('the word stays') !== -1 && RULE.titlesOut('x', path.join(PLANT, 'spirit/zz/none.js')) === 'x' && RULE.titlesOut('a every spirit.requireScript of a written path names a file that exists b') === 'a  b' && RULE.titlesOut('a every spirit.requireScript of a path b') === 'a every spirit.requireScript of a path b') || false;
}, test.limit.quick);
const WRITTEN_TITLE = 'every spirit.requireScript of a written path in it names a file that exists';
const QUOTED = plant('spirit/zz/quoted/script.js', "'use strict';\nrequire('../../script.js');\nconst text = \"const T = spirit.requireScript('spirit/gone/script.js');\\n\";\nmodule.exports = { text: text };\n");
const CALLED = plant('spirit/zz/called/script.js', "'use strict';\nconst spirit = require('../../script.js');\nmodule.exports = spirit.requireScript('spirit/gone/script.js');\n");
test.run('a requireScript written inside a string, the text of a file a test plants, is no call: a missing path there keeps the rule', 0.4, async function () {
  return (await verdict(QUOTED, WRITTEN_TITLE)) === true;
}, test.limit.quick);
test.run('a requireScript called in code with a written path no file stands at breaks the rule', 0.4, async function () {
  return (await verdict(CALLED, WRITTEN_TITLE)) === false;
}, test.limit.quick);
test.run('a planted script with use strict, a node module and spirit.requireScript, loading no spirit/script.js, keeps the shape and the load rule', 0.4, async function () {
  return ((await verdict(KEEPS, RULE_TITLE)) === true && (await verdict(KEEPS, LOAD_TITLE)) === true) || false;
}, test.limit.quick);
test.run('a planted script without use strict is red on the shape', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === false;
}, test.limit.quick);
test.run('a planted script that climbs to spirit/script.js is red on the shape and the load rule', 0.4, async function () {
  return ((await verdict(CLIMBS, RULE_TITLE)) === false && (await verdict(CLIMBS, LOAD_TITLE)) === false) || false;
}, test.limit.quick);
test.run('a planted script that node starts, asking require.main, may load spirit/script.js', 0.4, async function () {
  return ((await verdict(STARTED, RULE_TITLE)) === true && (await verdict(STARTED, LOAD_TITLE)) === true) || false;
}, test.limit.quick);
test.run('the relay preload, which node loads before the server script, may load spirit/script.js', 0.4, async function () {
  const at = plant('spirit/testicle/headLessChrome/relayPreload/script.js', "'use strict';\nconst SPIRIT = require('../../../script.js');\nmodule.exports = { SPIRIT: SPIRIT };\n");
  return ((await verdict(at, RULE_TITLE)) === true && (await verdict(at, LOAD_TITLE)) === true) || false;
}, test.limit.quick);
test.run('a planted script loading a tree script by a plain require is red on the shape', 0.4, async function () {
  return (await verdict(PLAIN, RULE_TITLE)) === false;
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
  try { out = execFileSync(process.execPath, SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/none/script.js', arg ? [arg] : []), { cwd: run, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'], env: Object.assign({}, process.env, { SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/moduleRules' }, env || {}) }); } catch (e) { out = String((e && e.stdout) || ''); }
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
test.run('a module loading another file by a plain require goes red on the load rule', 0.2, function () {
  if (!run) return false;
  const l = lineOf(LATE, LOAD_TITLE);
  return (!!l && l.red && l.script.indexOf(LATE) !== -1) || false;
}, test.limit.slow, { why: 'it runs the none runner in the scratch tree' });

const PRELOAD = 'spirit/testicle/hidden/script.js';
const PRELOAD_TITLE = 'it is the preload every process testicle starts loads first: it takes no spirit object, so no lab node holds a second tree, and needs only child_process, fs and path';
test.run('judged alone, the preload stands under its own check and under no load rule: plain, it is green', 0.6, async function () {
  const at = plant(PRELOAD, "'use strict';\nconst cp = require('child_process');\nconst fs = require('fs');\nconst path = require('path');\nmodule.exports = { cp: cp, fs: fs, path: path };\n");
  return ((await verdict(at, PRELOAD_TITLE)) === true && (await verdict(at, RULE_TITLE)) === null && (await verdict(at, LOAD_TITLE)) === null) || false;
}, test.limit.quick);
test.run('a preload that takes anything beyond child_process, fs and path is red on its own check', 0.6, async function () {
  const at = plant(PRELOAD, "'use strict';\nconst os = require('os');\nmodule.exports = { os: os };\n");
  return (await verdict(at, PRELOAD_TITLE)) === false;
}, test.limit.quick);
