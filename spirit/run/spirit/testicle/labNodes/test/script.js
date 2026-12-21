'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LAB = SPIRIT.requireScript('spirit/testicle/labNodes/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/labNodes/test/script';
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const RUN = spirit.runRoot;
const SUBJECT = 'spirit/testicle/labNodes/script.js';
const STAND_IN_CORE = "'use strict';\nconst S = { runRoot: require('path').join(__dirname, '..'), requireScript: function (p) { return require(require('path').join(__dirname, '..', p)); } };\nglobalThis.spirit = S;\nmodule.exports = S;\n";
function askCopy(run) {
  const code = 'const S = require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const L = S.requireScript(' + JSON.stringify(SUBJECT) + ');' +
    ' let refused = ""; try { L.handOutSync("node"); } catch (e) { refused = String(e && e.message || e); }' +
    ' process.stdout.write(JSON.stringify({ lab: L.LAB, nested: L.NESTED, found: L.FOUND, refused: L.FOUND ? "" : refused }));';
  try { return JSON.parse(execFileSync(process.execPath, ['-e', code], { cwd: run, encoding: 'utf8', timeout: 60000 })); } catch (e) { return null; }
}

test.run('run from the checkout, its lab is repo://lab/ beside it, lab\'s repo and nodes in it', 0.4, function () {
  const repo = path.join(tempFolder(ROUTE), 'beside');
  const run = path.join(repo, 'spirit', 'run');
  const copy = path.join(run, ...SUBJECT.split('/'));
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.mkdirSync(path.join(repo, 'lab'), { recursive: true });
  fs.copyFileSync(path.join(RUN, ...SUBJECT.split('/')), copy);
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), STAND_IN_CORE);
  const code = 'const S = require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const L = S.requireScript(' + JSON.stringify(SUBJECT) + ');' +
    ' process.stdout.write(JSON.stringify({ found: L.FOUND, nested: L.NESTED, lab: L.LAB, repo: L.REPO, nodes: L.NODES, labRepo: L.LAB_REPO }));';
  let r = null;
  try { r = JSON.parse(execFileSync(process.execPath, ['-e', code], { cwd: run, encoding: 'utf8', timeout: 60000 })); } catch (e) { return false; }
  const real = fs.realpathSync(repo);
  return (r.found === true && r.nested === false && r.lab === path.join(real, 'lab') && r.repo === real &&
    r.nodes === path.join(real, 'lab', 'node') && r.labRepo === path.join(real, 'lab', 'repo')) || false;
}, test.limit.slow, { why: 'a process of its own loads a planted copy' });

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
const treeStarts = function () {
  return new Promise(function (r) {
    const code = 'const k = require("child_process").spawn(process.execPath, ["-e", "setInterval(function () {}, 1000)"], { detached: true, stdio: "ignore", windowsHide: true }); process.stdout.write(String(k.pid) + "\\n"); setInterval(function () {}, 1000);';
    const p = require('child_process').spawn(process.execPath, ['-e', code], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    let out = '';
    p.stdout.on('data', function (d) { out += d; if (out.indexOf('\n') !== -1) r({ parent: p.pid, child: Number(out.trim()) }); });
    p.on('exit', function () { r({ parent: p.pid, child: Number(out.trim()) || 0 }); });
  });
};
const ended = async function (pid) {
  const at = Date.now() + 10000;
  for (;;) { let up = true; try { process.kill(pid, 0); } catch (e) { up = e.code === 'EPERM'; } if (!up) return true; if (Date.now() > at) return false; await new Promise(function (r) { setTimeout(r, 50); }); }
};
test.run('stopping a lab node ends its whole process tree: the node noted and a process it started, detached', 0.4, async function () {
  if (!H.lab) return false;
  const t = await treeStarts();
  if (!t.child) return false;
  LAB.noteNode(H.lab.name, t.parent);
  LAB.stopNode(H.lab.name);
  return ((await ended(t.parent)) && (await ended(t.child))) || false;
}, test.limit.slow, { why: 'it starts two processes and waits for both to end' });
test.run('a process left running in a lab node\'s folder, noted nowhere, is ended before the folder is cleaned: endInFolder ends it', 0.4, async function () {
  if (!H.lab) return false;
  const left = require('child_process').spawn(process.execPath, ['-e', 'setInterval(function () {}, 1000)', path.join(H.lab.root, 'spirit', 'run', 'zz-left-behind')], { stdio: 'ignore', windowsHide: true });
  const ended = await LAB.endInFolder(H.lab.root);
  const at = Date.now() + 10000;
  let up = true;
  while (up && Date.now() < at) { try { process.kill(left.pid, 0); } catch (e) { up = false; } if (up) await new Promise(function (r) { setTimeout(r, 50); }); }
  return (ended >= 1 && !up) || false;
}, test.limit.slow, { why: 'it lists the machine\'s processes and waits for one to end' });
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
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), STAND_IN_CORE);
  const r = askCopy(run);
  return (!!r && r.found === false && /^no lab/.test(r.refused) && !fs.existsSync(path.join(run, '..', '..', 'lab'))) || false;
}, test.limit.slow, { why: 'a process of its own loads a planted copy' });
test.run('a lab node holds the checkout\'s files as they stand: its commit, an edit not committed, a file never committed', 0.4, function () {
  const repo = path.join(tempFolder(ROUTE), 'checkout');
  const run = path.join(repo, 'spirit', 'run');
  const copy = path.join(run, ...SUBJECT.split('/'));
  fs.mkdirSync(path.dirname(copy), { recursive: true });
  fs.mkdirSync(path.join(repo, 'lab'), { recursive: true });
  fs.copyFileSync(path.join(RUN, ...SUBJECT.split('/')), copy);
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), STAND_IN_CORE);
  fs.writeFileSync(path.join(run, 'spirit', 'zzCommitted.js'), 'committed\n');
  fs.writeFileSync(path.join(run, 'spirit', 'zzEdited.js'), 'committed\n');
  const g = function (args) { execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid'].concat(args), { cwd: repo, stdio: 'ignore' }); };
  try { g(['init', '-q', '-b', 'main']); g(['add', 'spirit']); g(['commit', '-q', '-m', 'base']); } catch (e) { return false; }
  fs.writeFileSync(path.join(run, 'spirit', 'zzEdited.js'), 'edited\n');
  fs.writeFileSync(path.join(run, 'spirit', 'zzNew.js'), 'new\n');
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), STAND_IN_CORE);
  const code = 'require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const L = spirit.requireScript(' + JSON.stringify(SUBJECT) + '); const h = L.handOutSync("node"); const fs = require("fs"), path = require("path");' +
    ' const read = function (n) { try { return fs.readFileSync(path.join(h.run, "spirit", n), "utf8"); } catch (e) { return ""; } };' +
    ' process.stdout.write(JSON.stringify({ run: h.run, committed: read("zzCommitted.js"), edited: read("zzEdited.js"), fresh: read("zzNew.js") })); h.release();';
  let r = null;
  try { r = JSON.parse(execFileSync(process.execPath, ['-e', code], { cwd: run, encoding: 'utf8', timeout: 60000 })); } catch (e) { return false; }
  return (!!r && r.run.indexOf(path.join(repo, 'lab', 'node') + path.sep) === 0 && r.committed === 'committed\n' && r.edited === 'edited\n' && r.fresh === 'new\n') || false;
}, test.limit.slow, { why: 'a process of its own takes a snapshot of a planted checkout and hands out its node' });
test.run('headNow answers the checkout\'s commit, read from its git files', 0.4, function () {
  let head = '';
  try { head = execFileSync('git', ['-C', LAB.REPO, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch (e) { return false; }
  return (/^[0-9a-f]{40,64}$/.test(head) && LAB.headNow() === head) || false;
}, test.limit.quick);
const HANDED = 'f'.repeat(40);
function withHanded(head, fn) {
  const was = { sha: process.env.SPIRIT_LAB_SHA, head: process.env.SPIRIT_LAB_HEAD };
  process.env.SPIRIT_LAB_SHA = HANDED;
  process.env.SPIRIT_LAB_HEAD = head;
  const back = function () { ['sha', 'head'].forEach(function (k) { const name = k === 'sha' ? 'SPIRIT_LAB_SHA' : 'SPIRIT_LAB_HEAD'; if (was[k] === undefined) delete process.env[name]; else process.env[name] = was[k]; }); };
  return Promise.resolve().then(fn).then(function (v) { back(); return v; }, function (e) { back(); throw e; });
}
test.run('snapshot takes the sha testicle handed it, with no scan of its own, while the checkout\'s commit is the one it was taken at', 0.4, async function () {
  const got = await withHanded(LAB.headNow(), function () { return LAB.snapshot(); });
  return got === HANDED || false;
}, test.limit.quick);
test.run('a handed sha is not taken once the checkout\'s commit has moved on: snapshot takes its own', 0.4, async function () {
  const got = await withHanded('0'.repeat(40), function () { return LAB.snapshot(); });
  return (got !== HANDED && /^[0-9a-f]{40,64}$/.test(String(got))) || false;
}, test.limit.slow, { why: 'it may take a snapshot of the whole checkout' });
test.run('snapshotNow takes a snapshot now and answers its sha with the commit it was taken at', 0.4, async function () {
  const s = await LAB.snapshotNow();
  return (!!s && /^[0-9a-f]{40,64}$/.test(String(s.sha)) && s.head === LAB.headNow()) || false;
}, test.limit.slow, { why: 'it takes a snapshot of the whole checkout' });
