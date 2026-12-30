'use strict';


const fs = require('fs');
const path = require('path');
const { runAsync } = spirit.requireScript('spirit/job/run/script.js');

const HOME = path.resolve(spirit.runRoot, '..', '..');
const AROUND = path.resolve(HOME, '..', '..');
const NESTED = path.basename(path.dirname(HOME)) === 'node' && fs.existsSync(path.join(AROUND, 'repo'));
const FOUND = NESTED || fs.existsSync(path.join(HOME, 'lab'));
const LAB = NESTED ? AROUND : path.join(HOME, 'lab');
const REPO = path.resolve(LAB, '..');
function needLab() { if (!FOUND) throw new Error('no lab: neither ' + path.join(HOME, 'lab') + ' nor a lab around ' + HOME); }
const LAB_REPO = path.join(LAB, 'repo');
const NODES = path.join(LAB, 'node');
const BRANCH = 'lab/snapshot';
const STARTS_ALLOWED = [
  'spirit/contact/faceHome/test/', 'spirit/contact/server/test/', 'spirit/element/search/contact/detail/test/', 'spirit/element/search/contact/row/test/', 'spirit/element/search/icon/list/test/', 'spirit/peer/server/test/', 'spirit/relay/processor/test/', 'spirit/relay/server/test/', 'spirit/relay/test/',
  'spirit/app/testicle/job/publishdata/',
  'spirit/testicle/headLessChrome/test/', 'spirit/testicle/restart/test/', 'spirit/app/testicle/job/headlessbrowser/test/', 'spirit/testicle/labNodes/test/', 'spirit/app/testicle/lab/test/', 'spirit/testicle/run/none/test/', 'spirit/testicle/scriptClassify/test/',
];
const POOLS = { node: ['personal1', 'personal2', 'personal3', 'personal4', 'personal5', 'personal6'], relay: ['relay1', 'relay2'], suite: ['suite1', 'suite2'] };

const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
let gitBinary = '';
async function gitCommand() {
  if (gitBinary) return gitBinary;
  let at = 'git';
  if (process.platform === 'win32') {
    const r = await runAsync({ command: 'git', args: ['--exec-path'] });
    const real = path.join(String(r.stdout).trim(), 'git.exe');
    if (r.exitCode === 0 && fs.existsSync(real)) at = real;
  }
  gitBinary = at;
  return at;
}
async function git(args, opts) {
  const r = await runAsync({ command: await gitCommand(), args: args, cwd: (opts || {}).cwd });
  if (r.exitCode !== 0) throw new Error('git ' + args.join(' ') + ': ' + r.stderr);
  return String(r.stdout).trim();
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

const IGNORECASE = /^\s*ignorecase\s*=.*$/gim;
const LAB_CONFIG = '[core]\n\tignorecase = false\n\tautocrlf = false\n\tsafecrlf = false\n[user]\n\tname = lab\n\temail = lab@lab.invalid\n[commit]\n\tgpgsign = false\n';
async function ensureRepo() {
  const config = path.join(LAB_REPO, '.git', 'config');
  if (fs.existsSync(path.join(LAB_REPO, '.git'))) {
    let text = ''; try { text = fs.readFileSync(config, 'utf8'); } catch (e) { text = ''; }
    const set = text.match(IGNORECASE) || [];
    if (set.length !== 1 || !/=\s*false\s*$/i.test(set[0])) await git(['-C', LAB_REPO, 'config', '--replace-all', 'core.ignorecase', 'false']);
    return false;
  }
  fs.mkdirSync(LAB_REPO, { recursive: true });
  await git(['init', '-q', '-b', BRANCH, LAB_REPO]);
  fs.writeFileSync(config, fs.readFileSync(config, 'utf8').replace(IGNORECASE, '').replace(/\n{2,}/g, '\n') + LAB_CONFIG);
  return true;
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
async function snapshotUnlocked() {
  const made = await ensureRepo();
  clearGitLocks(path.join(LAB_REPO, '.git'), ['index.lock', 'HEAD.lock', path.join('refs', 'heads', BRANCH + '.lock')]);
  const fresh = !fs.existsSync(path.join(LAB_REPO, '.git', 'index'));
  await labGit(['add', '-A', '--', '.']);
  if (made) {
    await labGit(['-c', 'core.hooksPath=' + path.join(LAB_REPO, '.git', 'no-hooks'), 'commit', '-q', '--no-verify', '--allow-empty', '-m', 'lab snapshot of the checkout at ' + (headNow() || 'unknown')]);
    return fs.readFileSync(path.join(LAB_REPO, '.git', 'refs', 'heads', ...BRANCH.split('/')), 'utf8').trim();
  }
  if (!fresh && recasedTwice((await labGit(['ls-files', '-z', '--', '.'])).split('\0').filter(Boolean))) {
    try { fs.rmSync(path.join(LAB_REPO, '.git', 'index'), { force: true }); } catch (e) {  }
    await labGit(['add', '-A', '--', '.']);
  }
  const tree = await labGit(['write-tree']);
  let parent = '';
  let had = '';
  try { [parent, had] = (await labGit(['rev-parse', 'refs/heads/' + BRANCH, 'refs/heads/' + BRANCH + '^{tree}'])).split('\n'); } catch (e) { parent = ''; }
  if (parent && had === tree) return parent;
  const head = headNow() || 'unknown';
  const sha = await labGit(['commit-tree', tree, '-m', 'lab snapshot of the checkout at ' + head].concat(parent ? ['-p', parent] : []));
  await labGit(['update-ref', 'refs/heads/' + BRANCH, sha]);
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
function handedSha() { return process.env.SPIRIT_LAB_SHA || ''; }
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

async function addWorktree(dir, sha) {
  if (!fs.existsSync(dir) && !fs.existsSync(path.join(LAB_REPO, '.git', 'worktrees', path.basename(dir)))) { try { await git(['-C', LAB_REPO, 'worktree', 'add', '-q', '--detach', dir, sha]); return; } catch (e) {  } }
  const registered = async function () { try { return (await git(['-C', LAB_REPO, 'worktree', 'list', '--porcelain'])).split('\n').some(function (l) { return /^worktree /.test(l) && path.resolve(l.replace(/^worktree /, '')) === path.resolve(dir); }); } catch (e) { return false; } };
  try { await git(['-C', LAB_REPO, 'worktree', 'prune']); } catch (e) {  }
  if (await registered()) {
    try { await git(['-C', LAB_REPO, 'worktree', 'unlock', dir]); } catch (e) {  }
    await git(['-C', LAB_REPO, 'worktree', 'remove', '--force', '--force', dir]);
  }
  try { await git(['-C', LAB_REPO, 'worktree', 'prune']); } catch (e) {  }
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  await git(['-C', LAB_REPO, 'worktree', 'add', '-q', '--detach', dir, sha]);
}
async function cleanTree(dir) {
  try { await git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-q', '-ffdx']); return; } catch (e) {
    let left = [];
    try { left = (await git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-n', '-ffdx'])).split('\n').map(function (l) { return l.replace(/^Would remove /, '').trim(); }).filter(Boolean); } catch (r) { throw e; }
    left.forEach(function (rel) { fs.rmSync(path.join(dir, rel), { recursive: true, force: true }); });
    const still = await git(['-C', dir, '-c', 'core.longpaths=true', 'clean', '-n', '-ffdx']);
    if (still) throw new Error('still there after the clean: ' + still.slice(0, 200));
  }
}
async function dropRecasedFolders(dir, sha, from) {
  let list = [];
  const ask = from ? ['diff', '--name-only', '--no-renames', '--diff-filter=ACMRT', from, sha] : ['ls-tree', '-r', '--name-only', sha];
  try { list = (await git(['-C', dir, '-c', 'core.quotepath=false'].concat(ask))).split('\n').filter(Boolean); } catch (e) { return; }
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
const BROKEN_INDEX = /index file smaller than expected|index file corrupt|bad index file/;
async function dropIndex(dir) {
  try {
    const at = path.resolve(dir, await git(['-C', dir, 'rev-parse', '--git-path', 'index']));
    fs.rmSync(at, { force: true });
    return true;
  } catch (e) { return false; }
}
async function resetTree(name, dir, sha) {
  let last = null;
  for (let i = 0; i < 20; i++) {
    try {
      await dropRecasedFolders(dir, sha);
      await git(['-C', dir, '-c', 'core.longpaths=true', 'checkout', '-q', '-f', '--detach', sha]);
      await cleanTree(dir);
      return dir;
    } catch (e) {
      last = e;
      if (BROKEN_INDEX.test(String(e && e.message)) && await dropIndex(dir)) continue;
      if (!(await holdersEnded(dir))) break;
    }
  }
  throw new Error('lab node ' + name + ' could not be reset: ' + String(last && (last.stderr || last.message)).slice(0, 300));
}
const HOLDERS_MS = 10000;
async function holdersEnded(dir) {
  if (!(await endInFolder(dir))) return false;
  const end = Date.now() + HOLDERS_MS;
  while (Date.now() < end) { if (!(await endInFolder(dir))) return true; await sleep(50); }
  return false;
}
function slashed(p) { return String(p).split('\\').join('/').toLowerCase(); }
let listing = 0;
async function endInFolder(dir) {
  const P = spirit.requireScript('spirit/app/testicle/engine/processes/script.js');
  listing += 1;
  const rows = await P.list();
  listing -= 1;
  if (!listing) P.close();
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
async function leftAt(dir) {
  let out = '';
  try { out = await git(['-C', dir, '-c', 'core.quotepath=false', 'status', '--porcelain=v2', '--branch', '--untracked-files=all', '--ignored']); } catch (e) { return null; }
  const lines = out.split('\n').filter(Boolean);
  const oid = (lines.filter(function (l) { return l.indexOf('# branch.oid ') === 0; })[0] || '').slice('# branch.oid '.length);
  if (!/^[0-9a-f]{40,64}$/.test(oid)) return null;
  const rest = lines.filter(function (l) { return l.charAt(0) !== '#'; });
  if (!rest.every(function (l) { return (l.charAt(0) === '!' || l.charAt(0) === '?') && l.charAt(2) !== '"'; })) return null;
  return { oid: oid, left: rest.map(function (l) { return l.slice(2); }) };
}
async function moveTo(dir, from, sha) {
  await dropRecasedFolders(dir, sha, from);
  await git(['-C', dir, '-c', 'core.longpaths=true', 'checkout', '-q', '--detach', sha]);
}
function dropLeft(dir, left) {
  const root = path.resolve(dir) + path.sep;
  left.forEach(function (rel) {
    const at = path.resolve(dir, rel);
    if (at.indexOf(root) !== 0) throw new Error('outside the tree: ' + rel);
    fs.rmSync(at, { recursive: true, force: true, maxRetries: 0 });
  });
}
async function reset(name, sha) {
  stopNode(name);
  const dir = path.join(NODES, name);
  if (!fs.existsSync(path.join(dir, '.git'))) { if (fs.existsSync(dir)) await endInFolder(dir); await withLabLock(function () { return addWorktree(dir, sha); }); return dir; }
  const own = nodeGitDir(dir);
  if (own) clearGitLocks(own, ['index.lock', 'HEAD.lock']);
  const at = await leftAt(dir);
  if (at && at.oid === sha && !at.left.length) return dir;
  await endInFolder(dir);
  if (at) { try { dropLeft(dir, at.left); if (at.oid !== sha) await moveTo(dir, at.oid, sha); return dir; } catch (e) {  } }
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

function seatMembers(run, rows) {
  const store = spirit.requireScript('spirit/nodeStore/script.js').open(run);
  const at = Date.now();
  (rows || []).forEach(function (r) { store.members.put({ publicKey: r.publicKey, publicLabel: r.publicLabel || '', claimedAt: at }); });
  return (rows || []).length;
}
module.exports = { withLabLock: withLabLock, endInFolder: endInFolder, reset: reset, handOut: handOut, noteNode: noteNode, stopNode: stopNode, snapshot: snapshot, snapshotNow: snapshotNow, headNow: headNow, seatMembers: seatMembers, POOLS: POOLS, STARTS_ALLOWED: STARTS_ALLOWED, LAB: LAB, NODES: NODES, LAB_REPO: LAB_REPO, BRANCH: BRANCH, REPO: REPO, NESTED: NESTED, FOUND: FOUND };
