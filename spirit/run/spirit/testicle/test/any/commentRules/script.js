'use strict';
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');

const KEYWORDS = ['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await'];
const OPENERS = '(,=:[!&|?{;+-*%<>~^';

function hasComment(src) {
  const text = String(src);
  const n = text.length;
  const braces = [];
  let i = 0;
  let last = '';
  let word = '';
  let inTemplate = false;
  const regexAllowed = function () {
    if (last === '') return true;
    if (OPENERS.indexOf(last) !== -1) return true;
    if (last === 'w') return KEYWORDS.indexOf(word) !== -1;
    return false;
  };
  const quoted = function (q) {
    i += 1;
    while (i < n && text[i] !== q && text[i] !== '\n') { if (text[i] === '\\') i += 1; i += 1; }
    i += 1;
  };
  const template = function () {
    inTemplate = false;
    while (i < n) {
      const c = text[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i += 1; return; }
      if (c === '$' && text[i + 1] === '{') { i += 2; braces.push('t'); return; }
      i += 1;
    }
  };
  while (i < n) {
    const c = text[i];
    const d = text[i + 1];
    if (c === '/' && d === '/') return true;
    if (c === '/' && d === '*') return true;
    if (c === '\'' || c === '"') { quoted(c); last = 's'; continue; }
    if (c === '`') { i += 1; template(); last = 's'; continue; }
    if (c === '{') { braces.push('b'); i += 1; last = '{'; continue; }
    if (c === '}') {
      const top = braces.pop();
      i += 1;
      if (top === 't') { template(); last = 's'; } else last = '}';
      continue;
    }
    if (c === '/') {
      if (regexAllowed()) {
        i += 1;
        let cls = false;
        while (i < n && text[i] !== '\n' && (cls || text[i] !== '/')) {
          if (text[i] === '\\') i += 1; else if (text[i] === '[') cls = true; else if (text[i] === ']') cls = false;
          i += 1;
        }
        i += 1;
        while (i < n && /[a-z]/i.test(text[i])) i += 1;
        last = 's';
        continue;
      }
      i += 1;
      last = '/';
      continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_$]/.test(text[j])) j += 1;
      word = text.slice(i, j);
      i = j;
      last = 'w';
      continue;
    }
    if (/[0-9]/.test(c)) {
      while (i < n && /[0-9A-Za-z_.]/.test(text[i])) i += 1;
      last = '0';
      continue;
    }
    if (/\s/.test(c)) { i += 1; continue; }
    last = c;
    i += 1;
  }
  return false;
}

function appliesTo(scriptPath) {
  const rel = String(scriptPath || '').replace(/\\/g, '/');
  if (!rel || !/\.js$/.test(rel)) return false;
  if (/(^|\/)test\/script\.js$/.test(rel)) return false;
  return !SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS.holds(rel);
}

function read(run, rel) {
  try { return fs.readFileSync(path.join(run, rel), 'utf8'); } catch (e) { return null; }
}

function checks(scriptPath, tools) {
  const rel = String(scriptPath || '').replace(/\\/g, '/');
  if (!rel) return;
  const test = tools.test;
  const own = path.posix.join(path.posix.dirname(rel), 'test', 'script.js');
  test.run('no comment in the script', 0.5, function () {
    const text = read(tools.run, rel);
    return text === null || !hasComment(text);
  }, test.limit.quick);
  if (read(tools.run, own) !== null) {
    test.run('no comment in its test/script.js', 0.5, function () { return !hasComment(read(tools.run, own)); }, test.limit.quick);
  }
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks, hasComment: hasComment };
