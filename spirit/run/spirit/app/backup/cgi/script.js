'use strict';
require('../../../script.js');


const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const sqlite = require('node:sqlite');
const appServer = spirit.requireScript('spirit/server/app/script.js');

const argv = process.argv;
function arg(name) { const at = argv.indexOf(name); return at !== -1 ? argv[at + 1] : ''; }
function parsed(text, fallback) { try { return JSON.parse(text); } catch (e) { return fallback; } }

const STATE = arg('--state');
if (!STATE) {
  console.error('backup: no --state; the node that starts this names its state folder');
  process.exit(2);
}
const NODE = parsed(arg('--node'), null);
if (!NODE || !NODE.publicKey) {
  console.error('backup: no --node; the node that starts this hands over its name and public key');
  process.exit(2);
}

const SOURCE = path.dirname(path.dirname(path.dirname(STATE)));
const OWN = path.relative(SOURCE, path.dirname(STATE)).split(path.sep).join('/');
fs.mkdirSync(STATE, { recursive: true });

function spiritHome() {
  const cfg = parsed(readText(path.join(SOURCE, 'config.json')), {}) || {};
  return cfg.spiritHome ? String(cfg.spiritHome) : path.join(os.homedir(), '.SpiritOS');
}
function readText(file) { try { return fs.readFileSync(file, 'utf8'); } catch (e) { return ''; } }
const TAG = crypto.createHash('sha256').update(String(NODE.publicKey)).digest('hex').slice(0, 12);

const SEEN_FILE = path.join(STATE, 'seen.json');
let seen = parsed(readText(SEEN_FILE), {}) || {};
const status = { lastCheck: 0, lastCopy: Number(seen['.lastCopy']) || 0, lastError: '' };

const COMPANION = /-(wal|shm|journal)$/;
function isDb(name) { return /\.(db|sqlite|sqlite3)$/i.test(name); }

const tree = spirit.requireScript('spirit/fs/dataset/script.js');
const SOURCE_REL = path.relative(path.resolve(__dirname, '..', '..', '..', '..'), SOURCE).split(path.sep).join('/');
function sourceFiles() {
  const files = tree.files();
  const pre = SOURCE_REL + '/';
  const out = [];
  Object.keys(files).forEach(function (p) {
    if (p.indexOf(pre) !== 0 || files[p].kind !== 'file') return;
    const r = p.slice(pre.length);
    const parts = r.split('/');
    const name = parts[parts.length - 1];
    if (r === OWN || r.indexOf(OWN + '/') === 0) return;
    for (let i = 1; i < parts.length - 1; i++) if (parts[i] === 'state' && parts[i - 1] === 'spirit') return;
    if (COMPANION.test(name) || name === 'identity.json') return;
    out.push(r);
  });
  return out.sort();
}
function fingerprint(file) {
  const parts = [file].concat(isDb(file) ? [file + '-wal'] : []);
  const h = crypto.createHash('sha256');
  let size = 0;
  parts.forEach(function (p) {
    let b = null;
    try { b = fs.readFileSync(p); } catch (e) { b = null; }
    if (b) { size += b.length; h.update(b); }
    h.update('\0');
  });
  return size + ':' + h.digest('hex');
}

function copyPlain(src, dest) {
  const part = dest + '.part';
  fs.copyFileSync(src, part);
  fs.renameSync(part, dest);
}
async function copyDb(src, dest) {
  const part = dest + '.part';
  try { fs.rmSync(part, { force: true }); } catch (e) {  }
  const from = new sqlite.DatabaseSync(src, { readOnly: true });
  try { await sqlite.backup(from, part); } finally { from.close(); }
  const check = new sqlite.DatabaseSync(part);
  try {
    check.exec('PRAGMA journal_mode=DELETE');
    const ok = check.prepare('PRAGMA quick_check').get();
    if (!ok || Object.values(ok)[0] !== 'ok') throw new Error('quick_check failed');
  } finally { check.close(); }
  fs.renameSync(part, dest);
}

async function run() {
  const home = spiritHome();
  const dest = path.join(home, 'backups', TAG);
  const now = Date.now();
  const said = [];
  const errors = [];
  fs.mkdirSync(dest, { recursive: true });
  const nodeJson = JSON.stringify({ name: String(NODE.name || ''), publicKey: String(NODE.publicKey) }, null, 2) + '\n';
  if (readText(path.join(dest, 'node.json')) !== nodeJson) fs.writeFileSync(path.join(dest, 'node.json'), nodeJson);
  const stateCopy = path.join(dest, 'spirit/state');
  for (const rel of sourceFiles()) {
    const src = path.join(SOURCE, rel);
    const to = path.join(stateCopy, ...rel.split('/'));
    const print = fingerprint(src);
    if (seen[rel] === print && fs.existsSync(to)) continue;
    try {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      if (isDb(rel)) await copyDb(src, to);
      else copyPlain(src, to);
      seen[rel] = print;
      said.push('wrote ' + to + ' ' + fs.statSync(to).size);
    } catch (e) {
      try { fs.rmSync(to + '.part', { force: true }); } catch (e2) {  }
      const what = 'kept ' + to + ': new copy did not open';
      said.push(what);
      errors.push(what + ' (' + ((e && e.message) || e) + ')');
    }
  }
  status.lastCheck = now;
  if (said.some(function (s) { return s.indexOf('wrote ') === 0; })) { status.lastCopy = now; seen['.lastCopy'] = now; }
  status.lastError = errors.join('; ');
  try { fs.writeFileSync(SEEN_FILE, JSON.stringify(seen)); } catch (e) {  }
  console.log(spirit.requireScript('spirit/time/script.js').utc(now) + ' ' + (said.length ? said.join(', ') : 'checked, unchanged since ' + (status.lastCopy || 'never')));
}

function tell(state, text) {
  spirit.eventStream.publish({ job: { state: state, text: text, lastCheck: status.lastCheck, lastCopy: status.lastCopy, lastError: status.lastError } });
}
const TREE_WAIT_MS = 60 * 1000;
function treeReady() {
  if (tree.ready()) return Promise.resolve();
  return new Promise(function (resolve, reject) {
    let off = null;
    const timer = setTimeout(function () { if (typeof off === 'function') off(); reject(new Error('the node\'s tree never reached this run')); }, TREE_WAIT_MS);
    off = tree.watch(function () {
      if (!tree.ready()) return;
      clearTimeout(timer);
      if (typeof off === 'function') off();
      resolve();
    });
    if (tree.ready()) { clearTimeout(timer); if (typeof off === 'function') off(); resolve(); }
  });
}
function copyOnce() {
  tell('running', 'copying');
  return treeReady().then(run).then(function () {
    tell(status.lastError ? 'failed' : 'done', status.lastError ? status.lastError : 'checked ' + spirit.requireScript('spirit/time/script.js').utc(status.lastCheck) + ', last copy ' + (status.lastCopy ? spirit.requireScript('spirit/time/script.js').utc(status.lastCopy) : 'never'));
  }, function (e) {
    status.lastError = 'the run broke: ' + ((e && e.message) || e);
    console.log(spirit.requireScript('spirit/time/script.js').utc(Date.now()) + ' ' + status.lastError);
    tell('failed', status.lastError);
  }).then(function () { setTimeout(function () { process.exit(0); }, 1000); });
}

appServer.serve({
  run: {
    handler: function () { setImmediate(copyOnce); return { started: true }; },
  },
});
