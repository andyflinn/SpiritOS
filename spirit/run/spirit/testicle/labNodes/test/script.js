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
