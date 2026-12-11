'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

const codeOf = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf;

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
function gitIn(cwd, args) { return require('child_process').execFileSync('git', args, { cwd: cwd, encoding: 'utf8' }).split('\n').filter(Boolean); }
function codeLinesMatching(rel, re, bare) {
  if (!/\.(js|html)$/.test(rel)) return [];
  let src = '';
  try { src = unforbidden(rel, readSource(rel)); } catch (e) { return []; }
  const hits = [];
  const lines = bare ? src.split('\n').map(function (l) {
    return l.replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\\n]|\\.)*`/g, "''").replace(/\/\/.*$/, '').replace(/(^|[=(,:\[!&|?{};]\s*|\breturn\s+)\/(?:[^\/\\\n]|\\.)+\/[gimsuy]*/g, '$1RE').replace(/^\s*\*.*$/, '');
  }) : codeOf(src, false).split('\n');
  lines.forEach(function (line, i) { if (re.test(line)) hits.push(i + 1); });
  return hits;
}
const BY_NAME_LOADER = /\bcacheManager\s*\(/;
const OLD_BRANCH_FILE = /(^|\/)(api|data)\.js$/;
function elementRuleFiles() {
  return gitIn(RUN, ['ls-files']).filter(function (f) {
    return /^spirit\//.test(f) && /\.(js|html|md|css|txt|json)$/.test(f) && !VENDORED_FOLDERS.holds(f) && fs.existsSync(path.join(RUN, f));
  });
}
function every() {
  const E = {};
  let ELEMENT_FILES = null;
  Object.defineProperty(E, 'elementFiles', { get: function () { if (ELEMENT_FILES === null) { try { ELEMENT_FILES = elementRuleFiles(); } catch (e) { ELEMENT_FILES = undefined; } } return ELEMENT_FILES; } });
  const floor = function (list, n) { return list && list.length > n ? list : null; };
  const products = function () { return (E.elementFiles || []).filter(function (f) { return /\.(js|html)$/.test(f) && !underTest(f); }); };
  test.over('no branch keeps an api.js or a data.js: its reads are its client/script.js', 0.4, function () {
    return floor(products(), 100);
  }, function (f) { return !OLD_BRANCH_FILE.test(f); }, test.limit.quick);
  test.over('no product file loads a branch file by the branch name: each is required by its full path', 0.4, function () {
    return floor(products(), 100);
  }, function (f) { return !codeLinesMatching(f, BY_NAME_LOADER).length; }, test.limit.quick);
}

function oneFile() {
  if (/\.(js|html)$/.test(rel)) {
      if (!underTest(rel)) test.run('it loads no branch file by the branch name, only by its full path', 0.4, function () {
        return !codeLinesMatching(rel, BY_NAME_LOADER).length;
      }, test.limit.quick);
      test.run('its file is no api.js and no data.js', 0.4, function () { return !OLD_BRANCH_FILE.test(rel) || false; }, test.limit.quick);
  }
}

if (!arg) every();
else if (full) oneFile();
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
