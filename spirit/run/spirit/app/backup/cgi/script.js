'use strict';
require('../../../script.js');

// spirit/run/spirit/app/backup/cgi/script.js
// THE BACKUP, A CGI APP (goal/G49.31, box v9; Andy: "we abandon the one-shot app type. it becomes a normal cgi type app, where a
// special verb \"run\" has the above negotiated features"), first desk/G1.7's backup server.
//
//   Andy, on G1.7: "how can i trust the copy mechanist when i cant see it
//   working", then "copies follow changes only; closes no longer matter",
//   and "agreed on the short hash".
//
// WHAT IT DOES:
//   - it copies the node's state, spirit/state/ (SOURCE below: the node
//     hands --state as spirit/state/backup/data/, goal/G43.10), every
//     process's state and the node's node.db with it (desk/G1, O2;
//     goal/G43.23, the box's item 5). Its own folder, spirit/state/backup/,
//     is left out; so are a nested spirit/state/ and every
//     identity.json. The node's name and public key are handed over as
//     --node (job.js nodeArgOf); this process never opens identity.json,
//     which holds the private keys.
//   - the copy lands in <spiritHome>/backups/<12 hex of sha256(publicKey)>/
//     spirit/state/, with node.json naming the node. spiritHome is
//     spirit/state/config.json's, else <home>/.SpiritOS.
//   - each call of its verb run makes one copy: it answers started at once,
//     copies, prints its one line, tells the app's job, and exits
//     (goal/G49.31: no watch, no quietMs; a schedule comes later). Its own
//     folder is never copied.
//   - ONE copy of each file (O8). A run compares first (size, then hash);
//     unchanged copies nothing but still says it checked.
//   - a database goes through SQLite's own backup, never as a plain file,
//     and a new copy that does not open never replaces the last good one.
//   - every run prints one line, here, in its Jobs console: what it wrote,
//     with full paths and sizes (Andy: "any export can report the location
//     of the exported file", "in jobs if it is a server").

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

// With --state spirit/state/app/backup/data/ (its folder by spirit.statePath, goal/G49.17), OWN is app/backup, its own
// folder within SOURCE, and SOURCE is spirit/state/, the node's state, three folders above data/.
const SOURCE = path.dirname(path.dirname(path.dirname(STATE)));
const OWN = path.relative(SOURCE, path.dirname(STATE)).split(path.sep).join('/');
fs.mkdirSync(STATE, { recursive: true });

function spiritHome() {
  const cfg = parsed(readText(path.join(SOURCE, 'config.json')), {}) || {};
  return cfg.spiritHome ? String(cfg.spiritHome) : path.join(os.homedir(), '.SpiritOS');
}
function readText(file) { try { return fs.readFileSync(file, 'utf8'); } catch (e) { return ''; } }
const TAG = crypto.createHash('sha256').update(String(NODE.publicKey)).digest('hex').slice(0, 12);

// What each source looked like when it was last copied: size and hash,
// kept in its own state so a restart does not copy everything again.
const SEEN_FILE = path.join(STATE, 'seen.json');
let seen = parsed(readText(SEEN_FILE), {}) || {};
const status = { lastCheck: 0, lastCopy: Number(seen['.lastCopy']) || 0, lastError: '' };

// A database's companions are part of it: its -wal holds rows not yet in
// the file, so it counts in the hash; none of them is copied on its own.
const COMPANION = /-(wal|shm|journal)$/;
function isDb(name) { return /\.(db|sqlite|sqlite3)$/i.test(name); }

// THE NODE'S STATE FROM ITS ONE TREE, NO FOLDER WALK OF ITS OWN (goal/G49.2; Andy: "go on the five!", "the shared dataset
// needs to be complete, period.", "it would be weird to deny a node process like backup knowledge of all files"): the files
// under SOURCE as spirit/fs/dataset/script.js holds them, relative to SOURCE.
const tree = spirit.requireScript('spirit/fs/dataset/script.js');
// SOURCE relative to the run folder, as the tree's paths are: spirit/state.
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
    // NEVER A KEY (Andy: "don't include my private key in the backup"). A face keeps its own node identity in a spirit/state/
    // of its own inside its state folder (slim/G1.4, goal/G43.8): nothing under such a folder is taken, and no identity.json
    // is copied wherever it is.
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
// Through SQLite, so rows still in the -wal are in the copy and a write in
// flight never tears it; then made one self-contained file, and opened to
// prove it opens before it replaces the last good copy.
async function copyDb(src, dest) {
  const part = dest + '.part';
  try { fs.rmSync(part, { force: true }); } catch (e) { /* none */ }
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
  // The copy keeps the state folder's own layout under the backup's folder.
  const stateCopy = path.join(dest, 'spirit/state');
  for (const rel of sourceFiles()) {
    const src = path.join(SOURCE, rel);
    const to = path.join(stateCopy, ...rel.split('/'));
    const print = fingerprint(src);
    // A missing destination is a change (Andy, O5), so a new home copies all.
    if (seen[rel] === print && fs.existsSync(to)) continue;
    try {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      if (isDb(rel)) await copyDb(src, to);
      else copyPlain(src, to);
      seen[rel] = print;
      said.push('wrote ' + to + ' ' + fs.statSync(to).size);
    } catch (e) {
      try { fs.rmSync(to + '.part', { force: true }); } catch (e2) { /* none */ }
      const what = 'kept ' + to + ': new copy did not open';
      said.push(what);
      errors.push(what + ' (' + ((e && e.message) || e) + ')');
    }
  }
  status.lastCheck = now;
  if (said.some(function (s) { return s.indexOf('wrote ') === 0; })) { status.lastCopy = now; seen['.lastCopy'] = now; }
  status.lastError = errors.join('; ');
  try { fs.writeFileSync(SEEN_FILE, JSON.stringify(seen)); } catch (e) { /* the next run copies again */ }
  console.log(spirit.requireScript('spirit/time/script.js').utc(now) + ' ' + (said.length ? said.join(', ') : 'checked, unchanged since ' + (status.lastCopy || 'never')));
}

// ONE CALL OF run, ONE COPY (goal/G49.31, box v9): run answers started at once and the copy goes on in this process, which let go of
// the app's pipe once it answered (spirit/server/app/script.js); a run asked meanwhile is refused by the node, already-running. What
// the run did goes out on the app's job as it goes and at its end (its lastCheck, lastCopy and lastError beside the job's state and
// text), which the desk's backup line reads; then the process exits.
function tell(state, text) {
  spirit.eventStream.publish({ job: { state: state, text: text, lastCheck: status.lastCheck, lastCopy: status.lastCopy, lastError: status.lastError } });
}
// THE NODE'S TREE FIRST (wsl's find on db7bd15fa: a run read tree.files() before the tree had reached this process, so it copied
// nothing): a cgi process is new at every call, and its tree comes on the node's stream; the run waits for it, a minute at most.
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
  // Its last word is a post to the node, sent as it was told: a moment for it to leave before the process ends.
  }).then(function () { setTimeout(function () { process.exit(0); }, 1000); });
}

appServer.serve({
  run: {
    handler: function () { setImmediate(copyOnce); return { started: true }; },
  },
// No peer user: backup is the owner's housekeeping (apiAuth/G1.10).
});
