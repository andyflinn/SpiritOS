'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return !underTest(String(scriptPath || '').replace(/\\/g, '/'));
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const RUN = tools.run;
function readSource(rel) { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\r\n?/g, '\n'); }
const REPO = path.join(RUN, '..', '..');
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const arg = String(ARGS[0] || '');
if (underTest(arg.replace(/\\/g, '/'))) return;

function production(rel) {
  return /\.js$/.test(rel) && !underTest(rel) && !VENDORED_FOLDERS.holds(rel);
}
function excepted(rel) { return rel === 'spirit/DEBUG/script.js' || rel.indexOf('spirit/DEBUG/') === 0; }

function code(src) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') { out += ' '; i++; } continue; }
    if (c === '/' && n === '*') { while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) { out += src[i] === '\n' ? '\n' : ' '; i++; } out += '  '; i += 2; continue; }
    if (c === '\'' || c === '"' || c === '`') {
      const q = c; out += c; i++;
      while (i < src.length && src[i] !== q) { if (src[i] === '\\') { out += src[i]; i++; } out += src[i]; i++; }
      out += q; i++; continue;
    }
    out += c; i++;
  }
  return out;
}
function argsAt(text, open) {
  let depth = 0;
  for (let i = open; i < text.length && i < open + 400; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')') { depth--; if (depth === 0) return text.slice(open + 1, i); }
  }
  return text.slice(open + 1, open + 400);
}
function pathIn(args) {
  const pieces = [];
  const re = /'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`((?:\\.|[^`\\])*)`/g;
  let m;
  while ((m = re.exec(args))) pieces.push(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
  return pieces.join('/').replace(/\/+/g, '/');
}
const LOADS = /\b(require|import|readFileSync|createReadStream|readFile)\s*\(/g;
function reaches(rel) {
  const text = code(readSource(rel));
  const out = [];
  let m;
  LOADS.lastIndex = 0;
  while ((m = LOADS.exec(text))) {
    const named = pathIn(argsAt(text, m.index + m[0].length - 1));
    if (/(^|\/)test(\/|$)/.test(named)) out.push({ line: text.slice(0, m.index).split('\n').length, call: m[1], path: named });
  }
  return out;
}

let judged = null;
function read() {
  let files = [];
  if (arg) {
    const rel = path.relative(RUN, path.resolve(fs.existsSync(path.resolve(arg)) ? arg : path.join(RUN, arg))).split(path.sep).join('/');
    files = [rel];
  } else {
    files = execFileSync('git', ['ls-files', '--', '.'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean)
      .filter(function (f) { return production(f) && fs.existsSync(path.join(RUN, f)); });
  }
  judged = files.filter(function (f) { return !excepted(f); });
  return judged;
}
if (!arg) {
  test.run('the scan read every production module, more than a hundred files', 0.2, function () {
    return read().length > 100 || false;
  }, test.limit.quick);
}
test.over('no production module loads or requires a test file', 0.4, function () {
  if (!judged) read();
  return judged;
}, function (rel) { return reaches(rel).length === 0; }, test.limit.quick);
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: FORBIDS_NAMES, checks: checks };
