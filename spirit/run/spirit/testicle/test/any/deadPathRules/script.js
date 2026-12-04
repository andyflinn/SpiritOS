'use strict';
// spirit/run/spirit/testicle/test/any/deadPathRules/script.js
// A RULE MODULE OF THE GENERAL TEST: a document names no path that is gone (goal/G49.42; Andy: "this one i myself DO consider a
// mortal sin::: Docs that name what is gone"). Every path a tracked .md file names, under spirit/, bash/, lab/ or platform/, stands
// in the repository: beside the document, in the run folder, or from the repository's root. One row under each document that
// names one that does not. Its runner is spirit/testicle/run/none/script.js; its own test ./test/script.js; spec ./test/script.md.
// A rule module hands out { appliesTo, resource, own, forbids, checks } (spirit/testicle/test/any/oldNameRules/script.js says each).
//
// NOT JUDGED, each because it names no path of this tree as it stands:
//   - Andy's own words, quoted *"..."* or on a line starting "> ": what he said stays as he said it, old paths and all;
//   - a path with a placeholder or a pattern in it (<name>, *, {a,b}, $VAR): it names a shape, not a file;
//   - a path with a part starting "zz": a test's planted name, made in a scratch tree;
//   - what a running node makes and git never holds: spirit/state/ and relay-state/ (a node's state), lab/node/ and lab/relay/
//     (the lab's trees);
//   - the vendored libraries' own documents (spirit/fs/fileSystem/script.js's VENDORED_FOLDERS).
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  // Every path: given no file, the repository's documents are judged from git; given a file, nothing.
  return true;
}

// The paths a document's text names, its quotes of Andy blanked first.
const PATH_AT = /(?:^|[\s`'"(\[])((?:spirit|bash|lab|platform)\/[A-Za-z0-9_.\/<>*{},$-]+)/g;
function namedPaths(text) {
  const t = String(text || '')
    .replace(/\*"[^"]*"\*/g, function (q) { return q.replace(/[^\n]/g, ' '); })
    .replace(/^>.*$/gm, function (q) { return q.replace(/[^\n]/g, ' '); });
  const found = [];
  let m;
  PATH_AT.lastIndex = 0;
  while ((m = PATH_AT.exec(t))) {
    const p = m[1].replace(/[.,;:]+$/, '');
    if (/[<>*{}$]/.test(p)) continue;
    if (p.split('/').some(function (part) { return /^zz/.test(part); })) continue;
    if (/(^|\/)spirit\/state(\/|$)|(^|\/)relay-state(\/|$)|^lab\/(node|relay)(\/|$)/.test(p)) continue;
    if (found.indexOf(p) === -1) found.push(p);
  }
  return found;
}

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
    const docs = out.split('\n').filter(Boolean).map(asRun).filter(function (f) { return !(vendored && vendored.holds(f)) && fs.existsSync(inRepo(f)); });
    return docs.length ? docs : null;
  };
  const stands = function (doc, p) {
    const at = [path.join(path.dirname(inRepo(doc)), p), path.join(RUN, p), path.join(REPO, p)];
    return at.some(function (a) { return fs.existsSync(a); });
  };
  test.over('every path a document names stands in the repository', 0.6, documents, function (doc) {
    let text = '';
    try { text = fs.readFileSync(inRepo(doc), 'utf8'); } catch (e) { return false; }
    return namedPaths(text).every(function (p) { return stands(doc, p); });
  }, test.limit.slow, { why: 'it reads every tracked document of the repository' });
}

module.exports = { appliesTo: appliesTo, resource: 'none', own: false, forbids: [], checks: checks };
