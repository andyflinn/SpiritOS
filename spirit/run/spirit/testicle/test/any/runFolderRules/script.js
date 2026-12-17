'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');
const TITLES = { quotes: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').quotesTitles, out: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').titlesOut };

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const FORBIDS = tools.forbids || {};
function unforbidden(rel, text) {
  const r = String(rel || '').replace(/^spirit\/run\//, '');
  const own = Object.keys(FORBIDS).filter(function (dir) { return (require('path').posix.dirname(r) === dir && require('path').posix.basename(r) === 'script.js') || r.indexOf(dir + '/test/') === 0; })[0];
  if (!own) return text;
  let t = String(text);
  FORBIDS[own].forEach(function (n) { t = t.split(n).join(String(n).replace(/[^\n]/g, ' ')); });
  return t;
}
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
function readSource(rel) { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\r\n?/g, '\n'); }
const REPO = path.join(RUN, '..', '..');
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const arg = String(ARGS[0] || '');
let full = '';
for (const p of [path.resolve(arg), path.join(RUN, arg), path.join(REPO, arg)]) {
  if (arg && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; }
}
const rel = full ? path.relative(RUN, full).split(path.sep).join('/') : arg;
const PROCESS_NAMED = /spirit\/run\/process\b|run:\/\/?process\b/;
function namesProcess(f) { try { return PROCESS_NAMED.test(unforbidden(f, fs.readFileSync(path.join(RUN, f), 'utf8'))); } catch (e) { return false; } }
function processFiles() {
  const tracked = require('child_process').execFileSync('git', ['ls-files'], { cwd: RUN, encoding: 'utf8' }).split('\n');
  return tracked.filter(function (f) {
    return /\.(js|html|json)$/.test(f) && !underTest(f) && !VENDORED_FOLDERS.holds(f) && fs.existsSync(path.join(RUN, f));
  });
}
const OLD_TEST = 'spirit/run/' + 'test/';
const OLD_NAMED = new RegExp(OLD_TEST.replace(/\//g, '\\/') + '|run:\\/\\/?' + 'test\\/');
function gitIn(cwd, args) { return require('child_process').execFileSync('git', args, { cwd: cwd, encoding: 'utf8' }).split('\n').filter(Boolean); }
function ignoredByGit(rel) {
  try { require('child_process').execFileSync('git', ['check-ignore', '-q', '--no-index', rel], { cwd: REPO, stdio: 'ignore' }); return true; }
  catch (e) { return false; }
}
function every() {
  const E = {};
  test.run('the modules are read', 0.2, function () {
    E.tracked = require('child_process').execFileSync('git', ['ls-files'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(function (f) { return /\.(js|html|json)$/.test(f) && !underTest(f); });
    return E.tracked.length > 0 || false;
  }, test.limit.quick);
  test.over('none of them names spirit/run/process or run://process, in code or comment', 0.4, function () {
    return E.tracked && E.tracked.length > 0 ? processFiles() : null;
  }, function (f) { return !namesProcess(f); }, test.limit.quick);

  test.run('run://test/ holds no tracked file', 0.4, function () {
    const left = gitIn(RUN, ['ls-files', '--', 'test/']);
    return !left.length || false;
  }, test.limit.quick);
  test.run('the files are read, tests and documents included', 0.2, function () {
    E.files = gitIn(RUN, ['ls-files']).filter(function (f) {
      return /\.(js|md|html|json)$/.test(f) && !VENDORED_FOLDERS.holds(f) && fs.existsSync(path.join(RUN, f));
    });
    return E.files.length > 0 || false;
  }, test.limit.quick);
  test.over('none of them names the old run://test/, in code, comment or document', 0.4, function () {
    return E.files && E.files.length > 0 ? E.files : null;
  }, function (f) { try { const text = fs.readFileSync(path.join(RUN, f), 'utf8'); return !OLD_NAMED.test(unforbidden(f, TITLES.quotes(f) ? TITLES.out(text) : text)); } catch (e) { return true; } }, test.limit.quick);
  test.run('testModule.js lists tests', 0.2, function () {
    E.listed = fs.existsSync(path.join(RUN, 'spirit/testicle/testModule/script.js')) ? SPIRIT.requireScript('spirit/testicle/testModule/script.js').testsFor('', { root: RUN }).map(function (t) { return t.test; }) : [];
    return E.listed.length > 0 || false;
  }, test.limit.quick);
  test.run('testModule.js lists none of testReport.js, testModule.js and headLessChrome.js as a test', 0.4, function () {
    const all = E.listed || [];
    const TOOLS = ['testReport.js', 'testModule.js', 'headLessChrome.js'];
    const toolsListed = all.filter(function (t) { return TOOLS.indexOf(path.posix.basename(t)) !== -1 && /^(spirit\/)?test\/[^/]+$/.test(t); });
    return (all.length > 0 && !toolsListed.length) || false;
  }, test.limit.quick);
  function ignoreLines() { return fs.readFileSync(path.join(REPO, '.gitignore'), 'utf8').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l[0] !== '#'; }); }
  test.run('.gitignore holds /spirit/run/* and !/spirit/run/spirit/', 0.4, function () {
    const lines = ignoreLines();
    return (lines.indexOf('/spirit/run/*') !== -1 && lines.indexOf('!/spirit/run/spirit/') !== -1) || false;
  }, test.limit.quick);
  test.run('no other line names a path under run:// outside run://spirit/, since run://* covers it', 0.4, function () {
    const dead = ignoreLines().filter(function (l) {
      const p = l.replace(/^!/, '').replace(/^\//, '');
      return p.indexOf('spirit/run/') === 0 && p.indexOf('spirit/run/spirit/') !== 0 && l !== '/spirit/run/*';
    });
    return !dead.length || false;
  }, test.limit.quick);
  test.run('a new file in run:// outside spirit/ is ignored', 0.4, function () {
    const outside = 'spirit/run/zz-g4332-not-tracked.txt';
    return ignoredByGit(outside) || false;
  }, test.limit.quick);
  test.run('a new file in run://spirit/ is not ignored', 0.4, function () {
    const inside = 'spirit/run/spirit/zz-g4332-not-tracked.txt';
    return !ignoredByGit(inside) || false;
  }, test.limit.quick);
}

function oneFile() {
  test.run('it names neither spirit/run/process nor run://process, in code or comment', 0.4, function () {
    return !namesProcess(rel) || false;
  }, test.limit.quick);
}

if (!arg) every();
else if (full) oneFile();
}

const FORBIDS_NAMES = ['spirit/run/process', 'run://process', 'run:/process', 'spirit/run/test/', 'run://test/', 'run:/test/'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
