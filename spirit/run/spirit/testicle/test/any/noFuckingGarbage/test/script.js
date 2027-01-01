'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/noFuckingGarbage/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const ROUTE = 'spirit/testicle/test/noFuckingGarbage/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

plant('spirit/zz/script.js', "'use strict';\nmodule.exports = {};\n");
plant('spirit/zz/test/script.md', '# zz\n');
const KEEPS = plant('spirit/zz/test/script.js', "'use strict';\n");
const BREAKS = plant('spirit/zz/test/orphan.js', "'use strict';\n");
const RECORD = plant('spirit/zz/test/script.json', '{}\n');
const LOST_RECORD = plant('spirit/zz/test/orphan2.json', '{}\n');
const LAID = plant('spirit/zz/test/zz-laid.html', '<div></div>\n');
const STRAY = plant('spirit/zz/test/nothing-laid.html', '<div></div>\n');

const RULE_TITLE = 'every file in a test folder matches a production file: none is garbage';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, files: function () { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(PLANT); }, spirit: SPIRIT, node: { node: null } });
  for (const t of kept) {
    let v = null;
    try { v = (await t.body()) === true; } catch (e) { v = null; }
    if (t.title === title) return v;
  }
  return null;
}

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
});
test.run('a planted test of the module beside its folder, its spec with it, keeps the rule', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === true;
});
test.run('a planted test named after no module is red', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === false;
});
test.run('the record testicle keeps beside a test (test/script.json beside test/script.js) keeps the rule', 0.4, async function () {
  return (await verdict(RECORD, RULE_TITLE)) === true;
});
test.run('a json in a test folder beside no test of its name is red', 0.4, async function () {
  return (await verdict(LOST_RECORD, RULE_TITLE)) === false;
});
test.run('a laid page named after the folder of a script.js module keeps the rule', 0.4, async function () {
  return (await verdict(LAID, RULE_TITLE)) === true;
});
test.run('a laid page named after no module nor folder is red', 0.4, async function () {
  return (await verdict(STRAY, RULE_TITLE)) === false;
});

const REPO = path.resolve(RUN, '..', '..');
const TREE_ROUTE = 'spirit/testicle/test/noFuckingGarbage/test/tree';
test.after(function () { try { fs.rmSync(tempFolder.path(TREE_ROUTE), { recursive: true, force: true }); } catch (e) {  } });
const RULE_FILE = path.join(RUN, 'spirit', 'testicle', 'test', 'any', 'noFuckingGarbage', 'script.js');
const CHECK = 'every production script has its own test';
const HAS = 'spirit/zzGarbage/has.js';
const LACKS = 'spirit/zzGarbage/lacks.js';
const VENDORED = 'spirit/element/codeMirror/zzVendored.js';
const TREE_PLANT = {};
TREE_PLANT[HAS] = '\'use strict\';\n// has, with its own test\n';
TREE_PLANT['spirit/zzGarbage/test/has.js'] = '\'use strict\';\n// the test of has\n';
TREE_PLANT['spirit/zzGarbage/test/has.md'] = '# the test of has\n';
TREE_PLANT[LACKS] = '\'use strict\';\n// lacks, no test of its own\n';
TREE_PLANT[VENDORED] = '\'use strict\';\n// a vendored script, no test of its own\n';

let root = null, run = null;
async function lineOf(arg, check, env) {
  let out = '';
  out = String((await childNode.runAsync({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/none/script.js', arg ? [arg] : []), cwd: run, env: Object.assign({}, process.env, { SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/noFuckingGarbage' }, env || {}) })).stdout || '');
  let script = '';
  let found = null;
  out.split('\n').forEach(function (l) {
    const t = l.replace(/^\*+\s*/, '').trim();
    const m = /^(.*) ([✅❌])$/.exec(t);
    if (!m) { if (t && !/^\*|Test completed/.test(t)) script = t; return; }
    if (!found && m[1] === (check || CHECK)) found = { red: m[2] === '❌', script: script };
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
  const listed = jobRun.output({ command: 'git', args: ['ls-files', '--', 'spirit/run/spirit/zzGarbage'], cwd: root }).split('\n').filter(Boolean);
  const planted = Object.keys(TREE_PLANT).filter(function (f) { return f.indexOf('spirit/zzGarbage/') === 0; });
  return (planted.length === 4 && listed.length === planted.length) || false;
}, { setup: true, why: 'it copies every tracked file into a scratch tree' });

test.run('the rule holds the check "every production script has its own test", at severity 0.2', 0.2, function () {
  const src = fs.readFileSync(RULE_FILE, 'utf8');
  return /test\.over\(\s*'every production script has its own test'\s*,\s*0\.2\s*,/.test(src) || false;
});

test.run('over the whole tree, with a script missing its own test, the check is red', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf('');
  return (!!l && l.red) || false;
}, { why: 'it runs the none runner over the whole scratch tree' });
test.run('handed spirit.js, it judges the whole tree the same', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf('spirit/script.js');
  return (!!l && l.red) || false;
}, { why: 'it runs the none runner over the whole scratch tree' });

test.run('handed a script with its own test, the check is green', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(HAS);
  return (!!l && !l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('handed a script with no own test, the check is red, under that script', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(LACKS);
  return (!!l && l.red && l.script.indexOf(LACKS) !== -1) || false;
}, { why: 'it runs the none runner in the scratch tree' });
const NAME_CHECK = 'a product script is called <name>/script.js';
test.run('handed spirit/element/codeEditor/script.js, our editor element, the script.js name check is made and green: no script is let off it', 0.2, async function () {
  if (!run || !fs.existsSync(path.join(run, 'spirit', 'element', 'codeEditor', 'script.js'))) return false;
  const l = await lineOf('spirit/element/codeEditor/script.js', NAME_CHECK);
  return (!!l && !l.red) || false;
}, { why: 'it runs the none runner in the scratch tree' });
test.run('handed another ./<name>.js, the script.js name check is red under it', 0.2, async function () {
  if (!run) return false;
  const l = await lineOf(LACKS, NAME_CHECK);
  return (!!l && l.red && l.script.indexOf(LACKS) !== -1) || false;
}, { why: 'it runs the none runner in the scratch tree' });

test.run('it starts no git for the tree: it reads the files it is handed in tools.files', 0.2, async function () {
  const jobs = spirit.requireScript('spirit/job/run/script.js');
  const was = { run: jobs.run, runSync: jobs.runSync, runAsync: jobs.runAsync, output: jobs.output };
  const S = require(require('path').join(__dirname, '../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/any/noFuckingGarbage/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../..', 'script.js')), '..', '..');
  const TWO = ['spirit/app/desk/element/deskDetails/script.js', 'spirit/app/file/element/script.js'];
  let asked = 0;
  let listed = 0;
  Object.keys(was).forEach(function (k) { jobs[k] = function (o) { if (o && o.command === 'git') asked += 1; return was[k].apply(this, arguments); }; });
  const judge = async function (batch) {
    const tools = { files: function () { listed += 1; return S.requireScript('spirit/testicle/run/none/script.js').filesOf(RUN_AT); }, run: RUN_AT, spirit: S, node: { node: null }, batch: batch, forbids: {} };
    for (const one of TWO) {
      const bodies = [];
      tools.test = { run: function (t, sev, body) { bodies.push(body); }, over: function (t, sev, files, judgeOne) { bodies.push(async function () { const l = typeof files === 'function' ? await files() : files; if (Array.isArray(l)) for (const f of l.slice(0, 3)) await judgeOne(f); }); }, hold: function () {}, release: function () {}, after: function () {}, forScript: function (s, fn) { fn(); } };
      try { RULE.checks(one, tools); } catch (e) {  }
      for (const b of bodies) { try { await b(); } catch (e) {  } }
    }
  };
  try {
    await judge(true); await judge(false);
    return (asked === 0 && listed > 0) || false;
  } finally { Object.assign(jobs, was); }
}, { why: 'it judges two scripts of the checkout four times, reading the tree' });
