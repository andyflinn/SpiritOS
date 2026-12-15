'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');

const READS = /\b(?:readFileSync|readFile|createReadStream|openSync|loadFile)\s*\(/g;
const APP_PART = /\.\s*(?:cgi|face|server|script|client|element)\b/;

function appliesTo(scriptPath) {
  return true;
}

function codeOf(text) {
  return String(text).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1').replace(/(\bbasename\s*\([^()]*?),\s*(['"`])\.js\2\s*\)/g, '$1)');
}
function firstArgument(code, i) {
  let depth = 0;
  let quote = '';
  let j = i;
  for (; j < code.length; j += 1) {
    const ch = code[j];
    if (quote) { if (ch === '\\') j += 1; else if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'" || ch === '`') quote = ch;
    else if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') { if (depth === 0) break; depth -= 1; }
    else if (ch === ',' && depth === 0) break;
  }
  return code.slice(i, j);
}
function readsCode(text) {
  const code = codeOf(text);
  let m;
  READS.lastIndex = 0;
  while ((m = READS.exec(code))) {
    const arg = firstArgument(code, READS.lastIndex);
    if (/\.js\s*['"`]/.test(arg)) return true;
    const name = /^\s*([A-Za-z_$][\w$]*)\s*$/.exec(arg);
    if (name && new RegExp('\\b' + name[1].replace(/\$/g, '\\$') + '\\s*=\\s*[\'"`][^\'"`]*\\.js[\'"`]').test(code)) return true;
    if (/loadFile\s*\($/.test(code.slice(0, READS.lastIndex)) && APP_PART.test(arg)) return true;
    const rest = code.slice(READS.lastIndex, READS.lastIndex + 400);
    const whole = firstArgument(code, READS.lastIndex);
    if (/\.js['"`]/.test(whole)) return true;
    if (/\bjoin\s*\(/.test(whole) && /\.js['"`]/.test(rest.slice(0, whole.length + 1))) return true;
  }
  return false;
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const fs = require('fs');
  const path = require('path');
  const asked = String(scriptPath || '').split(path.sep).join('/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  const VENDORED = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
  const production = function (rel) {
    return /\.js$/.test(rel) && !underTest(rel) && !VENDORED.holds(rel);
  };
  const reads = function (rel) {
    let text = '';
    try { text = fs.readFileSync(path.join(RUN, ...rel.split('/')), 'utf8'); } catch (e) { return false; }
    return readsCode(text);
  };
  const scripts = function () {
    if (asked) return [asked];
    let out = '';
    try { out = require('child_process').execFileSync('git', ['ls-files', '--', '*.js'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 28 }); } catch (e) { return null; }
    const list = out.split(String.fromCharCode(10)).filter(Boolean).filter(production);
    return list.length ? list : null;
  };
  test.over('no production code reads production code', 0.5, scripts, function (rel) { return !production(rel) || !reads(rel); }, test.limit.slow, { why: 'it reads every production script the repository tracks' });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, readsCode: readsCode };
