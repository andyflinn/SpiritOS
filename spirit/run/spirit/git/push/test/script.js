'use strict';


const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/git/push/test/script';
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder(ROUTE + '/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function git(args, cwd) { return spawnSync('git', args, { cwd: cwd, encoding: 'utf8' }); }
const FILE = path.join(RUN, 'spirit', 'git', 'push', 'script.js');
const W = {};

test.run('it hands out push, a function, and nothing of an app', 0.2, function () {
  let m = null; try { m = require(FILE); } catch (e) { return false; }
  return (!!m && typeof m.push === 'function' && JSON.stringify(Object.keys(m)) === '["push"]') || false;
}, test.limit.quick);
const lib = function () { try { return require(FILE).push; } catch (e) { return null; } };
function world() {
  const tmp = ownTemp('spirit-pushorigin');
  (W.more = W.more || []).push(tmp);
  const origin = path.join(tmp, 'origin.git'), clone = path.join(tmp, 'clone'), other = path.join(tmp, 'other');
  git(['init', '-q', '--bare', '-b', 'master', origin], tmp);
  git(['clone', '-q', origin, clone], tmp);
  [clone].forEach(function (c) { git(['config', 'core.autocrlf', 'false'], c); git(['config', 'user.email', 'test@example.invalid'], c); git(['config', 'user.name', 'test'], c); git(['checkout', '-q', '-b', 'master'], c); });
  fs.writeFileSync(path.join(clone, 'shared.txt'), 'line one\n');
  git(['add', '-A'], clone); git(['commit', '-q', '-m', 'base'], clone); git(['push', '-q', 'origin', 'master'], clone);
  git(['clone', '-q', '-c', 'core.autocrlf=false', origin, other], tmp);
  git(['config', 'user.email', 'test@example.invalid'], other); git(['config', 'user.name', 'other'], other);
  const head = function (dir) { return (git(['rev-parse', 'HEAD'], dir).stdout || '').trim(); };
  const originHead = function () { return (git(['rev-parse', 'master'], origin).stdout || '').trim(); };
  const commit = function (dir, file, text, msg) { fs.writeFileSync(path.join(dir, file), text); git(['add', '-A'], dir); return git(['commit', '-q', '-m', msg], dir).status === 0; };
  return { tmp: tmp, origin: origin, clone: clone, other: other, head: head, originHead: originHead, commit: commit };
}
test.after(function () { (W.more || []).forEach(function (t) { try { fs.rmSync(t, { recursive: true, force: true }); } catch (e) {  } }); });
const answered = function (r) { return !!r && r.ok === false && typeof r.reason === 'string' && !!r.reason; };

test.run('given no repo, or one that is no clone, it answers ok false with a reason and throws nothing', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const tmp = ownTemp('spirit-pushorigin'); (W.more = W.more || []).push(tmp);
  const bad = [];
  for (const a of [undefined, null, {}, { repo: '' }, { repo: path.join(tmp, 'not-there') }, { repo: tmp }]) {
    let r; try { r = await p(a); } catch (e) { bad.push(a); continue; }
    if (!answered(r)) bad.push(a);
  }
  return !bad.length || false;
}, test.limit.slow, { why: 'it runs the push on folders that are no clone' });
test.run('a detached HEAD is refused, saying so, and the clone and origin are as they were', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.commit(w.clone, 'mine.txt', 'mine\n', 'mine');
  git(['checkout', '-q', '--detach'], w.clone);
  const before = w.head(w.clone), was = w.originHead();
  const r = await p({ repo: w.clone });
  const heads = (git(['for-each-ref', '--format=%(refname)', 'refs/heads'], w.origin).stdout || '').trim();
  return (answered(r) && /detached HEAD/i.test(r.reason) && w.head(w.clone) === before && w.originHead() === was && heads === 'refs/heads/master') || false;
}, test.limit.slow, { why: 'it makes a git clone and pushes' });
test.run('a rebase already in progress is refused, saying so, and is still in progress after', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.commit(w.other, 'shared.txt', 'line one, theirs\n', 'theirs');
  const patch = git(['format-patch', '-1', '--stdout'], w.other).stdout || '';
  w.commit(w.clone, 'shared.txt', 'line one, mine\n', 'mine');
  w.commit(w.clone, 'mine.txt', 'mine\n', 'mine to push');
  const pf = path.join(w.tmp, 'theirs.patch'); fs.writeFileSync(pf, patch);
  const owner = git(['am', pf], w.clone);
  const apply = path.join(w.clone, '.git', 'rebase-apply');
  if (owner.status === 0 || !fs.existsSync(apply)) return false;
  const was = w.originHead();
  const r = await p({ repo: w.clone });
  const still = fs.existsSync(apply);
  return (answered(r) && /rebase is in progress/i.test(r.reason) && still && w.originHead() === was) || false;
}, test.limit.slow, { why: 'it makes a git clone mid-rebase and pushes' });
test.run('a clash with origin answers ok false and puts the clone back as it was, edits and untracked files kept, origin untouched', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.commit(w.other, 'shared.txt', 'line one, theirs\n', 'theirs'); git(['push', '-q', 'origin', 'master'], w.other);
  w.commit(w.clone, 'shared.txt', 'line one, mine\n', 'mine');
  fs.writeFileSync(path.join(w.clone, 'mine.txt'), 'tracked\n'); git(['add', 'mine.txt'], w.clone); git(['commit', '-q', '-m', 'tracked'], w.clone);
  fs.writeFileSync(path.join(w.clone, 'mine.txt'), 'tracked, edited unsaved\n');
  fs.writeFileSync(path.join(w.clone, 'loose.txt'), 'untracked\n');
  const before = w.head(w.clone), was = w.originHead();
  const r = await p({ repo: w.clone });
  const bad = [];
  if (!answered(r)) bad.push(true);
  if (w.head(w.clone) !== before) bad.push(true);
  if (w.originHead() !== was) bad.push(true);
  try { if (fs.readFileSync(path.join(w.clone, 'mine.txt'), 'utf8') !== 'tracked, edited unsaved\n') bad.push(true); } catch (e) { bad.push(true); }
  if (!fs.existsSync(path.join(w.clone, 'loose.txt'))) bad.push(true);
  if (fs.existsSync(path.join(w.clone, '.git', 'rebase-merge')) || fs.existsSync(path.join(w.clone, '.git', 'rebase-apply'))) bad.push(true);
  return !bad.length || false;
}, test.limit.slow, { why: 'it makes a git clone and pushes' });
test.run('behind origin with no clash it pushes: origin holds both commits, and the unsaved edit is back', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.commit(w.other, 'theirs.txt', 'theirs\n', 'theirs'); git(['push', '-q', 'origin', 'master'], w.other);
  const theirs = w.head(w.other);
  w.commit(w.clone, 'mine.txt', 'mine\n', 'mine');
  fs.writeFileSync(path.join(w.clone, 'shared.txt'), 'line one, edited unsaved\n');
  const r = await p({ repo: w.clone });
  const on = w.originHead();
  const holds = git(['merge-base', '--is-ancestor', theirs, on], w.origin).status === 0 && /mine/.test(git(['log', '--format=%s', '-1', on], w.origin).stdout || '');
  const back = fs.readFileSync(path.join(w.clone, 'shared.txt'), 'utf8') === 'line one, edited unsaved\n';
  return (!!r && r.ok === true && holds && back) || false;
}, test.limit.slow, { why: 'it makes a git clone and pushes' });
test.run('it puts back only its own stash, and a stash somebody made meanwhile stays in the list untouched', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.commit(w.clone, 'mine.txt', 'mine\n', 'mine');
  fs.writeFileSync(path.join(w.clone, 'mine.txt'), 'mine, edited unsaved\n');
  const hook = path.join(w.clone, '.git', 'hooks', 'pre-push');
  fs.writeFileSync(hook, '#!/bin/sh\n[ -f .git/zzOnce ] && exit 0\ntouch .git/zzOnce\nprintf "somebody else\'s edit\\n" > shared.txt\ngit stash push -q -m "somebody else" -- shared.txt\nexit 0\n');
  fs.chmodSync(hook, 0o755);
  const r = await p({ repo: w.clone });
  const list = git(['stash', 'list', '--format=%gs'], w.clone).stdout || '';
  const kept = /somebody else/.test(list) && !/pushOrigin/.test(list);
  const back = fs.readFileSync(path.join(w.clone, 'mine.txt'), 'utf8') === 'mine, edited unsaved\n';
  const theirs = fs.readFileSync(path.join(w.clone, 'shared.txt'), 'utf8') === 'line one\n';
  return (!!r && r.ok === true && kept && back && theirs) || false;
}, test.limit.slow, { why: 'it makes a git clone and pushes through a hook' });
test.run('it commits nothing: an unsaved edit is still unsaved after the push, and origin does not hold it', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.commit(w.clone, 'mine.txt', 'mine\n', 'mine');
  fs.writeFileSync(path.join(w.clone, 'shared.txt'), 'line one, edited unsaved\n');
  const r = await p({ repo: w.clone });
  const unsaved = (git(['status', '--porcelain'], w.clone).stdout || '').trim() === 'M shared.txt';
  const there = git(['show', 'master:shared.txt'], w.origin).stdout;
  return (!!r && r.ok === true && unsaved && there === 'line one\n') || false;
}, test.limit.slow, { why: 'it makes a git clone and pushes' });
