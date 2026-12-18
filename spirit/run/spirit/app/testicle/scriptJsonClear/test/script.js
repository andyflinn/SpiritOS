'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/scriptJsonClear/script.js';
const ROUTE = 'spirit/app/testicle/scriptJsonClear/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

let E = null;
let n = 0;
const treeWith = function (files) {
  const dir = path.join(ROOT, 't' + (n++));
  fs.mkdirSync(dir, { recursive: true });
  Object.keys(files).forEach(function (rel) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), files[rel]);
  });
  return dir;
};
const readIn = function (dir, rel) { try { return fs.readFileSync(path.join(dir, rel), 'utf8'); } catch (e) { return null; } };
const J = JSON.stringify;
const never = function () { return false; };
const sorted = function (list) { return list.slice().sort(); };

test.run('spirit/app/testicle/scriptJsonClear/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open(root, skip, fail) answers clear, and clear on a folder that is not there answers an empty list and says nothing', 0.4, function () {
  if (!E) return false;
  const failed = [];
  const c = E.open(path.join(ROOT, 'none'), never, function (f) { failed.push(f); });
  const got = typeof c.clear === 'function' ? c.clear() : null;
  return (Array.isArray(got) && got.length === 0 && failed.length === 0) || false;
}, test.limit.quick);
test.run('a test/script.json with a spec root is written back as exactly the spec root, compact, and everything else it held is gone', 0.8, function () {
  if (!E) return false;
  const spec = { title: 'a spec', paragraph: 'kept', nested: { a: [1, 2] } };
  const dir = treeWith({ 'a/test/script.json': J({ spec: spec, fact: { exposed: ['x'] }, cognitive: { job: 'j' }, gaps: { old: 1 }, other: 'zz' }) });
  E.open(dir, never, function () {}).clear();
  return readIn(dir, 'a/test/script.json') === J({ spec: spec }) || false;
}, test.limit.quick);
test.run('the record of a script not called script.js, test/codeMirror.json beside codeMirror.js, is cleared the same way', 0.8, function () {
  if (!E) return false;
  const spec = { title: 'a loader spec' };
  const dir = treeWith({ 'a/test/codeMirror.json': J({ spec: spec, fact: { exposed: ['x'] } }) });
  E.open(dir, never, function () {}).clear();
  return readIn(dir, 'a/test/codeMirror.json') === J({ spec: spec }) || false;
}, test.limit.quick);
test.run('a test/script.json with no spec root is deleted: no spec, a list, a number, text, an empty file, not JSON', 0.8, function () {
  if (!E) return false;
  const dir = treeWith({
    'a/test/script.json': J({ fact: { exposed: ['x'] } }),
    'b/test/script.json': J([{ spec: 1 }]),
    'c/test/script.json': '5',
    'd/test/script.json': '"text"',
    'e/test/script.json': '',
    'f/test/script.json': '{not json',
  });
  E.open(dir, never, function () {}).clear();
  return ['a', 'b', 'c', 'd', 'e', 'f'].every(function (x) { return readIn(dir, x + '/test/script.json') === null; }) || false;
}, test.limit.quick);
test.run('only a record, a .json right in a folder named test, is touched: script.json in any other folder, and a .json.bak, stay as they are', 0.8, function () {
  if (!E) return false;
  const body = J({ fact: { exposed: ['x'] } });
  const dir = treeWith({ 'a/test/other.json': body, 'a/script.json': body, 'a/tests/script.json': body, 'test/script.json.bak': body, 'a/test/script.json': body });
  E.open(dir, never, function () {}).clear();
  return (readIn(dir, 'a/test/other.json') === null && readIn(dir, 'a/script.json') === body && readIn(dir, 'a/tests/script.json') === body && readIn(dir, 'test/script.json.bak') === body && readIn(dir, 'a/test/script.json') === null) || false;
}, test.limit.quick);
test.run('it goes down through every folder, the root\'s own test folder included, and answers the files it cleared', 0.8, function () {
  if (!E) return false;
  const body = J({ fact: 1 });
  const dir = treeWith({ 'test/script.json': body, 'a/b/c/test/script.json': body, 'a/browser/test/script.json': J({ spec: { t: 1 } }), 'a/b/keep.json': body });
  const got = E.open(dir, never, function () {}).clear();
  const want = ['test/script.json', 'a/b/c/test/script.json', 'a/browser/test/script.json'].map(function (r) { return path.join(dir, r); });
  return (Array.isArray(got) && J(sorted(got)) === J(sorted(want)) && readIn(dir, 'a/b/keep.json') === body) || false;
}, test.limit.quick);
test.run('skip is asked of every folder below the root with its name and its full path, and a folder it says yes to is not entered', 0.8, function () {
  if (!E) return false;
  const body = J({ fact: 1 });
  const dir = treeWith({ 'a/test/script.json': body, 'skipme/test/script.json': body, 'a/skipme/test/script.json': body, 'b/test/script.json': body });
  const asked = [];
  const skip = function (name, full) { asked.push([name, full]); return name === 'skipme'; };
  E.open(dir, skip, function () {}).clear();
  const names = asked.map(function (x) { return x[0]; });
  const fulls = asked.every(function (x) { return path.basename(x[1]) === x[0] && x[1].indexOf(dir) === 0; });
  return (['a', 'b', 'test', 'skipme'].every(function (x) { return names.indexOf(x) !== -1; }) && !asked.some(function (x) { return x[1] === dir; }) && fulls && readIn(dir, 'skipme/test/script.json') === body && readIn(dir, 'a/skipme/test/script.json') === body && readIn(dir, 'a/test/script.json') === null && readIn(dir, 'b/test/script.json') === null) || false;
}, test.limit.quick);
test.run('a file it cannot clear is told to fail with its path and the error, is not in the answer, and the others are still cleared', 0.8, function () {
  if (!E) return false;
  if (typeof process.getuid === 'function' && process.getuid() === 0) return false;
  const body = J({ fact: 1 });
  const held = J({ spec: 'zz', fact: 1 });
  const dir = treeWith({ 'a/test/script.json': held, 'b/test/script.json': body });
  fs.chmodSync(path.join(dir, 'a/test/script.json'), 0o444);
  fs.chmodSync(path.join(dir, 'a/test'), 0o555);
  const failed = [];
  let got = null;
  try { got = E.open(dir, never, function (f, e) { failed.push([f, e]); }).clear(); } finally { fs.chmodSync(path.join(dir, 'a/test'), 0o755); fs.chmodSync(path.join(dir, 'a/test/script.json'), 0o644); }
  const bad = path.join(dir, 'a/test/script.json');
  return (failed.length === 1 && failed[0][0] === bad && !!failed[0][1] && failed[0][1] instanceof Error && Array.isArray(got) && got.indexOf(bad) === -1 && got.indexOf(path.join(dir, 'b/test/script.json')) !== -1 && readIn(dir, 'a/test/script.json') === held && readIn(dir, 'b/test/script.json') === null) || false;
}, test.limit.quick);
test.run('clear reads the folder again each time: a file planted after one clear is cleared by the next', 0.6, function () {
  if (!E) return false;
  const dir = treeWith({ 'a/test/script.json': J({ fact: 1 }) });
  const c = E.open(dir, never, function () {});
  c.clear();
  fs.mkdirSync(path.join(dir, 'z/test'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'z/test/script.json'), J({ spec: 's', cognitive: 1 }));
  const got = c.clear();
  return (readIn(dir, 'z/test/script.json') === J({ spec: 's' }) && got.length === 1) || false;
}, test.limit.quick);
test.run('the module knows nothing of the engine: its script requires no app server, no database, no engine and no child_process', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/appServer|node:sqlite|testicle\/engine|child_process|execFile|spawn/.test(c)) || false;
}, test.limit.quick);
