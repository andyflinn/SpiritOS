'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
const RUN = spirit.runRoot;
const SUBJECT = 'spirit/app/testicle/titleRename/script.js';
const ROUTE = 'spirit/app/testicle/titleRename/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

let E = null;
let n = 0;
const SUITE = 'spirit/x/test/script.js';
const SPEC = 'spirit/x/test/script.md';
const repoWith = function (suite, spec) {
  const dir = path.join(ROOT, 'r' + (n++));
  fs.mkdirSync(path.join(dir, 'spirit', 'x', 'test'), { recursive: true });
  fs.writeFileSync(path.join(dir, SUITE), suite);
  if (spec !== undefined) fs.writeFileSync(path.join(dir, SPEC), spec);
  return dir;
};
const readIn = function (dir, rel) { try { return fs.readFileSync(path.join(dir, rel), 'utf8'); } catch (e) { return null; } };
const fakeGit = function (answer) {
  const calls = [];
  const git = function (args) {
    calls.push(args.slice());
    const said = answer ? answer(args, calls.length) : undefined;
    if (said instanceof Error) return Promise.reject(said);
    if (said !== undefined) return Promise.resolve(said);
    if (args[0] === 'status') return Promise.resolve('');
    if (args[0] === 'rev-parse' && args[1] === '--abbrev-ref') return Promise.resolve('master\n');
    if (args[0] === 'rev-parse') return Promise.resolve('aaaa1111\n');
    return Promise.resolve('');
  };
  git.calls = calls;
  return git;
};
const verbs = function (git) { return git.calls.map(function (c) { return c[0]; }); };
const refusalOf = function (p) { return p.then(function () { return ''; }, function (e) { return (e && e.refusal) || 'other:' + (e && e.message); }); };
const SRC = function (t) { return "test.run('" + t + "', 0.4, function () { return true; });\n"; };

test.run('spirit/app/testicle/titleRename/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open(repo, git) answers rename, and rename always answers a promise', 0.4, function () {
  if (!E) return false;
  const dir = repoWith(SRC('old one'));
  const r = E.open(dir, fakeGit());
  const p = r.rename(SUITE, 'no such title', 'new one');
  const ok = typeof r.rename === 'function' && !!p && typeof p.then === 'function';
  return p.then(function () { return ok; }, function () { return ok; });
}, test.limit.quick);
test.run('a title found not exactly once, in either quote, is refused not-found-once, and nothing is written or run', 0.6, async function () {
  if (!E) return false;
  const text = SRC('twice') + SRC('twice') + "test.run(\"mixed\", 0.4, function () { return true; });\ntest.run('mixed', 0.4, function () { return true; });\n";
  const dir = repoWith(text);
  const g = fakeGit();
  const a = await refusalOf(E.open(dir, g).rename(SUITE, 'twice', 'other'));
  const b = await refusalOf(E.open(dir, g).rename(SUITE, 'mixed', 'other'));
  const c = await refusalOf(E.open(dir, g).rename(SUITE, 'absent', 'other'));
  return (a === 'not-found-once' && b === 'not-found-once' && c === 'not-found-once' && readIn(dir, SUITE) === text && g.calls.length === 0) || false;
}, test.limit.quick);
test.run('a new title already in the file, in either quote, is refused duplicate-title, and nothing is written or run', 0.6, async function () {
  if (!E) return false;
  const text = SRC('old one') + SRC('taken') + 'test.run("taken two", 0.4, function () { return true; });\n';
  const dir = repoWith(text);
  const g = fakeGit();
  const a = await refusalOf(E.open(dir, g).rename(SUITE, 'old one', 'taken'));
  const b = await refusalOf(E.open(dir, g).rename(SUITE, 'old one', 'taken two'));
  return (a === 'duplicate-title' && b === 'duplicate-title' && readIn(dir, SUITE) === text && g.calls.length === 0) || false;
}, test.limit.quick);
test.run('git is asked for the status of the suite and its spec only, and a status with anything in it is refused suite-has-edits: nothing written, no add, no commit', 0.8, async function () {
  if (!E) return false;
  const text = SRC('old one');
  const spec = '# x\n\n- old one\n';
  const dir = repoWith(text, spec);
  const g = fakeGit(function (args) { return args[0] === 'status' ? ' M ' + SUITE + '\n' : undefined; });
  const r = await refusalOf(E.open(dir, g).rename(SUITE, 'old one', 'new one'));
  const first = g.calls[0] || [];
  return (r === 'suite-has-edits' && g.calls.length === 1 && first[0] === 'status' && first.indexOf('--porcelain') !== -1 && first.slice(first.indexOf('--') + 1).join() === [SUITE, SPEC].join() && readIn(dir, SUITE) === text && readIn(dir, SPEC) === spec) || false;
}, test.limit.quick);
test.run('a suite git ignores is never committed: the status shows ignored files too, and one shown ignored is refused suite-has-edits, nothing written, no add, no commit', 0.8, async function () {
  if (!E) return false;
  const text = SRC('old one');
  const dir = repoWith(text);
  const g = fakeGit(function (args) { return args[0] === 'status' ? (args.indexOf('--ignored') !== -1 ? '!! ' + SUITE + '\n' : '') : undefined; });
  const r = await refusalOf(E.open(dir, g).rename(SUITE, 'old one', 'new one'));
  return (r === 'suite-has-edits' && g.calls.length === 1 && readIn(dir, SUITE) === text) || false;
}, test.limit.quick);
test.run('a rename keeps the quote the title was written in, rewrites only that one title, and the spec beside it has every mention of the old title changed', 0.8, async function () {
  if (!E) return false;
  const single = SRC('old one') + SRC('keep me');
  const double = 'test.run("old one", 0.4, function () { return true; });\n' + SRC('keep me');
  const spec = '# x\n\n- old one is checked\n- and again: old one\n- keep me\n';
  const d1 = repoWith(single, spec);
  const d2 = repoWith(double, spec);
  await E.open(d1, fakeGit()).rename(SUITE, 'old one', 'new one');
  await E.open(d2, fakeGit()).rename(SUITE, 'old one', 'new one');
  return (readIn(d1, SUITE) === SRC('new one') + SRC('keep me') && readIn(d2, SUITE) === 'test.run("new one", 0.4, function () { return true; });\n' + SRC('keep me') && readIn(d1, SPEC) === '# x\n\n- new one is checked\n- and again: new one\n- keep me\n' && readIn(d2, SPEC) === readIn(d1, SPEC)) || false;
}, test.limit.quick);
test.run('a title with a quote or a backslash is found and written escaped, so the file still holds exactly the title given', 0.8, async function () {
  if (!E) return false;
  const old = "it's a \\ path";
  const lit = function (t) { return "'" + t.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"; };
  const text = 'test.run(' + lit(old) + ', 0.4, function () { return true; });\n';
  const dir = repoWith(text);
  const title = "it's another \\ path";
  await E.open(dir, fakeGit()).rename(SUITE, old, title);
  const got = readIn(dir, SUITE);
  let back = null; try { back = new Function('return ' + got.slice('test.run('.length, got.indexOf(', 0.4'))).call(null); } catch (e) { back = null; }
  return (got === 'test.run(' + lit(title) + ', 0.4, function () { return true; });\n' && back === title) || false;
}, test.limit.quick);
test.run('without a spec beside the suite only the suite is in the file list of the status, the add and the commit', 0.6, async function () {
  if (!E) return false;
  const dir = repoWith(SRC('old one'));
  const g = fakeGit();
  await E.open(dir, g).rename(SUITE, 'old one', 'new one');
  const by = function (v) { return g.calls.filter(function (c) { return c[0] === v; })[0] || []; };
  const after = function (c) { return c.slice(c.indexOf('--') + 1).join(); };
  return (after(by('status')) === SUITE && after(by('add')) === SUITE && after(by('commit')) === SUITE) || false;
}, test.limit.quick);
test.run('a rename adds, commits with a message naming the old and the new title, reads the commit and the branch, pushes HEAD to that branch, and answers the files and the commit', 1.0, async function () {
  if (!E) return false;
  const dir = repoWith(SRC('old one'), '- old one\n');
  const g = fakeGit(function (args) { return args[0] === 'rev-parse' && args[1] === '--abbrev-ref' ? 'feature\n' : undefined; });
  const done = await E.open(dir, g).rename(SUITE, 'old one', 'new one');
  const commit = g.calls.filter(function (c) { return c[0] === 'commit'; })[0] || [];
  const message = commit[commit.indexOf('-m') + 1] || '';
  const push = g.calls.filter(function (c) { return c[0] === 'push'; })[0] || [];
  return (verbs(g).join() === 'status,add,commit,rev-parse,rev-parse,push' && message.indexOf('old one') !== -1 && message.indexOf('new one') !== -1 && push.join(' ').indexOf('HEAD:refs/heads/feature') !== -1 && !!done && done.commit === 'aaaa1111' && done.files.join() === [SUITE, SPEC].join()) || false;
}, test.limit.quick);
test.run('on a detached HEAD the push goes to master', 0.6, async function () {
  if (!E) return false;
  const dir = repoWith(SRC('old one'));
  const g = fakeGit(function (args) { return args[0] === 'rev-parse' && args[1] === '--abbrev-ref' ? 'HEAD\n' : undefined; });
  await E.open(dir, g).rename(SUITE, 'old one', 'new one');
  const push = g.calls.filter(function (c) { return c[0] === 'push'; })[0] || [];
  return push.join(' ').indexOf('HEAD:refs/heads/master') !== -1 || false;
}, test.limit.quick);
test.run('a first push that fails is followed by a fetch, a rebase onto origin and a second push, and the commit answered is the rebased one', 0.8, async function () {
  if (!E) return false;
  const dir = repoWith(SRC('old one'));
  let pushes = 0;
  let heads = 0;
  const g = fakeGit(function (args) {
    if (args[0] === 'push') { pushes += 1; return pushes === 1 ? new Error('rejected') : undefined; }
    if (args[0] === 'rev-parse' && args[1] === 'HEAD') { heads += 1; return heads === 1 ? 'first111\n' : 'rebased22\n'; }
    return undefined;
  });
  const done = await E.open(dir, g).rename(SUITE, 'old one', 'new one');
  const v = verbs(g);
  const rebase = g.calls.filter(function (c) { return c[0] === 'rebase'; })[0] || [];
  return (pushes === 2 && v.indexOf('fetch') > v.indexOf('push') && v.indexOf('rebase') > v.indexOf('fetch') && rebase.join(' ').indexOf('origin/master') !== -1 && !!done && done.commit === 'rebased22' && readIn(dir, SUITE) === SRC('new one')) || false;
}, test.limit.quick);
test.run('when both pushes fail the rename is refused push-failed, the suite and the spec are written back as they were, the rebase is aborted, and the commit is undone softly and unstaged', 1.0, async function () {
  if (!E) return false;
  const text = SRC('old one');
  const spec = '- old one\n';
  const dir = repoWith(text, spec);
  const g = fakeGit(function (args) {
    if (args[0] === 'push') return new Error('rejected');
    if (args[0] === 'rev-parse' && args[1] === 'HEAD') return 'aaaa1111\n';
    return undefined;
  });
  const r = await refusalOf(E.open(dir, g).rename(SUITE, 'old one', 'new one'));
  const has = function (a, b) { return g.calls.some(function (c) { return c[0] === a && (b === undefined || c.indexOf(b) !== -1); }); };
  return (r === 'push-failed' && readIn(dir, SUITE) === text && readIn(dir, SPEC) === spec && has('rebase', '--abort') && has('reset', '--soft') && g.calls.some(function (c) { return c[0] === 'reset' && c.indexOf('--soft') === -1 && c.indexOf('--') !== -1 && c.indexOf(SUITE) !== -1; })) || false;
}, test.limit.quick);
test.run('a failed push is not undone softly when HEAD is no longer the commit made, but the files are still written back', 0.8, async function () {
  if (!E) return false;
  const text = SRC('old one');
  const dir = repoWith(text);
  let heads = 0;
  const g = fakeGit(function (args) {
    if (args[0] === 'push') return new Error('rejected');
    if (args[0] === 'rev-parse' && args[1] === 'HEAD') { heads += 1; return heads <= 2 ? 'aaaa1111\n' : 'moved999\n'; }
    return undefined;
  });
  const r = await refusalOf(E.open(dir, g).rename(SUITE, 'old one', 'new one'));
  return (r === 'push-failed' && !g.calls.some(function (c) { return c[0] === 'reset' && c.indexOf('--soft') !== -1; }) && readIn(dir, SUITE) === text) || false;
}, test.limit.quick);
test.run('the module knows nothing of the engine or of processes: its script requires no app server, no database, no engine and no child_process, and git is only what open is given', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/appServer|node:sqlite|testicle\/engine|child_process|execFile|spawn/.test(c)) || false;
}, test.limit.quick);
