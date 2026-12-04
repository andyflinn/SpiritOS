'use strict';
// spirit/run/spirit/testicle/test/any/deadPathRules/script.js
// A RULE MODULE OF THE GENERAL TEST: a document names no path that is gone (goal/G49.42; Andy: "this one i myself DO consider a
// mortal sin::: Docs that name what is gone", then "all, fix md files and comments. go."). Every path a tracked .md file names, under spirit/, bash/, lab/ or platform/, stands
// in the repository: beside the document, in the run folder, or from the repository's root. One row under each document that
// names one that does not. The same for every path a comment of a tracked .js file names, a row under each such script; in a
// comment Andy's words are quoted "...", so a double-quoted span there is his and left alone. Its runner is spirit/testicle/run/none/script.js; its own test ./test/script.js; spec ./test/script.md.
// A rule module hands out { appliesTo, resource, own, forbids, checks } (spirit/testicle/test/any/oldNameRules/script.js says each).
//
// NOT JUDGED, each because it names no path of this tree as it stands:
//   - Andy's own words, quoted *"..."* or on a line starting "> ": what he said stays as he said it, old paths and all;
//   - a path with a placeholder or a pattern in it (<name>, *, {a,b}, $VAR): it names a shape, not a file;
//   - a path with a part starting "zz": a test's planted name, made in a scratch tree;
//   - what a running node, the lab or npm makes and git never holds: spirit/state/ and relay-state/ (a node's state), lab/node/
//     and lab/relay/ (the lab's trees), node_modules/;
//   - in a rule module's own files, the names it hands out as forbids (Andy: "All, cw's way"): it names what it forbids;
//   - the vendored libraries' own documents (spirit/fs/fileSystem/script.js's VENDORED_FOLDERS).
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  // Every path: given no file, the repository's documents are judged from git; given a file, nothing.
  return true;
}

// The paths a document's text names, its quotes of Andy blanked first.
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
// A document quotes Andy *"..."*, up to the first "* (a quote of his may hold \" or a plain " inside; cw's find), within one
// paragraph; a comment quotes him "...", over as many comment lines as his words run.
const DOC_QUOTE = /\*"(?:[^\n]|\n(?![ \t]*\n))*?"\*/g;
const COMMENT_QUOTE = /"[^"]*"/g;
// The comments of a script, read as JavaScript reads them: every /* */ block and every // to its line's end, and never what
// stands inside a string, a template or a regular expression (a '/*' in a // comment or in a string opens no block; cw's find).
// A / starts a regular expression where a value is expected: at the start, after an operator or an opening bracket, or after
// a word such as return.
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
// NOT THE RULE'S DOCUMENTS: Andy's own notes, andy/ (cw: "the andy/ folder is Andy's own notes"; left as he wrote them), and
// the reports publishData writes into platform/ (spirit/app/publishData/cgi/script.js, ./agentReadme/script.js): a platform
// folder's own .md files and platform/README.md, rewritten from testicle's rows at every publish.
const NOT_JUDGED_DOC = /^andy\/|^platform\/README\.md$|^platform\/(windows|wsl|ubuntu)\/[^/]+\.md$/;

function checks(scriptPath, tools) {
  if (String(scriptPath || '')) return;
  const test = tools.test;
  const fs = require('fs');
  const path = require('path');
  const RUN = tools.run;
  const REPO = path.join(RUN, '..', '..');
  const vendored = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
  // Each document by its path in the run when it lies there (the path testicle keys a row by), else in the repository.
  const asRun = function (f) { return f.indexOf('spirit/run/') === 0 ? f.slice('spirit/run/'.length) : f; };
  const inRepo = function (f) { return fs.existsSync(path.join(RUN, f)) ? path.join(RUN, f) : path.join(REPO, f); };
  const documents = function () {
    let out = '';
    try { out = require('child_process').execFileSync('git', ['ls-files', '--', '*.md'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (e) { return null; }
    const docs = out.split('\n').filter(Boolean).filter(function (f) { return !NOT_JUDGED_DOC.test(f); }).map(asRun).filter(function (f) { return !(vendored && vendored.holds(f)) && fs.existsSync(inRepo(f)); });
    return docs.length ? docs : null;
  };
  // A MODULE'S OWN FORBIDDEN NAMES ARE NOT ITS FAULT (as spirit/testicle/test/any/oldNameRules/script.js): in a rule module's
  // script.js and its test/, each name it hands out as forbids is blanked before the file is read.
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
    const all = out.split('\n').filter(Boolean).map(asRun).filter(function (f) { return !(vendored && vendored.holds(f)) && fs.existsSync(inRepo(f)); });
    return all.length ? all : null;
  };
  test.over('every path a comment names stands in the repository', 0.6, scripts, function (f) {
    let text = '';
    try { text = fs.readFileSync(inRepo(f), 'utf8'); } catch (e) { return false; }
    return namedPaths(commentsOf(unforbidden(f, text)), COMMENT_QUOTE).every(function (p) { return stands(f, p); });
  }, test.limit.slow, { why: 'it reads every tracked script of the repository' });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
