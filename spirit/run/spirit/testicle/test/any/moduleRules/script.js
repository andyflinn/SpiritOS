'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

const fs = require('fs');
const path = require('path');
const BUILTIN = require('module').builtinModules;
function regexStarts(before) {
  let i = before.length - 1;
  while (i >= 0 && /\s/.test(before[i])) i--;
  if (i < 0) return true;
  if ('(,=:[!&|?{};+-*%<>~^'.indexOf(before[i]) !== -1) return true;
  const m = /(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.exec(before.slice(Math.max(0, i - 9), i + 1));
  if (!m) return false;
  const at = i - m[0].length + 1;
  return at === 0 || !/[\w$.]/.test(before[at - 1]);
}
function codeOf(src, bare, noRegex) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && n === '*') { const end = src.indexOf('*/', i + 2); const stop = end === -1 ? src.length : end + 2; out += src.slice(i, stop).replace(/[^\n]/g, ' '); i = stop; continue; }
    if (c === '/' && regexStarts(out)) {
      let j = i + 1; let cls = false;
      while (j < src.length && src[j] !== '\n' && (cls || src[j] !== '/')) { if (src[j] === '\\') j++; else if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; j++; }
      if (j < src.length && src[j] === '/') { out += (bare || noRegex) ? '/' + src.slice(i + 1, j).replace(/[^\n]/g, ' ') + '/' : src.slice(i, j + 1); i = j + 1; continue; }
    }
    if (c === '\'' || c === '"' || c === '`') {
      let j = i + 1;
      while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; j++; }
      out += bare ? c + src.slice(i + 1, j).replace(/[^\n]/g, ' ') + (j < src.length ? c : '') : src.slice(i, j + 1); i = j + 1; continue;
    }
    out += c; i++;
  }
  return out;
}
const NODE_PRELOADED = ['spirit/testicle/headLessChrome/relayPreload/script.js'];
function startedByNode(rel, code) { return /\brequire\.main\b/.test(code) || NODE_PRELOADED.indexOf(rel) !== -1; }
function moduleRulesAt(RUN, full) {
  const raw = fs.readFileSync(full, 'utf8');
  const code = codeOf(raw);
  const bare = codeOf(raw, true);
  const requires = [];
  const re = /(^|[^.\w$])(?:require|requireScript)\(\s*(['"])([^'"]+)\2\s*\)/y;
  const at = /(^|[^.\w$])(?:require|requireScript)\(\s*(['"])[^'"]*\2\s*\)/g;
  let m;
  while ((m = at.exec(bare))) { re.lastIndex = m.index; const lit = re.exec(code); if (lit) requires.push({ at: m.index, path: lit[3] }); }
  const own = path.basename(full, '.js');
  const isSpirit = path.resolve(full) === path.join(RUN, 'spirit/script.js');
  const first = requires[0];
  const isTestFile = /(^|[\\/])test[\\/]/.test(path.relative(RUN, full));
  const page = !isSpirit && !isTestFile && /\bwindow\b/.test(code) && !/\bmodule\.exports\b/.test(code);
  const native = function (p) { return BUILTIN.indexOf(p) !== -1 || BUILTIN.indexOf(p.replace(/^node:/, '')) !== -1; };
  const isCore = function (r) { return path.resolve(path.dirname(full), r.path) === path.join(RUN, 'spirit/script.js'); };
  const started = startedByNode(path.relative(RUN, full).split(path.sep).join('/'), code);
  let early = false;
  if (page || !requires.length) early = false;
  else if (isSpirit) {
    const sets = code.search(/\broot\.spirit\s*=|\bglobalThis\.spirit\s*=|\bglobal\.spirit\s*=/);
    if (sets === -1 || (first && sets > first.at)) early = true;
  } else if (isTestFile) {
    early = !isCore(first) || requires.slice(1).some(function (r) { return !native(r.path) && !isCore(r); });
  } else {
    early = requires.some(function (r) { return isCore(r) ? !started : !native(r.path); });
  }
  const bad = requires.filter(function (r) {
    const p = r.path;
    if (!/^[./]/.test(p)) return false;
    if (/^\.\.\//.test(p)) return /\//.test(p.replace(/^(\.\.\/)+/, ''));
    if (/^\.\//.test(p)) { const rest = p.slice(2); return rest.indexOf('/') !== -1 && rest.indexOf(own + '/') !== 0; }
    return true;
  }).map(function (r) { return r.path; });
  return { early: early, page: page, spirit: isSpirit, bad: bad };
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const RUN = tools.run;
function readSource(rel) { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\r\n?/g, '\n'); }
const REPO = path.join(RUN, '..', '..');
const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
const arg = String(ARGS[0] || '');
let full = '';
for (const p of [path.resolve(arg), path.join(RUN, arg), path.join(REPO, arg)]) {
  if (arg && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; }
}
const rel = full ? path.relative(RUN, full).split(path.sep).join('/') : arg;
function gitIn(cwd, args) { return require('child_process').execFileSync('git', args, { cwd: cwd, encoding: 'utf8' }).split('\n').filter(Boolean); }
function moduleRules(full) { return moduleRulesAt(RUN, full); }
function shapeBreaks(rel) {
  const stem = path.posix.basename(rel, '.js');
  if (stem.indexOf('.') !== -1) return true;
  let src = '';
  try { src = readSource(rel); } catch (e) { return true; }
  const code = codeOf(src);
  if (!/^\s*(['"])use strict\1\s*;/.test(code)) return true;
  if (rel === 'spirit/script.js') return false;
  const bare = codeOf(src, true);
  const re = /(^|[^.\w$])(?:require|requireScript)\s*\(/g;
  let m;
  const started = startedByNode(rel, code);
  while ((m = re.exec(bare))) {
    const open = m.index + m[0].length;
    const arg = (/^\s*([^)]*)\)/.exec(code.slice(open)) || ['', ''])[1].trim();
    const lit = /^(['"])([^'"]*)\1$/.exec(arg);
    const named = lit ? lit[2] : '';
    const spiritJs = (!!named && path.resolve(path.dirname(path.join(RUN, rel)), named) === path.join(RUN, 'spirit/script.js')) || /['"]spirit['"]\s*,\s*['"]script\.js['"]\s*\)\s*\)?$/.test(arg);
    if (spiritJs && started) continue;
    if (!spiritJs && lit && (BUILTIN.indexOf(named) !== -1 || BUILTIN.indexOf(named.replace(/^node:/, '')) !== -1)) continue;
    return true;
  }
  return false;
}
function productScripts() {
  return require('child_process').execFileSync('git', ['ls-files'], { cwd: RUN, encoding: 'utf8' }).split('\n')
    .filter(function (f) { return /^spirit\/.+\.js$/.test(f) && !underTest(f) && !isVendored(f) && fs.existsSync(path.join(RUN, f)); });
}
function missingRequires(rel) {
  if (!/\.(js|html)$/.test(rel)) return [];
  let src = '';
  try { src = readSource(rel); } catch (e) { return []; }
  const code = codeOf(src, false);
  const bare = codeOf(src, true);
  const inCode = function (at, head) { return bare.slice(at, at + head) === code.slice(at, at + head); };
  const asked = [];
  const one = /\b(?:[A-Za-z_$][\w$]*\s*\.\s*)?(?:require|requireScript)\s*\(\s*(['"])((?:run:\/\/|\/)?spirit\/[^'"\n]+)\1/g;
  let m = null;
  while ((m = one.exec(code))) { if (inCode(m.index, m[0].indexOf('(') + 2)) asked.push({ p: m[2], at: m.index }); }
  const list = /\[((?:\s*['"][^'"\n]+\.(?:js|css|json|html)['"]\s*,?)+)\s*\]/g;
  while ((m = list.exec(code))) {
    if (!inCode(m.index, 2) || !/\brequire\b/.test(code.slice(m.index + m[0].length, m.index + m[0].length + 200))) continue;
    (m[1].match(/['"][^'"\n]+['"]/g) || []).forEach(function (q) { asked.push({ p: q.slice(1, -1), at: m.index }); });
  }
  asked.forEach(function (a) { a.p = a.p.replace(/^run:\/\//, ''); });
  const onPurpose = function (p) { return /(^|\/)(zz|noSuch)[A-Za-z0-9]/.test(p); };
  return asked.filter(function (a) { return /^\/?[\w.-]+(\/[\w.-]+)*\.(js|css|json|html)$/.test(a.p) && !onPurpose(a.p) && !fs.existsSync(path.join(RUN, a.p.replace(/^\//, ''))); });
}
function elementRuleFiles() {
  return gitIn(RUN, ['ls-files']).filter(function (f) {
    return /^spirit\//.test(f) && /\.(js|html|md|css|txt|json)$/.test(f) && !isVendored(f) && fs.existsSync(path.join(RUN, f));
  });
}
const PRELOAD = 'spirit/testicle/hidden/script.js';
const notPreload = function (list) { return list ? list.filter(function (f) { return f !== PRELOAD; }) : list; };
function every() {
  const E = {};
  let ELEMENT_FILES = null;
  Object.defineProperty(E, 'elementFiles', { get: function () { if (ELEMENT_FILES === null) { try { ELEMENT_FILES = elementRuleFiles(); } catch (e) { ELEMENT_FILES = undefined; } } return ELEMENT_FILES; } });
  const floor = function (list) { return list && list.length > 100 ? list : null; };
  test.over('every spirit.requireScript of a written path names a file that exists', 0.4, function () { return floor(E.elementFiles); }, function (f) {
    return !missingRequires(f).length;
  }, test.limit.quick);

  test.run('the product scripts are read, tests and vendored code left out', 0.2, function () {
    E.scripts = notPreload(productScripts());
    return E.scripts.length > 100 || false;
  }, test.limit.quick);
  test.over('all of them hold the shape', 0.4, function () { return floor(E.scripts); }, function (f) {
    return !shapeBreaks(f);
  }, test.limit.quick);

  const ruleOf = {};
  test.run('the product scripts are read for the module rules', 0.2, function () {
    const all = notPreload(productScripts());
    E.ruled = all.map(function (f) { return { f: f, r: moduleRules(path.join(RUN, f)) }; });
    E.ruled.forEach(function (x) { ruleOf[x.f] = x.r; });
    return all.length > 100 || false;
  }, test.limit.quick);
  const ruledFiles = function () { return floor((E.ruled || []).map(function (x) { return x.f; })); };
  test.over('none loads spirit/script.js itself unless node starts it, or it is page code', 0.4, ruledFiles, function (f) {
    return !ruleOf[f].early;
  }, test.limit.quick);
  test.over('none of their require paths breaks the require rule', 0.4, ruledFiles, function (f) {
    return !ruleOf[f].bad.length;
  }, test.limit.quick);
}

function oneFile() {
  if (/\.(js|html)$/.test(rel)) {
      test.run('every spirit.requireScript of a written path in it names a file that exists', 0.4, function () {
        const missing = missingRequires(rel);
        return !missing.length || false;
      }, test.limit.quick);
  }
  if (rel === PRELOAD) {
    test.run('it is the preload every process testicle starts loads first: it takes no spirit object, so no lab node holds a second tree, and needs only child_process, fs and path', 0.4, function () {
      const lits = (codeOf(fs.readFileSync(full, 'utf8')).match(/require\(\s*['"][^'"]+['"]\s*\)/g) || []).map(function (s) { return /['"]([^'"]+)['"]/.exec(s)[1]; });
      return lits.length > 0 && lits.every(function (p) { return ['child_process', 'fs', 'path'].indexOf(p) !== -1; });
    }, test.limit.quick);
  } else spiritFirst();
  test.run('none of its require paths breaks the rule', 0.4, function () {
    return !moduleRules(full).bad.length;
  }, test.limit.quick);
}
function spiritFirst() {
  if (/^spirit\/.+\.js$/.test(rel) && !underTest(rel) && !isVendored(rel)) {
    test.run('it starts with \'use strict\', loads no spirit/script.js unless node starts it, and loads the tree only through spirit.requireScript', 0.4, function () {
      return !shapeBreaks(rel);
    }, test.limit.quick);
  }
  const mr = moduleRules(full);
  if (mr.page) test.run('it is page code: node never loads it', 0.4, function () { return moduleRules(full).page || false; }, test.limit.quick);
  else if (mr.spirit) test.run('it sets the global spirit before its first require', 0.4, function () { return !moduleRules(full).early; }, test.limit.quick);
  else test.run('it loads no spirit/script.js itself unless node starts it; a test loads it first', 0.4, function () { return !moduleRules(full).early; }, test.limit.quick);
}

if (!arg) every();
else if (!full) test.run('the file handed is there', 0.2, function () { return false; }, test.limit.quick);
else oneFile();
}

const FORBIDS_NAMES = [];
const QUOTES_TITLES = [/(^|\/)test\/[^/]+\.json$/, /^platform\/[^/]+\/(testState\.json|testState\.md|generalTests\.md|ownSuites\.md)$/];
function quotesTitles(repoPath) { const p = String(repoPath || ''); return QUOTES_TITLES.some(function (re) { return re.test(p); }); }
const TITLE_SAID = /\btest\.(?:run|over)\(\s*'((?:[^'\\\n]|\\.)*)'/g;
function cutTitle(title) {
  let out = '';
  let bytes = 0;
  for (const ch of String(title).trim()) { const b = Buffer.byteLength(ch, 'utf8'); if (bytes + b > 128) break; out += ch; bytes += b; }
  return out;
}
const RULE_HOME = path.join(__dirname, '..', '..');
function ruleModules() {
  const out = [];
  (function down(dir) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      if (d.isDirectory()) down(path.join(dir, d.name));
      else if (d.name === 'script.js') out.push(path.join(dir, d.name));
    });
  }(RULE_HOME));
  return out;
}
const FORMS_HELD = Object.create(null);
function titleForms(ruleFile) {
  const key = ruleFile || '';
  if (key in FORMS_HELD) return FORMS_HELD[key];
  let src = '';
  (ruleFile ? [ruleFile] : ruleModules()).forEach(function (f) { try { src += fs.readFileSync(f, 'utf8') + '\n'; } catch (e) {  } });
  const forms = [];
  let m;
  TITLE_SAID.lastIndex = 0;
  while ((m = TITLE_SAID.exec(src))) {
    const title = m[1].replace(/\\(.)/g, '$1');
    [title, cutTitle(title)].forEach(function (t) { [t, JSON.stringify(t).slice(1, -1), t.split('|').join('\\|')].forEach(function (f) { if (f && forms.indexOf(f) === -1) forms.push(f); }); });
  }
  forms.sort(function (x, y) { return y.length - x.length; });
  FORMS_HELD[key] = forms.length ? new RegExp(forms.map(function (f) { return f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g') : null;
  return FORMS_HELD[key];
}
function titlesOut(text, ruleFile) {
  const said = titleForms(ruleFile);
  return said ? String(text).replace(said, '') : String(text);
}
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks, codeOf: codeOf, moduleRulesAt: moduleRulesAt, quotesTitles: quotesTitles, titlesOut: titlesOut };
