'use strict';

// spirit/run/spirit/app/backup/cgi/test/script.js
// THE BACKUP COPIES THE NODE'S STATE, ONE COPY PER CALL OF ITS VERB run (goal/G43.23, item 5; goal/G49.31, box v9; spec: ./script.md).
// The box of G43.23: "backup copies nothing: it copies only its own state folder and reads a config path that does not exist". The
// box of G49.31: "we abandon the one-shot app type. it becomes a normal cgi type app, where a special verb \"run\" has the above
// negotiated features": run answers started at once, the copy goes on, and what it did is told on the app's job; a run asked while
// one runs is refused. The real cgi/script.js of this tree, on a scratch node with backup switched on, its state planted before the
// node starts: another process's state, a row in node.db, a database of the desk's own, and a config.json naming a spiritHome under
// this suite's temp folder. Each run is asked as the owner asks it, spirit.app.backup.run on the node; its outcome is read on the
// node's job of the app, spirit.job.get. No watch, no quietMs, no status.get: the box removes them.

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
// ITS TEMP FOLDER FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process its temp
// folder, made empty when asked; nothing else builds a temp path"): the backup's home, under this suite's route, removed after.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/app/backup/cgi/test/script';
const APP = 'spirit.app.backup';

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function filesUnder(dir) {
  const out = [];
  (function walk(d) {
    let es = [];
    try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    es.forEach(function (e) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.isFile()) out.push(p); });
  })(dir);
  return out;
}
function readText(f) { try { return fs.readFileSync(f, 'utf8'); } catch (e) { return ''; } }
// The planted row, read out of a database file through SQLite; '' when it is no database or holds no such row.
function dbMark(file) {
  const { DatabaseSync } = require('node:sqlite');
  let db = null;
  try { db = new DatabaseSync(file, { readOnly: true }); const r = db.prepare('SELECT v FROM mark').get(); return r ? String(r.v) : ''; }
  catch (e) { return ''; } finally { try { if (db) db.close(); } catch (e) { /* closed */ } }
}
function plantDb(file, mark) {
  const { DatabaseSync } = require('node:sqlite');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = DELETE'); db.exec('CREATE TABLE IF NOT EXISTS mark (v TEXT)'); db.prepare('INSERT INTO mark (v) VALUES (?)').run(mark); db.close();
}

// What the world made, for the tests after it. One test.run per test (goal/G47.2).
const W = { node: null, home: tempFolder(ROUTE + '/home'), lines: [] };
const DESK_MARK = 'desk state ' + process.pid + ' ' + Date.now();
// The same length, other text: a change the size alone does not show, only the hash.
const DESK_MARK2 = DESK_MARK.replace(/^desk/, 'DESK');
const NODE_MARK = 'node.db row ' + process.pid + ' ' + Date.now();
const DB_MARK = 'desk db row ' + process.pid + ' ' + Date.now();
const MARKER = 'app/desk/data/marker.json';
const DESK_DB = 'app/desk/data/marks.db';
test.after(async function () {
  if (W.node) { try { await W.node.release(); } catch (e) { /* freed when this process ends */ } }
  try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ }
});

function post(call, args) {
  return fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args }) })
    .then(function (r) { return r.text().then(function (t) { let b = null; try { b = JSON.parse(t); } catch (e) { b = null; } return { status: r.status, body: b }; }); },
      function () { return { status: 0, body: null }; });
}
// THE JOB AS THE NODE'S STREAM CARRIES IT, data and app included (goal/G49.52: job get no longer gives them; goal/G49.55: spirit/testicle/jobStream).
function theJob() { return SPIRIT.requireScript('spirit/testicle/jobStream/script.js').jobOf(W.node.base, APP, { ms: 800 }); }
// The lines its process printed, on its job's log (its Jobs console), the job's own "job created" left out.
function printed(job) { return ((job && job.log) || []).map(function (l) { return String(l.message || ''); }).filter(function (m) { return /^\d{4}-\d\d-\d\dT/.test(m); }); }
// ONE RUN TO ITS END: asked until it is started (a run before it may still be leaving), then waited for until its line is on the job
// and the job says done or failed. Answers { answer, refusedBefore, line, job } or null.
async function runToEnd() {
  if (!W.node || !W.node.up) return null;
  const before = printed(await theJob()).length;
  let r = null; let refused = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 20000) {
    r = await post(APP + '.run', {});
    if (r.status === 200) break;
    refused += 1;
    await sleep(200);
  }
  if (!r || r.status !== 200) return { answer: r, refusedBefore: refused, line: '', job: null };
  W.answer = r;
  // At once, while it copies: a second run.
  const second = await post(APP + '.run', {});
  let job = null;
  while (Date.now() - t0 < 40000) {
    job = await theJob();
    const app = job && job.app && job.app.job;
    if (printed(job).length > before && app && (app.state === 'done' || app.state === 'failed')) break;
    await sleep(200);
  }
  const lines = printed(job).slice(before);
  return { answer: r, second: second, refusedBefore: refused, lines: lines, line: lines[0] || '', job: job };
}
const backups = function () { return filesUnder(path.join(W.home, 'backups')); };
const copyOf = function (rel) { return backups().filter(function (f) { return f.split(path.sep).join('/').endsWith('/spirit/state/' + rel); })[0] || ''; };

test.run('a scratch node with backup on, its spirit/state/ holding node.db with its row, desk/data/marker.json, a desk database and config.json naming a spiritHome', 0.2, async function () {
  W.node = await H.scratchNode({ servers: [APP], before: function (run) {
    const state = path.join(run, 'spirit', 'state');
    fs.mkdirSync(path.join(state, 'app', 'desk', 'data'), { recursive: true });
    fs.writeFileSync(path.join(state, ...MARKER.split('/')), JSON.stringify({ mark: DESK_MARK }));
    plantDb(path.join(state, 'node.db'), NODE_MARK);
    plantDb(path.join(state, ...DESK_DB.split('/')), DB_MARK);
    let cfg = {};
    try { cfg = JSON.parse(readText(path.join(state, 'config.json'))) || {}; } catch (e) { cfg = {}; }
    cfg.spiritHome = W.home;
    fs.writeFileSync(path.join(state, 'config.json'), JSON.stringify(cfg, null, 2));
  } });
  if (!W.node || !W.node.up) return false;
  W.state = path.join(W.node.run, 'spirit', 'state');
  return (dbMark(path.join(W.state, 'node.db')) === NODE_MARK && readText(path.join(W.state, ...MARKER.split('/'))).indexOf(DESK_MARK) !== -1 &&
    dbMark(path.join(W.state, ...DESK_DB.split('/'))) === DB_MARK) || false;
}, test.limit.long, { why: 'it starts a scratch node with backup on' });

test.run('a call of run answers started at once', 0.2, async function () {
  W.r1 = await runToEnd();
  return (!!W.r1 && !!W.r1.answer && W.r1.answer.status === 200 && JSON.stringify(W.r1.answer.body) === '{"started":true}') || false;
}, test.limit.slow, { why: 'it runs a backup on the scratch node and waits for its end' });
// "run blocks(refuses) itself while it is active"
test.run('a run asked while one runs is refused, already-running', 0.2, function () {
  const s = W.r1 && W.r1.second;
  return (!!s && s.status !== 200 && !!s.body && s.body.code === 'already-running') || false;
}, test.limit.quick);
// "every run prints one line, here, in its Jobs console"
test.run('the run prints one line, on its job\'s console, that it wrote or checked', 0.2, function () {
  return (!!W.r1 && W.r1.lines.length === 1 && / (wrote |checked)/.test(W.r1.line)) || false;
}, test.limit.quick);
// "what the run did goes out on the app's job ... its lastCheck, lastCopy and lastError beside the job's state and text"
test.run('what the run did is on the app\'s job: done, its lastCheck, its lastCopy, no lastError', 0.2, function () {
  const j = W.r1 && W.r1.job && W.r1.job.app && W.r1.job.app.job;
  return (!!j && j.state === 'done' && !!j.lastCheck && !isNaN(Date.parse(j.lastCheck)) && !!j.lastCopy && j.lastError === '') || false;
}, test.limit.quick);

// The box of G43.23: "it copies only its own state folder"
test.run('another process\'s state, spirit/state/app/desk/data/marker.json, is copied', 0.2, function () {
  return readText(copyOf(MARKER)).indexOf(DESK_MARK) !== -1 || false;
}, test.limit.quick);
// "a database goes through SQLite's own backup, never as a plain file"
test.run('the node\'s node.db is copied, its row in the copy', 0.2, function () {
  return dbMark(copyOf('node.db')) === NODE_MARK || false;
}, test.limit.quick);
// "NEVER A KEY (Andy: \"don't include my private key in the backup\")"
test.run('the node\'s identity.json is not copied, while the rest of its state is', 0.2, function () {
  const all = backups();
  return (fs.existsSync(path.join(W.state || '', 'identity.json')) && !!copyOf(MARKER) &&
    !all.some(function (f) { return path.basename(f) === 'identity.json'; })) || false;
}, test.limit.quick);
// The box of G43.23: "reads a config path that does not exist"
test.run('the backup lands under the spiritHome of spirit/state/config.json, nothing under the fallback home', 0.2, function () {
  // The node's folder in the backup, named by its public key (<12 hex of sha256(publicKey)>), as node.json there says it.
  const nodeJson = backups().filter(function (f) { return path.basename(f) === 'node.json' && path.basename(path.dirname(path.dirname(f))) === 'backups'; })[0] || '';
  let key = '';
  try { key = String(JSON.parse(readText(nodeJson)).publicKey || ''); } catch (e) { key = ''; }
  if (!key) return false;
  const tag = crypto.createHash('sha256').update(key).digest('hex').slice(0, 12);
  return (path.basename(path.dirname(nodeJson)) === tag && !fs.existsSync(path.join(os.homedir(), '.SpiritOS', 'backups', tag))) || false;
}, test.limit.quick);

// "each call of its verb run makes one copy: it answers started at once, copies, prints its one line, tells the app's job, and exits"
test.run('once a run has told its job, its process is gone: the next run is started, not refused for long', 0.2, async function () {
  if (!W.r1) return false;
  W.times = {};
  backups().forEach(function (f) { W.times[f] = fs.statSync(f).mtimeMs; });
  W.r2 = await runToEnd();
  return (!!W.r2 && !!W.r2.answer && W.r2.answer.status === 200) || false;
}, test.limit.slow, { why: 'it runs a second backup on the scratch node and waits for its end' });
// "ONE copy of each file (O8). A run compares first (size, then hash); unchanged copies nothing but still says it checked."
test.run('a run with nothing changed copies nothing, and its line says it checked', 0.2, function () {
  if (!W.r2 || !W.times || !(copyOf(MARKER) in W.times)) return false;
  const same = Object.keys(W.times).every(function (f) { try { return fs.statSync(f).mtimeMs === W.times[f]; } catch (e) { return false; } });
  return (same && W.r2.lines.length === 1 && / checked/.test(W.r2.line) && W.r2.line.indexOf(' wrote ') === -1) || false;
}, test.limit.quick);
test.run('a file changed to the same size is copied by the next run, the hash telling it', 0.2, async function () {
  if (!W.state || !copyOf(MARKER)) return false;
  const src = path.join(W.state, ...MARKER.split('/'));
  const text = JSON.stringify({ mark: DESK_MARK2 });
  if (text.length !== readText(src).length) return false;
  fs.writeFileSync(src, text);
  W.r3 = await runToEnd();
  return (!!W.r3 && readText(copyOf(MARKER)).indexOf(DESK_MARK2) !== -1 && W.r3.line.indexOf(copyOf(MARKER)) !== -1) || false;
}, test.limit.slow, { why: 'it runs a third backup on the scratch node and waits for its end' });
// "a new copy that does not open never replaces the last good one"
test.run('a database whose new copy does not open never replaces the last good copy, and the run says it kept it', 0.2, async function () {
  if (!W.state || dbMark(copyOf(DESK_DB)) !== DB_MARK) return false;
  fs.writeFileSync(path.join(W.state, ...DESK_DB.split('/')), 'this is no database ' + Date.now());
  W.r4 = await runToEnd();
  const j = W.r4 && W.r4.job && W.r4.job.app && W.r4.job.app.job;
  return (!!W.r4 && dbMark(copyOf(DESK_DB)) === DB_MARK && W.r4.line.indexOf('kept ' + copyOf(DESK_DB)) !== -1 && !!j && j.state === 'failed' && j.lastError.indexOf('kept ') !== -1) || false;
}, test.limit.slow, { why: 'it runs a fourth backup on the scratch node and waits for its end' });
