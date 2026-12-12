'use strict';
const fs = require('fs');
const path = require('path');
const spirit = require('../../../script.js');

const LIMITS = spirit.requireScript('spirit/limits/script.js');
const TEMP = spirit.requireScript('spirit/tempFolder/script.js');
const WAIT_MS = 200;
const WAIT_MAX_MS = 600000;

function refused(code) { return Object.assign(new Error(code), { refusal: code }); }
const slots = [];
for (let n = 1; n <= LIMITS.MAX_LAB_NODES; n += 1) slots.push({ id: 'lab' + n, state: 'free', holder: '', port: 0, folder: TEMP.path('spirit/app/testicle/lab/lab' + n), since: 0 });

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
    await new Promise(function (r) { setTimeout(r, WAIT_MS); });
  }
  s.state = 'held';
  s.holder = String((caller && (caller.pid || caller.by || caller.key)) || '');
  s.since = Date.now();
  try { plant(s, a.files); } catch (e) { release(s); throw e; }
  return copy(s);
}
function release(s) {
  s.state = 'free';
  s.holder = '';
  s.port = 0;
  s.since = 0;
  fs.rmSync(s.folder, { recursive: true, force: true });
}
function restart(a) {
  const s = slotOf(a.id);
  if (s.state !== 'held') throw refused('slot-free');
  s.port = 0;
  return copy(s);
}
function give(a) {
  const s = slotOf(a.id);
  release(s);
  return copy(s);
}
module.exports = { hand: hand, restart: restart, give: give, slots: function () { return slots.map(copy); } };
