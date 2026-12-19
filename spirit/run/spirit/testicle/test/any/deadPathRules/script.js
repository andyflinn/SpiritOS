'use strict';
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  return true;
}

const PATH_AT = /(?:^|[\s`'"(\[])((?:spirit|bash|lab|platform)\/[A-Za-z0-9_.\/<>*{},$-]+)/g;
const blank = function (q) { return q.replace(/[^\n]/g, ' '); };
function namedPaths(text, quoted) {
  const t = String(text || '').replace(quoted, blank).replace(/^>.*$/gm, blank);
  const found = [];
  let m;
  PATH_AT.lastIndex = 0;
  while ((m = PATH_AT.exec(t))) {
    const p = m[1].replace(/[.,;:]+$/, '');
    if (/[<>*{}$]/.test(p)) continue;
    if (p.split('/').some(function (part) { return /^zz/.test(part); })) continue;
    if (/(^|\/)spirit\/state(\/|$)|(^|\/)relay-state(\/|$)|^lab\/(node|relay)(\/|$)|(^|\/)node_modules(\/|$)/.test(p)) continue;
    if (found.indexOf(p) === -1) found.push(p);
  }
  return found;
}
const DOC_QUOTE = /\*"(?:[^\n]|\n(?![ \t]*\n))*?"\*/g;
const COMMENT_QUOTE = /"[^"]*"/g;
const REGEX_AFTER = /[(,=:[!&|?{};+\-*%<>~^]/;
const REGEX_WORD = /(?:^|[^\w$])(?:return|typeof|case|in|of|void|delete|throw|new|else|do|yield|await)\s*$/;
function commentsOf(src) {
  const s = String(src || '');
  const n = s.length;
  const out = [];
  let prev = '';
  let i = 0;
  while (i < n) {
    const c = s[i];
    const d = s[i + 1];
    if (c === '/' && d === '/') { const e = s.indexOf('\n', i); const end = e === -1 ? n : e; out.push(s.slice(i + 2, end)); i = end; continue; }
    if (c === '/' && d === '*') { const e = s.indexOf('*/', i + 2); const end = e === -1 ? n : e + 2; out.push(s.slice(i, end)); i = end; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < n && s[j] !== c) { if (s[j] === '\\') j += 1; else if (c !== '`' && s[j] === '\n') break; j += 1; }
      i = j + 1; prev = c; continue;
    }
    if (c === '/' && (prev === '' || REGEX_AFTER.test(prev) || REGEX_WORD.test(s.slice(Math.max(0, i - 12), i)))) {
      let j = i + 1;
      let inClass = false;
      while (j < n && s[j] !== '\n') {
        if (s[j] === '\\') j += 1;
        else if (s[j] === '[') inClass = true;
        else if (s[j] === ']') inClass = false;
        else if (s[j] === '/' && !inClass) break;
        j += 1;
      }
      i = j + 1; prev = '/'; continue;
    }
    if (!/\s/.test(c)) prev = c;
    i += 1;
  }
  return out.join('\n');
}
const NOT_JUDGED_DOC = /^andy\/|^platform\/README\.md$|^platform\/(windows|wsl|ubuntu)\/[^/]+\.md$/;

function checks(scriptPath, tools) {
  if (String(scriptPath || '')) return;
  const test = tools.test;
  const fs = require('fs');
  const path = require('path');
  const RUN = tools.run;
  const REPO = path.join(RUN, '..', '..');
  const vendored = SPIRIT.requireScript('spirit/path/script.js').VENDORED_FOLDERS;
  const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
  const asRun = function (f) { return f.indexOf('spirit/run/') === 0 ? f.slice('spirit/run/'.length) : f; };
  const inRepo = function (f) { return fs.existsSync(path.join(RUN, f)) ? path.join(RUN, f) : path.join(REPO, f); };
  const documents = function () {
    let out = '';
    try { out = require('child_process').execFileSync('git', ['ls-files', '--', '*.md'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { return null; }
    const docs = out.split('\n').filter(Boolean).filter(function (f) { return !NOT_JUDGED_DOC.test(f); }).map(asRun).filter(function (f) { return !(vendored && isVendored(f)) && fs.existsSync(inRepo(f)); });
    return docs.length ? docs : null;
  };
  const FORBIDS = tools.forbids || {};
  const unforbidden = function (rel, text) {
    const own = Object.keys(FORBIDS).filter(function (dir) { return (path.posix.dirname(rel) === dir && path.posix.basename(rel) === 'script.js') || rel.indexOf(dir + '/test/') === 0; })[0];
    if (!own) return text;
    let t = String(text);
    FORBIDS[own].forEach(function (n) { t = t.split(n).join(blank(String(n))); });
    return t;
  };
  const stands = function (doc, p) {
    const at = [path.join(path.dirname(inRepo(doc)), p), path.join(RUN, p), path.join(REPO, p)];
    return at.some(function (a) { return fs.existsSync(a); });
  };
  test.over('every path a document names stands in the repository', 0.6, documents, function (doc) {
    let text = '';
    try { text = fs.readFileSync(inRepo(doc), 'utf8'); } catch (e) { return false; }
    return namedPaths(unforbidden(doc, text), DOC_QUOTE).every(function (p) { return stands(doc, p); });
  }, test.limit.slow, { why: 'it reads every tracked document of the repository' });
  const scripts = function () {
    let out = '';
    try { out = require('child_process').execFileSync('git', ['ls-files', '--', '*.js'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { return null; }
    const all = out.split('\n').filter(Boolean).map(asRun).filter(function (f) { return !(vendored && isVendored(f)) && fs.existsSync(inRepo(f)); });
    return all.length ? all : null;
  };
  test.over('every path a comment names stands in the repository', 0.6, scripts, function (f) {
    let text = '';
    try { text = fs.readFileSync(inRepo(f), 'utf8'); } catch (e) { return false; }
    return namedPaths(commentsOf(unforbidden(f, text)), COMMENT_QUOTE).every(function (p) { return stands(f, p); });
  }, test.limit.slow, { why: 'it reads every tracked script of the repository' });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
