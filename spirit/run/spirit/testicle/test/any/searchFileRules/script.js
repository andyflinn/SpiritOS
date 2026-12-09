'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

const codeOf = SPIRIT.requireScript('spirit/testicle/test/any/moduleRules/script.js').codeOf;

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;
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
const PART_WORDS = ['list', 'row', 'detail', 'tile', 'table'];
const OLD_NAME = new RegExp('^(?:(?:' + PART_WORDS.join('|') + ')' + 'Element' + '|' + 'element' + '(?:' + PART_WORDS.map(function (w) { return w[0].toUpperCase() + w.slice(1); }).join('|') + '))$');
const OLD_IN_CODE = new RegExp('\\b(?:(?:' + PART_WORDS.join('|') + ')' + 'Element' + '|' + 'element' + '(?:' + PART_WORDS.map(function (w) { return w[0].toUpperCase() + w.slice(1); }).join('|') + '))\\b');
const namesOf = function (p) { return String(p).split('/').map(function (n) { return n.replace(/\.js$/, ''); }); };
function every() {
  test.run('no folder or file under spirit/ is named by an old part name', 0.6, function () {
    let files = [];
    try { files = require('child_process').execFileSync('git', ['ls-files', '-z', '--', 'spirit/run/spirit'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter(Boolean); } catch (e) { return false; }
    if (!files.length) return false;
    return !files.some(function (f) { const r = f.replace(/^spirit\/run\//, ''); return !VENDORED_FOLDERS.holds(r) && namesOf(r).some(function (n) { return OLD_NAME.test(n); }); }) || false;
  }, test.limit.quick);
  test.run('under spirit/element/search/ every name is a word, and every folder sits beside its <name>.js', 0.4, function () {
    const at = path.join(RUN, 'spirit', 'element', 'search');
    const top = fs.existsSync(at) ? fs.readdirSync(at, { withFileTypes: true }).filter(function (d) { return d.name !== 'test'; }) : [];
    const odd = top.filter(function (d) { return d.isDirectory() ? !/^[a-z]+$/.test(d.name) || !(fs.existsSync(path.join(at, d.name + '.js')) || fs.readdirSync(path.join(at, d.name)).indexOf('script.js') !== -1) : !/^[a-z]+\.(js|md)$/.test(d.name); }).map(function (d) { return d.name; });
    return (top.length > 0 && !odd.length) || false;
  }, test.limit.quick);
}

function oneFile() {
  if (/^spirit\/.+\.js$/.test(rel) && !VENDORED_FOLDERS.holds(rel)) {
    test.run('its file is named by its word, never by an old search part name', 0.4, function () {
      return !OLD_NAME.test(path.basename(rel, '.js')) || false;
    }, test.limit.quick);
    test.run('no folder on its path is named by an old part name', 0.6, function () {
      return !namesOf(path.posix.dirname(rel)).some(function (n) { return OLD_NAME.test(n); }) || false;
    }, test.limit.quick);
    test.run('its code names no old search part name', 0.4, function () {
      let src = '';
      try { src = codeOf(fs.readFileSync(full, 'utf8'), false); } catch (e) { return false; }
      return !OLD_IN_CODE.test(src) || false;
    }, test.limit.quick);
  }
  const OLD_SEARCH = ['StringMatch', 'StringObjectMatch', 'Bucket'].map(function (w) { return 'probability' + w; });
  const OLD_SEARCH_RE = new RegExp('\\b(?:' + OLD_SEARCH.join('|') + ')\\.js\\b');
  if (/^spirit\/.+\.js$/.test(rel) && !VENDORED_FOLDERS.holds(rel)) {
    test.run('its file is not one of the three old probability files', 0.4, function () {
      return OLD_SEARCH.indexOf(path.basename(rel, '.js')) === -1 || false;
    }, test.limit.quick);
    test.run('its code names none of the three old probability files', 0.4, function () {
      let src = '';
      try { src = codeOf(fs.readFileSync(full, 'utf8'), false); } catch (e) { return false; }
      return !OLD_SEARCH_RE.test(src) || false;
    }, test.limit.quick);
  }
}

if (!arg) every();
else if (full) oneFile();
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
