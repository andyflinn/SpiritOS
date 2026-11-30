'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/branchWordRules/test/script.js
// THE BRANCH WORD RULES MODULE ON A REPOSITORY OF ITS OWN (goal/G49.39; spec: ./script.md). A scratch repository, a git tree with
// spirit/run inside it, planted with files that hold the old word for a branch (in a comment, a name, a document, JSON, in capitals,
// outside spirit/run) and files that keep the rule (none at all, the CSS property for a typeface in a stylesheet, an inline style or
// the CSSOM, a binary file, vendored code, node_modules, an ignored file). ../script.js judges it; its checks are kept here and not
// reported, and each file's verdict is read. The old word is built from two halves here too (W), so this file holds none.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/branchWordRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/branchWordRules/test/script';
const REPO = path.join(tempFolder(ROUTE), 'repo');
const PLANT = path.join(REPO, 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plantAt(root, rel, text) { const at = path.join(root, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }
function plant(rel, text) { plantAt(PLANT, rel, text); }
const GIT = { made: false };
fs.mkdirSync(PLANT, { recursive: true });
try { require('child_process').execFileSync('git', ['init', '-q'], { cwd: REPO, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

// The old word, built from its halves, in the forms the box names.
const W = 'fam' + 'ily';
const W_CAP = W.charAt(0).toUpperCase() + W.slice(1);
const OVER = 'it holds the old word for a branch nowhere, in any case, in code, comments or documents';
const ONE = 'the file asked holds the old word for a branch nowhere, in any case';
const OUTSIDE = 'no file of the repository outside spirit/run holds the old word for a branch, in any case';

// Holding the word.
plant('spirit/zzComment/script.js', '// a ' + W + ' in a comment\nmodule.exports = {};\n');
plant('spirit/zzName/script.js', 'var make' + W_CAP + ' = 1;\nmodule.exports = { make' + W_CAP + ' };\n');
plant('spirit/zzDoc/script.md', '# the ' + W.toUpperCase() + ' of a branch\n');
plant('spirit/zzData/script.json', JSON.stringify({ kind: W.slice(0, -1) + 'ies' }));
plant('spirit/zzBoth/style.css', 'body { font-' + W + ': serif; } /* the ' + W + ' of it */\n');
// Keeping the rule.
plant('spirit/zzClean/script.js', '// a branch, by its spirit path\nmodule.exports = {};\n');
plant('spirit/zzCss/style.css', 'body { font-' + W + ': serif; }\n');
plant('spirit/zzInline/page.html', '<div style="font-' + W + ': monospace">x</div>\n');
plant('spirit/zzCssom/script.js', "document.body.style.font" + W_CAP + " = 'serif';\n");
// NODE'S OWN ADDRESS OPTION (Andy: "exemption granted for: \"Node's own net.SocketAddress({ address, <the word>: 'ipv6' });\""): spared,
// and only it; the same word as a name of ours beside it still counts.
plant('spirit/zzSocket/script.js', "new netlib.SocketAddress({ address: a, " + W + ": 'ipv6' });\n");
plant('spirit/zzSocketBoth/script.js', "new netlib.SocketAddress({ address: a, " + W + ": 'ipv6' });\nvar " + W + " = 4;\n");
plant('spirit/zzBinary/blob.bin', 'a\u0000' + W + '\u0000b');
// Not judged at all.
plant('spirit/element/codeMirror/zzVendored.js', '// ' + W + ' in vendored code\n');
plant('spirit/zzNm/node_modules/zz/index.js', '// ' + W + ' in node_modules\n');
plantAt(REPO, '.gitignore', 'spirit/run/spirit/zzIgnored/\n');
plant('spirit/zzIgnored/script.js', '// ' + W + ', ignored\n');
// Outside spirit/run.
plantAt(REPO, 'NOTES.md', '# notes: the ' + W + ' word\n');

// What checks says, kept and not reported.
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
