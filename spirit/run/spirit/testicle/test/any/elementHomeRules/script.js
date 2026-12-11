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
function productScripts() {
  return require('child_process').execFileSync('git', ['ls-files'], { cwd: RUN, encoding: 'utf8' }).split('\n')
    .filter(function (f) { return /^spirit\/.+\.js$/.test(f) && !underTest(f) && !VENDORED_FOLDERS.holds(f) && fs.existsSync(path.join(RUN, f)); });
}
const OLD_ELEMENT_PATH = /\bshell\/js\b|\bshell\/node_modules\b|['"]shell['"]\s*,\s*['"]js['"]/;
const OLD_ELEMENT_HOME = /\b(?:spirit|ui)\s*\.\s*elements\b/;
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
function elementRuleFiles() {
  return gitIn(RUN, ['ls-files']).filter(function (f) {
    return /^spirit\//.test(f) && /\.(js|html|md|css|txt|json)$/.test(f) && !VENDORED_FOLDERS.holds(f) && fs.existsSync(path.join(RUN, f));
  });
}
function unquoted(rel, src) {
  const blank = function (q) { return q.replace(/[^\n]/g, ' '); };
  if (!/\.(js|html)$/.test(rel)) return /\.(md|txt)$/.test(rel) ? src.replace(/"[^"]*"/g, blank) : src;
  const code = codeOf(src, false);
  let comments = '';
  for (let i = 0; i < src.length; i++) comments += (code[i] === src[i] || src[i] === '\n') ? (src[i] === '\n' ? '\n' : ' ') : src[i];
  const blocks = [];
  comments.split('\n').forEach(function (line, i, all) {
    if (i > 0 && /\S/.test(line) && /\S/.test(all[i - 1])) blocks[blocks.length - 1] += '\n' + line;
    else blocks.push(line);
  });
  const said = blocks.map(function (block) { return block.replace(/"[^"]*"/g, blank); }).join('\n');
  let out = '';
  for (let i = 0; i < src.length; i++) out += said[i] !== ' ' && said[i] !== '\n' ? said[i] : code[i];
  return out;
}
function linesMatching(rel, re) {
  let src = '';
  try { src = unforbidden(rel, readSource(rel)); } catch (e) { return []; }
  const hits = [];
  unquoted(rel, src).split('\n').forEach(function (line, i) { if (re.test(line)) hits.push(i + 1); });
  return hits;
}
function strayElementReaches(rel) {
  if (!/\.(js|html)$/.test(rel)) return [];
  let src = '';
  try { src = readSource(rel); } catch (e) { return []; }
  const stray = [];
  codeOf(src, true).split('\n').forEach(function (line, i) {
    const re = /(?<![\w$]\s*\.\s*)(?<![\w$])(?:(?:window|self)\s*\.\s*)?spirit\s*\.\s*element((?:\s*\.\s*[A-Za-z_$][\w$]*)+)/g;
    let m = null;
    while ((m = re.exec(line))) {
      const keys = m[1].split('.').map(function (k) { return k.trim(); }).filter(Boolean);
      let found = keys.length === 1 && fs.existsSync(path.join(RUN, 'spirit/element/script.js'));
      for (let n = keys.length; n > 0 && !found; n--) {
        const at = path.join.apply(path, [RUN, 'spirit', 'element'].concat(keys.slice(0, n)));
        found = fs.existsSync(at + '.js') || fs.existsSync(path.join(at, 'script.js')) || (n === keys.length && fs.existsSync(at) && fs.statSync(at).isDirectory());
      }
      if (!found) stray.push(i + 1);
    }
  });
  return stray;
}
function placedByHand(f) {
  if (f === 'spirit/script.js') return false;
  const code = codeOf(fs.readFileSync(path.join(RUN, f), 'utf8'), true);
  return /\bspirit\.elements?\s*(\.\s*[\w$]+\s*)*=(?!=)|\bspirit\.elements?\s*(\.\s*[\w$]+\s*)*\[[^\]]*\]\s*=(?!=)|Object\.assign\s*\([^)]*\bspirit\.elements?\b/.test(code);
}
function every() {
  const E = {};
  const floor = function (list, n) { return list && list.length > n ? list : null; };
  test.over('no product script puts an element on spirit.element or spirit.elements by hand', 0.4, productScripts, function (f) {
    return !placedByHand(f);
  }, test.limit.quick);
  test.over('no product script reads or writes the old spirit.elements: every element is found at its path on the spirit object', 0.4, productScripts, function (f) {
    return !/\.elements\b/.test(codeOf(unforbidden(f, fs.readFileSync(path.join(RUN, f), 'utf8')), true));
  }, test.limit.quick);
  test.run('the files are read for the elements\' old homes, tests and documents included', 0.2, function () {
    E.elementFiles = elementRuleFiles();
    return E.elementFiles.length > 100 || false;
  }, test.limit.quick);
  test.over('no code, test or document names shell/js', 0.4, function () { return floor(E.elementFiles, 100); }, function (f) {
    return !linesMatching(f, OLD_ELEMENT_PATH).length;
  }, test.limit.slow, { why: 'it reads every tracked file of the tree' });
  test.over('no code reaches an element through spirit.elements', 0.4, function () { return floor(E.elementFiles, 100); }, function (f) {
    return !codeLinesMatching(f, OLD_ELEMENT_HOME, true).length;
  }, test.limit.slow, { why: 'it reads every tracked file of the tree' });
  test.over('no code reaches through spirit.element for an element the tree does not hold', 0.4, function () { return floor(E.elementFiles, 100); }, function (f) {
    return !strayElementReaches(f).length;
  }, test.limit.slow, { why: 'it reads every tracked file of the tree' });
}

function oneFile() {
    test.run('it names no shell/js', 0.4, function () {
      const hits = linesMatching(rel, OLD_ELEMENT_PATH);
      return !hits.length || false;
    }, test.limit.quick);
    test.run('its code reaches no element through spirit.elements', 0.4, function () {
      const hits = codeLinesMatching(rel, OLD_ELEMENT_HOME, true);
      return !hits.length || false;
    }, test.limit.quick);
    if (/\.(js|html)$/.test(rel)) test.run('it reaches through spirit.element only for elements the tree holds', 0.4, function () {
      const stray = strayElementReaches(rel);
      return !stray.length || false;
    }, test.limit.quick);
}

if (!arg) every();
else if (full) oneFile();
}

const FORBIDS_NAMES = ['shell/js', 'shell/node_modules', 'spirit.elements', 'ui.elements', 'spirit\\.elements'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
