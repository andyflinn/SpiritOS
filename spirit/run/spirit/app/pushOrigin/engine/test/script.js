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
