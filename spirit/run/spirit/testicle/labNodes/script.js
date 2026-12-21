'use strict';


const fs = require('fs');
const path = require('path');
const { runSync } = spirit.requireScript('spirit/job/run/script.js');

const HOME = path.resolve(spirit.runRoot, '..', '..');
const AROUND = path.resolve(HOME, '..', '..');
const NESTED = !fs.existsSync(path.join(HOME, 'lab')) && path.basename(path.dirname(HOME)) === 'node' && fs.existsSync(path.join(AROUND, 'repo'));
const FOUND = NESTED || fs.existsSync(path.join(HOME, 'lab'));
const LAB = NESTED ? AROUND : path.join(HOME, 'lab');
const REPO = path.resolve(LAB, '..');
function needLab() { if (!FOUND) throw new Error('no lab: neither ' + path.join(HOME, 'lab') + ' nor a lab around ' + HOME); }
const LAB_REPO = path.join(LAB, 'repo');
const NODES = path.join(LAB, 'node');
const BRANCH = 'lab/snapshot';
const POOLS = { node: ['personal1', 'personal2', 'personal3', 'personal4', 'personal5', 'personal6'], relay: ['relay1', 'relay2'], suite: ['suite1', 'suite2'] };

const sleepSync = function (ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); };
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
function git(args, opts) {
  const r = runSync({ command: 'git', args: args, cwd: (opts || {}).cwd });
  if (r.exitCode !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr);
  return r.stdout.trim();
}
function labGit(args) { return git(['--git-dir=' + path.join(LAB_REPO, '.git'), '--work-tree=' + REPO].concat(args), { cwd: REPO }); }
function alive(pid) { if (!pid) return false; try { process.kill(Number(pid), 0); return true; } catch (e) { return e.code === 'EPERM'; } }

const LAB_LOCK_STALE_MS = 30000;
const TAKE_WAIT_MS = 10000;
function tryLabLock(at) {
  try { fs.writeFileSync(at, String(process.pid), { flag: 'wx' }); return true; } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    let pid = ''; let age = 0;
    try { pid = fs.readFileSync(at, 'utf8').trim(); age = Date.now() - fs.statSync(at).mtimeMs; } catch (r) { return false; }
    if (pid && !alive(pid) && age > LAB_LOCK_STALE_MS) { try { fs.unlinkSync(at); } catch (r) {  } }
    return false;
  }
}
async function withLabLock(fn) {
  fs.mkdirSync(NODES, { recursive: true });
  const at = path.join(NODES, '.lab.lock');
  while (!tryLabLock(at)) await sleep(50);
  try { return await fn(); } finally { try { fs.unlinkSync(at); } catch (e) {  } }
}

function ensureRepo() {
  if (fs.existsSync(path.join(LAB_REPO, '.git'))) { git(['-C', LAB_REPO, 'config', 'core.ignorecase', 'false']); return; }
  fs.mkdirSync(LAB_REPO, { recursive: true });
  git(['init', '-q', '-b', 'lab/base', LAB_REPO]);
  git(['-C', LAB_REPO, 'config', 'core.ignorecase', 'false']);
  git(['-C', LAB_REPO, 'config', 'core.autocrlf', 'false']);
  git(['-C', LAB_REPO, 'config', 'core.safecrlf', 'false']);
  git(['-C', LAB_REPO, 'config', 'user.name', 'lab']);
  git(['-C', LAB_REPO, 'config', 'user.email', 'lab@lab.invalid']);
  git(['-C', LAB_REPO, 'config', 'commit.gpgsign', 'false']);
}

function clearGitLocks(gitDir, names) {
  names.forEach(function (n) { try { fs.rmSync(path.join(gitDir, n), { force: true }); } catch (e) {  } });
}
function nodeGitDir(dir) {
  try { const m = /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(path.join(dir, '.git'), 'utf8')); return m ? path.resolve(dir, m[1].trim()) : ''; } catch (e) { return ''; }
}

function recasedTwice(names) {
  const seen = new Map();
  for (let i = 0; i < names.length; i++) {
    const low = names[i].toLowerCase();
    if (seen.has(low) && seen.get(low) !== names[i]) return true;
    seen.set(low, names[i]);
  }
  return false;
}
function snapshotUnlocked() {
  ensureRepo();
  clearGitLocks(path.join(LAB_REPO, '.git'), ['index.lock', 'HEAD.lock', path.join('refs', 'heads', BRANCH + '.lock')]);
  labGit(['add', '-A', '--', 'spirit/run']);
  if (recasedTwice(labGit(['ls-files', '-z', '--', 'spirit/run']).split('\0').filter(Boolean))) {
    try { fs.rmSync(path.join(LAB_REPO, '.git', 'index'), { force: true }); } catch (e) {  }
    labGit(['add', '-A', '--', 'spirit/run']);
  }
  const tree = labGit(['write-tree']);
  let parent = '';
  try { parent = labGit(['rev-parse', '-q', '--verify', 'refs/heads/' + BRANCH]); } catch (e) { parent = ''; }
  if (parent && labGit(['rev-parse', parent + '^{tree}']) === tree) return parent;
  let head = ''; try { head = git(['-C', REPO, 'rev-parse', 'HEAD']); } catch (e) { head = 'unknown'; }
  const sha = labGit(['commit-tree', tree, '-m', 'lab snapshot of the checkout at ' + head].concat(parent ? ['-p', parent] : []));
  labGit(['update-ref', 'refs/heads/' + BRANCH, sha]);
  return sha;
}
const SNAPSHOT_KEEP_MS = 60000;
let snapshotKept = null;
function headNow() {
  try {
    let gitDir = path.join(REPO, '.git');
    if (fs.statSync(gitDir).isFile()) gitDir = path.resolve(REPO, fs.readFileSync(gitDir, 'utf8').replace(/^gitdir:\s*/, '').trim());
    const head = fs.readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim();
    const ref = /^ref:\s*(.+)$/.exec(head);
    if (!ref) return /^[0-9a-f]{40,64}$/.test(head) ? head : '';
    const common = fs.existsSync(path.join(gitDir, 'commondir')) ? path.resolve(gitDir, fs.readFileSync(path.join(gitDir, 'commondir'), 'utf8').trim()) : gitDir;
    for (const dir of [gitDir, common]) { try { const sha = fs.readFileSync(path.join(dir, ...ref[1].split('/')), 'utf8').trim(); if (sha) return sha; } catch (e) {  } }
    const line = fs.readFileSync(path.join(common, 'packed-refs'), 'utf8').split('\n').filter(function (l) { return l.slice(l.indexOf(' ') + 1) === ref[1]; })[0];
    return line ? line.slice(0, line.indexOf(' ')) : '';
  } catch (e) { return ''; }
}
function handedSha() {
  const sha = process.env.SPIRIT_LAB_SHA || '';
  const head = process.env.SPIRIT_LAB_HEAD || '';
  return sha && head && head === headNow() ? sha : '';
}
function snapshot() {
  const handed = handedSha();
  if (handed) return Promise.resolve(handed);
  if (snapshotKept && Date.now() - snapshotKept.at < SNAPSHOT_KEEP_MS) return Promise.resolve(snapshotKept.sha);
  return withLabLock(snapshotUnlocked).then(function (sha) { snapshotKept = { at: Date.now(), sha: sha }; return sha; });
}
function snapshotNow() {
  const head = headNow();
  return withLabLock(snapshotUnlocked).then(function (sha) { snapshotKept = { at: Date.now(), sha: sha }; return { sha: sha, head: head }; });
}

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
async function take(kind, skip) {
  const pool = (POOLS[kind] || []).filter(function (n) { return !skip || skip.indexOf(n) === -1; });
  if (!POOLS[kind]) throw new Error('no lab pool ' + kind);
  if (!pool.length) return '';
  fs.mkdirSync(NODES, { recursive: true });
  const until = Date.now() + TAKE_WAIT_MS;
  for (;;) {
    const name = await withLabLock(function () { return firstFree(pool); });
    if (name) return name;
    selfStarved(kind, pool);
    if (Date.now() > until) throw new Error('no free lab ' + kind + ' within ' + TAKE_WAIT_MS + ' ms: ' + pool.map(function (n) { let pid = ''; try { pid = fs.readFileSync(lockPath(n), 'utf8').trim(); } catch (e) { pid = ''; } return n + ' held by ' + (pid || 'nobody'); }).join(', '));
    await sleep(50);
  }
}
function selfStarved(kind, pool) {
  if (!pool.every(function (n) { return held.has(n); })) return;
  throw new Error('this test holds every lab ' + kind + ' (' + pool.join(', ') + ') and asks for one more: free one first');
}
const held = new Set();
function release(name) {
  stopNode(name);
  try { if (fs.readFileSync(lockPath(name), 'utf8').trim() === String(process.pid)) fs.unlinkSync(lockPath(name)); } catch (e) {  }
  held.delete(name);
}
process.on('exit', function () { Array.from(held).forEach(release); });

function noteNode(name, pid) { try { fs.writeFileSync(pidPath(name), String(pid)); } catch (e) {  } }
function stopNode(name) {
  let pid = ''; try { pid = fs.readFileSync(pidPath(name), 'utf8').trim(); } catch (e) { return; }
  if (pid && alive(pid)) spirit.requireScript('spirit/job/run/script.js').endTree(Number(pid));
  try { fs.unlinkSync(pidPath(name)); } catch (e) {  }
}

function addWorktree(dir, sha) {
  const registered = function () { try { return git(['-C', LAB_REPO, 'worktree', 'list', '--porcelain']).split('\n').some(function (l) { return /^worktree /.test(l) && path.resolve(l.replace(/^worktree /, '')) === path.resolve(dir); }); } catch (e) { return false; } };
  try { git(['-C', LAB_REPO, 'worktree', 'prune']); } catch (e) {  }
  if (registered()) {
    try { git(['-C', LAB_REPO, 'worktree', 'unlock', dir]); } catch (e) {  }
    git(['-C', LAB_REPO, 'worktree', 'remove', '--force', '--force', dir]);
  }
  try { git(['-C', LAB_REPO, 'worktree', 'prune']); } catch (e) {  }
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  git(['-C', LAB_REPO, 'worktree', 'add', '-q', '--detach', dir, sha]);
}
function cleanTree(dir) {
  try { git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-q', '-ffdx']); return; } catch (e) {
    let left = [];
    try { left = git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-n', '-ffdx']).split('\n').map(function (l) { return l.replace(/^Would remove /, '').trim(); }).filter(Boolean); } catch (r) { throw e; }
    left.forEach(function (rel) { fs.rmSync(path.join(dir, rel), { recursive: true, force: true }); });
    const still = git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-n', '-ffdx']);
    if (still) throw new Error('still there after the clean: ' + still.slice(0, 200));
  }
}
function dropRecasedFolders(dir, sha) {
  let list = [];
  try { list = git(['-C', dir, '-c', 'core.quotepath=false', 'ls-tree', '-r', '--name-only', sha]).split('\n').filter(Boolean); } catch (e) { return; }
  const kids = new Map();
  list.forEach(function (p) {
    const parts = p.split('/');
    for (let i = 1; i < parts.length; i++) {
      const parent = parts.slice(0, i - 1).join('/');
      if (!kids.has(parent)) kids.set(parent, new Map());
      kids.get(parent).set(parts[i - 1].toLowerCase(), parts[i - 1]);
    }
  });
  kids.forEach(function (want, parent) {
    let actual = [];
    try { actual = fs.readdirSync(path.join(dir, parent)); } catch (e) { return; }
    actual.forEach(function (name) {
      const right = want.get(name.toLowerCase());
      if (right !== undefined && right !== name) { try { fs.rmSync(path.join(dir, parent, name), { recursive: true, force: true }); } catch (x) {  } }
    });
  });
}
function resetTree(name, dir, sha) {
  const own = nodeGitDir(dir);
  if (own) clearGitLocks(own, ['index.lock', 'HEAD.lock']);
  let last = null;
  for (let i = 0; i < 20; i++) {
    try {
      dropRecasedFolders(dir, sha);
      git(['-C', dir, '-c', 'core.longpaths=true', 'checkout', '-q', '-f', '--detach', sha]);
      cleanTree(dir);
      return dir;
    } catch (e) { last = e; sleepSync(250); }
  }
  throw new Error('lab node ' + name + ' could not be reset: ' + String(last && (last.stderr || last.message)).slice(0, 300));
}
function slashed(p) { return String(p).split('\\').join('/').toLowerCase(); }
async function endInFolder(dir) {
  const P = spirit.requireScript('spirit/app/testicle/engine/processes/script.js');
  const rows = await P.list();
  P.close();
  if (!rows) return 0;
  const inside = slashed(dir) + '/';
  const byPid = new Map(rows.map(function (r) { return [r.pid, r]; }));
  const mine = new Set();
  for (let p = process.pid; p && byPid.has(p) && !mine.has(p); p = byPid.get(p).parent) mine.add(p);
  const roots = new Set();
  rows.forEach(function (r) {
    if (mine.has(r.pid) || slashed(r.line).indexOf(inside) === -1) return;
    const up = byPid.get(r.parent);
    roots.add(up && !mine.has(up.pid) && SERVER_LINE.test(up.line) ? up.pid : r.pid);
  });
  const endTree = spirit.requireScript('spirit/job/run/script.js').endTree;
  roots.forEach(function (pid) { endTree(pid); });
  return roots.size;
}
const SERVER_LINE = /spirit[\\/]server[\\/]script\.js --port /;
async function reset(name, sha) {
  stopNode(name);
  const dir = path.join(NODES, name);
  await endInFolder(dir);
  if (!fs.existsSync(path.join(dir, '.git'))) { await withLabLock(function () { addWorktree(dir, sha); }); return dir; }
  return resetTree(name, dir, sha);
}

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

function withLabLockSync(fn) {
  fs.mkdirSync(NODES, { recursive: true });
  const at = path.join(NODES, '.lab.lock');
  while (!tryLabLock(at)) sleepSync(50);
  try { return fn(); } finally { try { fs.unlinkSync(at); } catch (e) {  } }
}
function handOutSync(kind) {
  needLab();
  const sha = handedSha() || withLabLockSync(snapshotUnlocked);
  if (!POOLS[kind]) throw new Error('no lab pool ' + kind);
  fs.mkdirSync(NODES, { recursive: true });
  const skip = [];
  let last = null;
  for (;;) {
    const pool = POOLS[kind].filter(function (n) { return skip.indexOf(n) === -1; });
    if (!pool.length) throw last || new Error('no lab node of ' + kind + ' could be reset');
    let name = '';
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

function seatMembers(run, rows) {
  const store = spirit.requireScript('spirit/nodeStore/script.js').open(run);
  const at = Date.now();
  (rows || []).forEach(function (r) { store.members.put({ publicKey: r.publicKey, publicLabel: r.publicLabel || '', claimedAt: at }); });
  return (rows || []).length;
}
module.exports = { endInFolder: endInFolder, reset: reset, handOut: handOut, handOutSync: handOutSync, noteNode: noteNode, stopNode: stopNode, snapshot: snapshot, snapshotNow: snapshotNow, headNow: headNow, seatMembers: seatMembers, POOLS: POOLS, LAB: LAB, NODES: NODES, LAB_REPO: LAB_REPO, BRANCH: BRANCH, REPO: REPO, NESTED: NESTED, FOUND: FOUND };
