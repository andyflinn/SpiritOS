'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const JOB = SPIRIT.requireScript('spirit/job/run/script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LAB = SPIRIT.requireScript('spirit/testicle/labNodes/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/labNodes/test/script';
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

const RUN = spirit.runRoot;
const SUBJECT = 'spirit/testicle/labNodes/script.js';
const JOB_RUN = 'spirit/job/run/script.js';
const PROCESSES = 'spirit/app/testicle/engine/processes/script.js';
const plant = function (run) {
  [SUBJECT, JOB_RUN, PROCESSES].forEach(function (f) { const to = path.join(run, ...f.split('/')); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(RUN, ...f.split('/')), to); });
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), STAND_IN_CORE);
};
const nodeSays = function (code, run) {
  const d = childNode.run({ args: ['-e', code], cwd: run, limitMs: 60000, env: Object.assign({}, process.env, { SPIRIT_LAB_SHA: '' }) });
  if (d.exitCode !== 0) return null;
  try { return JSON.parse(d.stdout); } catch (e) { return null; }
};
const STAND_IN_CORE = "'use strict';\nconst S = { runRoot: require('path').join(__dirname, '..'), requireScript: function (p) { return require(require('path').join(__dirname, '..', p)); } };\nglobalThis.spirit = S;\nmodule.exports = S;\n";
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
function askCopy(run) {
  const code = 'const S = require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const L = S.requireScript(' + JSON.stringify(SUBJECT) + ');' +
    ' (L.FOUND ? Promise.resolve("") : L.handOut("node").then(function () { return ""; }, function (e) { return String(e && e.message || e); })).then(function (refused) {' +
    ' process.stdout.write(JSON.stringify({ lab: L.LAB, nested: L.NESTED, found: L.FOUND, refused: refused })); process.exit(0); });';
  return nodeSays(code, run);
}

test.run('run from the checkout, its lab is repo://lab/ beside it, lab\'s repo and nodes in it', 0.4, function () {
  const repo = path.join(tempFolder(ROUTE), 'beside');
  const run = path.join(repo, 'spirit', 'run');
  fs.mkdirSync(path.join(repo, 'lab'), { recursive: true });
  plant(run);
  const code = 'const S = require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const L = S.requireScript(' + JSON.stringify(SUBJECT) + ');' +
    ' process.stdout.write(JSON.stringify({ found: L.FOUND, nested: L.NESTED, lab: L.LAB, repo: L.REPO, nodes: L.NODES, labRepo: L.LAB_REPO }));';
  const r = nodeSays(code, run);
  if (!r) return false;
  const real = fs.realpathSync(repo);
  return (r.found === true && r.nested === false && r.lab === path.join(real, 'lab') && r.repo === real &&
    r.nodes === path.join(real, 'lab', 'node') && r.labRepo === path.join(real, 'lab', 'repo')) || false;
}, test.limit.slow, { why: 'a process of its own loads a planted copy' });

const H = { lab: null, lock: '', held: '' };
test.run('handOut hands out a node of its pool under lab\'s nodes, locked by this process, and the event loop stays free all the while: a 100 ms timer keeps ticking', 0.8, async function () {
  let ticks = 0, gap = 0, last = Date.now();
  const timer = setInterval(function () { const now = Date.now(); gap = Math.max(gap, now - last); last = now; ticks += 1; }, 100);
  const began = Date.now();
  try { H.lab = await LAB.handOut('node'); } finally { clearInterval(timer); }
  gap = Math.max(gap, Date.now() - last);
  H.free = Date.now() - began < 300 || gap < 1000;
  H.lock = path.join(LAB.NODES, H.lab.name + '.lock');
  try { H.held = fs.readFileSync(H.lock, 'utf8').trim(); } catch (e) { H.held = ''; }
  return (LAB.POOLS.node.indexOf(H.lab.name) !== -1 && H.lab.root === path.join(LAB.NODES, H.lab.name) &&
    H.lab.run === path.join(H.lab.root, 'spirit', 'run') && H.held === String(process.pid) && H.free) || false;
}, test.limit.slow, { why: 'lab takes a snapshot of the checkout and resets a node' });
test.run('its copy in a lab node finds the lab that node belongs to', 0.4, function () {
  if (!H.lab) return false;
  const r = askCopy(H.lab.run);
  return (!!r && r.found === true && r.nested === true && r.lab === LAB.LAB) || false;
}, test.limit.slow, { why: 'a process of its own loads the lab node\'s spirit object' });
const treeStarts = function () {
  return new Promise(function (r) {
    const code = 'const k = require(' + JSON.stringify(path.join(RUN, ...JOB_RUN.split('/'))) + ').run({ command: process.execPath, args: ["-e", "setInterval(function () {}, 1000)"] }); process.stdout.write(String(k.pid) + "\\n"); setInterval(function () {}, 1000);';
    const h = childNode.start({ args: ['-e', code] });
    h.onLine(function (l) { r({ parent: h.pid, child: Number(l) || 0 }); });
    h.done.then(function () { r({ parent: h.pid, child: 0 }); });
  });
};
const ended = async function (pid) {
  const at = Date.now() + 10000;
  for (;;) { let up = true; try { process.kill(pid, 0); } catch (e) { up = e.code === 'EPERM'; } if (!up) return true; if (Date.now() > at) return false; await new Promise(function (r) { setTimeout(r, 50); }); }
};
test.run('stopping a lab node ends its whole process tree: the node noted and a process it started', 0.4, async function () {
  if (!H.lab) return false;
  const t = await treeStarts();
  if (!t.child) return false;
  LAB.noteNode(H.lab.name, t.parent);
  LAB.stopNode(H.lab.name);
  return ((await ended(t.parent)) && (await ended(t.child))) || false;
}, test.limit.slow, { why: 'it starts two processes and waits for both to end' });
test.run('a process left running in a lab node\'s folder, noted nowhere, is ended before the folder is cleaned: endInFolder ends it', 0.4, async function () {
  if (!H.lab) return false;
  const left = childNode.start({ args: ['-e', 'setInterval(function () {}, 1000)', path.join(H.lab.root, 'spirit', 'run', 'zz-left-behind')] });
  const ended = await LAB.endInFolder(H.lab.root);
  const at = Date.now() + 10000;
  let up = true;
  while (up && Date.now() < at) { try { process.kill(left.pid, 0); } catch (e) { up = false; } if (up) await new Promise(function (r) { setTimeout(r, 50); }); }
  return (ended >= 1 && !up) || false;
}, test.limit.slow, { why: 'it lists the machine\'s processes and waits for one to end' });
test.run('a slot left dirty by a node noted nowhere is swept before its reset: that node\'s process is ended, the slot clean again', 0.4, async function () {
  if (!H.lab) return false;
  fs.writeFileSync(path.join(H.lab.run, 'zz-stray-litter'), 'x');
  const stray = childNode.start({ args: ['-e', 'setInterval(function () {}, 1000)', path.join(H.lab.root, 'spirit', 'run', 'zz-stray-node')] });
  let over = false;
  stray.done.then(function () { over = true; });
  await LAB.reset(H.lab.name, H.lab.sha);
  const at = Date.now() + 10000;
  while (!over && Date.now() < at) await new Promise(function (r) { setTimeout(r, 50); });
  if (!over) stray.kill();
  return (over && !fs.existsSync(path.join(H.lab.run, 'zz-stray-litter'))) || false;
}, test.limit.slow, { why: 'it lists the machine\'s processes and waits for one to end' });
test.run('release frees the node: its lock is gone', 0.4, function () {
  if (!H.lab) return false;
  H.lab.release();
  return !fs.existsSync(H.lock) || false;
}, test.limit.quick);
test.run('a copy in a tree with no lab around it finds none, and hands out nothing', 0.4, function () {
  const run = path.join(tempFolder(ROUTE), 'x', 'spirit', 'run');
  plant(run);
  const r = askCopy(run);
  return (!!r && r.found === false && /^no lab/.test(r.refused) && !fs.existsSync(path.join(run, '..', '..', 'lab'))) || false;
}, test.limit.slow, { why: 'a process of its own loads a planted copy' });
test.run('a hand-out of a node already clean at the same snapshot starts one process, its git status: no checkout, no clean, no process list', 0.8, function () {
  const repo = path.join(tempFolder(ROUTE), 'clean');
  const run = path.join(repo, 'spirit', 'run');
  fs.mkdirSync(path.join(repo, 'lab'), { recursive: true });
  plant(run);
  fs.writeFileSync(path.join(run, 'spirit', 'job', 'run', 'script.js'), "'use strict';\nconst real = require(" + JSON.stringify(path.join(RUN, ...JOB_RUN.split('/'))) + ");\nglobal.zzStarts = [];\nmodule.exports = Object.assign({}, real, { runAsync: function (o) { global.zzStarts.push(String(o && o.command) + ' ' + ((o && o.args) || []).join(' ')); return real.runAsync(o); }, run: function (o) { global.zzStarts.push(String(o && o.command)); return real.run(o); } });\n");
  const g = function (args) { if (JOB.runSync({ command: 'git', args: ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid'].concat(args), cwd: repo }).exitCode !== 0) throw new Error('git ' + args[0]); };
  try { g(['init', '-q', '-b', 'main']); g(['add', 'spirit']); g(['commit', '-q', '-m', 'base']); } catch (e) { return false; }
  const code = 'require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const L = spirit.requireScript(' + JSON.stringify(SUBJECT) + ');' +
    ' L.handOut("node").then(function (a) { a.release(); const before = global.zzStarts.length; return L.handOut("node").then(function (b) { const starts = global.zzStarts.slice(before); b.release();' +
    ' process.stdout.write(JSON.stringify({ same: a.name === b.name, starts: starts })); process.exit(0); }); });';
  const r = nodeSays(code, run);
  if (!r) return false;
  return (r.same === true && r.starts.length === 1 && / status /.test(r.starts[0])) || false;
}, test.limit.slow, { why: 'a process of its own takes a snapshot of a planted checkout and hands out its node twice' });
test.run('a lab node holds the checkout\'s files as they stand: its commit, an edit not committed, a file never committed, the files of its lab/, but neither lab\'s repo nor its nodes', 0.4, function () {
  const repo = path.join(tempFolder(ROUTE), 'checkout');
  const run = path.join(repo, 'spirit', 'run');
  fs.mkdirSync(path.join(repo, 'lab'), { recursive: true });
  plant(run);
  fs.writeFileSync(path.join(run, 'spirit', 'zzCommitted.js'), 'committed\n');
  fs.writeFileSync(path.join(run, 'spirit', 'zzEdited.js'), 'committed\n');
  fs.writeFileSync(path.join(repo, 'lab', 'zzTool.js'), 'tool\n');
  fs.writeFileSync(path.join(repo, '.gitignore'), '/lab/node/\n/lab/repo/\n');
  const g = function (args) { if (JOB.runSync({ command: 'git', args: ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid'].concat(args), cwd: repo }).exitCode !== 0) throw new Error('git ' + args[0]); };
  try { g(['init', '-q', '-b', 'main']); g(['add', 'spirit', 'lab', '.gitignore']); g(['commit', '-q', '-m', 'base']); } catch (e) { return false; }
  fs.writeFileSync(path.join(run, 'spirit', 'zzEdited.js'), 'edited\n');
  fs.writeFileSync(path.join(run, 'spirit', 'zzNew.js'), 'new\n');
  fs.writeFileSync(path.join(run, 'spirit', 'script.js'), STAND_IN_CORE);
  const code = 'require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const L = spirit.requireScript(' + JSON.stringify(SUBJECT) + '); const fs = require("fs"), path = require("path"); L.handOut("node").then(function (h) {' +
    ' const read = function (n) { try { return fs.readFileSync(path.join(h.run, "spirit", n), "utf8"); } catch (e) { return ""; } };' +
    ' const lab = function (n) { return fs.existsSync(path.join(h.root, "lab", n)); };' +
    ' process.stdout.write(JSON.stringify({ run: h.run, committed: read("zzCommitted.js"), edited: read("zzEdited.js"), fresh: read("zzNew.js"), tool: lab("zzTool.js"), labRepo: lab("repo"), labNodes: lab("node") })); h.release(); process.exit(0); });';
  const r = nodeSays(code, run);
  if (!r) return false;
  return (!!r && r.run.indexOf(path.join(repo, 'lab', 'node') + path.sep) === 0 && r.committed === 'committed\n' && r.edited === 'edited\n' && r.fresh === 'new\n' && r.tool === true && r.labRepo === false && r.labNodes === false) || false;
}, test.limit.slow, { why: 'a process of its own takes a snapshot of a planted checkout and hands out its node' });
test.run('headNow answers the checkout\'s commit, read from its git files', 0.4, function () {
  let head = '';
  const said = JOB.runSync({ command: 'git', args: ['-C', LAB.REPO, 'rev-parse', 'HEAD'] });
  if (said.exitCode !== 0) return false;
  head = said.stdout.trim();
  return (/^[0-9a-f]{40,64}$/.test(head) && LAB.headNow() === head) || false;
}, test.limit.quick);
const HANDED = 'f'.repeat(40);
function withHanded(fn) {
  const was = process.env.SPIRIT_LAB_SHA;
  process.env.SPIRIT_LAB_SHA = HANDED;
  const back = function () { if (was === undefined) delete process.env.SPIRIT_LAB_SHA; else process.env.SPIRIT_LAB_SHA = was; };
  return Promise.resolve().then(fn).then(function (v) { back(); return v; }, function (e) { back(); throw e; });
}
test.run('snapshot takes the sha testicle handed it, whatever the checkout\'s commit is now, with no scan of its own', 0.4, async function () {
  const got = await withHanded(function () { return LAB.snapshot(); });
  return got === HANDED || false;
}, test.limit.quick);
test.run('snapshotNow takes a snapshot now and answers its sha with the commit it was taken at', 0.4, async function () {
  const s = await LAB.snapshotNow();
  return (!!s && /^[0-9a-f]{40,64}$/.test(String(s.sha)) && s.head === LAB.headNow()) || false;
}, test.limit.slow, { why: 'it takes a snapshot of the whole checkout' });
