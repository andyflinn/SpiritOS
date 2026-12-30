'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/pushorigin/test/pushorigin/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/pushorigin/test/pushorigin'), { recursive: true, force: true }); } catch (e) {  } });

function git(args, cwd) { return jobRun.runSync({ command: 'git', args: args, cwd: cwd }); }
const FILE = path.join(RUN, 'spirit', 'app', 'pushorigin', 'engine', 'script.js');
const OWNER = S.requireScript('spirit/git/owner/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');

function loadedBy(start) {
  const seen = new Set();
  const named = /spirit\/[A-Za-z0-9_\/.-]+?\.(js|json)/g;
  const queue = ['spirit/script.js', start];
  while (queue.length) {
    const p = queue.shift();
    if (seen.has(p) || /^spirit\/state\//.test(p)) continue;
    const full = path.join(RUN, p);
    if (!fs.existsSync(full) || !fs.statSync(full).isFile()) continue;
    seen.add(p);
    const text = fs.readFileSync(full, 'utf8');
    let m;
    while ((m = named.exec(text))) queue.push(m[0]);
    if (/(^|\/)script\.js$/.test(p)) fs.readdirSync(path.dirname(full)).forEach(function (e) { if (/\.json$/.test(e)) queue.push(path.posix.join(path.posix.dirname(p), e)); });
  }
  return Array.from(seen);
}
const W = {};
test.after(function () { if (W.tmp) { try { fs.rmSync(W.tmp, { recursive: true, force: true }); } catch (e) {  } } });

test.run('a clone is made with one commit its bare origin does not hold', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  const tmp = W.tmp = ownTemp('spirit-pushorigin');
  const origin = W.origin = path.join(tmp, 'origin.git');
  const clone = path.join(tmp, 'clone');
  git(['init', '-q', '--bare', '-b', 'master', origin], tmp);
  git(['clone', '-q', origin, clone], tmp);
  git(['config', 'user.email', 'test@example.invalid'], clone);
  git(['config', 'user.name', 'test'], clone);
  git(['checkout', '-q', '-b', 'master'], clone);
  fs.writeFileSync(path.join(clone, 'first.txt'), 'on origin already\n');
  git(['add', '-A'], clone);
  git(['commit', '-q', '-m', 'on origin already'], clone);
  git(['push', '-q', 'origin', 'master'], clone);
  const copy = W.copy = path.join(clone, 'spirit', 'run', 'spirit', 'app', 'pushorigin', 'engine', 'script.js');
  W.run = path.join(clone, 'spirit', 'run');
  const repo = path.resolve(path.dirname(FILE), '..', '..', '..', '..', '..', '..');
  loadedBy('spirit/app/pushorigin/engine/script.js').map(function (p) { return 'spirit/run/' + p; })
    .filter(function (f) { return !OWNER.isRecord(f); })
    .forEach(function (f) { const d = path.join(clone, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(repo, f), d); });
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(FILE, copy);
  fs.writeFileSync(path.join(clone, 'note.txt'), 'made by the test\n');
  git(['add', '-A'], clone);
  const made = git(['commit', '-q', '-m', 'the commit to push'], clone);
  W.head = (git(['rev-parse', 'HEAD'], clone).stdout || '').trim();
  return made.exitCode === 0 && !!W.head ? true : false;
}, { why: 'it makes a git origin and clone, and copies into the clone, and commits, the files the pushorigin engine loads' });

test.run('run with no argument it ends well', 0.2, function () {
  if (!W.head) return false;
  const r = childNode.run({ args: S.requireScript('spirit/path/script.js').startArgs('spirit/app/pushorigin/engine/script.js'), cwd: W.run, limitMs: 60000 });
  return r.exitCode === 0 ? true : false;
}, { why: 'it runs pushorigin as a process' });
test.run('origin now holds the commit of the repo it lives in', 0.2, function () {
  if (!W.head) return false;
  const there = (git(['rev-parse', 'master'], W.origin).stdout || '').trim();
  return there === W.head ? true : false;
});

const lib = function () { try { return require(FILE); } catch (e) { return null; } };
test.run('it hands out pushorigin and ownClone, both functions', 0.2, function () {
  const m = lib();
  return (!!m && typeof m.pushorigin === 'function' && typeof m.ownClone === 'function') || false;
});
test.run('pushorigin given no repo answers ok false with a reason and throws nothing', 0.4, async function () {
  const m = lib(); if (!m) return false;
  const bad = [];
  for (const a of [undefined, null, {}, { repo: '' }]) {
    let r; try { r = await m.pushorigin(a); } catch (e) { bad.push(a); continue; }
    if (!(r && r.ok === false && typeof r.reason === 'string' && r.reason)) bad.push(a);
  }
  return !bad.length || false;
});
test.run('its code pushes through spirit/git/push/script.js, and holds no git push of its own', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(FILE, 'utf8'); } catch (e) { return false; }
  return (c.indexOf("requireScript('spirit/git/push/script.js')") !== -1 && !/['"]push['"]\s*,\s*['"]--/.test(c) && !/['"]rebase['"]/.test(c)) || false;
});

Object.keys(process.env).forEach(function (k) { if (/^GIT_/.test(k)) delete process.env[k]; });
function world(branch) {
  const tmp = ownTemp('commit');
  const origin = path.join(tmp, 'origin.git'), clone = path.join(tmp, 'clone');
  git(['init', '-q', '--bare', '-b', 'master', origin], tmp);
  git(['clone', '-q', '-c', 'core.autocrlf=false', origin, clone], tmp);
  if (!fs.existsSync(path.join(clone, '.git'))) return null;
  git(['config', 'user.email', 'test@example.invalid'], clone); git(['config', 'user.name', 'test'], clone); git(['config', 'commit.gpgsign', 'false'], clone);
  git(['checkout', '-q', '-b', 'master'], clone);
  fs.writeFileSync(path.join(clone, 'tracked.txt'), 'line one\n');
  fs.writeFileSync(path.join(clone, '.gitignore'), '*.log\n');
  git(['add', 'tracked.txt', '.gitignore'], clone); git(['commit', '-q', '-m', 'base'], clone); git(['push', '-q', 'origin', 'master'], clone);
  if (branch) git(['checkout', '-q', '-b', branch], clone);
  fs.writeFileSync(path.join(clone, 'tracked.txt'), 'line one, edited\n');
  fs.writeFileSync(path.join(clone, 'new.txt'), 'new\n');
  fs.writeFileSync(path.join(clone, 'noise.log'), 'ignored\n');
  return { tmp: tmp, origin: origin, clone: clone };
}
function onMaster(w, rel) { const r = git(['show', 'master:' + rel], w.origin); return r.exitCode === 0 ? r.stdout : null; }
const P = {};
test.run('pushorigin on a clone with an edited file and a new one ends ok', 0.4, async function () {
  const m = lib(); if (!m) return false;
  P.w = world('');
  if (!P.w) return false;
  try { P.r = await m.pushorigin({ repo: P.w.clone }); } catch (e) { P.r = null; }
  return (!!P.r && P.r.ok === true) || false;
}, { why: 'it makes a git clone with a bare origin and pushes' });
test.run("origin master then holds the clone's edited file as edited", 0.4, function () {
  return (!!P.w && onMaster(P.w, 'tracked.txt') === 'line one, edited\n') || false;
});
test.run("origin master then holds the clone's new file", 0.4, function () {
  return (!!P.w && onMaster(P.w, 'new.txt') === 'new\n') || false;
});
test.run('the clone then has no change left uncommitted', 0.4, function () {
  if (!P.w) return false;
  const s = git(['status', '--porcelain'], P.w.clone);
  return (s.exitCode === 0 && s.stdout.trim() === '') || false;
});
test.run('an ignored file is not committed, on a run that committed the others', 0.4, function () {
  return (!!P.w && onMaster(P.w, 'new.txt') === 'new\n' && onMaster(P.w, 'noise.log') === null) || false;
});
const B = {};
test.run('pushorigin from a clone on another branch puts its changes on origin master', 0.4, async function () {
  const m = lib(); if (!m) return false;
  B.w = world('side');
  if (!B.w) return false;
  try { B.r = await m.pushorigin({ repo: B.w.clone }); } catch (e) { B.r = null; }
  return (!!B.r && B.r.ok === true && onMaster(B.w, 'new.txt') === 'new\n') || false;
}, { why: 'it makes a git clone with a bare origin and pushes' });
test.run('pushorigin from a clone on another branch makes no such branch on origin', 0.4, function () {
  if (!B.w || !B.r || B.r.ok !== true || onMaster(B.w, 'new.txt') !== 'new\n') return false;
  const heads = (git(['for-each-ref', '--format=%(refname)', 'refs/heads'], B.w.origin).stdout || '').trim();
  return heads === 'refs/heads/master' || false;
});

function behind(file, text) {
  const w = world('');
  if (!w) return null;
  w.other = path.join(w.tmp, 'other');
  git(['clone', '-q', '-c', 'core.autocrlf=false', w.origin, w.other], w.tmp);
  if (!fs.existsSync(path.join(w.other, '.git'))) return null;
  git(['config', 'user.email', 'test@example.invalid'], w.other); git(['config', 'user.name', 'other'], w.other); git(['config', 'commit.gpgsign', 'false'], w.other);
  fs.writeFileSync(path.join(w.other, file), text);
  git(['add', file], w.other); git(['commit', '-q', '-m', 'theirs'], w.other);
  if (git(['push', '-q', 'origin', 'master'], w.other).exitCode !== 0) return null;
  return w;
}
const K = {};
test.run('pushorigin behind origin by a commit of another file, with unsaved edits, ends ok', 0.4, async function () {
  const m = lib(); if (!m) return false;
  K.w = behind('theirs.txt', 'theirs\n');
  if (!K.w) return false;
  try { K.r = await m.pushorigin({ repo: K.w.clone }); } catch (e) { K.r = null; }
  return (!!K.r && K.r.ok === true) || false;
}, { why: 'it makes two git clones with a bare origin and pushes' });
test.run("pushorigin behind origin: origin master then holds both origin's commit and the clone's edit", 0.4, function () {
  return (!!K.w && onMaster(K.w, 'theirs.txt') === 'theirs\n' && onMaster(K.w, 'tracked.txt') === 'line one, edited\n') || false;
});
const D = {};
test.run('pushorigin on a detached HEAD ends ok', 0.4, async function () {
  const m = lib(); if (!m) return false;
  D.w = world('');
  if (!D.w) return false;
  git(['checkout', '-q', '--detach'], D.w.clone);
  try { D.r = await m.pushorigin({ repo: D.w.clone }); } catch (e) { D.r = null; }
  return (!!D.r && D.r.ok === true) || false;
}, { why: 'it makes a git clone with a bare origin and pushes' });
test.run("pushorigin on a detached HEAD puts the clone's changes on origin master", 0.4, function () {
  return (!!D.w && onMaster(D.w, 'new.txt') === 'new\n' && onMaster(D.w, 'tracked.txt') === 'line one, edited\n') || false;
});
const M = {};
test.run('pushorigin where origin changed the same line of a file the clone changed ends not ok', 0.4, async function () {
  const m = lib(); if (!m) return false;
  M.w = behind('tracked.txt', 'line one, theirs\n');
  if (!M.w) return false;
  M.head = (git(['rev-parse', 'HEAD'], M.w.clone).stdout || '').trim();
  git(['add', 'new.txt'], M.w.clone);
  M.stagedBefore = (git(['diff', '--cached', '--name-only'], M.w.clone).stdout || '').trim();
  try { M.r = await m.pushorigin({ repo: M.w.clone }); } catch (e) { M.r = null; }
  return (!!M.r && M.r.ok === false) || false;
}, { why: 'it makes two git clones with a bare origin and pushes' });
test.run('pushorigin where a file needs merging names that file in its reason', 0.4, function () {
  return (!!M.r && M.r.ok === false && typeof M.r.reason === 'string' && M.r.reason.indexOf('tracked.txt') !== -1) || false;
});
test.run('pushorigin where a file needs merging leaves the clone as it was: its HEAD, its edit in the file, nothing in progress', 0.4, function () {
  if (!M.w || !M.head) return false;
  const head = (git(['rev-parse', 'HEAD'], M.w.clone).stdout || '').trim();
  let text = null; try { text = fs.readFileSync(path.join(M.w.clone, 'tracked.txt'), 'utf8'); } catch (e) { text = null; }
  const busy = ['rebase-merge', 'rebase-apply', 'MERGE_HEAD'].some(function (p) { return fs.existsSync(path.join(M.w.clone, '.git', p)); });
  return (head === M.head && text === 'line one, edited\n' && !busy) || false;
});
test.run('pushorigin where a file needs merging leaves staged exactly what its owner had staged: the new file, not the edited one', 0.4, function () {
  if (!M.w || M.stagedBefore !== 'new.txt') return false;
  return ((git(['diff', '--cached', '--name-only'], M.w.clone).stdout || '').trim() === 'new.txt') || false;
});

const RECORD = 'spirit/run/spirit/zz/test/script.json';
function withRecord(w) { fs.mkdirSync(path.dirname(path.join(w.clone, RECORD)), { recursive: true }); fs.writeFileSync(path.join(w.clone, RECORD), '{}\n'); return w; }
function ownedBy(w, key) { const at = path.join(w.clone, OWNER.OWNER_AT); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, JSON.stringify({ key: key })); git(['add', OWNER.OWNER_AT], w.clone); git(['commit', '-q', '-m', 'owner'], w.clone); return git(['push', '-q', 'origin', 'HEAD:master'], w.clone).exitCode === 0 ? w : null; }
const N = {};
test.run('pushorigin on a node that is not the repo owner ends ok with a test/script.json changed', 0.6, async function () {
  const m = lib(); if (!m) return false;
  const w = world(''); if (!w) return false;
  N.w = ownedBy(withRecord(w), 'zzSomeoneElse');
  if (!N.w) return false;
  try { N.r = await m.pushorigin({ repo: N.w.clone }); } catch (e) { N.r = null; }
  return (!!N.r && N.r.ok === true) || false;
}, { why: 'it makes a git clone with a bare origin and pushes' });
test.run('pushorigin on a node that is not the repo owner leaves the test/script.json out of origin master, and pushes the rest', 0.8, function () {
  return (!!N.w && onMaster(N.w, RECORD) === null && onMaster(N.w, 'new.txt') === 'new\n') || false;
});
test.run('pushorigin on a node that is not the repo owner keeps the test/script.json in the clone, uncommitted', 0.6, function () {
  if (!N.w) return false;
  let text = null; try { text = fs.readFileSync(path.join(N.w.clone, RECORD), 'utf8'); } catch (e) { text = null; }
  const s = (git(['status', '--porcelain', '-uall'], N.w.clone).stdout || '').trim();
  return (text === '{}\n' && s.indexOf('zz/test/script.json') !== -1) || false;
});
const O = {};
test.run('pushorigin on the repo owner\'s node puts a changed test/script.json on origin master', 0.8, async function () {
  const m = lib(); if (!m) return false;
  const key = 'zzThisNodesKey';
  const w = world(''); if (!w) return false;
  fs.appendFileSync(path.join(w.clone, '.gitignore'), 'spirit/run/spirit/state/\n');
  git(['add', '.gitignore'], w.clone); git(['commit', '-q', '-m', 'state stays out'], w.clone); git(['push', '-q', 'origin', 'HEAD:master'], w.clone);
  fs.mkdirSync(path.join(w.clone, 'spirit', 'run', 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(w.clone, 'spirit', 'run', 'spirit', 'state', 'identity.json'), JSON.stringify({ publicKey: key }));
  O.w = ownedBy(withRecord(w), key);
  if (!O.w) return false;
  try { O.r = await m.pushorigin({ repo: O.w.clone }); } catch (e) { O.r = null; }
  return (!!O.r && O.r.ok === true && onMaster(O.w, RECORD) === '{}\n') || false;
}, { why: 'it makes a git clone with a bare origin and pushes' });
