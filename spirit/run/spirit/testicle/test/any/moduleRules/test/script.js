'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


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
const PLAIN = plant('spirit/zz/plain/script.js', "'use strict';\nconst other = require('../keeps/script.js');\nmodule.exports = { other: other };\n");
const PREFIXED = plant('spirit/zz/prefixed/script.js', "'use strict';\nconst sqlite = require('node:sqlite');\nconst P = spirit.requireScript('spirit/path/script.js');\nmodule.exports = { sqlite: sqlite, P: P };\n");
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

const RULE_TITLE = 'it starts with \'use strict\' and loads the tree only through spirit.requireScript';
const LOAD_TITLE = 'it loads only node\'s own modules by a plain require';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
});
test.run('it hands out codeOf and moduleRulesAt, the code reader and the module reading the other rule modules ask', 0.4, function () {
  if (typeof RULE.codeOf !== 'function' || typeof RULE.moduleRulesAt !== 'function') return false;
  const blanked = RULE.codeOf("var a = 'require(1)'; // b\n", true);
  return (blanked === "var a = '          ';     \n" && RULE.moduleRulesAt(PLANT, KEEPS).early === false && RULE.moduleRulesAt(PLANT, PLAIN).early === true) || false;
});
test.run('quotesTitles is true for a script record, test/<name>.json, and the four published files quoting titles, false for the rest', 0.4, function () {
  if (typeof RULE.quotesTitles !== 'function') return false;
  const yes = ['spirit/app/adapter/test/script.json', 'spirit/element/codeEditor/test/script.json', 'spirit/run/spirit/server/test/script.json', 'platform/windows/testState.json', 'platform/windows/testState.md', 'platform/wsl/generalTests.md', 'platform/wsl/ownSuites.md'];
  const no = ['spirit/app/adapter/script.json', 'spirit/element/codeEditor/script.json', 'spirit/app/adapter/test/sub/script.json', 'spirit/server/test/script.js', 'spirit/server/test/script.md', 'platform/windows/packets.md', 'platform/windows/README.md', 'platform/windows/sub/testState.md', 'xplatform/windows/testState.md', ''];
  return (yes.every(RULE.quotesTitles) && !no.some(RULE.quotesTitles)) || false;
});
const SAYS = plant('spirit/zz/says/script.js', "'use strict';\nfunction checks(t) {\n  t.test.run('it names no zz\\'s word', 0.4, function () { return true; });\n}\nmodule.exports = { checks: checks };\n");
test.run('titlesOut takes every title a rule module says out of a text, as written, JSON-escaped or cut, every rule module given none', 0.4, function () {
  if (typeof RULE.titlesOut !== 'function') return false;
  const text = '{"title": "it names no zz\'s word", "note": "the word stays"}\n| it names no zz\'s word | 1 |\n';
  const out = RULE.titlesOut(text, SAYS);
  return (out.indexOf("it names no zz's word") === -1 && out.indexOf('the word stays') !== -1 && RULE.titlesOut('x', path.join(PLANT, 'spirit/zz/none.js')) === 'x' && RULE.titlesOut('a every spirit.requireScript of a written path names a file that exists b') === 'a  b' && RULE.titlesOut('a every spirit.requireScript of a path b') === 'a every spirit.requireScript of a path b') || false;
});
const WRITTEN_TITLE = 'every spirit.requireScript of a written path in it names a file that exists';
const QUOTED = plant('spirit/zz/quoted/script.js', "'use strict';\nrequire('../../script.js');\nconst text = \"const T = spirit.requireScript('spirit/gone/script.js');\\n\";\nmodule.exports = { text: text };\n");
const CALLED = plant('spirit/zz/called/script.js', "'use strict';\nconst spirit = require('../../script.js');\nmodule.exports = spirit.requireScript('spirit/gone/script.js');\n");
test.run('a requireScript written inside a string, the text of a file a test plants, is no call: a missing path there keeps the rule', 0.4, async function () {
  return (await verdict(QUOTED, WRITTEN_TITLE)) === true;
});
test.run('a requireScript called in code with a written path no file stands at breaks the rule', 0.4, async function () {
  return (await verdict(CALLED, WRITTEN_TITLE)) === false;
});
test.run('a planted script with use strict, a node module and spirit.requireScript, loading no spirit/script.js, keeps the shape and the load rule', 0.4, async function () {
  return ((await verdict(KEEPS, RULE_TITLE)) === true && (await verdict(KEEPS, LOAD_TITLE)) === true) || false;
});
test.run('a node module only named with its node: prefix, node:sqlite, is node\'s own: a planted script requiring it keeps the shape and the load rule', 0.4, async function () {
  return ((await verdict(PREFIXED, RULE_TITLE)) === true && (await verdict(PREFIXED, LOAD_TITLE)) === true) || false;
});
test.run('a planted script without use strict is red on the shape', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === false;
});
test.run('loading spirit/script.js is climbRules\' to judge: a planted script climbing to it keeps both module rules', 0.4, async function () {
  return ((await verdict(CLIMBS, RULE_TITLE)) === true && (await verdict(CLIMBS, LOAD_TITLE)) === true) || false;
});
test.run('a planted script loading a tree script by a plain require is red on the load rule too', 0.4, async function () {
  return (await verdict(PLAIN, LOAD_TITLE)) === false;
});
test.run('a planted script loading a tree script by a plain require is red on the shape', 0.4, async function () {
  return (await verdict(PLAIN, RULE_TITLE)) === false;
});

const RUN = spirit.runRoot;
const REPO = path.resolve(RUN, '..', '..');
const TREE_ROUTE = 'spirit/testicle/test/moduleRules/test/tree';
test.after(function () { try { fs.rmSync(tempFolder.path(TREE_ROUTE), { recursive: true, force: true }); } catch (e) {  } });
const TREE_PLANT = {};
const LATE = 'spirit/zzGarbage/late.js';
TREE_PLANT[LATE] = '\'use strict\';\nconst fs = require(\'fs\');\nrequire(\'../spirit.js\');\n';

let root = null, run = null;
async function lineOf(arg, check, env) {
  let out = '';
  out = String((await childNode.runAsync({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/none/script.js', arg ? [arg] : []), cwd: run, env: Object.assign({}, process.env, { SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/moduleRules' }, env || {}) })).stdout || '');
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

test.run('a scratch tree is made of the tracked files and the planted scripts, in a git index of its own', 0.2, async function () {
  root = tempFolder(TREE_ROUTE);
  const staged = jobRun.output({ command: 'git', args: ['ls-files', '-s', '--', 'spirit/run'], cwd: REPO }).split('\n').filter(Boolean)
    .filter(function (l) { return fs.existsSync(path.join(REPO, l.split('\t')[1])); });
  const files = staged.map(function (l) { return l.split('\t')[1]; });
  new Set(files.map(function (f) { return path.dirname(path.join(root, f)); })).forEach(function (d) { fs.mkdirSync(d, { recursive: true }); });
  await Promise.all(files.map(function (f) { return fs.promises.copyFile(path.join(REPO, f), path.join(root, f)); }));
  run = path.join(root, 'spirit', 'run');
  Object.keys(TREE_PLANT).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(run, f)), { recursive: true }); fs.writeFileSync(path.join(run, f), TREE_PLANT[f]); });
  jobRun.output({ command: 'git', args: ['init', '-q'], cwd: root });
  fs.writeFileSync(path.join(root, '.git', 'objects', 'info', 'alternates'), path.resolve(REPO, jobRun.output({ command: 'git', args: ['rev-parse', '--git-common-dir'], cwd: REPO }).trim(), 'objects') + '\n');
  jobRun.output({ command: 'git', args: ['update-index', '--index-info'], cwd: root, input: staged.join('\n') + '\n' });
  jobRun.output({ command: 'git', args: ['add', '--'].concat(Object.keys(TREE_PLANT).map(function (p) { return 'spirit/run/' + p; })), cwd: root });
  const listed = Object.keys(TREE_PLANT).filter(function (f) { return jobRun.output({ command: 'git', args: ['ls-files', '--', 'spirit/run/' + f], cwd: root }).trim() !== ''; });
  return listed.length === Object.keys(TREE_PLANT).length || false;
}, { setup: true, why: 'it copies every tracked file into a scratch tree' });

test.run('the general rules pass spirit.js itself: it sets the global spirit before its first require', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf('spirit/script.js', 'it sets the global spirit before its first require');
  return (!!l && !l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('a module loading another file by a plain require goes red on the load rule', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(LATE, LOAD_TITLE);
  return (!!l && l.red && l.script.indexOf(LATE) !== -1) || false;
}, { why: 'it runs the none runner in the scratch tree' });

