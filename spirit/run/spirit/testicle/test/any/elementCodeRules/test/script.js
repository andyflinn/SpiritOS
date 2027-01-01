'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/elementCodeRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const ROUTE = 'spirit/testicle/test/elementCodeRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
});

const RUN = spirit.runRoot;
const REPO = path.resolve(RUN, '..', '..');
const TREE_ROUTE = 'spirit/testicle/test/elementCodeRules/test/tree';
test.after(function () { try { fs.rmSync(tempFolder.path(TREE_ROUTE), { recursive: true, force: true }); } catch (e) {  } });
const TREE_PLANT = {};
const LISTENS = 'spirit/element/zzListen/writer.js';
const DEAF = 'spirit/element/zzListen/deaf.js';
const WRITES = 'it sends writes and watches the store';
TREE_PLANT['spirit/element/zzListen/child.js'] = '\'use strict\';\nwindow.spirit.requireScript(\'spirit/element/search/script.js\');\nfunction branchOf(n) { return \'zz/\' + n; }\nvar made = function (o) { return { data: branchOf(o.table) }; };\nmodule.exports = { create: made };\n';
TREE_PLANT[LISTENS] = '\'use strict\';\nwindow.spirit.requireScript(\'spirit/element/zzListen/child.js\');\nvar ask = { op: \'set\', table: \'zz\' };\nmodule.exports = { create: function () { return ask; } };\n';
const WRAPPED = 'spirit/element/zzListen/wrapped.js';
TREE_PLANT[WRAPPED] = '\'use strict\';\nfunction keepAnswer(p) { return window.spirit.requireScript(p); }\nkeepAnswer(\'spirit/element/zzListen/child.js\');\nvar ask = { op: \'set\', table: \'zz\' };\nmodule.exports = { create: function () { return ask; } };\n';
TREE_PLANT[DEAF] ='\'use strict\';\nvar ask = { op: \'set\', id: \'zz\' };\nmodule.exports = { create: function () { return ask; } };\n';

const JOB_BUILT_TITLE = 'a one-shot job app\'s element is built on spirit/element/oneShotJobElement';
const JOB_OWN_TITLE = 'a one-shot job app\'s element draws no form, button or status of its own';
const JOB_FILLS = 'spirit/app/cognitive/job/zzfills/element/script.js';
const JOB_DRAWS = 'spirit/app/cognitive/job/zzdraws/element/script.js';
const JOB_ALONE = 'spirit/app/cognitive/job/zzalone/element/script.js';
TREE_PLANT[JOB_FILLS] = '\'use strict\';\nvar T = window.spirit.requireScript(\'spirit/element/oneShotJobElement/script.js\');\nmodule.exports = { create: function (host) { return Promise.resolve(T).then(function (t) { return t.create(host, { app: \'spirit/app/cognitive/job/zzfills/script.js\', widgets: {} }); }); } };\n';
TREE_PLANT[JOB_DRAWS] = '\'use strict\';\nvar T = window.spirit.requireScript(\'spirit/element/oneShotJobElement/script.js\');\nmodule.exports = { create: function (host) { var b = document.createElement(\'button\'); b.textContent = \'Go\'; host.appendChild(b); return Promise.resolve(T).then(function (t) { return t.create(host, { app: \'spirit/app/cognitive/job/zzdraws/script.js\', widgets: {} }); }); } };\n';
TREE_PLANT[JOB_ALONE] = '\'use strict\';\nmodule.exports = { create: function (host) { var d = document.createElement(\'div\'); d.textContent = \'my own form\'; host.appendChild(d); return { destroy: function () {} }; } };\n';

const CM_TITLE = 'it draws no CodeMirror itself: the CodeMirror element, spirit/element/codeEditor/script.js, is the only one that makes one';
const CM_VIA = 'spirit/element/zzCodeMirror/via.js';
const CM_DIRECT = 'spirit/element/zzCodeMirror/direct.js';
TREE_PLANT[CM_VIA] = '\'use strict\';\nvar M = window.spirit.requireScript(\'spirit/element/codeEditor/script.js\');\nmodule.exports = { create: function (host) { return Promise.resolve(M).then(function (m) { return m.create(host, { mode: \'read\', text: \'x\', path: \'x.json\' }); }); } };\n';
TREE_PLANT[CM_DIRECT] = '\'use strict\';\nmodule.exports = { create: function (host) { var cm = window.CodeMirror(host, { value: \'x\', readOnly: true }); return { destroy: function () {} }; } };\n';

let root = null, run = null;
async function lineOf(arg, check, env) {
  let out = '';
  out = String((await childNode.runAsync({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/none/script.js', arg ? [arg] : []), cwd: run, env: Object.assign({}, process.env, { SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/elementCodeRules' }, env || {}) })).stdout || '');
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

test.run('an element that writes and mounts a child on a branch, the child searching it, listens: the check is green', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(LISTENS, WRITES);
  return (!!l && !l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('an element that writes and asks its child on a branch through a wrapper of the loader, keepAnswer, listens: the check is green', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(WRAPPED, WRITES);
  return (!!l && !l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('an element that writes and listens to nothing, no watch, no search, no child on a branch: the check is red', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(DEAF, WRITES);
  return (!!l && l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('a one-shot job app\'s element that requires the common element and calls its create is built on it: the check is green', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(JOB_FILLS, JOB_BUILT_TITLE);
  return (!!l && !l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('a one-shot job app\'s element that does not require the common element is not built on it: the check is red', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(JOB_ALONE, JOB_BUILT_TITLE);
  return (!!l && l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('a one-shot job app\'s element that fills the template and draws nothing of its own keeps the own-parts check green', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(JOB_FILLS, JOB_OWN_TITLE);
  return (!!l && !l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('a one-shot job app\'s element that draws a button of its own is red on the own-parts check', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(JOB_DRAWS, JOB_OWN_TITLE);
  return (!!l && l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('an element that draws through the CodeMirror element keeps the CodeMirror check green', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(CM_VIA, CM_TITLE);
  return (!!l && !l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('an element that calls CodeMirror itself, window.CodeMirror(host, ...), is red on the CodeMirror check', 0.4, async function () {
  if (!run) return false;
  const l = await lineOf(CM_DIRECT, CM_TITLE);
  return (!!l && l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
