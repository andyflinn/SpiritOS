'use strict';
const SPIRIT = require('../../../script.js');

// spirit/run/spirit/testicle/labNodes/test/script.js
// The test of spirit/testicle/labNodes/script.js, and of no other module (spec: ./script.md): where it finds the lab, from the
// checkout, from inside a lab node and from a tree with no lab around it, and one hand-out and its release judged from the lock
// it leaves. What headLessChrome makes of a hand-out (its tree, its reset, its relays) is headLessChrome's own test.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LAB = SPIRIT.requireScript('spirit/testicle/labNodes/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/labNodes/test/script';
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });

const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const CHECKOUT = path.resolve(RUN, '..', '..');
const SUBJECT = 'spirit/testicle/labNodes/script.js';
// What a copy of the module says of itself, loaded in a process of its own in the run root given.
function askCopy(run) {
  const code = 'const S = require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const L = S.requireScript(' + JSON.stringify(SUBJECT) + ');' +
    ' let refused = ""; try { L.handOutSync("node"); } catch (e) { refused = String(e && e.message || e); }' +
    ' process.stdout.write(JSON.stringify({ lab: L.LAB, nested: L.NESTED, found: L.FOUND, refused: L.FOUND ? "" : refused }));';
  try { return JSON.parse(execFileSync(process.execPath, ['-e', code], { cwd: run, encoding: 'utf8', timeout: 60000 })); } catch (e) { return null; }
}

test.run('run from the checkout, its lab is repo://lab/ beside it, lab\'s repo and nodes in it', 0.4, function () {
  return (LAB.FOUND === true && LAB.NESTED === false && LAB.LAB === path.join(CHECKOUT, 'lab') && LAB.REPO === CHECKOUT &&
    LAB.NODES === path.join(CHECKOUT, 'lab', 'node') && LAB.LAB_REPO === path.join(CHECKOUT, 'lab', 'repo')) || false;
}, test.limit.quick);

const H = { lab: null, lock: '', held: '' };
test.run('handOutSync hands out a node of its pool under lab\'s nodes, locked by this process', 0.4, function () {
  H.lab = LAB.handOutSync('node');
  H.lock = path.join(LAB.NODES, H.lab.name + '.lock');
  try { H.held = fs.readFileSync(H.lock, 'utf8').trim(); } catch (e) { H.held = ''; }
  return (LAB.POOLS.node.indexOf(H.lab.name) !== -1 && H.lab.root === path.join(LAB.NODES, H.lab.name) &&
    H.lab.run === path.join(H.lab.root, 'spirit', 'run') && H.held === String(process.pid)) || false;
}, test.limit.slow, { why: 'lab takes a snapshot of the checkout and resets a node' });
test.run('its copy in a lab node finds the lab that node belongs to', 0.4, function () {
  if (!H.lab) return false;
  const r = askCopy(H.lab.run);
  return (!!r && r.found === true && r.nested === true && r.lab === LAB.LAB) || false;
}, test.limit.slow, { why: 'a process of its own loads the lab node\'s spirit object' });
test.run('release frees the node: its lock is gone', 0.4, function () {
  if (!H.lab) return false;
  H.lab.release();
  return !fs.existsSync(H.lock) || false;
}, test.limit.quick);
test.run('a copy in a tree with no lab around it finds none, and hands out nothing', 0.4, function () {
  const run = path.join(tempFolder(ROUTE), 'x', 'spirit', 'run');
  const copy = path.join(run, ...SUBJECT.split('/'));
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.copyFileSync(path.join(RUN, ...SUBJECT.split('/')), copy);
  // A stand-in spirit object, its loader alone: the tree planted holds no more than the module.
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), "'use strict';\nmodule.exports = { requireScript: function (p) { return require(require('path').join(__dirname, '..', p)); } };\n");
  const r = askCopy(run);
  return (!!r && r.found === false && /^no lab/.test(r.refused) && !fs.existsSync(path.join(run, '..', '..', 'lab'))) || false;
}, test.limit.slow, { why: 'a process of its own loads a planted copy' });
// "before a run, a lab node takes the files under test: the checkout's commit and its uncommitted edits". Judged on a checkout
// planted in the temp folder, a git repo with a lab of its own beside it, never on the real one (goal/G49.41; Andy: "shit going
// into my checkout is NOT acceptable, just because some other code cleans it up later, doesn't make it better"): one file
// committed, one edited after, one never committed; the node its copy hands out holds all three as they stand.
test.run('a lab node holds the checkout\'s files as they stand: its commit, an edit not committed, a file never committed', 0.4, function () {
  const repo = path.join(tempFolder(ROUTE), 'checkout');
  const run = path.join(repo, 'spirit', 'run');
  const copy = path.join(run, ...SUBJECT.split('/'));
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.mkdirSync(path.join(repo, 'lab'), { recursive: true });
  fs.copyFileSync(path.join(RUN, ...SUBJECT.split('/')), copy);
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), "'use strict';\nmodule.exports = { requireScript: function (p) { return require(require('path').join(__dirname, '..', p)); } };\n");
  fs.writeFileSync(path.join(run, 'spirit', 'zzCommitted.js'), 'committed\n');
  fs.writeFileSync(path.join(run, 'spirit', 'zzEdited.js'), 'committed\n');
  const g = function (args) { execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid'].concat(args), { cwd: repo, stdio: 'ignore' }); };
  try { g(['init', '-q', '-b', 'main']); g(['add', 'spirit']); g(['commit', '-q', '-m', 'base']); } catch (e) { return false; }
  fs.writeFileSync(path.join(run, 'spirit', 'zzEdited.js'), 'edited\n');
  fs.writeFileSync(path.join(run, 'spirit', 'zzNew.js'), 'new\n');
  const code = 'const L = require(' + JSON.stringify(copy) + '); const h = L.handOutSync("node"); const fs = require("fs"), path = require("path");' +
    ' const read = function (n) { try { return fs.readFileSync(path.join(h.run, "spirit", n), "utf8"); } catch (e) { return ""; } };' +
    ' process.stdout.write(JSON.stringify({ run: h.run, committed: read("zzCommitted.js"), edited: read("zzEdited.js"), fresh: read("zzNew.js") })); h.release();';
  let r = null;
  try { r = JSON.parse(execFileSync(process.execPath, ['-e', code], { cwd: run, encoding: 'utf8', timeout: 60000 })); } catch (e) { return false; }
  return (!!r && r.run.indexOf(path.join(repo, 'lab', 'node') + path.sep) === 0 && r.committed === 'committed\n' && r.edited === 'edited\n' && r.fresh === 'new\n') || false;
}, test.limit.slow, { why: 'a process of its own takes a snapshot of a planted checkout and hands out its node' });
