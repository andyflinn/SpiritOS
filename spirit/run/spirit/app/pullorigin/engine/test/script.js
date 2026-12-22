'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/pullorigin/test/pullorigin/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/pullorigin/test/pullorigin'), { recursive: true, force: true }); } catch (e) {  } });

function git(args, cwd) { return jobRun.runSync({ command: 'git', args: args, cwd: cwd }); }
const FILE = path.join(RUN, 'spirit', 'app', 'pullorigin', 'engine', 'script.js');
const lib = function () { try { return require(FILE).pullorigin; } catch (e) { return null; } };
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

const W = { tmps: [] };
test.after(function () { W.tmps.forEach(function (t) { try { fs.rmSync(t, { recursive: true, force: true }); } catch (e) {  } }); });

function world() {
  const tmp = ownTemp('spirit-pullorigin');
  W.tmps.push(tmp);
  const origin = path.join(tmp, 'origin.git'), clone = path.join(tmp, 'clone'), other = path.join(tmp, 'other');
  git(['init', '-q', '--bare', '-b', 'master', origin], tmp);
  git(['clone', '-q', '-c', 'core.autocrlf=false', origin, clone], tmp);
  const who = function (c, n) { git(['config', 'user.email', 'test@example.invalid'], c); git(['config', 'user.name', n], c); };
  who(clone, 'owner'); git(['checkout', '-q', '-b', 'master'], clone);
  fs.writeFileSync(path.join(clone, 'shared.txt'), 'line one\n');
  fs.writeFileSync(path.join(clone, 'gone.txt'), 'to be changed or deleted\n');
  git(['add', '-A'], clone); git(['commit', '-q', '-m', 'base'], clone); git(['push', '-q', 'origin', 'master'], clone);
  git(['clone', '-q', '-c', 'core.autocrlf=false', origin, other], tmp);
  who(other, 'other');
  const w = { tmp: tmp, origin: origin, clone: clone, other: other };
  w.read = function (dir, f) { try { return fs.readFileSync(path.join(dir, f), 'utf8'); } catch (e) { return null; } };
  w.head = function (dir) { return (git(['rev-parse', 'HEAD'], dir).stdout || '').trim(); };
  w.originHead = function () { return (git(['rev-parse', 'master'], origin).stdout || '').trim(); };
  w.commit = function (dir, file, text, msg) { if (text === null) fs.rmSync(path.join(dir, file)); else fs.writeFileSync(path.join(dir, file), text); git(['add', '-A'], dir); return git(['commit', '-q', '-m', msg], dir).exitCode === 0; };
  w.theirs = function (file, text) { w.commit(other, file, text, 'theirs'); git(['push', '-q', 'origin', 'master'], other); };
  w.atFront = function () {
    const on = (git(['rev-parse', '--abbrev-ref', 'HEAD'], clone).stdout || '').trim();
    const clean = (git(['status', '--porcelain'], clone).stdout || '').trim() === '';
    const busy = ['rebase-merge', 'rebase-apply', 'MERGE_HEAD'].some(function (p) { return fs.existsSync(path.join(clone, '.git', p)); });
    return on === 'master' && w.head(clone) === w.originHead() && clean && !busy;
  };
  w.branches = function () { return (git(['for-each-ref', '--format=%(refname:short)', 'refs/heads'], clone).stdout || '').split('\n').filter(Boolean); };
  return w;
}

test.run('given no repo, or a folder that is no clone, it answers ok false with a reason and throws nothing', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const tmp = ownTemp('spirit-pullorigin'); W.tmps.push(tmp);
  for (const a of [undefined, {}, { repo: '' }, { repo: tmp }]) {
    let r; try { r = await p(a); } catch (e) { return false; }
    if (!r || r.ok !== false || !r.reason) return false;
  }
  return true;
}, test.limit.slow, { why: 'it runs pullorigin on folders that are no clone' });

test.run('its owner\'s edited and new files are committed and pushed, and the clone ends at the front of master', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  fs.writeFileSync(path.join(w.clone, 'shared.txt'), 'line one, his\n');
  fs.writeFileSync(path.join(w.clone, 'new.txt'), 'new of his\n');
  const r = await p({ repo: w.clone });
  const there = (git(['show', 'master:shared.txt'], w.origin).stdout || '') === 'line one, his\n' && (git(['show', 'master:new.txt'], w.origin).stdout || '') === 'new of his\n';
  return (!!r && r.ok === true && there && w.atFront()) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone and syncs' });

test.run('behind origin, it takes origin\'s newest and lays its owner\'s change on top', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.theirs('theirs.txt', 'theirs\n');
  fs.writeFileSync(path.join(w.clone, 'mine.txt'), 'mine\n');
  const r = await p({ repo: w.clone });
  return (!!r && r.ok === true && w.read(w.clone, 'theirs.txt') === 'theirs\n' && w.read(w.clone, 'mine.txt') === 'mine\n' && w.atFront()) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone and syncs' });

test.run('with nothing of its own and nothing new on origin, it ends well and makes no commit', 0.2, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  const was = w.originHead();
  const r = await p({ repo: w.clone });
  return (!!r && r.ok === true && w.originHead() === was && w.atFront()) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone and syncs' });

test.run('where its owner and origin changed the same line, its owner\'s line wins, and it is pushed', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.theirs('shared.txt', 'line one, theirs\n');
  fs.writeFileSync(path.join(w.clone, 'shared.txt'), 'line one, his\n');
  const r = await p({ repo: w.clone });
  return (!!r && r.ok === true && (git(['show', 'master:shared.txt'], w.origin).stdout || '') === 'line one, his\n' && w.atFront()) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone and syncs' });

test.run('a rebase left in progress is ended, and the clone ends at the front of master', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.theirs('shared.txt', 'line one, theirs\n');
  w.commit(w.clone, 'shared.txt', 'line one, mine\n', 'mine');
  git(['fetch', '-q', 'origin'], w.clone);
  const stuck = git(['rebase', 'origin/master'], w.clone);
  if (stuck.exitCode === 0 || !fs.existsSync(path.join(w.clone, '.git', 'rebase-merge')) && !fs.existsSync(path.join(w.clone, '.git', 'rebase-apply'))) return false;
  const r = await p({ repo: w.clone });
  return (!!r && r.ok === true && w.atFront()) || false;
}, test.limit.slow, { why: 'it makes a git clone mid-rebase and syncs' });

test.run('a merge left in progress is ended, and the clone ends at the front of master', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.theirs('shared.txt', 'line one, theirs\n');
  w.commit(w.clone, 'shared.txt', 'line one, mine\n', 'mine');
  git(['fetch', '-q', 'origin'], w.clone);
  const stuck = git(['merge', 'origin/master'], w.clone);
  if (stuck.exitCode === 0 || !fs.existsSync(path.join(w.clone, '.git', 'MERGE_HEAD'))) return false;
  const r = await p({ repo: w.clone });
  return (!!r && r.ok === true && w.atFront()) || false;
}, test.limit.slow, { why: 'it makes a git clone mid-merge and syncs' });

test.run('a detached HEAD goes back to master, its own commit kept on a branch of its own', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  git(['checkout', '-q', '--detach'], w.clone);
  w.commit(w.clone, 'detached.txt', 'made detached\n', 'detached');
  const lone = w.head(w.clone);
  const r = await p({ repo: w.clone });
  const kept = w.branches().some(function (b) { return /^pullorigin-/.test(b) && w.head(w.clone) !== lone && (git(['rev-parse', b], w.clone).stdout || '').trim() === lone; });
  return (!!r && r.ok === true && kept && w.atFront()) || false;
}, test.limit.slow, { why: 'it makes a detached git clone and syncs' });

test.run('a clash no side wins leaves master at origin\'s, its owner\'s commit kept on a branch, and says so', 0.4, async function () {
  const p = lib(); if (!p) return false;
  const w = world();
  w.theirs('gone.txt', null);
  fs.writeFileSync(path.join(w.clone, 'gone.txt'), 'changed by him\n');
  const r = await p({ repo: w.clone });
  const kept = w.branches().filter(function (b) { return /^pullorigin-/.test(b); }).some(function (b) { return (git(['show', b + ':gone.txt'], w.clone).stdout || '') === 'changed by him\n'; });
  const said = !!r && (r.did || []).some(function (d) { return /kept on the branch pullorigin-/.test(d); });
  return (!!r && r.ok === true && kept && said && w.atFront()) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone and syncs' });

test.run('run with no argument it syncs the clone it lives in, and its line says ok', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  const w = world();
  const repo = path.resolve(RUN, '..', '..');
  const P = S.requireScript('spirit/path/script.js');
  const needed = [P.startArgs('spirit/app/pullorigin/engine/script.js')[0], 'spirit/app/pullorigin/engine/script.js'];
  for (let i = 0; i < needed.length; i += 1) {
    let text = '';
    try { text = fs.readFileSync(path.join(RUN, needed[i]), 'utf8'); } catch (e) { continue; }
    P.scriptsNamedIn(text, needed[i]).forEach(function (n) { if (needed.indexOf(n) === -1) needed.push(n); });
  }
  const wanted = new Set(needed.map(function (n) { return 'spirit/run/' + n; }));
  (jobRun.runSync({ command: 'git', args: ['ls-files', '--', 'spirit/run/spirit'], cwd: repo }).stdout || '').split('\n').filter(Boolean)
    .filter(function (f) { return wanted.has(f) || (/\.json$/.test(f) && f.split('/').indexOf('test') === -1); })
    .filter(function (f) { return fs.existsSync(path.join(repo, f)); })
    .forEach(function (f) { const d = path.join(w.clone, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(repo, f), d); });
  const copy = path.join(w.clone, 'spirit', 'run', 'spirit', 'app', 'pullorigin', 'engine', 'script.js');
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(FILE, copy);
  const r = childNode.run({ args: S.requireScript('spirit/path/script.js').startArgs('spirit/app/pullorigin/engine/script.js'), cwd: path.join(w.clone, 'spirit', 'run'), limitMs: 120000 });
  return (r.exitCode === 0 && /^pullorigin: ok/.test(r.stdout || '') && w.atFront() && (git(['ls-tree', '-r', '--name-only', 'master'], w.origin).stdout || '').indexOf('spirit/run/spirit/app/pullorigin/engine/script.js') !== -1) || false;
}, test.limit.long, { why: 'it copies the scripts pullorigin loads and the verb files, and runs it in the clone' });

const OWNER = S.requireScript('spirit/git/owner/script.js');
const REC = 'spirit/run/spirit/zz/test/script.json';
const REC_NEW = 'spirit/run/spirit/zz/new/test/script.json';
const REC_STAGED = 'spirit/run/spirit/zz/staged/test/script.json';
function recordWorld(key) {
  const w = world();
  fs.mkdirSync(path.dirname(path.join(w.clone, REC)), { recursive: true });
  fs.writeFileSync(path.join(w.clone, REC), '{"origin":true}\n');
  fs.mkdirSync(path.dirname(path.join(w.clone, OWNER.OWNER_AT)), { recursive: true });
  fs.writeFileSync(path.join(w.clone, OWNER.OWNER_AT), JSON.stringify({ key: key }));
  git(['add', '-A'], w.clone); git(['commit', '-q', '-m', 'a record and the owner'], w.clone); git(['push', '-q', 'origin', 'master'], w.clone);
  fs.writeFileSync(path.join(w.clone, REC), '{"local":true}\n');
  [REC_NEW, REC_STAGED].forEach(function (r) { fs.mkdirSync(path.dirname(path.join(w.clone, r)), { recursive: true }); fs.writeFileSync(path.join(w.clone, r), '{}\n'); });
  git(['add', REC_STAGED], w.clone);
  fs.writeFileSync(path.join(w.clone, 'shared.txt'), 'line one, his\n');
  return w;
}
const R = {};
test.run('on a node that is not the repo owner it throws away every local test/script.json change, edited, staged and new, and ends well', 0.9, async function () {
  const p = lib(); if (!p) return false;
  R.w = recordWorld('zzSomeoneElse');
  try { R.r = await p({ repo: R.w.clone }); } catch (e) { R.r = null; }
  const w = R.w;
  return (!!R.r && R.r.ok === true && w.read(w.clone, REC) === '{"origin":true}\n' && w.read(w.clone, REC_NEW) === null && w.read(w.clone, REC_STAGED) === null) || false;
}, test.limit.slow, { why: 'it makes a git origin and clone and syncs' });
test.run('on a node that is not the repo owner origin keeps its own test/script.json, and gets the rest of the clone\'s changes', 0.9, function () {
  const w = R.w; if (!w || !R.r) return false;
  const rec = git(['show', 'master:' + REC], w.origin).stdout || '';
  const files = git(['ls-tree', '-r', '--name-only', 'master'], w.origin).stdout || '';
  return (rec === '{"origin":true}\n' && files.indexOf(REC_NEW) === -1 && files.indexOf(REC_STAGED) === -1 && (git(['show', 'master:shared.txt'], w.origin).stdout || '') === 'line one, his\n' && w.atFront()) || false;
}, test.limit.quick);
test.run('on a node that is not the repo owner it says how many local test/script.json changes it threw away', 0.4, function () {
  return (!!R.r && (R.r.did || []).some(function (d) { return /^3 local test\/script\.json changes were thrown away/.test(d); })) || false;
}, test.limit.quick);
test.run('on the repo owner\'s node its local test/script.json changes are committed and pushed like any file', 0.8, async function () {
  const p = lib(); if (!p) return false;
  const key = 'zzThisNodesKey';
  const w = recordWorld(key);
  fs.writeFileSync(path.join(w.clone, '.gitignore'), 'spirit/run/spirit/state/\n');
  fs.mkdirSync(path.join(w.clone, 'spirit', 'run', 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(w.clone, 'spirit', 'run', 'spirit', 'state', 'identity.json'), JSON.stringify({ publicKey: key }));
  let r = null; try { r = await p({ repo: w.clone }); } catch (e) { r = null; }
  return (!!r && r.ok === true && (git(['show', 'master:' + REC], w.origin).stdout || '') === '{"local":true}\n' && (git(['show', 'master:' + REC_NEW], w.origin).stdout || '') === '{}\n') || false;
}, test.limit.slow, { why: 'it makes a git origin and clone and syncs' });
