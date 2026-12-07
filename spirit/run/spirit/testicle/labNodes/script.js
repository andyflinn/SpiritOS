'use strict';

// spirit/run/spirit/testicle/labNodes/script.js
// Once repo://lab/labNodes.js (goal/G49.27; Andy: "are they product (and adhere to product rules) or are they tests?!", "so WE
// wrote headLessChrome. Where does it live?"): a tool of the test system, in the tree, loaded by spirit.requireScript; its data,
// lab's repo and its nodes, stays in repo://lab/ beside labMaster. Its own test: ./test/script.js.
// THE LAB NODES (goal/G47.3, "Redraw the lab environment"): the nodes and relays tests run on, made once in the
// git-ignored repo://lab/node/ instead of one copy of the tree per test run. The box:
//   "repo://lab/node/ is .gitignored; labMaster maintains a set of clones just in there: two relays and three "personal" nodes."
//   "lab has its own local repo, inside a .gitignored repo://lab/<name>/: a local clone of the checkout, its only source the
//    checkout, no github remote, so nothing made in it can reach github."
//   "before a run, a lab node takes the files under test: the checkout's commit and its uncommitted edits ..., as a snapshot
//    commit on a local branch of lab's repo; the node switches to it. the checkout's own history is untouched."
//   "clean state: lab resets its node before each test (spirit/state/ wiped, node restarted), never the tests"
//   "a lock file per lab node, one test on it at a time; a test that finds every lab node taken waits."
//
// Lab's repo is repo://lab/repo/. Its only source is the checkout: a snapshot is the checkout's spirit/run as it stands on
// disk, read by lab's own index (its work tree named as the checkout's), so the checkout's index, refs and objects are never
// written. The snapshot is a commit on lab's local snapshot branch, BRANCH below. Each lab node is a git worktree of lab's repo in
// repo://lab/node/<name>/, switched to the snapshot and cleaned (git clean -x: spirit/state/ and whatever a test planted go)
// before it is handed out. The lock is repo://lab/node/<name>.lock, holding the pid of the process it was handed to; a lock
// whose holder has ended is free. The node a holder started is stopped when the holder ends, or by the next taker.

require('../../script.js');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// WHERE THE LAB IS: repo://lab/ of the checkout this tree is the spirit/run of; or, run from inside a lab node
// (repo://lab/node/<name>/spirit/run, a tree holding spirit/run alone), the lab that node belongs to, two folders up, the one
// holding lab's repo. FOUND false when it is neither: nothing is handed out (headLessChrome says so).
const HOME = path.resolve(__dirname, '..', '..', '..', '..', '..');
const AROUND = path.resolve(HOME, '..', '..');
const NESTED = !fs.existsSync(path.join(HOME, 'lab')) && path.basename(path.dirname(HOME)) === 'node' && fs.existsSync(path.join(AROUND, 'repo'));
const FOUND = NESTED || fs.existsSync(path.join(HOME, 'lab'));
const LAB = NESTED ? AROUND : path.join(HOME, 'lab');
const REPO = path.resolve(LAB, '..');
function needLab() { if (!FOUND) throw new Error('no lab: neither ' + path.join(HOME, 'lab') + ' nor a lab around ' + HOME); }
const LAB_REPO = path.join(LAB, 'repo');
const NODES = path.join(LAB, 'node');
const BRANCH = 'lab/snapshot';
// "two relays and three "personal" nodes"
// Then six (goal/G47.1, Q6: "Shall lab hold 6 personal nodes", Andy: "Q6: clear"): a classifier holding two of three
// starved every test that needed one.
// Then seven (goal/G49.55): testicle's shared world, the node it hands every run, holds one for as long as it stands, so publishData's
// measurement, which seats six lab nodes on one relay, never started: it waited for a sixth that never came, and its 19 tests stood red. A pool size is
// an internal limit (Andy: internal limits are the builder's to pick and own).
const POOLS = { node: ['personal1', 'personal2', 'personal3', 'personal4', 'personal5', 'personal6', 'personal7'], relay: ['relay1', 'relay2'] };

const sleepSync = function (ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); };
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
function git(args, opts) {
  return execFileSync('git', args, Object.assign({ windowsHide: true, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }, opts || {})).trim();
}
// Lab's own git, its work tree the checkout: what it reads, it reads from disk; what it writes goes to lab's repo only.
function labGit(args) { return git(['--git-dir=' + path.join(LAB_REPO, '.git'), '--work-tree=' + REPO].concat(args), { cwd: REPO }); }
function alive(pid) { if (!pid) return false; try { process.kill(Number(pid), 0); return true; } catch (e) { return e.code === 'EPERM'; } }

// A SHORT LOCK OF THE WHOLE LAB: making the repo, a snapshot (one index), and every decision on a node's lock are taken
// under it, so two processes never both break the same stale node lock (wsl found that on Linux: two holders handed one
// node). Taken by 'wx'. It is held for moments, so it is stale only when its holder has ended AND it is older than
// LAB_LOCK_STALE_MS: a lock another process has just written is never taken for the dead one it replaced.
const LAB_LOCK_STALE_MS = 30000;
function tryLabLock(at) {
  try { fs.writeFileSync(at, String(process.pid), { flag: 'wx' }); return true; } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    let pid = ''; let age = 0;
    try { pid = fs.readFileSync(at, 'utf8').trim(); age = Date.now() - fs.statSync(at).mtimeMs; } catch (r) { return false; }
    if (pid && !alive(pid) && age > LAB_LOCK_STALE_MS) { try { fs.unlinkSync(at); } catch (r) { /* another took it */ } }
    return false;
  }
}
async function withLabLock(fn) {
  fs.mkdirSync(NODES, { recursive: true });
  const at = path.join(NODES, '.lab.lock');
  while (!tryLabLock(at)) await sleep(50);
  try { return await fn(); } finally { try { fs.unlinkSync(at); } catch (e) { /* gone */ } }
}

// Lab's repo, made once: no remote at all, its line endings kept as the checkout's files have them.
function ensureRepo() {
  if (fs.existsSync(path.join(LAB_REPO, '.git'))) return;
  fs.mkdirSync(LAB_REPO, { recursive: true });
  git(['init', '-q', '-b', 'lab/base', LAB_REPO]);
  git(['-C', LAB_REPO, 'config', 'core.autocrlf', 'false']);
  git(['-C', LAB_REPO, 'config', 'core.safecrlf', 'false']);
  git(['-C', LAB_REPO, 'config', 'user.name', 'lab']);
  git(['-C', LAB_REPO, 'config', 'user.email', 'lab@lab.invalid']);
  git(['-C', LAB_REPO, 'config', 'commit.gpgsign', 'false']);
}

// THE FILES UNDER TEST: the checkout's spirit/run as it stands, its commit and its uncommitted edits (new files too, what
// .gitignore keeps out stays out), one commit on the snapshot branch. Answers its sha.
// A GIT LOCK LEFT BY A KILLED RUN (goal/G47.1; Andy: "the issue of not cleaning up git locks after aborted failed tests needs
// fixing in the system with verification"): on Windows a killed process takes the git it started with it, and git's own lock
// stays. One left in lab's repo at 11:14 on Andy's node failed every hand-out after it. Each lock is removed only by the one
// that holds the lab lock that guards it, so no git of the lab's own can be running there: lab's repo (its index, HEAD, the
// snapshot branch) under the lab lock, a node's own repo under that node's lock. Nothing but this file writes lab's repo.
function clearGitLocks(gitDir, names) {
  names.forEach(function (n) { try { fs.rmSync(path.join(gitDir, n), { force: true }); } catch (e) { /* not removable now */ } });
}
// A lab node's own git dir: its worktree's .git file names it ("gitdir: <path>").
function nodeGitDir(dir) {
  try { const m = /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(path.join(dir, '.git'), 'utf8')); return m ? path.resolve(dir, m[1].trim()) : ''; } catch (e) { return ''; }
}

function snapshotUnlocked() {
  ensureRepo();
  clearGitLocks(path.join(LAB_REPO, '.git'), ['index.lock', 'HEAD.lock', path.join('refs', 'heads', BRANCH + '.lock')]);
  labGit(['add', '-A', '--', 'spirit/run']);
  const tree = labGit(['write-tree']);
  let parent = '';
  try { parent = labGit(['rev-parse', '-q', '--verify', 'refs/heads/' + BRANCH]); } catch (e) { parent = ''; }
  if (parent && labGit(['rev-parse', parent + '^{tree}']) === tree) return parent;
  let head = ''; try { head = git(['-C', REPO, 'rev-parse', 'HEAD']); } catch (e) { head = 'unknown'; }
  const sha = labGit(['commit-tree', tree, '-m', 'lab snapshot of the checkout at ' + head].concat(parent ? ['-p', parent] : []));
  labGit(['update-ref', 'refs/heads/' + BRANCH, sha]);
  return sha;
}
function snapshot() { return withLabLock(snapshotUnlocked); }

// THE LOCK OF ONE LAB NODE. take(kind) waits until a node of the pool is free, and answers its name. tryLock is only ever
// called under the lab lock (firstFree), so breaking a lock whose holder ended is one process's decision.
function lockPath(name) { return path.join(NODES, name + '.lock'); }
function pidPath(name) { return path.join(NODES, name + '.pid'); }
function firstFree(pool) { return pool.find(tryLock) || ''; }
function tryLock(name) {
  const at = lockPath(name);
  try { fs.writeFileSync(at, String(process.pid), { flag: 'wx' }); return true; } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    let pid = ''; try { pid = fs.readFileSync(at, 'utf8').trim(); } catch (r) { return false; }
    if (pid && alive(pid)) return false;
    try { fs.unlinkSync(at); } catch (r) { return false; }
    try { fs.writeFileSync(at, String(process.pid), { flag: 'wx' }); return true; } catch (r) { return false; }
  }
}
// skip: nodes this ask found broken; with every node of the pool skipped, it answers '' at once.
async function take(kind, skip) {
  const pool = (POOLS[kind] || []).filter(function (n) { return !skip || skip.indexOf(n) === -1; });
  if (!POOLS[kind]) throw new Error('no lab pool ' + kind);
  if (!pool.length) return '';
  fs.mkdirSync(NODES, { recursive: true });
  for (;;) {
    const name = await withLabLock(function () { return firstFree(pool); });
    if (name) return name;
    selfStarved(kind, pool);
    await sleep(250);
  }
}
// A HOLDER OF THE WHOLE POOL WAITS FOR NOTHING (goal/G47.1: the old search test made four worlds, each on a lab node it
// frees only after every test has run, and the fourth waited forever for one of three): it is told so, at once.
function selfStarved(kind, pool) {
  if (!pool.every(function (n) { return held.has(n); })) return;
  throw new Error('this test holds every lab ' + kind + ' (' + pool.join(', ') + ') and asks for one more: free one first');
}
const held = new Set();
function release(name) {
  stopNode(name);
  try { if (fs.readFileSync(lockPath(name), 'utf8').trim() === String(process.pid)) fs.unlinkSync(lockPath(name)); } catch (e) { /* not ours, or gone */ }
  held.delete(name);
}
// A holder that ends frees what it held: its nodes stopped, its locks gone.
process.on('exit', function () { Array.from(held).forEach(release); });

// The node process a holder started on a lab node, written down so the next taker can stop it.
function noteNode(name, pid) { try { fs.writeFileSync(pidPath(name), String(pid)); } catch (e) { /* the next taker cannot stop it */ } }
function stopNode(name) {
  let pid = ''; try { pid = fs.readFileSync(pidPath(name), 'utf8').trim(); } catch (e) { return; }
  if (pid && alive(pid)) { try { process.kill(Number(pid)); } catch (e) { /* gone */ } }
  try { fs.unlinkSync(pidPath(name)); } catch (e) { /* gone */ }
}

// RESET: the node stopped, its tree switched to the snapshot, everything not in it removed (spirit/state/ with it).
// A lab node made (again, when a test deleted its tree): a worktree of lab's repo at the snapshot. Under the lab lock.
function addWorktree(dir, sha) {
  const registered = function () { try { return git(['-C', LAB_REPO, 'worktree', 'list', '--porcelain']).split('\n').some(function (l) { return /^worktree /.test(l) && path.resolve(l.replace(/^worktree /, '')) === path.resolve(dir); }); } catch (e) { return false; } };
  try { git(['-C', LAB_REPO, 'worktree', 'prune']); } catch (e) { /* none */ }
  // A WORKTREE LEFT LOCKED (goal/G47.1; found on Andy's node: an add cut off leaves its folder gone and its entry "locked",
  // and a locked worktree is removed only with --force twice): unlocked first, then removed with both, so the node is made again.
  if (registered()) {
    try { git(['-C', LAB_REPO, 'worktree', 'unlock', dir]); } catch (e) { /* it was not locked */ }
    git(['-C', LAB_REPO, 'worktree', 'remove', '--force', '--force', dir]);
  }
  try { git(['-C', LAB_REPO, 'worktree', 'prune']); } catch (e) { /* none */ }
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  git(['-C', LAB_REPO, 'worktree', 'add', '-q', '--detach', dir, sha]);
}
// A lab node switched to the snapshot and cleaned. A process just stopped can hold its files a moment on Windows: tried
// again before giving up.
// A name past Windows' old path limit (a test planted one) is removed with long paths on, or else by node itself.
function cleanTree(dir) {
  try { git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-q', '-ffdx']); return; } catch (e) {
    let left = [];
    try { left = git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-n', '-ffdx']).split('\n').map(function (l) { return l.replace(/^Would remove /, '').trim(); }).filter(Boolean); } catch (r) { throw e; }
    left.forEach(function (rel) { fs.rmSync(path.join(dir, rel), { recursive: true, force: true }); });
    const still = git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-n', '-ffdx']);
    if (still) throw new Error('still there after the clean: ' + still.slice(0, 200));
  }
}
function resetTree(name, dir, sha) {
  // Under this node's lock, held by its caller: a git lock left in its repo is a dead run's.
  const own = nodeGitDir(dir);
  if (own) clearGitLocks(own, ['index.lock', 'HEAD.lock']);
  let last = null;
  for (let i = 0; i < 20; i++) {
    try {
      git(['-C', dir, '-c', 'core.longpaths=true', 'checkout', '-q', '-f', '--detach', sha]);
      cleanTree(dir);
      return dir;
    } catch (e) { last = e; sleepSync(250); }
  }
  throw new Error('lab node ' + name + ' could not be reset: ' + String(last && (last.stderr || last.message)).slice(0, 300));
}
async function reset(name, sha) {
  stopNode(name);
  const dir = path.join(NODES, name);
  if (!fs.existsSync(path.join(dir, '.git'))) { await withLabLock(function () { addWorktree(dir, sha); }); return dir; }
  return resetTree(name, dir, sha);
}

// HAND OUT ONE: a free node of the pool (waiting while all are taken), reset to the files under test. Answers
// { name, root, run, release(), started(pid) }; the caller starts its node there and names its pid by started().
// A NODE THAT CANNOT BE RESET is left for this ask and the next free one taken (goal/G47.1: one broken node failed nearly every
// test on Andy's node, it being always the first free); only when every node of the pool fails does the ask fail, with why.
async function handOut(kind) {
  needLab();
  const sha = await snapshot();
  const skip = [];
  let last = null;
  for (;;) {
    const name = await take(kind, skip);
    if (!name) throw last || new Error('no lab node of ' + kind + ' could be reset');
    held.add(name);
    try {
      const root = await reset(name, sha);
      return { name: name, root: root, run: path.join(root, 'spirit', 'run'), sha: sha,
        started: function (pid) { noteNode(name, pid); }, release: function () { release(name); } };
    } catch (e) { release(name); last = e; skip.push(name); console.error('lab: ' + name + ' could not be reset, the next node taken: ' + String(e && e.message || e).slice(0, 300)); }
  }
}

// THE SAME, WITHOUT A PROMISE, for a test whose world is made in plain functions: it waits by blocking, which a test asking
// for a node has nothing else to do while.
function withLabLockSync(fn) {
  fs.mkdirSync(NODES, { recursive: true });
  const at = path.join(NODES, '.lab.lock');
  while (!tryLabLock(at)) sleepSync(50);
  try { return fn(); } finally { try { fs.unlinkSync(at); } catch (e) { /* gone */ } }
}
function handOutSync(kind) {
  needLab();
  const sha = withLabLockSync(snapshotUnlocked);
  if (!POOLS[kind]) throw new Error('no lab pool ' + kind);
  fs.mkdirSync(NODES, { recursive: true });
  const skip = [];
  let last = null;
  for (;;) {
    const pool = POOLS[kind].filter(function (n) { return skip.indexOf(n) === -1; });
    if (!pool.length) throw last || new Error('no lab node of ' + kind + ' could be reset');
    let name = '';
    // One node taken, the first free one (find stops at it; filter would lock every free node of the pool), under the lab lock.
    while (!name) { name = withLabLockSync(function () { return firstFree(pool); }); if (!name) { selfStarved(kind, pool); sleepSync(250); } }
    held.add(name);
    try {
      stopNode(name);
      const dir = path.join(NODES, name);
      if (!fs.existsSync(path.join(dir, '.git'))) withLabLockSync(function () { addWorktree(dir, sha); });
      else resetTree(name, dir, sha);
      return { name: name, root: dir, run: path.join(dir, 'spirit', 'run'), sha: sha,
        started: function (pid) { noteNode(name, pid); }, release: function () { release(name); } };
    } catch (e) { release(name); last = e; skip.push(name); console.error('lab: ' + name + ' could not be reset, the next node taken: ' + String(e && e.message || e).slice(0, 300)); }
  }
}

// SEATS WRITTEN ON A LAB RELAY BEFORE IT STARTS (goal/G49.40; publishData's member measurement, Andy chose B: "the seats are written
// into the lab relay's members before it starts"): each { publicKey, publicLabel } a member of the relay whose tree is run,
// through node.db's contact table, as the relay seats them (goal/G49.43); a lab tool's work. Answers how many it wrote.
function seatMembers(run, rows) {
  const store = spirit.requireScript('spirit/nodeStore/script.js').open(run);
  const at = Date.now();
  (rows || []).forEach(function (r) { store.members.put({ publicKey: r.publicKey, publicLabel: r.publicLabel || '', claimedAt: at }); });
  return (rows || []).length;
}
module.exports = { handOut: handOut, handOutSync: handOutSync, snapshot: snapshot, seatMembers: seatMembers, POOLS: POOLS, LAB: LAB, NODES: NODES, LAB_REPO: LAB_REPO, BRANCH: BRANCH, REPO: REPO, NESTED: NESTED, FOUND: FOUND };
