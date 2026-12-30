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
const Module = require('module');
const plant = function (run) {
  const to = path.join(run, ...SUBJECT.split('/'));
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(path.join(RUN, ...SUBJECT.split('/')), to);
};
const copyIn = function (run, standIns) {
  const root = fs.realpathSync(run);
  const own = { runRoot: root, requireScript: function (p) { return (standIns && standIns[p]) || SPIRIT.requireScript(p); } };
  const file = path.join(root, ...SUBJECT.split('/'));
  const m = new Module(file, module);
  m.filename = file;
  m.paths = Module._nodeModulePaths(path.dirname(file));
  m.ownSpirit = own;
  m._compile(fs.readFileSync(file, 'utf8').replace(/^'use strict';/, "'use strict'; const spirit = module.ownSpirit;"), file);
  return m.exports;
};
const noSha = function (fn) {
  const was = process.env.SPIRIT_LAB_SHA;
  process.env.SPIRIT_LAB_SHA = '';
  const back = function () { if (was === undefined) delete process.env.SPIRIT_LAB_SHA; else process.env.SPIRIT_LAB_SHA = was; };
  return Promise.resolve().then(fn).then(function (v) { back(); return v; }, function (e) { back(); throw e; });
};
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
function askCopy(run) {
  let L = null;
  try { L = copyIn(run); } catch (e) { return Promise.resolve(null); }
  return (L.FOUND ? Promise.resolve('') : L.handOut('node').then(function () { return ''; }, function (e) { return String(e && e.message || e); })).then(function (refused) {
    return { lab: L.LAB, nested: L.NESTED, found: L.FOUND, refused: refused };
  });
}
const FAKE_SHA = 'a'.repeat(40);
const fakeGit = function (starts) {
  const said = function (stdout) { return Promise.resolve({ exitCode: 0, stdout: stdout || '', stderr: '' }); };
  const at = function (args, flag) { const i = args.indexOf(flag); return i === -1 ? '' : args[i + 1]; };
  const gitDir = function (args) { const d = args.filter(function (a) { return a.indexOf('--git-dir=') === 0; })[0]; return d ? d.slice('--git-dir='.length) : ''; };
  return Object.assign({}, JOB, {
    runAsync: function (o) {
      const args = (o && o.args) || [];
      starts.push(String(o && o.command) + ' ' + args.join(' '));
      if (args[0] === '--exec-path') return Promise.resolve({ exitCode: 1, stdout: '', stderr: '' });
      if (args[0] === 'init') { const repo = args[args.length - 1]; fs.mkdirSync(path.join(repo, '.git'), { recursive: true }); fs.writeFileSync(path.join(repo, '.git', 'config'), '[core]\n\tignorecase = true\n'); return said(); }
      if (args.indexOf('commit') !== -1) { const ref = path.join(gitDir(args), 'refs', 'heads', 'lab', 'snapshot'); fs.mkdirSync(path.dirname(ref), { recursive: true }); fs.writeFileSync(ref, FAKE_SHA + '\n'); return said(); }
      if (args.indexOf('worktree') !== -1 && args.indexOf('add') !== -1) { const dir = args[args.length - 2]; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, '.git'), 'gitdir: ' + path.join(at(args, '-C'), '.git', 'worktrees', path.basename(dir)) + '\n'); return said(); }
      if (args.indexOf('status') !== -1) return said('# branch.oid ' + FAKE_SHA + '\n# branch.head (detached)\n');
      return said();
    },
    run: function (o) { starts.push(String(o && o.command)); return JOB.run(o); }
  });
};

test.run('run from the checkout, its lab is repo://lab/ beside it, lab\'s repo and nodes in it', 0.4, function () {
  const repo = path.join(tempFolder(ROUTE), 'beside');
  const run = path.join(repo, 'spirit', 'run');
  fs.mkdirSync(path.join(repo, 'lab'), { recursive: true });
  plant(run);
  let r = null;
  try { r = copyIn(run); } catch (e) { return false; }
  const real = fs.realpathSync(repo);
  return (r.FOUND === true && r.NESTED === false && r.LAB === path.join(real, 'lab') && r.REPO === real &&
    r.NODES === path.join(real, 'lab', 'node') && r.LAB_REPO === path.join(real, 'lab', 'repo')) || false;
});

const H = { lab: null };
test.run('handOut hands out a node of its pool under lab\'s nodes, writing no lock file, and the event loop stays free all the while: a 100 ms timer keeps ticking', 0.8, async function () {
  let ticks = 0, gap = 0, last = Date.now();
  const timer = setInterval(function () { const now = Date.now(); gap = Math.max(gap, now - last); last = now; ticks += 1; }, 100);
  const began = Date.now();
  try { H.lab = await LAB.handOut('node'); } finally { clearInterval(timer); }
  gap = Math.max(gap, Date.now() - last);
  H.free = Date.now() - began < 300 || gap < 1000;
  return (LAB.POOLS.node.indexOf(H.lab.name) !== -1 && H.lab.root === path.join(LAB.NODES, H.lab.name) &&
    H.lab.run === path.join(H.lab.root, 'spirit', 'run') && !fs.existsSync(path.join(LAB.NODES, H.lab.name + '.lock')) && H.free) || false;
}, { why: 'lab takes a snapshot of the checkout and resets a node' });
test.run('its copy in a lab node finds the lab that node belongs to', 0.4, async function () {
  if (!H.lab) return false;
  const r = await askCopy(H.lab.run);
  return (!!r && r.found === true && r.nested === true && r.lab === LAB.LAB) || false;
});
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
test.run('stopping a lab node ends its whole process tree: the node noted, with this process as its holder, and a process it started', 0.4, async function () {
  if (!H.lab) return false;
  const t = await treeStarts();
  if (!t.child) return false;
  LAB.noteNode(H.lab.name, t.parent);
  let noted = ''; try { noted = fs.readFileSync(path.join(LAB.NODES, H.lab.name + '.pid'), 'utf8').trim(); } catch (e) { noted = ''; }
  LAB.stopNode(H.lab.name);
  return (noted === t.parent + ' ' + process.pid && (await ended(t.parent)) && (await ended(t.child))) || false;
}, { why: 'it starts two processes and waits for both to end' });
test.run('a process left running in a lab node\'s folder, noted nowhere, is ended before the folder is cleaned: endInFolder ends it', 0.4, async function () {
  if (!H.lab) return false;
  const left = childNode.start({ args: ['-e', 'setInterval(function () {}, 1000)', path.join(H.lab.root, 'spirit', 'run', 'zz-left-behind')] });
  const ended = await LAB.endInFolder(H.lab.root);
  const at = Date.now() + 10000;
  let up = true;
  while (up && Date.now() < at) { try { process.kill(left.pid, 0); } catch (e) { up = false; } if (up) await new Promise(function (r) { setTimeout(r, 50); }); }
  return (ended >= 1 && !up) || false;
}, { why: 'it lists the machine\'s processes and waits for one to end' });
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
}, { why: 'it lists the machine\'s processes and waits for one to end' });
test.run('a node of the pool whose pid file names a living node of another living holder is not handed out', 0.6, async function () {
  if (!H.lab) return false;
  const up = function (pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
  const elsewhere = function (n) { let p = []; try { p = fs.readFileSync(path.join(LAB.NODES, n + '.pid'), 'utf8').trim().split(/\s+/).map(Number); } catch (e) { return false; } return !!p[0] && up(p[0]) && p[1] !== process.pid && (!p[1] || up(p[1])); };
  const open = LAB.POOLS.node.filter(function (n) { return n !== H.lab.name && !elsewhere(n); });
  const other = open[0];
  const next = open[1];
  if (!other || !next) return false;
  const t = await treeStarts();
  if (!t.child) return false;
  const at = path.join(LAB.NODES, other + '.pid');
  fs.writeFileSync(at, t.child + ' ' + t.parent);
  let got = null;
  try { got = await LAB.handOut('node'); } catch (e) { got = null; }
  if (got) got.release();
  fs.rmSync(at, { force: true });
  process.kill(t.parent);
  process.kill(t.child);
  return (!!got && got.name === next) || false;
}, { why: 'it resets the next lab node of the pool' });
test.run('release frees the node: its pid file is gone and the next handOut of this process hands it again', 0.6, async function () {
  if (!H.lab) return false;
  const name = H.lab.name;
  H.lab.release();
  const gone = !fs.existsSync(path.join(LAB.NODES, name + '.pid'));
  const again = await LAB.handOut('node');
  again.release();
  return (gone && again.name === name) || false;
}, { why: 'it resets a lab node' });
test.run('a copy in a tree with no lab around it finds none, and hands out nothing', 0.4, async function () {
  const run = path.join(tempFolder(ROUTE), 'x', 'spirit', 'run');
  plant(run);
  const r = await askCopy(run);
  return (!!r && r.found === false && /^no lab/.test(r.refused) && !fs.existsSync(path.join(run, '..', '..', 'lab'))) || false;
});
test.run('a hand-out of a node already clean at the same snapshot starts one process, its git status: no checkout, no clean, no process list', 0.8, async function () {
  const repo = path.join(tempFolder(ROUTE), 'clean');
  const run = path.join(repo, 'spirit', 'run');
  fs.mkdirSync(path.join(repo, 'lab'), { recursive: true });
  plant(run);
  const starts = [];
  let L = null;
  try { L = copyIn(run, { 'spirit/job/run/script.js': fakeGit(starts) }); } catch (e) { return false; }
  const r = await noSha(function () {
    return L.handOut('node').then(function (a) { a.release(); const before = starts.length; return L.handOut('node').then(function (b) { b.release(); return { same: a.name === b.name, starts: starts.slice(before) }; }); });
  }).catch(function () { return null; });
  if (!r) return false;
  return (r.same === true && r.starts.length === 1 && / status /.test(r.starts[0])) || false;
});
test.run('a lab node holds the checkout\'s files as they stand: its commit, an edit not committed, a file never committed, the files of its lab/, but neither lab\'s repo nor its nodes', 0.4, async function () {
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
  let L = null;
  try { L = copyIn(run); } catch (e) { return false; }
  const r = await noSha(function () {
    return L.handOut('node').then(function (h) {
      const read = function (n) { try { return fs.readFileSync(path.join(h.run, 'spirit', n), 'utf8'); } catch (e) { return ''; } };
      const lab = function (n) { return fs.existsSync(path.join(h.root, 'lab', n)); };
      const said = { run: h.run, committed: read('zzCommitted.js'), edited: read('zzEdited.js'), fresh: read('zzNew.js'), tool: lab('zzTool.js'), labRepo: lab('repo'), labNodes: lab('node') };
      h.release();
      return said;
    });
  }).catch(function () { return null; });
  if (!r) return false;
  return (!!r && r.run.indexOf(path.join(fs.realpathSync(repo), 'lab', 'node') + path.sep) === 0 && r.committed === 'committed\n' && r.edited === 'edited\n' && r.fresh === 'new\n' && r.tool === true && r.labRepo === false && r.labNodes === false) || false;
}, { why: 'it takes a snapshot of a planted checkout with git and hands out its node' });
test.run('headNow answers the checkout\'s commit, read from its git files', 0.4, function () {
  let head = '';
  const said = JOB.runSync({ command: 'git', args: ['-C', LAB.REPO, 'rev-parse', 'HEAD'] });
  if (said.exitCode !== 0) return false;
  head = said.stdout.trim();
  return (/^[0-9a-f]{40,64}$/.test(head) && LAB.headNow() === head) || false;
});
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
});
test.run('snapshotNow takes a snapshot now and answers its sha with the commit it was taken at', 0.4, async function () {
  const s = await LAB.snapshotNow();
  return (!!s && /^[0-9a-f]{40,64}$/.test(String(s.sha)) && s.head === LAB.headNow()) || false;
}, { why: 'it takes a snapshot of the whole checkout' });
