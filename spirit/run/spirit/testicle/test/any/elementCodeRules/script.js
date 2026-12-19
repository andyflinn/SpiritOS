'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
const fs = require('fs');
const path = require('path');
const RUN = tools.run;
function readSource(rel) { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\r\n?/g, '\n'); }
const REPO = path.join(RUN, '..', '..');
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
const arg = String(ARGS[0] || '');
let full = '';
for (const p of [path.resolve(arg), path.join(RUN, arg), path.join(REPO, arg)]) {
  if (arg && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; }
}
const rel = full ? path.relative(RUN, full).split(path.sep).join('/') : arg;
const ELEMENT_PLACE = /^spirit\/(?:element\/|app\/.+\/element(?:\/|\.js$))/;
function exportsCreate(f) {
  const vm = require('vm');
  const never = function () { return new Promise(function () {}); };
  const w = { console: { log: function () {}, error: function () {}, warn: function () {} }, setTimeout: function () { return 0; }, clearTimeout: function () {}, setInterval: function () { return 0; }, clearInterval: function () {} };
  w.window = w;
  w.spirit = { requireScript: never, readyPromise: never() };
  vm.createContext(w);
  try { const e = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').runAsPage(f, w); return !!e && typeof e.create === 'function'; } catch (e) { return false; }
}
function isElementScript(rel) { const f = String(rel || ''); return /\.js$/.test(f) && ELEMENT_PLACE.test(f) && !underTest(f) && fs.existsSync(path.join(RUN, f)) && exportsCreate(f); }
function kindOf(file) { return isElementScript(file) ? 'element' : ''; }
const FROM_DATA = ['shell/boot.js', 'shell/apps/apps.js', 'shell/icons/icons.js', 'spirit/app/contact/element/script.js', 'spirit/element/search/icon/list/script.js',
  'spirit/element/search/icon/row/script.js', 'spirit/element/search/icon/script.js', 'spirit/element/workBench/script.js'];
const ALONE = /(['"`]|>)\s*(?:\p{Extended_Pictographic}[\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]*)+\s*(['"`]|<)/u;
const TEXT_ONLY = {
  'spirit/element/search/contact/detail/script.js': true,
  'spirit/element/search/contact/list/script.js': true,
};
function painters() {
  const tracked = require('child_process').execFileSync('git', ['ls-files', 'shell'], { cwd: RUN, encoding: 'utf8' }).split('\n');
  return tracked.filter(function (f) {
    if (!/\.js$/.test(f) || /\/test\//.test(f) || VENDORED_FOLDERS.holds(f) || f ==='spirit/element/icon/script.js' || !fs.existsSync(path.join(RUN, f))) return false;
    if (FROM_DATA.indexOf(f) !== -1) return true;
    if (TEXT_ONLY[f]) return false;
    const code = fs.readFileSync(path.join(RUN, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
    return ALONE.test(code);
  });
}

function every() {
  let painting = [];
  try { painting = painters(); } catch (e) { painting = []; }
  if (painting.length) {
    test.over('it paints icons, and loads the icon element or hands them to one that does', 0.4, painting, function (f) {
      const src = fs.readFileSync(path.join(RUN, f), 'utf8');
      return src.indexOf('spirit/element/icon/script.js') !== -1 || src.indexOf('spirit/element/rowForm/script.js') !== -1;
    }, test.limit.quick);
  }
}

function oneFile() {
  if (!kindOf(rel)) {
    test.run('it places no element (no create in its exports): a switch, a server or a helper, not mounted', 0.4, function () {
      return !kindOf(rel) || false;
    }, test.limit.quick);
    return;
  }
  const ownCode = fs.readFileSync(full, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  if (/^spirit\/app\/cognitive\/job\/[^/]+\/element\/script\.js$/.test(rel)) {
    test.run("a one-shot job app's element is built on spirit/element/oneShotJobElement", 0.4, function () {
      return (/requireScript\(\s*['"]spirit\/element\/oneShotJobElement\/script\.js['"]\s*\)/.test(ownCode) && /\.create\(/.test(ownCode)) || false;
    }, test.limit.quick);
    test.run("a one-shot job app's element draws no form, button or status of its own", 0.4, function () {
      return (!/createElement\(\s*['"](button|input|textarea|select|form)['"]\s*\)/.test(ownCode) && !/<(button|input|textarea|select|form)/i.test(ownCode)) || false;
    }, test.limit.quick);
  }
  test.run('it reads no spirit.dataStore and asks for no client script: its rows come from the branch it requires', 0.4, function () {
    return (!/\.dataStore\b/.test(ownCode) && !/requireScript\(\s*['"][^'"]*\/client\/script\.js['"]/.test(ownCode)) || false;
  }, test.limit.quick);
  if (rel !== 'spirit/element/search/script.js') {
    test.run('it hands no search a matched() of its own', 0.4, function () {
      return !/\bmatched\s*:/.test(ownCode) || false;
    }, test.limit.quick);
  }
  {
    const own = ownCode;
    const WRITE = /\bop\s*:\s*['"](add|set|delete|remove|grant|revoke|ask|claim|press)['"]|['"][a-z]\w*(?:\.[a-z]\w*)*\.(?:set[A-Z]\w*|set|add|delete|remove|grant|revoke|join|face|write|press|claim)['"]|\bspirit\.\w+\.(?:set[A-Z]\w*|join|face|grant|revoke)\s*\(|\.relay\.(?:join|face)\s*\(|\.(?:saveFile|grant|revoke)\s*\(\s*\w/;
    const writes = WRITE.exec(own);
    if (!writes) {}
    else {
      const ON_BRANCH = /\bdata\s*:\s*(?:['"][\w.\/-]+['"]|[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)+)/;
      const child = function () {
        if (!/\b(?:table|branch)\s*:\s*['"][\w.-]+['"]/.test(own)) return false;
        const asked = own.match(/[A-Za-z_$][\w$]*\(\s*['"](spirit\/[^'"]+\.js)['"]/g) || [];
        return asked.some(function (r) {
          const p = /['"]([^'"]+)['"]/.exec(r)[1];
          let c = ''; try { c = fs.readFileSync(path.join(RUN, p), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); } catch (e) { return false; }
          return /spirit\/element\/search\/script\.js/.test(c) && /\bdata\s*:\s*[\w$'"]/.test(c);
        });
      };
      test.run('it sends writes and watches the store', 0.4, function () {
        return (/\.watch\s*\(/.test(own) || ON_BRANCH.test(own) || child()) || false;
      }, test.limit.quick);
    }
  }
  if (rel !== 'spirit/element/codeEditor/script.js') {
    test.run('it draws no CodeMirror itself: the CodeMirror element, spirit/element/codeEditor/script.js, is the only one that makes one', 0.4, function () {
      return !/\bCodeMirror\s*\(/.test(ownCode) || false;
    }, test.limit.quick);
  }
  test.run('it takes no api from what it is handed', 0.4, function () {
    const own = ownCode;
    const handed = own.match(/\b(?:opts|options|o|op)\s*\.\s*api\b|(?<![.\w$])api\s*\.\s*(?:verb|escapeHtml)\b/g) || [];
    return !handed.length || false;
  }, test.limit.quick);
}

if (!arg) every();
else if (full) oneFile();
}

const FORBIDS_NAMES = ['shell/js'];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
