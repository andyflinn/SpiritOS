'use strict';

// spirit/run/spirit/app/pushOrigin/engine/test/script.js
// PUSHORIGIN'S ENGINE: RUN WITH NO REPO IT PUSHES THE CLONE IT STANDS IN (goal/G43.21; goal/G49.32; spirit/git/push/test/script.js
// judges the push itself; spec: ./script.md). Andy, Q1: "it will push the repo it's in." A scratch
// clone with a bare origin of its own, both in the temp folder, holding a copy of the engine where the app keeps it;
// the copy is run with no argument from outside the clone. No real repo and no network are touched.
// One test.run per test (goal/G47.2).

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process
// its temp folder, made empty when asked; nothing else builds a temp path"): each under its suite's route, removed after.
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/pushOrigin/test/pushOrigin/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/app/pushOrigin/test/pushOrigin'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });

function git(args, cwd) { return spawnSync('git', args, { cwd: cwd, encoding: 'utf8' }); }
const FILE = path.join(RUN, 'spirit', 'app', 'pushOrigin', 'engine', 'script.js');

// What the world made, for the tests after it.
const W = {};
test.after(function () { if (W.tmp) { try { fs.rmSync(W.tmp, { recursive: true, force: true }); } catch (e) { /* scratch */ } } });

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
  // Origin has a master of its own first, as a real origin does; the commit to push comes after it.
  fs.writeFileSync(path.join(clone, 'first.txt'), 'on origin already\n');
  git(['add', '-A'], clone);
  git(['commit', '-q', '-m', 'on origin already'], clone);
  git(['push', '-q', 'origin', 'master'], clone);
  // goal/G43.32: pushOrigin.js takes the spirit object first, so the clone holds the product's run://spirit/ as the
  // repo does (its tracked files), pushOrigin.js among them, where the app keeps it.
  const copy = W.copy = path.join(clone, 'spirit', 'run', 'spirit', 'app', 'pushOrigin', 'engine', 'script.js');
  const repo = path.resolve(path.dirname(FILE), '..', '..', '..', '..', '..', '..');
  (spawnSync('git', ['ls-files', '--', 'spirit/run/spirit'], { cwd: repo, encoding: 'utf8', maxBuffer: 1 << 26 }).stdout || '').split('\n').filter(Boolean)
    .filter(function (f) { return fs.existsSync(path.join(repo, f)); })
    .forEach(function (f) { const d = path.join(clone, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(repo, f), d); });
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(FILE, copy);
  fs.writeFileSync(path.join(clone, 'note.txt'), 'made by the test\n');
  git(['add', '-A'], clone);
  const made = git(['commit', '-q', '-m', 'the commit to push'], clone);
  W.head = (git(['rev-parse', 'HEAD'], clone).stdout || '').trim();
  return made.status === 0 && !!W.head ? true : false;
}, test.limit.slow, { why: 'it makes a git origin and clone' });

// Run as Run starts it: the script and nothing more, from a folder that is no repo.
test.run('run with no argument it ends well', 0.2, function () {
  if (!W.head) return false;
  const r = spawnSync(process.execPath, [W.copy], { cwd: W.tmp, encoding: 'utf8', timeout: 60000 });
  return r.status === 0 ? true : false;
}, test.limit.slow, { why: 'it runs pushOrigin as a process' });
test.run('origin now holds the commit of the repo it lives in', 0.2, function () {
  if (!W.head) return false;
  const there = (git(['rev-parse', 'master'], W.origin).stdout || '').trim();
  return there === W.head ? true : false;
}, test.limit.quick);

// ── ITS OWN FUNCTION: pushOrigin({repo}) over spirit/git/push, a missing repo refused as it always was (goal/G49.32, box v7);
// the push itself, and what can go wrong in it, is judged by spirit/git/push/test/script.js ──
const lib = function () { try { return require(FILE); } catch (e) { return null; } };
test.run('it hands out pushOrigin and ownClone, both functions', 0.2, function () {
  const m = lib();
  return (!!m && typeof m.pushOrigin === 'function' && typeof m.ownClone === 'function') || false;
}, test.limit.quick);
test.run('pushOrigin given no repo answers ok false with a reason and throws nothing', 0.4, async function () {
  const m = lib(); if (!m) return false;
  const bad = [];
  for (const a of [undefined, null, {}, { repo: '' }]) {
    let r; try { r = await m.pushOrigin(a); } catch (e) { bad.push(a); continue; }
    if (!(r && r.ok === false && typeof r.reason === 'string' && r.reason)) bad.push(a);
  }
  return !bad.length || false;
}, test.limit.quick);
test.run('its code pushes through spirit/git/push/script.js, and holds no git push of its own', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(FILE, 'utf8'); } catch (e) { return false; }
  return (c.indexOf("requireScript('spirit/git/push/script.js')") !== -1 && !/['"]push['"]\s*,\s*['"]--/.test(c) && !/['"]rebase['"]/.test(c)) || false;
}, test.limit.quick);

// ── ITS RUN COMMITS EVERY CHANGE AND PUSHES TO MASTER (goal/G49.40) ──
// Andy: "pushOrigin must commit and push to master as well", and before it: "when i tell YOU to push, commit is implied as well".
// THE COMMIT IS pushOrigin's ONLY (goal/G49.40, wsl and cw agreed): spirit/git/push stays push-only, since publishData pushes through it
// and commits its one folder and nothing else (goal/G19.6). Judged on this engine's pushOrigin({repo}), what the app's cgi/script.js
// runs for its verb run and its command line runs, given a scratch clone with a bare origin of its own in this suite's temp folder.
// The commit's words are not judged: Andy never named them. Its git runs with no GIT_* variable, so no hook's GIT_DIR can turn it
// onto a real clone (goal/G49.40: the publishData cgi test's scratch user reached a real clone on ubuntu).
Object.keys(process.env).forEach(function (k) { if (/^GIT_/.test(k)) delete process.env[k]; });
// A clone of a bare origin, on master with one commit, its .gitignore ignoring *.log; then, unsaved, a tracked file edited, a new
// file, and an ignored one. `branch` checks out that branch, made from master, before the edits.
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
// The file `rel` as origin's master holds it, or null.
function onMaster(w, rel) { const r = git(['show', 'master:' + rel], w.origin); return r.status === 0 ? r.stdout : null; }
const P = {};
test.run('pushOrigin on a clone with an edited file and a new one ends ok', 0.4, async function () {
  const m = lib(); if (!m) return false;
  P.w = world('');
  if (!P.w) return false;
  try { P.r = await m.pushOrigin({ repo: P.w.clone }); } catch (e) { P.r = null; }
  return (!!P.r && P.r.ok === true) || false;
}, test.limit.slow, { why: 'it makes a git clone with a bare origin and pushes' });
test.run("origin master then holds the clone's edited file as edited", 0.4, function () {
  return (!!P.w && onMaster(P.w, 'tracked.txt') === 'line one, edited\n') || false;
}, test.limit.quick);
test.run("origin master then holds the clone's new file", 0.4, function () {
  return (!!P.w && onMaster(P.w, 'new.txt') === 'new\n') || false;
}, test.limit.quick);
test.run('the clone then has no change left uncommitted', 0.4, function () {
  if (!P.w) return false;
  const s = git(['status', '--porcelain'], P.w.clone);
  return (s.status === 0 && s.stdout.trim() === '') || false;
}, test.limit.quick);
// Judged on a run that committed (the new file reached origin): a run that commits nothing commits no ignored file either.
test.run('an ignored file is not committed, on a run that committed the others', 0.4, function () {
  return (!!P.w && onMaster(P.w, 'new.txt') === 'new\n' && onMaster(P.w, 'noise.log') === null) || false;
}, test.limit.quick);
const B = {};
test.run('pushOrigin from a clone on another branch puts its changes on origin master', 0.4, async function () {
  const m = lib(); if (!m) return false;
  B.w = world('side');
  if (!B.w) return false;
  try { B.r = await m.pushOrigin({ repo: B.w.clone }); } catch (e) { B.r = null; }
  return (!!B.r && B.r.ok === true && onMaster(B.w, 'new.txt') === 'new\n') || false;
}, test.limit.slow, { why: 'it makes a git clone with a bare origin and pushes' });
// Judged on a run that reached origin's master: a run that pushed nothing there makes no branch either.
test.run('pushOrigin from a clone on another branch makes no such branch on origin', 0.4, function () {
  if (!B.w || !B.r || B.r.ok !== true || onMaster(B.w, 'new.txt') !== 'new\n') return false;
  const heads = (git(['for-each-ref', '--format=%(refname)', 'refs/heads'], B.w.origin).stdout || '').trim();
  return heads === 'refs/heads/master' || false;
}, test.limit.quick);

// ── IT FAILS ONLY ON A FILE THAT NEEDS MERGING (goal/G49.40) ──
// Andy: "push/pull Origin may only fail if a file needs actual merging..". Being behind origin, unsaved edits and a detached HEAD
// are no reason to fail; a file both sides changed on the same lines is, and then its reason names that file and the clone is left as
// it was. A second clone, other, pushes origin's side.
function behind(file, text) {
  const w = world('');
  if (!w) return null;
  w.other = path.join(w.tmp, 'other');
  git(['clone', '-q', '-c', 'core.autocrlf=false', w.origin, w.other], w.tmp);
  if (!fs.existsSync(path.join(w.other, '.git'))) return null;
  git(['config', 'user.email', 'test@example.invalid'], w.other); git(['config', 'user.name', 'other'], w.other); git(['config', 'commit.gpgsign', 'false'], w.other);
  fs.writeFileSync(path.join(w.other, file), text);
  git(['add', file], w.other); git(['commit', '-q', '-m', 'theirs'], w.other);
  if (git(['push', '-q', 'origin', 'master'], w.other).status !== 0) return null;
  return w;
}
const K = {};
test.run('pushOrigin behind origin by a commit of another file, with unsaved edits, ends ok', 0.4, async function () {
  const m = lib(); if (!m) return false;
  K.w = behind('theirs.txt', 'theirs\n');
  if (!K.w) return false;
  try { K.r = await m.pushOrigin({ repo: K.w.clone }); } catch (e) { K.r = null; }
  return (!!K.r && K.r.ok === true) || false;
}, test.limit.slow, { why: 'it makes two git clones with a bare origin and pushes' });
test.run("pushOrigin behind origin: origin master then holds both origin's commit and the clone's edit", 0.4, function () {
  return (!!K.w && onMaster(K.w, 'theirs.txt') === 'theirs\n' && onMaster(K.w, 'tracked.txt') === 'line one, edited\n') || false;
}, test.limit.quick);
const D = {};
test.run('pushOrigin on a detached HEAD ends ok', 0.4, async function () {
  const m = lib(); if (!m) return false;
  D.w = world('');
  if (!D.w) return false;
  git(['checkout', '-q', '--detach'], D.w.clone);
  try { D.r = await m.pushOrigin({ repo: D.w.clone }); } catch (e) { D.r = null; }
  return (!!D.r && D.r.ok === true) || false;
}, test.limit.slow, { why: 'it makes a git clone with a bare origin and pushes' });
test.run("pushOrigin on a detached HEAD puts the clone's changes on origin master", 0.4, function () {
  return (!!D.w && onMaster(D.w, 'new.txt') === 'new\n' && onMaster(D.w, 'tracked.txt') === 'line one, edited\n') || false;
}, test.limit.quick);
const M = {};
test.run('pushOrigin where origin changed the same line of a file the clone changed ends not ok', 0.4, async function () {
  const m = lib(); if (!m) return false;
  M.w = behind('tracked.txt', 'line one, theirs\n');
  if (!M.w) return false;
  M.head = (git(['rev-parse', 'HEAD'], M.w.clone).stdout || '').trim();
  // Its owner had staged the new file, and not the edited one, before the run (wsl's find on 332579d4e: a failed push un-staged it).
  git(['add', 'new.txt'], M.w.clone);
  M.stagedBefore = (git(['diff', '--cached', '--name-only'], M.w.clone).stdout || '').trim();
  try { M.r = await m.pushOrigin({ repo: M.w.clone }); } catch (e) { M.r = null; }
  return (!!M.r && M.r.ok === false) || false;
}, test.limit.slow, { why: 'it makes two git clones with a bare origin and pushes' });
test.run('pushOrigin where a file needs merging names that file in its reason', 0.4, function () {
  return (!!M.r && M.r.ok === false && typeof M.r.reason === 'string' && M.r.reason.indexOf('tracked.txt') !== -1) || false;
}, test.limit.quick);
test.run('pushOrigin where a file needs merging leaves the clone as it was: its HEAD, its edit in the file, nothing in progress', 0.4, function () {
  if (!M.w || !M.head) return false;
  const head = (git(['rev-parse', 'HEAD'], M.w.clone).stdout || '').trim();
  let text = null; try { text = fs.readFileSync(path.join(M.w.clone, 'tracked.txt'), 'utf8'); } catch (e) { text = null; }
  const busy = ['rebase-merge', 'rebase-apply', 'MERGE_HEAD'].some(function (p) { return fs.existsSync(path.join(M.w.clone, '.git', p)); });
  return (head === M.head && text === 'line one, edited\n' && !busy) || false;
}, test.limit.quick);
test.run('pushOrigin where a file needs merging leaves staged exactly what its owner had staged: the new file, not the edited one', 0.4, function () {
  if (!M.w || M.stagedBefore !== 'new.txt') return false;
  return ((git(['diff', '--cached', '--name-only'], M.w.clone).stdout || '').trim() === 'new.txt') || false;
}, test.limit.quick);
