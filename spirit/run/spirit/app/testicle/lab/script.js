'use strict';
const fs = require('fs');
const path = require('path');

const LIMITS = spirit.requireScript('spirit/limits/script.js');
const TEMP = spirit.requireScript('spirit/tempFolder/script.js');
const JOB = spirit.requireScript('spirit/job/run/script.js');
const LABNODES = spirit.requireScript('spirit/testicle/labNodes/script.js');
const TOOL = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
const net = require('net');
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const NODE_UP_MS = 90000;
const WAIT_MS = 200;
const WAIT_MAX_MS = 600000;

function refused(code) { return Object.assign(new Error(code), { refusal: code }); }
const slots = [];
for (let n = 1; n <= LIMITS.MAX_LAB_NODES; n += 1) slots.push({ id: 'lab' + String.fromCharCode(96 + n), state: 'free', holder: '', port: 0, folder: TEMP.path('spirit/app/testicle/lab/lab' + n), since: 0 });

const nodes = Object.create(null);
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
function freePort() { return new Promise(function (resolve) { const l = net.createServer(); l.listen(0, '127.0.0.1', function () { const p = l.address().port; l.close(function () { resolve(p); }); }); }); }
function answers(port) {
  return TOOL.labCall(port, 'spirit.branch').then(function (r) { return r.status === 200; });
}
async function startNode(s) {
  const run = path.join(s.folder, 'spirit', 'run');
  const config = path.join(run, 'spirit', 'state', 'config.json');
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(config, 'utf8')) || {}; } catch (e) { cfg = {}; }
  if (!cfg.spiritHome) { cfg.spiritHome = path.join(s.folder, '.spiritHome'); fs.mkdirSync(path.dirname(config), { recursive: true }); fs.writeFileSync(config, JSON.stringify(cfg, null, 2)); }
  const port = await freePort();
  const h = JOB.run({ job: 'spirit.app.testicle.lab', command: process.execPath, args: ['spirit/server/script.js', '--port', String(port), '--no-debug'], cwd: run });
  nodes[s.id] = h;
  const until = Date.now() + NODE_UP_MS;
  let ended = false;
  h.done.then(function () { ended = true; });
  while (Date.now() < until && !ended) {
    if (await answers(port)) { s.port = port; return; }
    await new Promise(function (r) { setTimeout(r, 25); });
  }
  await endNode(s);
  throw refused('node-not-up');
}
function endNode(s) {
  const h = nodes[s.id];
  delete nodes[s.id];
  s.port = 0;
  if (!h) return Promise.resolve();
  h.kill();
  return h.done.then(function () {});
}
function copy(s) { return Object.assign({}, s); }
function slotOf(id) {
  const s = slots.filter(function (x) { return x.id === id; })[0];
  if (!s) throw refused('no-such-slot');
  return s;
}
let treeTurn = Promise.resolve();
function turn(fn) {
  const mine = treeTurn.then(function () { return LABNODES.withLabLock(fn); });
  treeTurn = mine.then(null, function () {});
  return mine;
}
function addTree(s, sha) { return turn(function () { return addTreeNow(s, sha); }); }
function addTreeNow(s, sha) {
  const kid = jobRun.run({ command: 'git', args: ['-C', LABNODES.LAB_REPO, 'worktree', 'add', '-q', '--detach', s.folder, sha], limitMs: 120000 });
  const said = [];
  kid.onLine(function (l) { said.push(l); });
  kid.closeInput();
  return kid.done.then(function (d) { if (d.exitCode !== 0) throw new Error('git worktree add: ' + said.join(' ').trim()); });
}
function gitIn(dir, args) {
  return jobRun.runAsync({ command: 'git', args: ['-C', dir].concat(args), limitMs: 120000 }).then(function (d) {
    if (d.exitCode !== 0) throw new Error('git ' + args[0] + ': ' + String(d.stderr).trim());
    return String(d.stdout).trim();
  });
}
function keptOf(s) { return TEMP.path('spirit/app/testicle/lab/kept' + s.id, { run: path.join(LABNODES.REPO, 'spirit', 'run') }); }
async function removeTree(dir) {
  try { await gitIn(LABNODES.LAB_REPO, ['worktree', 'remove', '--force', '--force', dir]); } catch (e) { }
  await fs.promises.rm(dir, { recursive: true, force: true });
  try { await gitIn(LABNODES.LAB_REPO, ['worktree', 'prune']); } catch (e) { }
}
function dropTree(s) {
  return turn(async function () {
    if (!fs.existsSync(s.folder)) return;
    const kept = keptOf(s);
    if (fs.existsSync(kept)) await removeTree(kept);
    try { fs.mkdirSync(path.dirname(kept), { recursive: true }); await gitIn(LABNODES.LAB_REPO, ['worktree', 'move', s.folder, kept]); } catch (e) { await removeTree(s.folder); }
  });
}
async function treeAt(s, sha) {
  const kept = keptOf(s);
  const moved = await turn(async function () {
    if (fs.existsSync(s.folder)) return true;
    if (!fs.existsSync(kept)) return false;
    try { fs.mkdirSync(path.dirname(s.folder), { recursive: true }); await gitIn(LABNODES.LAB_REPO, ['worktree', 'move', kept, s.folder]); return true; } catch (e) { await removeTree(kept); return false; }
  });
  if (moved) {
    try { await gitIn(s.folder, ['reset', '-q', '--hard', sha]); await gitIn(s.folder, ['clean', '-fdxq']); return; } catch (e) { await turn(function () { return removeTree(s.folder); }); }
  }
  fs.mkdirSync(path.dirname(s.folder), { recursive: true });
  await addTree(s, sha);
}
let ahead = false;
function keepAhead(sha) {
  if (ahead) return;
  const x = slots.filter(function (y) { return y.state === 'free' && !fs.existsSync(keptOf(y)) && !fs.existsSync(y.folder); })[0];
  if (!x) return;
  ahead = true;
  turn(function () {
    if (x.state !== 'free' || fs.existsSync(keptOf(x)) || fs.existsSync(x.folder)) return;
    return addTreeNow({ folder: keptOf(x) }, sha);
  }).then(null, function () {}).then(function () { ahead = false; setTimeout(function () { keepAhead(sha); }, 0); });
}
function keptInside(folder, files) {
  Object.keys(files || {}).forEach(function (rel) {
    const at = path.resolve(folder, rel);
    if (at !== folder && at.indexOf(folder + path.sep) !== 0) throw refused('bad-request');
  });
}
async function plant(s, files) {
  const names = Object.keys(files || {});
  keptInside(s.folder, files);
  const sha = await LABNODES.snapshot();
  await treeAt(s, sha);
  keepAhead(sha);
  names.forEach(function (rel) {
    const at = path.resolve(s.folder, rel);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, String(files[rel]));
  });
}
async function hand(a, caller) {
  keptInside(slots[0].folder, a.files);
  const until = Date.now() + WAIT_MAX_MS;
  let s = null;
  while (!(s = slots.filter(function (x) { return x.state === 'free'; })[0])) {
    if (Date.now() > until) throw refused('lab-full');
    await reap();
    await new Promise(function (r) { setTimeout(r, WAIT_MS); });
  }
  s.state = 'held';
  s.holder = String((caller && (caller.pid || caller.by || caller.key)) || '');
  s.since = Date.now();
  try { await plant(s, a.files); await startNode(s); } catch (e) { await release(s); throw e; }
  return copy(s);
}
async function release(s) {
  await endNode(s);
  s.state = 'free';
  s.holder = '';
  s.port = 0;
  s.since = 0;
  await dropTree(s);
}
async function give(a) {
  const s = slotOf(a.id);
  await release(s);
  return copy(s);
}
async function reap() {
  for (const s of slots) if (s.state === 'held' && !alive(Number(s.holder))) await release(s);
}
module.exports = { reap: reap, hand: hand, give: give, slots: function () { return slots.map(copy); } };
