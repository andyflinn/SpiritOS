'use strict';
const fs = require('fs');
const path = require('path');
const spirit = require('../../../script.js');

const LIMITS = spirit.requireScript('spirit/limits/script.js');
const TEMP = spirit.requireScript('spirit/tempFolder/script.js');
const JOB = spirit.requireScript('spirit/job/run/script.js');
const NODE_FILE = path.join(__dirname, 'node', 'script.js');
const NODE_UP_MS = 30000;
const WAIT_MS = 200;
const WAIT_MAX_MS = 600000;

function refused(code) { return Object.assign(new Error(code), { refusal: code }); }
const slots = [];
for (let n = 1; n <= LIMITS.MAX_LAB_NODES; n += 1) slots.push({ id: 'lab' + n, state: 'free', holder: '', port: 0, folder: TEMP.path('spirit/app/testicle/lab/lab' + n), since: 0 });

const nodes = Object.create(null);
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
function startNode(s) {
  const h = JOB.run({ job: 'spirit.app.testicle.lab', command: process.execPath, args: [NODE_FILE, s.folder] });
  nodes[s.id] = h;
  return new Promise(function (resolve, reject) {
    const timer = setTimeout(function () { endNode(s); reject(refused('node-not-up')); }, NODE_UP_MS);
    h.onLine(function (l) { const p = Number(l); if (p > 0) { clearTimeout(timer); s.port = p; resolve(); } });
    h.done.then(function () { clearTimeout(timer); reject(refused('node-not-up')); });
  });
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
function plant(s, files) {
  fs.rmSync(s.folder, { recursive: true, force: true });
  fs.mkdirSync(s.folder, { recursive: true });
  Object.keys(files || {}).forEach(function (rel) {
    const at = path.resolve(s.folder, rel);
    if (at !== s.folder && at.indexOf(s.folder + path.sep) !== 0) throw refused('bad-request');
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, String(files[rel]));
  });
}
async function hand(a, caller) {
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
  try { plant(s, a.files); await startNode(s); } catch (e) { await release(s); throw e; }
  return copy(s);
}
async function release(s) {
  await endNode(s);
  s.state = 'free';
  s.holder = '';
  s.port = 0;
  s.since = 0;
  fs.rmSync(s.folder, { recursive: true, force: true });
}
async function restart(a) {
  const s = slotOf(a.id);
  if (s.state !== 'held') throw refused('slot-free');
  await endNode(s);
  await startNode(s);
  return copy(s);
}
async function give(a) {
  const s = slotOf(a.id);
  await release(s);
  return copy(s);
}
async function reap() {
  for (const s of slots) if (s.state === 'held' && !alive(Number(s.holder))) await release(s);
}
module.exports = { reap: reap, hand: hand, restart: restart, give: give, slots: function () { return slots.map(copy); } };
