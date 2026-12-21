'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/oldNameRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/oldNameRules/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

function runOf(side) { return path.join(ROOT, side, 'spirit', 'run'); }
function write(at, text) { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }
function plant(side, rel, text) { return write(path.join(runOf(side), rel), text); }
function plantRepo(side, rel, text) { return write(path.join(ROOT, side, rel), text); }
async function verdict(side, scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, over: function (t, severity, files, judge) { kept.push({ title: t, body: async function () { const l = typeof files === 'function' ? await files() : files; if (!Array.isArray(l)) return false; for (const f of l) { let v = false; try { v = await judge(f); } catch (e) { v = false; } if (v !== true) return false; } return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: runOf(side), spirit: SPIRIT, node: { node: null }, forbids: {} });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}
function gitTree(side) {
  try { jobRun.output({ command: 'git', args: ['init', '-q'], cwd: path.join(ROOT, side) }); jobRun.output({ command: 'git', args: ['add', '-A'], cwd: path.join(ROOT, side) }); return true; } catch (e) { return false; }
}

plant('keeps', 'spirit/zzOld/script.js', "'use strict';\nmodule.exports = {};\n");
plant('breaks', 'spirit/zzOld/script.js', "'use strict';\nmodule.exports = {};\n");
plant('breaks', 'spirit/zzOld/add.warning.txt', 'a warning\n');
const MADE = { keeps: gitTree('keeps'), breaks: gitTree('breaks') };

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted repositories are git trees', 0.2, function () {
  return (MADE.keeps && MADE.breaks) || false;
}, test.limit.quick);
const RULE_TITLE = 'no <verb>.warning.txt is left';
test.run('a planted repository with no <verb>.warning.txt keeps the rule', 0.4, async function () {
  return (await verdict('keeps', '', RULE_TITLE)) === true;
}, test.limit.quick);
test.run('a planted repository holding a <verb>.warning.txt is red', 0.4, async function () {
  return (await verdict('breaks', '', RULE_TITLE)) === false;
}, test.limit.quick);

const SIX = [['openai', 'Chat'], ['pull', 'Origin'], ['push', 'Origin'], ['publish', 'Data'], ['peer', 'Branch', 'Search'], ['head', 'Less', 'Browser']].map(function (p) { return p.join(''); });
SIX.forEach(function (n) {
  plant('sixKeeps', 'spirit/app/' + n.toLowerCase() + '/script.js', "'use strict';\nmodule.exports = {};\n");
  if (n !== SIX[1]) plant('sixPath', 'spirit/app/' + n.toLowerCase() + '/script.js', "'use strict';\nmodule.exports = {};\n");
  plant('sixContent', 'spirit/app/' + n.toLowerCase() + '/script.js', "'use strict';\nmodule.exports = {};\n");
  plant('sixMissing', 'spirit/app/' + n.toLowerCase() + '/script.js', "'use strict';\nmodule.exports = {};\n");
});
fs.rmSync(path.join(runOf('sixMissing'), 'spirit', 'app', SIX[3].toLowerCase()), { recursive: true, force: true });
plant('sixPath', 'spirit/app/' + SIX[1] + '/script.js', "'use strict';\nmodule.exports = {};\n");
plant('sixContent', 'spirit/app/' + SIX[3].toLowerCase() + '/script.js', "'use strict';\nrequire('spirit/app/" + SIX[3] + "/script.js');\n");
const SIX_MADE = ['sixKeeps', 'sixPath', 'sixContent', 'sixMissing'].every(gitTree);
const NAMES_TITLE = 'no tracked file names one of the six folders in mixed case, by path or by content';
const STAND_TITLE = 'the six folders stand in lower case, each a folder of the repository';
test.run('the six-folder planted repositories are git trees', 0.2, function () { return SIX_MADE || false; }, test.limit.quick);
test.run('six lower-case folders and no mixed-case name keep the names rule green', 0.4, async function () {
  return (await verdict('sixKeeps', '', NAMES_TITLE)) === true;
}, test.limit.quick);
test.run('a mixed-case folder in a planted repository is red for the names rule', 0.4, async function () {
  return (await verdict('sixPath', '', NAMES_TITLE)) === false;
}, test.limit.quick);
test.run('a mixed-case name inside a file in a planted repository is red for the names rule', 0.4, async function () {
  return (await verdict('sixContent', '', NAMES_TITLE)) === false;
}, test.limit.quick);
test.run('six lower-case folders keep the stand-in-lower-case rule green', 0.4, async function () {
  return (await verdict('sixKeeps', '', STAND_TITLE)) === true;
}, test.limit.quick);
test.run('a planted repository missing one lower-case folder is red for the stand-in-lower-case rule', 0.4, async function () {
  return (await verdict('sixMissing', '', STAND_TITLE)) === false;
}, test.limit.quick);
const BK_TITLE = 'no tracked file mentions backup, in any case, by path or by content (this rule\'s own three files and the third-party codeMirror folder apart)';
const CM_TITLE = 'the types commit and commitSelect are gone: no tracked path holds them and no tracked file names their path';
const STUB = "'use strict';\nmodule.exports = {};\n";
['bkKeeps', 'bkPath', 'bkContent', 'bkUpper', 'bkAside', 'cmKeeps', 'cmPath', 'cmContent', 'cmDotted'].forEach(function (side) {
  for (let i = 0; i < 101; i++) plant(side, 'spirit/zzAll/file' + i + '/script.js', STUB);
});
plant('bkPath', 'spirit/app/backup/script.js', STUB);
plant('bkContent', 'spirit/zzAll/file0/script.js', "'use strict';\n// the backup tool\nmodule.exports = {};\n");
plant('bkUpper', 'spirit/zzAll/file0/script.js', "'use strict';\nconst x = 'BackUp';\nmodule.exports = {};\n");
plant('bkAside', 'spirit/element/codeMirror/lib/codemirror.js', "'use strict';\nvar backup = 1;\n");
plant('bkAside', 'spirit/testicle/test/any/oldNameRules/script.js', "'use strict';\nvar backup = 1;\n");
plant('bkAside', 'spirit/testicle/test/any/oldNameRules/test/script.md', 'backup\n');
plant('cmPath', 'spirit/type/string/commit/script.js', STUB);
plant('cmContent', 'spirit/zzAll/file0/script.js', "'use strict';\nrequire('spirit/type/string/commitSelect/script.js');\n");
plant('cmDotted', 'spirit/zzAll/file0/script.js', "'use strict';\nconst t = 'spirit.type.string.commit';\n");
const FW = 'fam' + 'ily';
const FW_TITLE = 'no tracked file says the old word for a branch, in any case, by path or by content: CSS\'s font property and node\'s address option apart (this rule\'s own three files and the third-party codeMirror folder apart)';
['fwKeeps', 'fwPath', 'fwContent', 'fwUpper'].forEach(function (side) {
  for (let i = 0; i < 101; i++) plant(side, 'spirit/zzAll/file' + i + '/script.js', STUB);
  plant(side, 'spirit/zzAll/style/script.js', "'use strict';\nconst css = 'font-" + FW + ": serif; voice-" + FW + ": x';\nconst o = { fontF" + FW.slice(1) + ": 1 };\nconst a = { " + FW + ": 'ipv6' };\nmodule.exports = { css: css, o: o, a: a };\n");
});
plant('fwPath', 'spirit/zz' + FW + '/script.js', STUB);
plant('fwContent', 'spirit/zzAll/file0/script.js', "'use strict';\n// the " + FW + " of a process\nmodule.exports = {};\n");
plant('fwUpper', 'spirit/zzAll/file0/script.js', "'use strict';\nconst x = '" + FW.toUpperCase() + "';\nmodule.exports = {};\n");
const FW_MADE = ['fwKeeps', 'fwPath', 'fwContent', 'fwUpper'].every(gitTree);
test.run('a planted repository whose only mentions are CSS\'s font property and node\'s address option keeps the forbidden-word rule green', 0.6, async function () {
  return (FW_MADE && (await verdict('fwKeeps', '', FW_TITLE)) === true) || false;
}, test.limit.quick);
test.run('the forbidden word in a path of a planted repository is red', 0.6, async function () {
  return (FW_MADE && (await verdict('fwPath', '', FW_TITLE)) === false) || false;
}, test.limit.quick);
test.run('the forbidden word inside a file, a comment too, is red', 0.6, async function () {
  return (FW_MADE && (await verdict('fwContent', '', FW_TITLE)) === false) || false;
}, test.limit.quick);
test.run('the forbidden word in capitals inside a file is red', 0.6, async function () {
  return (FW_MADE && (await verdict('fwUpper', '', FW_TITLE)) === false) || false;
}, test.limit.quick);
const BK_MADE = ['bkKeeps', 'bkPath', 'bkContent', 'bkUpper', 'bkAside', 'cmKeeps', 'cmPath', 'cmContent', 'cmDotted'].every(gitTree);
test.run('the backup and commit planted repositories are git trees', 0.2, function () { return BK_MADE || false; }, test.limit.quick);
test.run('a planted repository with no mention of backup keeps the backup rule green', 0.4, async function () {
  return (await verdict('bkKeeps', '', BK_TITLE)) === true;
}, test.limit.quick);
test.run('a folder named backup in a planted repository is red for the backup rule', 0.4, async function () {
  return (await verdict('bkPath', '', BK_TITLE)) === false;
}, test.limit.quick);
test.run('the word backup inside a file, a comment too, is red for the backup rule', 0.4, async function () {
  return (await verdict('bkContent', '', BK_TITLE)) === false;
}, test.limit.quick);
test.run('BackUp in mixed case inside a file is red for the backup rule', 0.4, async function () {
  return (await verdict('bkUpper', '', BK_TITLE)) === false;
}, test.limit.quick);
test.run('the word backup in the codeMirror folder and in the rule\'s own three files keeps the backup rule green', 0.4, async function () {
  return (await verdict('bkAside', '', BK_TITLE)) === true;
}, test.limit.quick);
test.run('a planted repository with no commit type keeps the commit rule green', 0.4, async function () {
  return (await verdict('cmKeeps', '', CM_TITLE)) === true;
}, test.limit.quick);
test.run('a folder of the commit type is red for the commit rule', 0.4, async function () {
  return (await verdict('cmPath', '', CM_TITLE)) === false;
}, test.limit.quick);
test.run('a file requiring the path of commitSelect is red for the commit rule', 0.4, async function () {
  return (await verdict('cmContent', '', CM_TITLE)) === false;
}, test.limit.quick);
test.run('a file naming spirit.type.string.commit with dots is red for the commit rule', 0.4, async function () {
  return (await verdict('cmDotted', '', CM_TITLE)) === false;
}, test.limit.quick);
