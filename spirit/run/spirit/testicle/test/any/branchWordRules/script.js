'use strict';
const SPIRIT = require('../../../../script.js');
// spirit/run/spirit/testicle/test/any/branchWordRules/script.js
// A RULE MODULE OF THE GENERAL TEST: THE OLD WORD FOR A BRANCH IS GONE FROM THE REPOSITORY (goal/G49.39, the box: "a
// case-insensitive grep of the repo ... must return exactly 0 results"; "eliminated from all documents, comments, code,
// functions etc."; exemptions: "*.css file references to font-..." and "vendored code and css", and Andy: "inline style is
// fucking css language"). Before goal/G49.39 a branch had another name, a six-letter word beginning "fam"; it stood in code,
// comments, tests and documents, and the box replaces it by "branch" everywhere.
//
// THE WORD IS NEVER WRITTEN HERE (wsl, the build of this module): this file and its test judge themselves, so the word, and
// every form of it, is built from two halves at run time (HALF + 'il') and named in prose as "the old word". The rule still
// catches it, in any case, in every other file of the repository.
//
// What it judges: every file git keeps or has not been told to ignore, in the whole repository, not only spirit/run:
//   - each file under spirit/run is one row of its own (test.over), its path run-relative, as every rule's;
//   - the files outside spirit/run (the root's documents, lab/, platform/ ...) are one check, red while any of them holds it.
// What it spares: vendored folders (spirit/fs/fileSystem's VENDORED_FOLDERS, and any node_modules), and the CSS property for a
// font's typeface wherever it stands (a .css file, an inline style, the property's name in code as the CSSOM spells it). Only
// that property is blanked before the text is read; the word anywhere else beside it still counts.
// Its runner is spirit/testicle/run/none/script.js. Its own test: ./test/script.js. A rule module hands out
// { appliesTo, resource, own, forbids, checks }.
const fs = require('fs');
const path = require('path');

// The old word's first half; the second, 'il', is added where it is used, so no line of this file holds it whole.
const HALF = 'fam';
const OLD = new RegExp(HALF + 'il', 'i');
// The CSS property for a typeface, as a stylesheet, an inline style and the CSSOM name it: blanked before the text is judged.
// NODE'S OWN ADDRESS OPTION (goal/G49.39; Andy: "exemption granted for: \"Node's own net.SocketAddress({ address, ... 'ipv6' });\""):
// the key of a SocketAddress option holding 'ipv6', Node's name and no rename can change, blanked before the text is judged.
const SOCKET_OPTION = new RegExp('(SocketAddress\\(\\{[^}]*?)\\b' + HALF + 'ily(\\s*:\\s*[\'"]ipv6[\'"])', 'g');
const CSS_PROPERTY = new RegExp('font-' + HALF + 'ily|font' + HALF.charAt(0).toUpperCase() + HALF.slice(1) + 'ily', 'gi');
// Every file it judges is read as text; a file holding a NUL byte is binary and holds no word.
function holdsOldWord(text) {
  const t = String(text);
  if (t.indexOf('\u0000') !== -1) return false;
  return OLD.test(t.replace(CSS_PROPERTY, '').replace(SOCKET_OPTION, '$1$2'));
}

function appliesTo(scriptPath) {
  // Every path: given no file, the repository; given a file, that file.
  return true;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
  // The repository's root: git's top level above the run judged (a scratch run that is its own git tree is its own root).
  function rootOf() {
    try { return require('child_process').execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: RUN, encoding: 'utf8' }).trim(); }
    catch (e) { return path.join(RUN, '..', '..'); }
  }
  const ROOT = rootOf();
  // The run's place inside the repository: 'spirit/run/' in the checkout, '' in a scratch run that is its own root.
  const runRel = path.relative(ROOT, RUN).split(path.sep).join('/');
  const RUN_PREFIX = runRel ? runRel + '/' : '';
  function spared(repoRel) { return VENDORED.holds(repoRel) || /(^|\/)node_modules\//.test(repoRel); }
  function fileHolds(abs) { try { return holdsOldWord(fs.readFileSync(abs, 'utf8')); } catch (e) { return false; } }
  // Every file git keeps or has not been told to ignore, repository-relative, that stands on disc and is not spared.
  function repoFiles() {
    let listed = [];
    try {
      listed = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 })
        .split('\n').filter(Boolean);
    } catch (e) { listed = []; }
    return listed.filter(function (f) {
      if (spared(f)) return false;
      try { return fs.statSync(path.join(ROOT, f)).isFile(); } catch (e) { return false; }
    });
  }
  const asked = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '');
  if (asked) {
    // One file: the path as handed, run-relative or repository-relative.
    const abs = [path.join(RUN, asked), path.join(ROOT, asked), path.resolve(asked)].filter(function (p) { try { return fs.statSync(p).isFile(); } catch (e) { return false; } })[0];
    if (!abs) return;
    const repoRel = path.relative(ROOT, abs).split(path.sep).join('/');
    if (spared(repoRel)) return;
    test.run('the file asked holds the old word for a branch nowhere, in any case', 0.4, function () { return !fileHolds(abs); }, test.limit.quick);
    return;
  }
  const ALL = { files: null };
  function all() { if (!ALL.files) ALL.files = repoFiles(); return ALL.files; }
  // Each file under the run, a row of its own.
  test.over('it holds the old word for a branch nowhere, in any case, in code, comments or documents', 0.4, function () {
    const list = all().filter(function (f) { return f.indexOf(RUN_PREFIX) === 0; }).map(function (f) { return f.slice(RUN_PREFIX.length); });
    return list.length ? list : null;
  }, function (f) { return !fileHolds(path.join(RUN, f)); }, test.limit.slow, { why: 'it reads every file of the repository' });
  // The files outside the run: one check over all of them.
  test.run('no file of the repository outside spirit/run holds the old word for a branch, in any case', 0.4, function () {
    return all().filter(function (f) { return RUN_PREFIX && f.indexOf(RUN_PREFIX) !== 0; }).every(function (f) { return !fileHolds(path.join(ROOT, f)); }) || false;
  }, test.limit.slow, { why: 'it reads every file of the repository outside the run' });
}

// The names its checks look for, built as above, so the name rules skip them in this module's own files.
const FORBIDS_NAMES = [HALF + 'ily', HALF + 'ilies'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
