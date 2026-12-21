'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/branchWordRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/branchWordRules/test/script';
const REPO = path.join(tempFolder(ROUTE), 'repo');
const PLANT = path.join(REPO, 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plantAt(root, rel, text) { const at = path.join(root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
function plant(rel, text) { plantAt(PLANT, rel, text); }
const GIT = { made: false };
fs.mkdirSync(PLANT, { recursive: true });
try { jobRun.output({ command: 'git', args: ['init', '-q'], cwd: REPO }); GIT.made = true; } catch (e) { GIT.made = false; }

const W = 'fam' + 'ily';
const W_CAP = W.charAt(0).toUpperCase() + W.slice(1);
const OVER = 'it holds the old word for a branch nowhere, in any case, in code, comments or documents';
const ONE = 'the file asked holds the old word for a branch nowhere, in any case';
const OUTSIDE = 'no file of the repository outside spirit/run holds the old word for a branch, in any case';

plant('spirit/zzComment/script.js', '// a ' + W + ' in a comment\nmodule.exports = {};\n');
plant('spirit/zzName/script.js', 'var make' + W_CAP + ' = 1;\nmodule.exports = { make' + W_CAP + ' };\n');
plant('spirit/zzDoc/script.md', '# the ' + W.toUpperCase() + ' of a branch\n');
plant('spirit/zzData/script.json', JSON.stringify({ kind: W.slice(0, -1) + 'ies' }));
plant('spirit/zzBoth/style.css', 'body { font-' + W + ': serif; } /* the ' + W + ' of it */\n');
plant('spirit/zzClean/script.js', '// a branch, by its spirit path\nmodule.exports = {};\n');
plant('spirit/zzCss/style.css', 'body { font-' + W + ': serif; }\n');
plant('spirit/zzInline/page.html', '<div style="font-' + W + ': monospace">x</div>\n');
plant('spirit/zzCssom/script.js', "document.body.style.font" + W_CAP + " = 'serif';\n");
plant('spirit/zzSocket/script.js', "new netlib.SocketAddress({ address: a, " + W + ": 'ipv6' });\n");
plant('spirit/zzSocketBoth/script.js', "new netlib.SocketAddress({ address: a, " + W + ": 'ipv6' });\nvar " + W + " = 4;\n");
plant('spirit/zzBinary/blob.bin', 'a\u0000' + W + '\u0000b');
plant('spirit/element/codeMirror/zzVendored.js', '// ' + W + ' in vendored code\n');
plant('spirit/zzNm/node_modules/zz/index.js', '// ' + W + ' in node_modules\n');
plantAt(REPO, '.gitignore', 'spirit/run/spirit/zzIgnored/\n');
plant('spirit/zzIgnored/script.js', '// ' + W + ', ignored\n');
plantAt(REPO, 'NOTES.md', '# notes: the ' + W + ' word\n');

function kept(scriptPath) {
  const out = { runs: [], overs: [] };
  const T = { limit: test.limit, run: function (t, s, body) { out.runs.push({ title: t, body: body }); },
    over: function (t, s, files, judge) { out.overs.push({ title: t, files: files, judge: judge }); },
    after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, forbids: {} });
  return out;
}
async function verdicts() {
  const one = kept('').overs.filter(function (o) { return o.title === OVER; })[0];
  if (!one) return null;
  const files = typeof one.files === 'function' ? await one.files() : one.files;
  if (!Array.isArray(files)) return null;
  const out = {};
  for (const f of files) { try { out[f] = (await one.judge(f)) === true; } catch (e) { out[f] = false; } }
  return out;
}
async function outsideVerdict() {
  const one = kept('').runs.filter(function (r) { return r.title === OUTSIDE; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return false; }
}
async function oneFile(rel) {
  const one = kept(rel).runs.filter(function (r) { return r.title === ONE; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return false; }
}

const V = {};
test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && RULE.forbids.length > 0 && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('it applies to every path, and to the whole repository', 0.4, function () {
  return (RULE.appliesTo('') === true && RULE.appliesTo('CLAUDE.md') === true && RULE.appliesTo('spirit/zz/script.js') === true) || false;
}, test.limit.quick);
test.run('the planted repository is a git tree with spirit/run inside it', 0.2, function () { return GIT.made || false; }, test.limit.quick);
test.run('the rule walks every file of the run', 0.4, async function () {
  V.v = await verdicts();
  return (!!V.v && 'spirit/zzComment/script.js' in V.v && 'spirit/zzClean/script.js' in V.v) || false;
}, test.limit.quick);
test.run('a file with the word in a comment is red', 0.4, function () { return (!!V.v && V.v['spirit/zzComment/script.js'] === false) || false; }, test.limit.quick);
test.run('a file with the word inside a name is red', 0.4, function () { return (!!V.v && V.v['spirit/zzName/script.js'] === false) || false; }, test.limit.quick);
test.run('a document with the word in capitals is red', 0.4, function () { return (!!V.v && V.v['spirit/zzDoc/script.md'] === false) || false; }, test.limit.quick);
test.run('a JSON file with the plural of the word is red', 0.4, function () { return (!!V.v && V.v['spirit/zzData/script.json'] === false) || false; }, test.limit.quick);
test.run('a stylesheet with the word beside the font property is red: only the property is spared', 0.4, function () { return (!!V.v && V.v['spirit/zzBoth/style.css'] === false) || false; }, test.limit.quick);
test.run('a file without the word keeps the rule', 0.4, function () { return (!!V.v && V.v['spirit/zzClean/script.js'] === true) || false; }, test.limit.quick);
test.run('the font property in a stylesheet keeps the rule', 0.4, function () { return (!!V.v && V.v['spirit/zzCss/style.css'] === true) || false; }, test.limit.quick);
test.run('the font property in an inline style keeps the rule', 0.4, function () { return (!!V.v && V.v['spirit/zzInline/page.html'] === true) || false; }, test.limit.quick);
test.run('the font property as the CSSOM names it keeps the rule', 0.4, function () { return (!!V.v && V.v['spirit/zzCssom/script.js'] === true) || false; }, test.limit.quick);
test.run("Node's SocketAddress option for an IPv6 address keeps the rule", 0.4, function () { return (!!V.v && V.v['spirit/zzSocket/script.js'] === true) || false; }, test.limit.quick);
test.run("the word as a name of ours beside Node's SocketAddress option is red: only the option is spared", 0.4, function () { return (!!V.v && V.v['spirit/zzSocketBoth/script.js'] === false) || false; }, test.limit.quick);
test.run('a binary file keeps the rule', 0.4, function () { return (!!V.v && V.v['spirit/zzBinary/blob.bin'] === true) || false; }, test.limit.quick);
test.run('vendored code is not judged', 0.4, function () { return (!!V.v && !('spirit/element/codeMirror/zzVendored.js' in V.v)) || false; }, test.limit.quick);
test.run('node_modules is not judged', 0.4, function () { return (!!V.v && !('spirit/zzNm/node_modules/zz/index.js' in V.v)) || false; }, test.limit.quick);
test.run('a file git ignores is not judged', 0.4, function () { return (!!V.v && !('spirit/zzIgnored/script.js' in V.v)) || false; }, test.limit.quick);
test.run('a file outside spirit/run with the word makes the outside check red', 0.4, async function () {
  return (await outsideVerdict()) === false || false;
}, test.limit.quick);
test.run('with that file cleaned, the outside check keeps the rule', 0.4, async function () {
  plantAt(REPO, 'NOTES.md', '# notes\n');
  return (await outsideVerdict()) === true || false;
}, test.limit.quick);
test.run('asked about one file holding the word, it answers red', 0.4, async function () {
  return (await oneFile('spirit/zzComment/script.js')) === false || false;
}, test.limit.quick);
test.run('asked about one file without it, it answers green', 0.4, async function () {
  return (await oneFile('spirit/zzClean/script.js')) === true || false;
}, test.limit.quick);

test.run('in a batch it asks git for the tree once, however many scripts it judges; outside a batch it asks again for every script', 0.2, async function () {
  const jobs = spirit.requireScript('spirit/job/run/script.js');
  const was = { run: jobs.run, runSync: jobs.runSync, runAsync: jobs.runAsync, output: jobs.output };
  const S = require(require('path').join(__dirname, '../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/any/branchWordRules/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../..', 'script.js')), '..', '..');
  const TWO = ['spirit/app/desk/element/deskDetails/script.js', 'spirit/app/file/element/script.js'];
  let asked = 0;
  Object.keys(was).forEach(function (k) { jobs[k] = function (o) { if (o && o.command === 'git') asked += 1; return was[k].apply(this, arguments); }; });
  const judge = async function (batch) {
    const tools = { run: RUN_AT, spirit: S, node: { node: null }, batch: batch, forbids: {} };
    for (const one of TWO) {
      const bodies = [];
      tools.test = { limit: test.limit, run: function (t, sev, body) { bodies.push(body); }, over: function (t, sev, files, judgeOne) { bodies.push(async function () { const l = typeof files === 'function' ? await files() : files; if (Array.isArray(l)) for (const f of l.slice(0, 3)) await judgeOne(f); }); }, hold: function () {}, release: function () {}, after: function () {}, forScript: function (s, fn) { fn(); } };
      try { RULE.checks(one, tools); } catch (e) {  }
      for (const b of bodies) { try { await b(); } catch (e) {  } }
    }
  };
  try {
    asked = 0; await judge(true); const inBatch = asked;
    asked = 0; await judge(false); const outside = asked;
    return (inBatch > 0 && outside === inBatch * 2) || false;
  } finally { Object.assign(jobs, was); }
}, test.limit.slow, { why: 'it judges two scripts of the checkout four times, reading the tree' });
