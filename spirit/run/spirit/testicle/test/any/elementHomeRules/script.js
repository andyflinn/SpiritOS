'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
function underTest(p) { return spirit.requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = spirit;

function appliesTo(scriptPath) {
  return true;
}

const codeOf = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf;
const TITLES = { quotes: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').quotesTitles, out: SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').titlesOut };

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
  return t.replace(new RegExp(OLD_ELEMENT_PATH.source, 'g'), function (m) { return m.replace(/[^\n]/g, ' '); });
}
const fs = tools.fs || require('fs');
const path = require('path');
const RUN = tools.run;
const sources = new Map();
function readSource(rel) { if (!sources.has(rel)) sources.set(rel, fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\r\n?/g, '\n')); return sources.get(rel); }
function lacks(rel, word) { try { return readSource(rel).indexOf(word) === -1; } catch (e) { return false; } }
const REPO = path.join(RUN, '..', '..');
const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
const arg = String(ARGS[0] || '');
let full = '';
for (const p of [path.resolve(arg), path.join(RUN, arg), path.join(REPO, arg)]) {
  if (arg && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; }
}
const rel = full ? path.relative(RUN, full).split(path.sep).join('/') : arg;
function gitIn(cwd, args) { return jobRun.output({ command: 'git', args: args, cwd: cwd }).split('\n').filter(Boolean); }
function productScripts() {
  return jobRun.output({ command: 'git', args: ['ls-files'], cwd: RUN }).split('\n')
    .filter(function (f) { return /^spirit\/.+\.js$/.test(f) && !underTest(f) && !isVendored(f) && fs.existsSync(path.join(RUN, f)); });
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
    return /^spirit\//.test(f) && /\.(js|html|md|css|txt|json)$/.test(f) && !isVendored(f) && fs.existsSync(path.join(RUN, f));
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
    if (lacks(f, 'shell')) return true;
    if (TITLES.quotes(f)) { try { return !OLD_ELEMENT_PATH.test(unforbidden(f, TITLES.out(readSource(f)))); } catch (e) { return false; } }
    return !linesMatching(f, OLD_ELEMENT_PATH).length;
  }, test.limit.slow, { why: 'it reads every tracked file of the tree' });
  test.over('no code reaches an element through spirit.elements', 0.4, function () { return floor(E.elementFiles, 100); }, function (f) {
    if (lacks(f, 'elements')) return true;
    return !codeLinesMatching(f, OLD_ELEMENT_HOME, true).length;
  }, test.limit.slow, { why: 'it reads every tracked file of the tree' });
  test.over('no code reaches through spirit.element for an element the tree does not hold', 0.4, function () { return floor(E.elementFiles, 100); }, function (f) {
    if (lacks(f, 'element')) return true;
    return !strayElementReaches(f).length;
  }, test.limit.slow, { why: 'it reads every tracked file of the tree' });
}

function placed() {
  const scripts = [];
  (function walk(dir) {
    let names = [];
    try { names = fs.readdirSync(path.join(RUN, dir), { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      const at = dir + '/' + d.name;
      if (d.isDirectory()) { if (d.name !== 'test' && d.name !== 'state' && d.name.charAt(0) !== '.' && !isVendored(path.join(RUN, at))) walk(at); }
      else if (/\.js$/.test(d.name) && !underTest(at)) scripts.push(at);
    });
  }('spirit'));
  const ownerOf = function (r) {
    const steps = r.split('/');
    for (let i = steps.length - 1; i > 1; i--) {
      const dir = steps.slice(0, i).join('/');
      if (fs.existsSync(path.join(RUN, dir, 'manifest.json'))) { let m = null; try { m = JSON.parse(fs.readFileSync(path.join(RUN, dir, 'manifest.json'), 'utf8')); } catch (e) { m = null; } return { branch: dir, intrinsic: !!m && m.intrinsic === true }; }
    }
    return { branch: 'spirit', intrinsic: true };
  };
  const own = scripts.filter(function (r) { return /^spirit\/(?:[^/]+\/)+element\/.+\.js$/.test(r) && r.indexOf('spirit/element/') !== 0 && !/^spirit\/(?:[^/]+\/)+element\/script\.js$/.test(r); });
  const shared = scripts.filter(function (r) { return r.indexOf('spirit/element/') === 0; });
  let texts = null;
  const usersOf = function (el) {
    if (!texts) { texts = Object.create(null); scripts.forEach(function (r) { try { texts[r] = fs.readFileSync(path.join(RUN, r), 'utf8'); } catch (e) { texts[r] = ''; } }); }
    return scripts.filter(function (r) { return r !== el && texts[r].indexOf(el) !== -1; }).map(ownerOf);
  };
  test.over('an element in a branch\'s own element/ folder, its face apart, belongs to a branch that is not intrinsic: the elements of an intrinsic branch stand under spirit/element/', 0.6, function () { return own.length ? own : null; }, function (r) { return ownerOf(r).intrinsic === false; }, test.limit.quick);
  test.over('an element under spirit/element/ is not used by one non-intrinsic branch alone: such an element stands in that branch\'s own element/ folder', 0.6, function () { return shared.length ? shared : null; }, function (r) {
    const u = usersOf(r);
    if (!u.length) return true;
    const b = u.map(function (x) { return x.intrinsic ? '' : x.branch; });
    return !b.every(function (x) { return x !== '' && x === b[0]; });
  }, test.limit.slow, { why: 'it reads every script of the tree' });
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

if (!arg) { every(); placed(); }
else if (full) oneFile();
}

const FORBIDS_NAMES = ['shell/js', 'shell/node_modules', 'spirit.elements', 'ui.elements', 'spirit\\.elements'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
