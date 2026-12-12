'use strict';
require('../../../script.js');
const spiritTime = spirit.requireScript('spirit/time/script.js');


const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFile, execFileSync } = require('child_process');
const EventEmitter = require('events');
const { DatabaseSync } = require('node:sqlite');
const appServer = spirit.requireScript('spirit/server/app/script.js');
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const suiteJob = spirit.requireScript('spirit/app/testicle/job/run/script.js');
const classifyJob = spirit.requireScript('spirit/app/testicle/job/classify/script.js');
const turn = spirit.requireScript('spirit/app/testicle/turn/script.js').open();
function kidOf(h) {
  const k = new EventEmitter();
  k.pid = h.pid;
  k.exitCode = null;
  k.signalCode = null;
  k.connected = !!h.pid;
  k.stdin = { end: function () { h.closeInput(); } };
  k.send = function (m) { h.send(m); };
  k.kill = function () { h.kill(); };
  h.done.then(function (d) { k.exitCode = d.exitCode; k.connected = false; k.emit('exit', d.exitCode); });
  k.handle = h;
  return k;
}
const { VENDORED_FOLDERS } = spirit.requireScript('spirit/fs/fileSystem/script.js');
const { createProbabilityBucket } = spirit.requireScript('spirit/listLimiter/script.js');
const { probabilityStringObjectMatch } = spirit.requireScript('spirit/search/object/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
const SEARCH_ROOM = limits.ANSWER_MAX - Buffer.byteLength(JSON.stringify({ items: [], more: false }), 'utf8');

const argv = process.argv;
function arg(name) { const at = argv.indexOf(name); return at !== -1 ? argv[at + 1] : ''; }

const STATE = arg('--state');
if (!STATE) {
  console.error('testicle: no --state; the node that starts this names its state folder');
  process.exit(2);
}
fs.mkdirSync(STATE, { recursive: true });
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const TEST_MODULE = path.join(RUN, 'spirit/testicle/testModule/script.js');

const db = new DatabaseSync(path.join(STATE, 'testicle.db'));
db.exec('PRAGMA busy_timeout = 5000');
db.exec('CREATE TABLE IF NOT EXISTS script (name TEXT PRIMARY KEY, hash TEXT NOT NULL DEFAULT \'\', deleted INTEGER NOT NULL DEFAULT 0, changed INTEGER NOT NULL, ' +
  'reClassify INTEGER NOT NULL DEFAULT 1, browserOnly INTEGER NOT NULL DEFAULT 0, nodeOnly INTEGER NOT NULL DEFAULT 0)');
db.exec('CREATE TABLE IF NOT EXISTS suite (script TEXT NOT NULL, suite TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, ' +
  'hash TEXT NOT NULL DEFAULT \'\', outcome TEXT NOT NULL DEFAULT \'\', changed INTEGER NOT NULL, PRIMARY KEY (script, suite))');
if (!db.prepare('PRAGMA table_info(suite)').all().some(function (c) { return c.name === 'reason'; })) db.exec("ALTER TABLE suite ADD COLUMN reason TEXT NOT NULL DEFAULT ''");
if (!db.prepare('PRAGMA table_info(suite)').all().some(function (c) { return c.name === 'ms'; })) db.exec('ALTER TABLE suite ADD COLUMN ms INTEGER NOT NULL DEFAULT 0');
const dependency = spirit.requireScript('spirit/app/testicle/dependency/script.js').open(db);
const exposed = spirit.requireScript('spirit/app/testicle/exposed/script.js').open(db);
const Q = {
  script: db.prepare('SELECT * FROM script WHERE name = ?'),
  allScripts: db.prepare('SELECT * FROM script WHERE deleted = 0 ORDER BY name'),
  putScript: db.prepare('INSERT INTO script (name, hash, deleted, changed, reClassify) VALUES (?, ?, 0, ?, 1) ON CONFLICT(name) DO UPDATE SET ' +
    'reClassify = CASE WHEN script.hash <> excluded.hash THEN 1 ELSE script.reClassify END, hash = excluded.hash, deleted = 0, changed = excluded.changed'),
  goneScript: db.prepare('INSERT INTO script (name, hash, deleted, changed) VALUES (?, \'\', 1, ?) ON CONFLICT(name) DO UPDATE SET deleted = 1, changed = excluded.changed'),
  putSuite: db.prepare('INSERT INTO suite (script, suite, test, deleted, hash, outcome, changed) VALUES (?, ?, 1, 0, ?, \'\', ?) ' +
    'ON CONFLICT(script, suite) DO UPDATE SET test = 1, deleted = 0, hash = excluded.hash, changed = excluded.changed'),
  goneSuitesOfScript: db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE script = ? AND deleted = 0'),
  goneRowsOfSuite: db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE suite = ? AND deleted = 0'),
  suitesOfScript: db.prepare('SELECT * FROM suite WHERE script = ? ORDER BY suite'),
  redRows: db.prepare("SELECT script, suite FROM suite WHERE deleted = 0 AND test = 0 AND outcome = 'red'"),
  everySuite: db.prepare("SELECT suite, MAX(test) AS test, MIN(deleted) AS deleted, MAX(changed) AS changed, CASE WHEN SUM(outcome = 'red') > 0 THEN 'red' WHEN SUM(outcome = 'green') = COUNT(*) THEN 'green' ELSE '' END AS outcome FROM suite GROUP BY suite ORDER BY suite"),
  rowsOfSuite: db.prepare('SELECT * FROM suite WHERE suite = ?'),
  suiteRow: db.prepare('SELECT * FROM suite WHERE script = ? AND suite = ?'),
};

db.exec('CREATE TABLE IF NOT EXISTS testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, ' +
  'current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT \'\', ' +
  'severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT \'\')');
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'testHash'; })) db.exec("ALTER TABLE testicle ADD COLUMN testHash TEXT NOT NULL DEFAULT ''");
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'heldBy'; })) db.exec("ALTER TABLE testicle ADD COLUMN heldBy TEXT NOT NULL DEFAULT ''");
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'heldSince'; })) db.exec('ALTER TABLE testicle ADD COLUMN heldSince INTEGER NOT NULL DEFAULT 0');
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'ms'; })) db.exec('ALTER TABLE testicle ADD COLUMN ms INTEGER NOT NULL DEFAULT 0');
if (!db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === 'limitMs'; })) db.exec('ALTER TABLE testicle ADD COLUMN limitMs INTEGER NOT NULL DEFAULT 0');
const HOLD_MS = 60 * 60000;
db.exec('CREATE INDEX IF NOT EXISTS testicle_current ON testicle (verified, severity DESC, tested DESC) WHERE current = 1');
db.exec('CREATE INDEX IF NOT EXISTS testicle_key ON testicle (script, suite, test, id)');
function isCognitive(suite) { return spirit.requireScript('spirit/type/object/cognitiveJob/script.js').isPlace(suite); }
const NOT_COGNITIVE = "NOT (suite LIKE '%.json' AND '/' || rtrim(suite, replace(suite, '/', '')) LIKE '%/cognitive/job/')";
const T = {
  current: db.prepare('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ? AND current = 1'),
  add: db.prepare('INSERT INTO testicle (script, suite, test, current, verified, tested, judged, severity, suiteHash, testHash, ms, limitMs) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)'),
  tested: db.prepare('UPDATE testicle SET tested = ?, judged = ?, severity = ?, suiteHash = ?, testHash = ?, ms = ? WHERE id = ?'),
  limitSet: db.prepare('UPDATE testicle SET limitMs = ? WHERE id = ?'),
  timed: db.prepare('SELECT script, test, ms, limitMs FROM testicle WHERE suite = ? AND current = 1 AND (ms > 0 OR limitMs > 0)'),
  retire: db.prepare('UPDATE testicle SET current = 0 WHERE id = ?'),
  currents: db.prepare('SELECT * FROM testicle WHERE current = 1 ORDER BY verified, severity DESC, tested DESC'),
  reds: db.prepare('SELECT * FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' ORDER BY severity DESC, tested DESC'),
  row: db.prepare('SELECT * FROM testicle WHERE id = ?'),
  hold: db.prepare('UPDATE testicle SET heldBy = ?, heldSince = ? WHERE id = ?'),
  history: db.prepare('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ? ORDER BY id DESC'),
  ofSuite: db.prepare('SELECT * FROM testicle WHERE script = ? AND suite = ? AND current = 1'),
  titlesOf: db.prepare('SELECT test, MAX(tested) AS last FROM testicle WHERE script = ? AND suite = ? GROUP BY test'),
  rowsOf: db.prepare('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ?'),
  erase: db.prepare('DELETE FROM testicle WHERE script = ? AND suite = ? AND test = ?'),
  titlesElsewhere: db.prepare('SELECT script, test, MAX(tested) AS last FROM testicle WHERE suite = ? AND script <> ? GROUP BY script, test'),
  titleInSuite: db.prepare('SELECT 1 AS there FROM testicle WHERE suite = ? AND test = ? LIMIT 1'),
  ofTitle: db.prepare('SELECT * FROM testicle WHERE suite = ? AND test = ?'),
  retitle: db.prepare('UPDATE testicle SET test = ? WHERE suite = ? AND test = ?'),
};
function titleProblem(v) { try { spirit.requireScript('spirit/type/string/description/script.js').isValid(v); return ''; } catch (e) { return (e && e.message) || 'not a valid title'; } }
const judgeSuite = db.prepare('UPDATE suite SET test = 0, outcome = ?, changed = ?, reason = \'\' WHERE script = ? AND suite = ?');
const setReason = db.prepare('UPDATE suite SET reason = ? WHERE script = ? AND suite = ?');
const setMs = db.prepare('UPDATE suite SET ms = ? WHERE script = ? AND suite = ?');
function dropStale() { dependency.named().forEach(function (name) { let on = false; try { on = fs.statSync(path.join(RUN, name)).isFile(); } catch (e) { on = false; } if (!on) dependency.gone(name); }); }
function requiresOf(script, sent) {
  let list = null;
  try { list = typeof sent === 'string' ? JSON.parse(sent) : null; } catch (e) { list = null; }
  if (!Array.isArray(list)) return [];
  const out = [];
  list.forEach(function (p) {
    const r = posix(String(p || '')).replace(/^\.?\//, '');
    if (!/\.js$/.test(r) || r === script || r.indexOf('..') !== -1 || isSuite(r) || out.indexOf(r) !== -1) return;
    out.push(r);
  });
  return out;
}
function statusOf(test, outcome) { return test ? 'needs running' : outcome === 'red' ? 'still red' : outcome === 'green' ? 'green' : 'needs running'; }
function testServed(r) {
  return { key: r.script + '|' + r.suite + '|' + r.test + '|' + Number(r.id), id: Number(r.id), script: r.script, suite: r.suite, test: r.test, current: !!r.current,
    verified: !!r.verified, tested: Number(r.tested), judged: r.judged, suiteHash: String(r.suiteHash || ''), severity: Number(r.severity), ms: Number(r.ms) || 0, limitMs: Number(r.limitMs) || 0 };
}

function posix(p) { return String(p).split(path.sep).join('/'); }
function hashOf(rel) { try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(RUN, rel))).digest('hex'); } catch (e) { return ''; } }
function there(rel) { if (!inScope(posix(rel))) return false; try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
function ignored(full) {
  const rel = posix(path.relative(RUN, path.resolve(full)));
  if (!rel || rel.indexOf('..') === 0) return false;
  return rel.split('/').some(function (part) { return part === 'state' || part === 'app-state' || part === '.git'; }) || VENDORED_FOLDERS.holds(path.join(RUN, rel)) || !onTheWay(rel);
}
const KIND = spirit.requireScript('spirit/type/string/file/script/testicle/script.js');
function isSuite(rel) { return KIND.ownTest(rel); }
function ownTestOf(file) { return path.posix.join(path.posix.dirname(file), 'test', path.posix.basename(file)); }
function fileOfOwnTest(suite) { return path.posix.join(path.posix.dirname(path.posix.dirname(suite)), path.posix.basename(suite)); }

const QUIET_MS = 1000;
const JOB_LIMIT_MS = 10 * 60 * 1000;
const GENERAL_SCRIPT_LIMIT_MS = 60 * 1000;
const DEBUG_LIMIT_MS = 10000;
function jobLimitMs() { return DEBUG ? DEBUG_LIMIT_MS : JOB_LIMIT_MS; }
function generalLimitMs() { return DEBUG ? DEBUG_LIMIT_MS : GENERAL_SCRIPT_LIMIT_MS; }
function armLimit(j, ms) {
  if (j.timer) clearTimeout(j.timer);
  j.limitMs = ms || (j.batch ? generalLimitMs() : jobLimitMs());
  j.timer = setTimeout(function () { j.timedOut = true; killJob(j); }, j.limitMs);
}
const flaggedRows = db.prepare('SELECT script, suite, outcome, ms FROM suite WHERE test = 1 AND deleted = 0');
let job = null;
const front = [];
let quiet = null;
const RUNNER = /^spirit\/testicle\/run\/(none|node|browser)\/script\.js$/;
function isGeneral(suite) { return /-(child|sibling)-/.test(path.posix.basename(suite)) || RUNNER.test(String(suite)); }
function runnerRank(suite) { const m = RUNNER.exec(String(suite)); return m ? ['none', 'node', 'browser'].indexOf(m[1]) : 0; }
const PREFS_FILE = path.join(STATE, 'preferences.json');
const PREFS_DEFAULT = { interactive: true, scriptJson: false, labsHeld: false };
function readPrefs() {
  try {
    const p = JSON.parse(fs.readFileSync(PREFS_FILE, 'utf8'));
    return { interactive: typeof (p && p.interactive) === 'boolean' ? p.interactive : PREFS_DEFAULT.interactive, scriptJson: typeof (p && p.scriptJson) === 'boolean' ? p.scriptJson : PREFS_DEFAULT.scriptJson, labsHeld: false };
  } catch (e) { return Object.assign({}, PREFS_DEFAULT); }
}
let prefs = readPrefs();
const RUNLIMIT_FILE = path.join(STATE, 'runLimit.json');
function readRunLimit() {
  try { const n = Number(JSON.parse(fs.readFileSync(RUNLIMIT_FILE, 'utf8')).runLimit); return Number.isInteger(n) && n >= 0 ? n : 0; } catch (e) { return 0; }
}
let runLimit = readRunLimit();
let runStarted = 0;
let runAlarm = '';
let runAlarmTimer = null;
function alarmSay(text) {
  if (text === runAlarm) return;
  runAlarm = text;
  appServer.publish({ testicle: { alarm: runAlarm } });
}
function wholeRunStarts() {
  runStarted = Date.now();
  clearTimeout(runAlarmTimer);
  alarmSay('');
  if (runLimit > 0) runAlarmTimer = setTimeout(function () { alarmSay('running everything took ' + (Date.now() - runStarted) + ' ms and runs on, past its limit ' + runLimit); }, runLimit);
}
function wholeRunEnds() {
  clearTimeout(runAlarmTimer);
  const took = Date.now() - runStarted;
  alarmSay(runLimit > 0 && took > runLimit ? 'running everything took ' + took + ' ms, past its limit ' + runLimit : '');
}
function runLimitGet() { return { runLimit: runLimit }; }
function runLimitSet(a) {
  runLimit = Math.floor(Number(a.runLimit)) || 0;
  fs.writeFileSync(RUNLIMIT_FILE, JSON.stringify({ runLimit: runLimit }) + '\n');
  appServer.publish({ testicle: { runLimit: runLimit } });
  return { runLimit: runLimit };
}
const DEBUG_SCOPE = 'spirit/app/testicle/';
const DEBUG = (function () { try { return JSON.parse(fs.readFileSync(PREFS_FILE, 'utf8')).debug === true; } catch (e) { return false; } }());
function inScope(rel) { return !DEBUG || rel === CLASSIFY || String(rel).indexOf(DEBUG_SCOPE) === 0; }
function ownSuite(suite) {
  const s = String(suite || '');
  return DEBUG && s.indexOf(DEBUG_SCOPE) === 0 && s.indexOf(DEBUG_SCOPE + 'temp/') !== 0 && KIND.underTest(s);
}
function onTheWay(rel) {
  return !DEBUG || !rel || DEBUG_SCOPE.indexOf(rel + '/') === 0 || String(rel).indexOf(DEBUG_SCOPE) === 0 || rel === CLASSIFY || CLASSIFY.indexOf(rel + '/') === 0;
}
if (DEBUG) console.error('testicle: debug mode, its scope ' + DEBUG_SCOPE);
const WHOLE_RUNNERS = ['spirit/testicle/run/none/script.js', 'spirit/testicle/run/node/script.js', 'spirit/testicle/run/browser/script.js'].map(function (p) { return (DEBUG ? DEBUG_SCOPE + 'temp/' : '') + p; });
const wholeAt = Object.create(null);
function wholeOwed() {
  for (const r of WHOLE_RUNNERS) if (wholeAt[r] !== treeChangedAt && there(r)) return { whole: true, script: r, suite: r, title: '' };
  return null;
}
function soon() {
  if (quiet) clearTimeout(quiet);
  quiet = setTimeout(function () { quiet = null; nextJob(); }, QUIET_MS);
}
const CLASSIFY = (DEBUG ? DEBUG_SCOPE + 'temp/' : '') + 'spirit/testicle/scriptClassify/script.js';
const CLASSIFYABLE = 'it loads, so it can be classified';
const CLASSIFY_SEVERITY = 0.8;
const TOOL_DOWN = 3;
const CLASSIFY_RETRY_MS = 60000;
let classifyAfter = 0;
const toClassify = db.prepare('SELECT name, hash FROM script WHERE reClassify = 1 AND deleted = 0 ORDER BY name');
const setClass = db.prepare('UPDATE script SET browserOnly = ?, nodeOnly = ?, reClassify = ?, changed = ? WHERE name = ?');
const classified = db.prepare('UPDATE script SET reClassify = 0, changed = ? WHERE name = ? AND hash = ? AND reClassify = 1');
const reclassify = db.prepare('UPDATE script SET reClassify = 1, changed = ? WHERE name = ? AND deleted = 0');
const classifiedBy = db.prepare('SELECT DISTINCT script FROM testicle WHERE suite = ? AND current = 1 AND suiteHash <> ?');
function blocked(script) { const r = T.current.get(script, CLASSIFY, CLASSIFYABLE); return !!r && !r.verified; }
const dropRow = db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE script = ? AND suite = ? AND deleted = 0');
function fits(script, suite) {
  const kind = (/-(?:child|sibling)-(node|browser)\.js$/.exec(path.posix.basename(suite)) || /^spirit\/testicle\/run\/(node|browser)\/script\.js$/.exec(String(suite)) || [])[1];
  if (!kind) return true;
  const sr = Q.script.get(script);
  if (!sr) return true;
  return kind === 'node' ? !sr.browserOnly : !sr.nodeOnly;
}
function unfit(script, suite) {
  if (fits(script, suite)) return false;
  if (dropRow.run(Date.now(), script, suite).changes) {
    tell('suite', suiteServed(Q.suiteRow.get(script, suite)), 'deleted');
    T.ofSuite.all(script, suite).forEach(function (t) {
      T.retire.run(t.id);
      tell('testicle', testServed(T.row.get(t.id)), 'updated');
    });
    purgeGone();
  }
  return true;
}
function purgeGone() {
  db.exec('BEGIN');
  try {
    db.exec('DELETE FROM testicle WHERE EXISTS (SELECT 1 FROM suite s WHERE s.script = testicle.script AND s.suite = testicle.suite AND s.deleted = 1) OR EXISTS (SELECT 1 FROM script c WHERE c.name = testicle.script AND c.deleted = 1)');
    db.exec('DELETE FROM suite WHERE deleted = 1 OR EXISTS (SELECT 1 FROM script c WHERE c.name = suite.script AND c.deleted = 1)');
    db.prepare('SELECT name FROM script WHERE deleted = 1').all().forEach(function (r) { exposed.drop(r.name); });
    db.exec('DELETE FROM script WHERE deleted = 1');
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); logError('purgeGone', e); }
}
function purgeMissing() {
  const names = new Set();
  db.prepare('SELECT script, suite FROM testicle GROUP BY script, suite').all().forEach(function (r) { names.add(r.script); names.add(r.suite); });
  db.prepare('SELECT script, suite FROM suite').all().forEach(function (r) { names.add(r.script); if (r.suite) names.add(r.suite); });
  db.prepare('SELECT name FROM script').all().forEach(function (r) { names.add(r.name); });
  const gone = Array.from(names).filter(function (n) { if (VENDORED_FOLDERS.holds(path.join(RUN, n))) return true; try { return !fs.statSync(path.join(RUN, n)).isFile(); } catch (e) { return true; } });
  if (!gone.length) return;
  db.exec('BEGIN');
  try {
    gone.forEach(function (n) {
      db.prepare('DELETE FROM testicle WHERE script = ? OR suite = ?').run(n, n);
      db.prepare('DELETE FROM suite WHERE script = ? OR suite = ?').run(n, n);
      exposed.drop(n);
      db.prepare('DELETE FROM script WHERE name = ?').run(n);
    });
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); logError('purgeMissing', e); }
}
function pruneUnfit(script) { Q.suitesOfScript.all(script).forEach(function (r) { if (!r.deleted) unfit(script, r.suite); }); }
function chooseJob() {
  if (prefs.labsHeld) return null;
  if ((!prefs.interactive || front.length > 0) && there(CLASSIFY) && Date.now() >= classifyAfter) {
    const owed = toClassify.all().filter(function (r) { return there(r.name); });
    if (owed.length) {
      const hashes = Object.create(null);
      owed.forEach(function (r) { hashes[r.name] = r.hash; });
      return { classify: true, script: '', suite: CLASSIFY, title: '', scripts: owed.map(function (r) { return r.name; }), hashes: hashes };
    }
  }
  while (front.length) {
    const f = front.shift();
    if (f.resume) { const again = batchOf(f.suite); if (again) return again; continue; }
    if (there(f.script) && there(f.suite) && !ownSuite(f.suite) && !blocked(f.script) && !unfit(f.script, f.suite)) return f;
  }
  if (prefs.interactive) return null;
  const rows = flaggedRows.all().filter(function (r) { return r.suite !== CLASSIFY && !isCognitive(r.suite) && there(r.script) && there(r.suite) && !ownSuite(r.suite) && !blocked(r.script) && !unfit(r.script, r.suite); });
  const red = function (r) { return r.outcome === 'red' ? 1 : 0; };
  rows.sort(function (a, b) { return (isGeneral(b.suite) - isGeneral(a.suite)) || (runnerRank(a.suite) - runnerRank(b.suite)) || (red(b) - red(a)) || ((Number(a.ms) || 0) - (Number(b.ms) || 0)) || (a.suite < b.suite ? -1 : a.suite > b.suite ? 1 : 0) || (a.script < b.script ? -1 : a.script > b.script ? 1 : 0); });
  if (!rows.length) { const whole = wholeOwed(); if (!whole) startCognitive(); return whole; }
  if (isGeneral(rows[0].suite)) return batchOf(rows[0].suite);
  return { script: rows[0].script, suite: rows[0].suite, title: '' };
}
const cognitiveStarted = Object.create(null);
function startCognitive() {
  const newest = Object.create(null);
  flaggedRows.all().filter(function (r) { return isCognitive(r.suite) && there(r.script) && there(r.suite); }).forEach(function (r) {
    const row = Q.suiteRow.get(r.script, r.suite);
    newest[r.suite] = Math.max(newest[r.suite] || 0, Number(row && row.changed) || 0);
  });
  Object.keys(newest).forEach(function (suite) {
    if (cognitiveStarted[suite] >= newest[suite]) return;
    cognitiveStarted[suite] = Date.now();
    const app = path.posix.dirname(path.posix.dirname(path.posix.dirname(suite)));
    Promise.resolve(spirit.requireScript(app + '/script.js')).then(function (branch) { return branch.run({ script: '' }); }).then(null, function (e) { logError('starting the cognitive job ' + app, e); });
  });
}
function batchOf(suite) {
  const mine = flaggedRows.all().filter(function (r) { return r.suite === suite && there(r.script) && there(r.suite) && !ownSuite(r.suite) && !blocked(r.script) && !unfit(r.script, r.suite); })
    .sort(function (a, b) { return a.script < b.script ? -1 : a.script > b.script ? 1 : 0; });
  if (!mine.length) return null;
  const hashes = Object.create(null);
  mine.forEach(function (r) { const sr = Q.script.get(r.script); hashes[r.script] = (sr && sr.hash) || hashOf(r.script); });
  return { batch: true, script: '', suite: suite, title: '', scripts: mine.map(function (r) { return r.script; }), hashes: hashes };
}
let waitedFor = '';
let idle = true;
const LAB_NODES = spirit.requireScript('spirit/testicle/labNodes/script.js').NODES;
function sweep(when) {
  const records = [];
  try {
    fs.readdirSync(LAB_NODES).filter(function (f) { return /\.(lock|pid)$/.test(f) && f !== '.lab.lock'; }).forEach(function (f) {
      const at = path.join(LAB_NODES, f);
      let pid = 0; try { pid = Number(fs.readFileSync(at, 'utf8').trim()) || 0; } catch (e) { pid = 0; }
      records.push({ f: f, at: at, pid: pid });
    });
  } catch (e) {  }
  let profiles = '';
  try { profiles = spirit.requireScript('spirit/tempFolder/script.js').path('spirit/test/headLessChrome'); } catch (e) { profiles = ''; }
  const chromes = profiles ? chromesOn(profiles) : [];
  const pairs = records.length || chromes.length ? processPairs() : [];
  const mine = world && world.kid && world.kid.pid ? treeOf(world.kid.pid, pairs) : [];
  const beside = [];
  pairs.forEach(function (p) { if (p[1] === process.ppid && p[0] !== process.pid && records.some(function (r) { return r.pid === p[0]; })) beside.push.apply(beside, treeOf(p[0], pairs)); });
  const above = [];
  for (let at = process.pid, step = 0; step < 64; step += 1) { const up = pairs.filter(function (p) { return p[0] === at; })[0]; if (!up || !up[1] || above.indexOf(up[1]) !== -1) break; above.push(up[1]); at = up[1]; }
  above.push(process.ppid);
  const spare = mine.concat(beside, above);
  const spared = function (pid) { return pid === process.pid || spare.indexOf(pid) !== -1; };
  let pids = [];
  records.forEach(function (r) {
    if (r.pid && spared(r.pid)) return;
    if (r.pid && pids.indexOf(r.pid) === -1) pids.push(r.pid);
    try { fs.rmSync(r.at, { force: true }); } catch (e) { logError('sweep ' + when + ': ' + r.f, e); }
  });
  chromes.forEach(function (p) { if (!spared(p) && pids.indexOf(p) === -1) pids.push(p); });
  pids = pids.filter(alive);
  if (!pids.length) return;
  logError('sweep ' + when + ': ending ' + pids.length + ' loitering process(es): ' + pids.join(' '), null);
  pids.forEach(endTree);
}
function processPairs() {
  let pairs = [];
  try {
    if (process.platform === 'linux') {
      pairs = fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d); }).map(function (d) {
        try { const st = fs.readFileSync('/proc/' + d + '/stat', 'utf8'); return [Number(d), Number(st.slice(st.lastIndexOf(')') + 2).split(' ')[1])]; } catch (e) { return null; }
      }).filter(Boolean);
    } else {
      const list = process.platform === 'win32'
        ? ['powershell', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId)" }']]
        : ['ps', ['-A', '-o', 'pid=,ppid=']];
      pairs = execFileSync(list[0], list[1], { encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 1 << 24 }).split(/\r?\n/)
        .map(function (l) { const m = /^\s*(\d+)\s+(\d+)/.exec(l); return m ? [Number(m[1]), Number(m[2])] : null; }).filter(Boolean);
    }
  } catch (e) { pairs = []; }
  return pairs;
}
function treeOf(root, pairs) {
  const out = [root];
  for (let i = 0; i < out.length; i++) pairs.forEach(function (p) { if (p[1] === out[i] && out.indexOf(p[0]) === -1) out.push(p[0]); });
  return out;
}
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
function endTree(pid) {
  if (process.platform === 'win32') { try { execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 30000 }); } catch (e) {  } return; }
  let kids = [];
  try { kids = execFileSync('ps', ['-A', '-o', 'pid=,ppid='], { encoding: 'utf8', timeout: 30000 }).split('\n').map(function (l) { return /^\s*(\d+)\s+(\d+)/.exec(l); }).filter(Boolean); } catch (e) { kids = []; }
  (function down(p) { kids.filter(function (m) { return Number(m[2]) === p; }).forEach(function (m) { down(Number(m[1])); try { process.kill(Number(m[1]), 'SIGKILL'); } catch (e) {  } }); }(pid));
  try { process.kill(pid, 'SIGKILL'); } catch (e) {  }
}
function chromesOn(profiles) {
  const want = path.resolve(profiles).toLowerCase();
  if (process.platform === 'linux') {
    try {
      return fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d); }).filter(function (d) {
        try { return fs.readFileSync('/proc/' + d + '/cmdline', 'utf8').split('\0').join(' ').toLowerCase().indexOf(want) !== -1; } catch (e) { return false; }
      }).map(Number);
    } catch (e) { return []; }
  }
  const list = process.platform === 'win32'
    ? ['powershell', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.CommandLine)" }']]
    : ['ps', ['-A', '-o', 'pid=,args=']];
  let out = '';
  try { out = execFileSync(list[0], list[1], { encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 1 << 24 }); } catch (e) { return []; }
  return out.split(/\r?\n/).map(function (l) { const m = /^\s*(\d+)\s+(.*)$/.exec(l); return m && m[2].toLowerCase().split('/').join(path.sep).indexOf(want) !== -1 ? Number(m[1]) : 0; }).filter(Boolean);
}
function waits(why) {
  if (why === waitedFor) return;
  waitedFor = why;
  let owed = 0;
  try { owed = toClassify.all().length; } catch (e) { owed = -1; }
  if (owed) logError('runner waits, ' + owed + ' scripts owed a class: ' + why, null);
}
function nextJob() {
  if (job || quiet) { waits(job ? 'a job runs' : 'the quiet second'); return; }
  if (working || timer || pending.size) { waits(working ? 'a write runs' : timer ? 'a write is due' : pending.size + ' changes pending'); return; }
  const n = chooseJob();
  if (!n) { waits('nothing chosen'); dropWorld(); if (!idle) { idle = true; wholeRunEnds(); runAllEnds(); sweep('after the run'); } told(); return; }
  if (idle) wholeRunStarts();
  idle = false;
  sweep('before the run');
  if (n.classify) logError('runner: classifying ' + n.scripts.length + ' scripts (' + (prefs.interactive ? 'interactive' : 'auto') + ')', null);
  const many = !!(n.classify || n.batch);
  const sr = many ? null : Q.script.get(n.script);
  const ur = many ? null : Q.suiteRow.get(n.script, n.suite);
  const j = { script: n.script, suite: n.suite, title: n.title || '', scriptHash: (sr && sr.hash) || (many ? '' : hashOf(n.script)),
    suiteHash: (ur && ur.hash) || hashOf(n.suite), started: Date.now(), kid: null, timer: null, killed: false,
    classify: !!n.classify, batch: !!n.batch, scripts: n.scripts || [], hashes: n.hashes || null, done: 0, seen: Object.create(null),
    reported: Object.create(null), whole: !!n.whole };
  if (j.whole) { wholeAt[j.suite] = treeChangedAt; logError('runner: ' + j.suite + ' over the whole tree', null); }
  const args = [n.suite].concat(many ? j.scripts : []);
  if (!many && !j.whole && n.suite !== ownTestOf(n.script)) args.push(n.script);
  if (j.title) args.push('--test', j.title);
  if (j.batch) j.scripts.forEach(function (s) { killed.delete(s + '|' + j.suite); });
  else if (!j.classify) killed.delete(j.script + '|' + j.suite);
  job = j;
  told();
  let done = false;
  const held = turn.take(j.classify ? 'classify' : 'run').then(function (release) { j.release = release; if (done) release(); });
  const end = function () {
    if (done) return;
    done = true;
    j.endedAt = Date.now();
    if (j.release) j.release();
    clearTimeout(j.timer);
    if (job === j) job = null;
    dropTimes(j);
    judgeStray(j);
    judgeLeftovers(j);
    try { jobEnded(j); } catch (e) { logError('jobEnded ' + j.script + ' ' + j.suite, e); }
    try { nextJob(); } catch (e) { logError('nextJob', e); }
    told();
  };
  const launch = function (extra) {
    if (done) return;
    if (j.killed || j.stopped) { end(); return; }
    if (!j.classify) j.runNames = runNames();
    j.mark = String(process.pid) + '-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    j.launchedAt = Date.now();
    const env = suiteEnv(Object.assign({}, process.env, extra || {}, { [RUN_MARK]: j.mark }, timesEnv(j)));
    j.kid = kidOf(j.classify ? classifyJob.start({ classifier: n.suite, scripts: j.scripts, cwd: RUN, env: env }) : suiteJob.start({ suite: n.suite, args: args.slice(1), cwd: RUN, env: env }));
    j.kid.on('exit', function (code) { j.exitCode = code; end(); });
    if (j.batch) armLimit(j);
  };
  held.then(function () {
    if (DEBUG) launch(null);
    else if (WHOLE_LAB.indexOf(j.suite) !== -1) { dropWorld(); launch(null); }
    else handWorld().then(function (w) { launch(w.env); }, function () { launch(null); });
  });
  armLimit(j, jobLimitMs());
}
let world = null;
let worldBoot = null;
let treeChangedAt = 0;
const WORLD_TOOL = 'spirit/testicle/headLessChrome/script.js';
const WHOLE_LAB = ['spirit/app/testicle/job/publishData/measure/test/script.js'];
function handWorld() {
  if (world && treeChangedAt >= world.since) dropWorld();
  if (world) return Promise.resolve(world);
  if (!worldBoot) {
    const since = Date.now();
    worldBoot = new Promise(function (resolve) {
      const kid = kidOf(jobRun.run({ job: 'spirit.app.testicle.engine', command: process.execPath, args: [WORLD_TOOL, '--world'], cwd: RUN, env: suiteEnv(Object.assign({}, process.env)) }));
      let said = false;
      const say = function (env) { if (said) return; said = true; world = { kid: kid, env: env, since: since }; resolve(world); if (worldDrop) { worldDrop = false; dropWorld(); } };
      kid.handle.onLine(function (line) {
        const m = /^@@WORLD (.*)$/.exec(line);
        if (!m || said) return;
        let w = null; try { w = JSON.parse(m[1]); } catch (e) { w = null; }
        const env = {};
        if (w && w.base) { env.SPIRIT_MOUNT_BASE = w.base; env.SPIRIT_MOUNT_RUN = w.run; }
        if (w && w.chromePort) env.SPIRIT_CHROME_PORT = w.chromePort;
        say(env);
      });
      kid.on('exit', function () { if (world && world.kid === kid) { world = null; worldBoot = null; } say({}); });
    });
  }
  return worldBoot;
}
let worldDrop = false;
function dropWorld() {
  if (!world) { if (worldBoot) worldDrop = true; return; }
  const w = world;
  world = null;
  worldBoot = null;
  try { if (w.kid) w.kid.stdin.end(); } catch (e) { logError('runner: ending its node and Chrome', e); }
}
const killed = new Map();
function scriptAt(j) {
  if (!j.batch) return j.reported[j.script] ? '' : j.script;
  if (j.last && j.last.script && !j.reported[j.last.script]) return j.last.script;
  for (const s of j.scripts) if (!j.reported[s]) return s;
  return '';
}
function killJob(j) {
  if (job !== j) { logError('killJob: the job had already ended', null); return; }
  j.killed = true;
  if (j.classify) { if (j.kid) killTree(j, 'killJob'); return; }
  const at = scriptAt(j);
  j.killedAt = at;
  if (at && there(at)) {
    const scriptHash = j.batch ? j.hashes[at] : j.scriptHash;
    killed.set(at + '|' + j.suite, { scriptHash: scriptHash, suiteHash: j.suiteHash });
    try {
      T.ofSuite.all(at, j.suite).filter(function (r) { return !(Number(r.tested) >= j.started) && OWN_JUDGED.indexOf(r.test) === -1; })
        .forEach(function (r) { setResult(at, j.suite, r.test, false, Number(r.severity) || 0, scriptHash, j.suiteHash); });
    } catch (e) { logError('killJob: failing ' + at + ' ' + j.suite, e); }
    judgeLitter(j, at, scriptHash);
  }
  logError('runner: killed ' + j.suite + (j.batch ? ' (' + j.scripts.length + ' scripts) at ' + (at || 'no script') : ' for ' + j.script) + ' past ' + (j.limitMs || jobLimitMs()) + ' ms', null);
  if (j.batch) front.push({ resume: true, script: '', suite: j.suite, title: '' });
  if (j.kid) killTree(j, 'killJob');
}
function logError(where, e) {
  const line = spiritTime.utc(Date.now()) + ' ' + where + (e ? ': ' + ((e && e.stack) || e) : '') + '\n';
  console.error('testicle: ' + line.trim());
}
process.on('uncaughtException', function (e) { logError('uncaught', e); process.exit(1); });
function literalsOf(title) {
  const t = String(title).replace(/\\/g, '\\\\');
  return ["'" + t.replace(/'/g, "\\'") + "'", '"' + t.replace(/"/g, '\\"') + '"'];
}
function countOf(text, piece) { let n = 0; let i = text.indexOf(piece); while (i !== -1) { n += 1; i = text.indexOf(piece, i + piece.length); } return n; }
const REPO_ROOT = path.resolve(RUN, '..', '..');
function git(args) {
  return new Promise(function (resolve, reject) {
    execFile('git', args, { cwd: REPO_ROOT, windowsHide: true, maxBuffer: 1 << 24 }, function (e, out, err) { if (e) reject(new Error(String(err || e.message).trim())); else resolve(String(out)); });
  });
}
function renameTitle(script, suite, old, title) {
  const suiteFile = path.join(RUN, suite);
  const specFile = suiteFile.replace(/\.js$/, '.md');
  const rel = function (f) { return posix(path.relative(REPO_ROOT, f)); };
  const text = fs.readFileSync(suiteFile, 'utf8');
  const olds = literalsOf(old);
  const found = olds.map(function (l) { return countOf(text, l); });
  if (found[0] + found[1] !== 1) throw refused('not-found-once');
  if (literalsOf(title).some(function (l) { return text.indexOf(l) !== -1; })) throw refused('duplicate-title');
  const form = found[0] === 1 ? 0 : 1;
  const spec = fs.existsSync(specFile) ? fs.readFileSync(specFile, 'utf8') : null;
  const files = [rel(suiteFile)].concat(spec !== null ? [rel(specFile)] : []);
  let committed = '';
  const putBack = function () {
    fs.writeFileSync(suiteFile, text);
    if (spec !== null) fs.writeFileSync(specFile, spec);
  };
  return git(['status', '--porcelain', '--'].concat(files)).then(function (dirty) {
    if (dirty.trim()) throw refused('suite-has-edits');
    fs.writeFileSync(suiteFile, text.replace(olds[form], literalsOf(title)[form]));
    if (spec !== null && spec.indexOf(old) !== -1) fs.writeFileSync(specFile, spec.split(old).join(title));
    return git(['add', '--'].concat(files))
      .then(function () { return git(['commit', '-q', '-m', 'testicle.title, ' + suite + ': "' + old + '" is now "' + title + '"', '--'].concat(files)); })
      .then(function () { return git(['rev-parse', 'HEAD']); })
      .then(function (sha) { committed = sha.trim(); return git(['rev-parse', '--abbrev-ref', 'HEAD']); })
      .then(function (b) {
        const target = b.trim() === 'HEAD' ? 'master' : b.trim();
        return git(['push', '-q', 'origin', 'HEAD:refs/heads/' + target]).catch(function () {
          return git(['fetch', '-q', 'origin']).then(function () { return git(['rebase', '-q', 'origin/' + target]); })
            .then(function () { return git(['rev-parse', 'HEAD']); })
            .then(function (sha) { committed = sha.trim(); return git(['push', '-q', 'origin', 'HEAD:refs/heads/' + target]); });
        });
      })
      .catch(function (e) {
        logError('testicle.title: push failed, put back', e);
        return git(['rebase', '--abort']).catch(function () {})
          .then(function () { return committed ? git(['rev-parse', 'HEAD']) : ''; })
          .then(function (head) { return committed && head.trim() === committed ? git(['reset', '-q', '--soft', 'HEAD~1']) : null; })
          .then(function () { return git(['reset', '-q', '--'].concat(files)).catch(function () {}); })
          .then(function () { putBack(); throw refused('push-failed'); });
      });
  }).then(function () {
    const rows = T.ofTitle.all(suite, old);
    db.exec('BEGIN');
    try { T.retitle.run(title, suite, old); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
    rows.forEach(function (r) {
      tell('testicle', testServed(r), 'deleted');
      tell('testicle', testServed(T.row.get(Number(r.id))), 'added');
    });
    return { renamed: rows.length };
  });
}
function eraseUnreported(script, suite, started) {
  T.titlesOf.all(script, suite).filter(function (t) { return Number(t.last) < started; }).forEach(function (t) {
    const rows = T.rowsOf.all(script, suite, t.test);
    T.erase.run(script, suite, t.test);
    rows.forEach(function (r) { tell('testicle', testServed(r), 'deleted'); });
  });
}
function eraseUnreportedElsewhere(suite, started) {
  T.titlesElsewhere.all(suite, suite).filter(function (t) { return Number(t.last) < started; }).forEach(function (t) {
    const rows = T.rowsOf.all(t.script, suite, t.test);
    T.erase.run(t.script, suite, t.test);
    rows.forEach(function (r) { tell('testicle', testServed(r), 'deleted'); });
  });
}
function jobEnded(j) {
  if (j.stopped) return;
  if (j.classify) return classifyEnded(j);
  if (j.wholeSuccess && !j.wholeBroke && !j.killed) {
    try { eraseUnreportedElsewhere(j.suite, j.started); } catch (e) { logError('eraseUnreportedElsewhere ' + j.suite, e); }
  }
  if (j.batch) {
    j.scripts.filter(function (s) { return !j.killed || s === j.killedAt; }).forEach(function (s) {
      try { jobEnded({ script: s, suite: j.suite, title: '', scriptHash: j.hashes[s], suiteHash: j.suiteHash, killed: j.killed, timedOut: j.timedOut, started: j.started, gotVerdict: !!(j.reported && j.reported[s]) }); }
      catch (e) { logError('jobEnded ' + s + ' ' + j.suite, e); }
    });
    return;
  }
  if (j.title) return;
  const row = Q.suiteRow.get(j.script, j.suite);
  const sr = Q.script.get(j.script);
  if (!row || row.deleted || !sr || row.hash !== j.suiteHash || sr.hash !== j.scriptHash) {
    if (j.killed) logError('jobEnded: killed ' + j.script + ' ' + j.suite + ' left flagged: ' + (!row ? 'no suite row' : row.deleted ? 'deleted' : !sr ? 'no script row' : 'hashes moved'), null);
    return;
  }
  if (!row.test && j.gotVerdict) return;
  judgeSuite.run('red', Date.now(), j.script, j.suite);
  setReason.run(j.timedOut ? 'hung' : 'crashed', j.script, j.suite);
  tell('suite', suiteServed(Q.suiteRow.get(j.script, j.suite)), 'updated');
}
function classifierRow(script, suiteHash) {
  const was = Q.suiteRow.get(script, CLASSIFY);
  if (was && !was.deleted && was.hash === suiteHash) return;
  Q.putSuite.run(script, CLASSIFY, suiteHash, Date.now());
  tell('suite', suiteServed(Q.suiteRow.get(script, CLASSIFY)), was && !was.deleted ? 'updated' : 'added');
}
function classifyEnded(j) {
  const now = Date.now();
  const toolDown = j.exitCode === TOOL_DOWN;
  if (toolDown) { classifyAfter = now + CLASSIFY_RETRY_MS; setTimeout(function () { try { nextJob(); } catch (e) { logError('nextJob', e); } }, CLASSIFY_RETRY_MS + 100); }
  j.scripts.forEach(function (name) {
    const sr = Q.script.get(name);
    if (!sr || sr.deleted || sr.hash !== j.hashes[name]) return;
    const row = T.current.get(name, CLASSIFY, CLASSIFYABLE);
    const unjudged = !row || Number(row.tested) < j.started || row.judged !== j.hashes[name];
    if (unjudged && toolDown) return;
    if (unjudged) {
      classifierRow(name, j.suiteHash);
      setResult(name, CLASSIFY, CLASSIFYABLE, false, CLASSIFY_SEVERITY, j.hashes[name], j.suiteHash);
      judgeSuite.run('red', now, name, CLASSIFY);
      tell('suite', suiteServed(Q.suiteRow.get(name, CLASSIFY)), 'updated');
    }
    if (classified.run(now, name, j.hashes[name]).changes) tell('script', served(Q.script.get(name)), 'updated');
  });
}
const LITTER = 'it leaves nothing new in the run folder';
const LITTER_SEVERITY = 0.7;
function runNames() {
  let top = [];
  try { top = fs.readdirSync(RUN); } catch (e) { top = []; }
  let changed = [];
  try { changed = execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--', '.'], { cwd: RUN, encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 1 << 24, stdio: ['ignore', 'pipe', 'ignore'] }).split(/\r?\n/).filter(Boolean); } catch (e) { changed = []; }
  return top.concat(changed).sort();
}
function judgeLitter(j, script, scriptHash) {
  if (!j || j.classify || !j.runNames) return;
  const now = runNames();
  const fresh = now.filter(function (n) { return j.runNames.indexOf(n) === -1; });
  j.runNames = now;
  try { setResult(script, j.suite, LITTER, !fresh.length, LITTER_SEVERITY, scriptHash, j.suiteHash); }
  catch (e) { logError('judgeLitter ' + script + ' ' + j.suite, e); }
}
const STRAY = 'it leaves no temp folder behind';
const STRAY_SEVERITY = 0.7;
function judgeStray(j) {
  if (!j || j.classify || j.batch || j.stopped || !j.script || !/\.js$/.test(j.suite)) return;
  let left = false;
  try { left = fs.existsSync(spirit.requireScript('spirit/tempFolder/script.js').path(j.suite.replace(/\.js$/, ''))); }
  catch (e) { logError('judgeStray ' + j.script + ' ' + j.suite, e); return; }
  try { setResult(j.script, j.suite, STRAY, !left, STRAY_SEVERITY, j.scriptHash, j.suiteHash); }
  catch (e) { logError('judgeStray ' + j.script + ' ' + j.suite, e); }
}
const RUN_MARK = 'SPIRIT_TESTICLE_RUN';
function suiteEnv(env) { delete env.SPIRIT_JOB_ID; return env; }
let timesRuns = 0;
function timesEnv(j) {
  if (j.classify || j.whole) return {};
  const scripts = j.batch ? j.scripts : [j.script];
  const times = Object.create(null);
  const limits = Object.create(null);
  T.timed.all(j.suite).forEach(function (r) {
    if (scripts.indexOf(r.script) === -1) return;
    if (Number(r.ms) > 0) times[r.test] = Math.max(Number(times[r.test]) || 0, Number(r.ms));
    if (Number(r.limitMs) > 0) limits[r.test] = Math.max(Number(limits[r.test]) || 0, Number(r.limitMs));
  });
  if (!Object.keys(times).length && !Object.keys(limits).length) return {};
  try {
    j.timesDir = spirit.requireScript('spirit/tempFolder/script.js')('spirit/app/testicle/times/run' + (++timesRuns));
    const env = {};
    if (Object.keys(times).length) { env.SPIRIT_TEST_TIMES = path.join(j.timesDir, 'times.json'); fs.writeFileSync(env.SPIRIT_TEST_TIMES, JSON.stringify(times)); }
    if (Object.keys(limits).length) { env.SPIRIT_TEST_LIMITS = path.join(j.timesDir, 'limits.json'); fs.writeFileSync(env.SPIRIT_TEST_LIMITS, JSON.stringify(limits)); }
    return env;
  } catch (e) { logError('timesEnv ' + j.script + ' ' + j.suite, e); dropTimes(j); return {}; }
}
function dropTimes(j) {
  if (!j || !j.timesDir) return;
  try { fs.rmSync(j.timesDir, { recursive: true, force: true }); } catch (e) { logError('dropTimes ' + j.script + ' ' + j.suite, e); }
  j.timesDir = null;
}
const LEFTOVER = 'it leaves no process behind';
const LEFTOVER_SEVERITY = 0.7;
const OWN_JUDGED = [LITTER, STRAY, LEFTOVER];
const LEFTOVER_WAIT_MS = 3000;
function processesOf(j) {
  return new Promise(function (resolve) {
    if (!j || !j.kid || !j.kid.pid) return resolve([]);
    if (process.platform === 'linux') {
      const want = RUN_MARK + '=' + j.mark;
      let out = [];
      try {
        out = fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d) && Number(d) !== process.pid; }).filter(function (d) {
          try { return fs.readFileSync('/proc/' + d + '/environ', 'utf8').split('\0').indexOf(want) !== -1; } catch (e) { return false; }
        }).map(Number);
      } catch (e) { out = []; }
      return resolve(out);
    }
    const list = process.platform === 'win32'
      ? ['powershell', ['-NoProfile', '-NonInteractive', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $(([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds())" }']]
      : ['ps', ['-A', '-o', 'pid=,ppid=']];
    execFile(list[0], list[1], { windowsHide: true, timeout: 30000, maxBuffer: 1 << 24 }, function (err, stdout) {
      if (err) return resolve([]);
      const kids = Object.create(null);
      const made = Object.create(null);
      String(stdout || '').split(/\r?\n/).forEach(function (l) {
        const m = /^\s*(\d+)\s+(\d+)(?:\s+(\d+))?\s*$/.exec(l);
        if (!m) return;
        (kids[m[2]] = kids[m[2]] || []).push(Number(m[1]));
        if (m[3]) made[m[1]] = Number(m[3]);
      });
      const from = (Number(j.launchedAt) || 0) - 1000;
      const until = (Number(j.endedAt) || Date.now()) + 1000;
      const fits = function (c, direct) { const t = made[c]; if (t === undefined) return process.platform !== 'win32'; return t >= from && (!direct || t <= until); };
      const out = [];
      (function down(pid, direct) { (kids[pid] || []).forEach(function (c) { if (out.indexOf(c) === -1 && c !== process.pid && fits(String(c), direct)) { out.push(c); down(String(c), false); } }); }(String(j.kid.pid), true));
      resolve(out);
    });
  });
}
function endPids(pids) { pids.forEach(function (p) { try { process.kill(p, 'SIGKILL'); } catch (e) {  } }); }
const STOP_GRACE_MS = 5000;
function killTree(j, who) {
  processesOf(j).then(function (pids) { askThenEnd(j, pids, who); }, function () { askThenEnd(j, [], who); });
}
function askThenEnd(j, pids, who) {
  const kid = j.kid;
  const over = function () { return kid.exitCode !== null || kid.signalCode !== null; };
  let done = false;
  const finish = function () {
    if (done) return;
    done = true;
    endPids(pids.filter(alive));
    if (!over()) { try { kid.kill('SIGKILL'); } catch (e) { logError(who + ': the kill', e); } }
  };
  if (over()) { finish(); return; }
  kid.once('exit', function () { setTimeout(finish, 500); });
  try { if (kid.connected) kid.send({ stop: true }); } catch (e) { logError(who + ': the stop message', e); }
  setTimeout(finish, STOP_GRACE_MS);
}
function judgeLeftovers(j) {
  if (!j || j.classify || j.batch || j.stopped || !j.script || !/\.js$/.test(j.suite) || !j.kid) return;
  setTimeout(function () {
    processesOf(j).then(function (pids) {
      if (pids.length) { logError('runner: ' + j.suite + ' for ' + j.script + ' left ' + pids.length + ' process(es) running: ' + pids.join(' '), null); endPids(pids); }
      const row = Q.suiteRow.get(j.script, j.suite);
      if (!row || row.deleted) return;
      try { setResult(j.script, j.suite, LEFTOVER, !pids.length, LEFTOVER_SEVERITY, j.scriptHash, j.suiteHash); }
      catch (e) { logError('judgeLeftovers ' + j.script + ' ' + j.suite, e); }
    });
  }, LEFTOVER_WAIT_MS);
}
function setResult(script, suite, name, verified, severity, scriptHash, suiteHash, testHash, runMs) {
  const ownHash = String(testHash || '');
  const now = Date.now();
  const was = T.current.get(script, suite, name);
  const same = !!was && !!was.verified === !!verified;
  const had = was && !(ownHash && was.testHash && was.testHash !== ownHash) ? Number(was.ms) || 0 : 0;
  const took = Math.floor(Number(runMs)) || 0;
  const ms = verified && took > 0 ? (had > 0 ? Math.min(had, took) : took) : had;
  const limitMs = was ? Number(was.limitMs) || 0 : 0;
  let id = 0;
  db.exec('BEGIN');
  try {
    if (same) { id = Number(was.id); T.tested.run(now, scriptHash, severity, suiteHash, ownHash, ms, id); }
    else {
      if (was) T.retire.run(Number(was.id));
      id = Number(T.add.run(script, suite, name, verified ? 1 : 0, now, scriptHash, severity, suiteHash, ownHash, ms, limitMs).lastInsertRowid);
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  if (was && !same) tell('testicle', testServed(T.row.get(Number(was.id))), 'updated');
  const out = testServed(T.row.get(id));
  tell('testicle', out, same ? 'updated' : 'added');
  return out;
}
const TOP_SCRIPTS = 10;
const TOP_WALK = 500;
const redsBySeverity = db.prepare('SELECT script, suite, severity FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' ORDER BY severity DESC, tested DESC LIMIT ' + TOP_WALK);
const topScripts = {
  all: function () {
    const out = [];
    const scripts = Object.create(null);
    const suites = Object.create(null);
    for (const r of redsBySeverity.iterate()) {
      if (out.length >= TOP_SCRIPTS) break;
      if (scripts[r.script] || suites[r.suite]) continue;
      scripts[r.script] = true;
      suites[r.suite] = true;
      out.push({ script: r.script, suite: r.suite, worst: Number(r.severity) });
    }
    return out;
  },
};
const redSuitesOf = db.prepare('SELECT suite, MAX(severity) AS worst FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' AND script = ? GROUP BY suite ORDER BY worst DESC, suite');
function topFix(rel) {
  if (isSuite(rel) || !topScripts.all().some(function (r) { return r.script === rel; })) return;
  const suites = redSuitesOf.all(rel).map(function (r) { return r.suite; }).filter(function (s) { return s !== CLASSIFY; });
  for (let k = suites.length - 1; k >= 0; k--) {
    for (let i = front.length - 1; i >= 0; i--) if (front[i].script === rel && front[i].suite === suites[k]) front.splice(i, 1);
    front.unshift({ script: rel, suite: suites[k], title: '' });
  }
  if (job && job.script !== rel) stopJob(job, rel + ' holds a top red and changed');
}
function stopJob(j, why, later) {
  if (!j || job !== j || j.killed || j.stopped) return;
  j.stopped = true;
  clearTimeout(j.timer);
  logError('runner: stopped ' + (j.classify ? 'classifying' : j.suite + (j.batch ? ' (' + j.scripts.length + ' scripts)' : ' for ' + j.script)) + ': ' + why, null);
  if (j.kid) killTree(j, 'stopJob');
  if (j.whole) delete wholeAt[j.suite];
  else if (later) { if (!j.batch && !j.classify && there(j.suite)) Q.putSuite.run(j.script, j.suite, hashOf(j.suite), Date.now()); }
  else if (j.batch) front.push({ resume: true, script: '', suite: j.suite, title: '' });
  else if (!j.classify) front.push({ script: j.script, suite: j.suite, title: j.title || '' });
}
function press(script, suite, title) {
  for (let i = front.length - 1; i >= 0; i--) if (front[i].script === script && front[i].suite === suite) front.splice(i, 1);
  front.unshift({ script: script, suite: suite, title: title || '' });
  if (job && !(job.script === script && job.suite === suite)) stopJob(job, 'a press of ' + suite + ' for ' + script);
  if (!job && !quiet) nextJob();
}

function pairs() {
  return new Promise(function (resolve, reject) {
    execFile(process.execPath, [TEST_MODULE], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }, function (err, out) {
      if (err) return reject(err);
      const byFile = Object.create(null);
      const bySuite = Object.create(null);
      const tests = Object.create(null);
      String(out).split('\n').filter(Boolean).forEach(function (l) {
        const p = l.split(' ');
        if (!inScope(p[0]) || (p[1] && !inScope(p[1]))) return;
        if (DEBUG && (ownSuite(p[0]) || p[1] === CLASSIFY)) return;
        tests[p[0]] = true;
        if (!p[1]) return;
        (byFile[p[1]] = byFile[p[1]] || []).push(p[0]);
        (bySuite[p[0]] = bySuite[p[0]] || []).push(p[1]);
      });
      resolve({ byFile: byFile, bySuite: bySuite, tests: tests });
    });
  });
}

function apply(changed, P) {
  const now = Date.now();
  const hashes = Object.create(null);
  const hash = function (rel) { if (!(rel in hashes)) hashes[rel] = hashOf(rel); return hashes[rel]; };
  const files = new Set();
  const written = new Map();
  const retired = [];
  let wake = false;
  const had = Object.create(null);
  const before = function (k, get) { if (!(k in had)) had[k] = !!get(); };
  const touched = function (file, suite) { before('suite|' + file + '|' + suite, function () { return Q.suiteRow.get(file, suite); }); written.set(file + '|' + suite, [file, suite]); };
  const fileUp = function (file) { before('script|' + file, function () { return Q.script.get(file); }); Q.putScript.run(file, hash(file), now); files.add(file); };
  const suiteUp = function (file, suite) { if (!fits(file, suite)) return; touched(file, suite); Q.putSuite.run(file, suite, hash(suite), now); };
  const suiteChanged = function (file, suite) { const was = Q.suiteRow.get(file, suite); return !was || !!was.deleted || was.hash !== hash(suite); };
  const scriptUp = function (rel) {
    fileUp(rel);
    const suites = (P.byFile[rel] || []).slice();
    const own = ownTestOf(rel);
    if (there(own) && suites.indexOf(own) === -1) suites.push(own);
    Q.suitesOfScript.all(rel).forEach(function (r) { if (!r.deleted && isCognitive(r.suite) && there(r.suite) && suites.indexOf(r.suite) === -1) suites.push(r.suite); });
    suites.forEach(function (suite) { suiteUp(rel, suite); });
    if (there(CLASSIFY)) { touched(rel, CLASSIFY); Q.putSuite.run(rel, CLASSIFY, hash(CLASSIFY), now); }
  };
  let shaped = false;
  db.exec('BEGIN');
  try {
    changed.forEach(function (rel) {
      if (!/\.js$/.test(rel)) { shaped = true; return; }
      if (rel === CLASSIFY && there(rel)) {
        const stale = new Set(classifiedBy.all(rel, hash(rel)).map(function (r) { return r.script; }));
        Q.rowsOfSuite.all(rel).forEach(function (r) { if (!r.deleted && r.hash !== hash(rel)) stale.add(r.script); });
        stale.forEach(function (name) {
          if (!Q.script.get(name)) return;
          touched(name, rel);
          Q.putSuite.run(name, rel, hash(rel), now);
          before('script|' + name, function () { return Q.script.get(name); });
          if (reclassify.run(now, name).changes) files.add(name);
        });
        if (stale.size) wake = true;
      }
      if (isSuite(rel)) {
        if (!there(rel) || !Q.rowsOfSuite.all(rel).length) shaped = true;
        if (!there(rel)) {
          Q.rowsOfSuite.all(rel).forEach(function (r) { touched(r.script, r.suite); });
          Q.goneRowsOfSuite.run(now, rel);
          const asScript = Q.script.get(rel);
          if (asScript && !asScript.deleted) { before('script|' + rel, function () { return asScript; }); Q.goneScript.run(rel, now); files.add(rel); }
          return;
        }
        const concerned = (P.bySuite[rel] || []).slice();
        const own = fileOfOwnTest(rel);
        if (there(own) && concerned.indexOf(own) === -1) concerned.push(own);
        concerned.forEach(function (file) { if (!Q.script.get(file)) scriptUp(file); if (suiteChanged(file, rel)) suiteUp(file, rel); });
        return;
      }
      if (DEBUG && rel === CLASSIFY) return;
      const known = Q.script.get(rel);
      if (!there(rel) || !known || known.deleted) shaped = true;
      if (!there(rel)) { before('script|' + rel, function () { return Q.script.get(rel); }); Q.goneScript.run(rel, now); files.add(rel); Q.suitesOfScript.all(rel).forEach(function (r) { touched(r.script, r.suite); }); Q.goneSuitesOfScript.run(now, rel); return; }
      const row = Q.script.get(rel);
      if (row && !row.deleted && row.hash === hash(rel)) return;
      scriptUp(rel);
      if (rel !== 'spirit/script.js') dependency.dependents(rel).forEach(function (d) { const own = ownTestOf(d); if (d !== rel && there(d) && there(own)) suiteUp(d, own); });
    });
    if (shaped) Q.redRows.all().forEach(function (r) { if (isGeneral(r.suite) && there(r.script) && there(r.suite)) suiteUp(r.script, r.suite); });
    if (shaped) dropStale();
    written.forEach(function (p) {
      const r = Q.suiteRow.get(p[0], p[1]);
      if (!r || !r.deleted) return;
      T.ofSuite.all(p[0], p[1]).forEach(function (t) { T.retire.run(t.id); retired.push(t.id); });
    });
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  files.forEach(function (file) { const r = Q.script.get(file); if (r) tell('script', served(r), r.deleted ? 'deleted' : had['script|' + file] ? 'updated' : 'added'); });
  written.forEach(function (p) { const r = Q.suiteRow.get(p[0], p[1]); if (r) tell('suite', suiteServed(r), r.deleted ? 'deleted' : had['suite|' + p[0] + '|' + p[1]] ? 'updated' : 'added'); });
  retired.forEach(function (id) { tell('testicle', testServed(T.row.get(id)), 'updated'); });
  purgeGone();
  if (written.size || wake) soon();
}

function busyNow() { return working || !!timer || pending.size > 0 || getting > 0 || !!job; }
function runningNow() {
  if (!job) return '';
  if (job.classify) return JSON.stringify({ classifier: job.suite, total: job.scripts.length, classified: job.done || 0, script: job.lastClassified || '' });
  return JSON.stringify({ suite: job.suite, scripts: job.batch ? job.scripts.slice() : [job.script], started: job.started, tested: job.tested || 0, script: (job.last && job.last.script) || (job.batch ? job.scripts[0] : job.script) || '' });
}
const owedSuites = db.prepare('SELECT COUNT(DISTINCT suite) AS n FROM suite WHERE test = 1 AND deleted = 0');
const owedClassifications = db.prepare('SELECT COUNT(*) AS n FROM script WHERE reClassify = 1 AND deleted = 0');
const redCount = db.prepare('SELECT COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE);
const blueCount = db.prepare('SELECT COUNT(DISTINCT script) AS n FROM testicle WHERE current = 1 AND verified = 0 AND NOT (' + NOT_COGNITIVE + ')');
const topTest = db.prepare('SELECT suite, test, COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' GROUP BY suite, test ORDER BY n DESC, MAX(severity) DESC LIMIT 1');
const topScript = db.prepare('SELECT script, COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' GROUP BY script ORDER BY n DESC, MAX(severity) DESC LIMIT 1');
function leadersNow() {
  const t = topTest.get();
  const s = topScript.get();
  return { test: t ? { suite: t.suite, test: t.test, n: Number(t.n) } : null, script: s ? { script: s.script, n: Number(s.n) } : null };
}
let owedTold = '';
let leadersAt = -1;
let leaders = { test: null, script: null };
function owedNow() { return { suites: Number(owedSuites.get().n) || 0, classifications: Number(owedClassifications.get().n) || 0 }; }
function toldOwed() {
  let o = null;
  let reds = 0;
  let blues = 0;
  try {
    o = owedNow();
    reds = Number(redCount.get().n) || 0;
    blues = Number(blueCount.get().n) || 0;
    if (reds !== leadersAt) { leaders = leadersNow(); leadersAt = reds; }
  } catch (e) { return; }
  const top = leaders;
  const s = JSON.stringify([o, reds, blues, top]);
  if (s === owedTold) return;
  owedTold = s;
  const say = function () { if (owedTold === s) appServer.publish({ testicle: { owed: o, reds: reds, blues: blues, leaders: top, busy: busyNow(), running: runningNow() } }); };
  Promise.resolve(spirit.requireScript('spirit/server/app/script.js').job.report({ data: { owed: o, reds: reds, blues: blues, leaders: top } })).then(say, say);
}
let busyTold = false;
let runningTold = '';
function told() {
  const b = busyNow();
  const r = runningNow();
  if (b !== busyTold || r !== runningTold) {
    busyTold = b;
    runningTold = r;
    appServer.publish({ testicle: { busy: b, running: r } });
  }
  toldOwed();
}
function tell(table, row, change) { appServer.publish({ testicle: { table: table, row: row, change: change, busy: busyNow(), running: runningNow() } }); toldOwed(); }

const pending = new Set();
let working = false;
let timer = null;
let getting = 0;
function kick() {
  if (working || timer || !pending.size) { told(); return; }
  timer = setTimeout(function () {
    timer = null;
    working = true;
    const changed = Array.from(pending);
    pending.clear();
    pairs().then(function (P) { apply(changed, P); }).then(null, function (e) {
      logError('the write of a moment', e);
    }).then(function () { working = false; kick(); if (!working && !timer && !pending.size) soon(); });
  }, 50);
  told();
}

const tree = spirit.requireScript('spirit/fs/dataset/script.js');
const held = new Set();
function onFile(event, rel) {
  if (!rel || ignored(path.join(RUN, rel))) return;
  if (/(^|\/)test\/[^/]+\.json$/.test(rel)) return;
  treeChangedAt = Date.now();
  const script = /\.js$/.test(rel);
  if (!script && event === 'change') return;
  pending.add(rel);
  if (script) { try { topFix(rel); } catch (e) { logError('topFix ' + rel, e); } }
  kick();
  soon();
}
let scanned = false;
function whole() {
  if (!tree.ready()) return;
  const files = tree.files();
  Object.keys(files).forEach(function (p) { if (files[p].kind === 'file') held.add(p); });
  if (!scanned) { scanned = true; startScan(); }
}
tree.watch(function (rel, row) {
  if (!rel) {
    whole();
    return;
  }
  if (!scanned) return;
  if (row && row.kind !== 'file') return;
  if (!row) { if (held.delete(rel)) onFile('unlink', rel); return; }
  const event = held.has(rel) ? 'change' : 'add';
  held.add(rel);
  onFile(event, rel);
});
function treeScripts() {
  const files = tree.files();
  return Object.keys(files).filter(function (p) { return files[p].kind === 'file' && /\.js$/.test(p) && !ignored(path.join(RUN, p)); }).sort();
}
db.prepare('SELECT name FROM script WHERE deleted = 0 AND reClassify = 0 AND (browserOnly = 1 OR nodeOnly = 1)').all().forEach(function (r) { pruneUnfit(r.name); });
function startScan() {
  db.prepare('UPDATE script SET reClassify = 1 WHERE deleted = 0 AND name IN (SELECT script FROM testicle WHERE suite = ? AND current = 1 AND verified = 0)').run(CLASSIFY);
  const names = new Set(treeScripts());
  db.prepare('SELECT name FROM script WHERE deleted = 0').all().forEach(function (r) { names.add(r.name); });
  db.prepare('SELECT DISTINCT suite FROM suite WHERE deleted = 0').all().forEach(function (r) { names.add(r.suite); });
  names.forEach(function (n) { pending.add(n); });
  dropStale();
  db.prepare('UPDATE testicle SET current = 0 WHERE current = 1 AND EXISTS (SELECT 1 FROM suite s WHERE s.script = testicle.script AND s.suite = testicle.suite AND s.deleted = 1)').run();
  purgeMissing();
  purgeGone();
  kick();
}
whole();
soon();

function served(row) {
  return { name: row.name, hash: row.hash, deleted: !!row.deleted, changed: Number(row.changed), reClassify: !!row.reClassify,
    browserOnly: !!row.browserOnly, nodeOnly: !!row.nodeOnly };
}
function suiteServed(r) { return { key: r.script + '|' + r.suite, script: r.script, suite: r.suite, test: !!r.test, status: statusOf(r.test, r.outcome), deleted: !!r.deleted, outcome: r.outcome, reason: r.reason || '', changed: Number(r.changed) }; }
function leanRow(row) { return { current: row.current, verified: row.verified, tested: row.tested, severity: row.severity }; }
function mostSevereFirst(rows, lean) {
  const bucket = createProbabilityBucket(Infinity);
  rows.forEach(function (row, i) { bucket.seatFor(1 - i / (rows.length + 1), { key: row.key, label: JSON.stringify(lean ? leanRow(row) : row) }); });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
function refused(code) { return Object.assign(new Error(code), { refusal: code }); }


function run(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(script) || isSuite(script) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  if (!/\.js$/.test(suite) || suite.indexOf('..') !== -1 || !(isSuite(suite) || Q.suiteRow.get(script, suite))) throw refused('not-a-suite');
  if (!there(script) || !there(suite)) throw refused('no-such-file');
  if (suite === CLASSIFY) {
    if (reclassify.run(Date.now(), script).changes) tell('script', served(Q.script.get(script)), 'updated');
    soon();
    return { started: true };
  }
  press(script, suite, String(a.testicle || ''));
  return { started: true };
}
const RUNALL_FILE = path.join(STATE, 'runAllResults.json');
const RUNALL_KEPT = 10;
const everySuiteRow = db.prepare('SELECT script, suite, ms FROM suite WHERE deleted = 0');
const testsSince = db.prepare('SELECT verified FROM testicle WHERE current = 1 AND tested >= ?');
let runAllNow = null;
function runAllResultsRead() {
  try { const kept = JSON.parse(fs.readFileSync(RUNALL_FILE, 'utf8')); return Array.isArray(kept) ? kept : []; } catch (e) { return []; }
}
function runAllEnds() {
  const was = runAllNow;
  runAllNow = null;
  if (!was) return;
  const rows = was.rows.map(function (r) { return Q.suiteRow.get(r.script, r.suite); }).filter(Boolean);
  const tests = testsSince.all(was.started);
  const entry = {
    suites: { run: rows.length, red: rows.filter(function (r) { return r.outcome === 'red'; }).length, green: rows.filter(function (r) { return r.outcome === 'green'; }).length },
    tests: { run: tests.length, red: tests.filter(function (t) { return t.verified !== 1; }).length, green: tests.filter(function (t) { return t.verified === 1; }).length },
    hangs: rows.filter(function (r) { return r.reason === 'hung'; }).length,
    crashes: rows.filter(function (r) { return r.reason === 'crashed'; }).length,
    ms: Math.max(1, Date.now() - was.started),
  };
  const tmp = RUNALL_FILE + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(runAllResultsRead().concat([entry]).slice(-RUNALL_KEPT)));
  fs.renameSync(tmp, RUNALL_FILE);
}
const SPIRIT_PATH = /^spirit(\.[A-Za-z0-9_-]+)*$/;
function exposedName(a) {
  const name = posix(String(a || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(name) || isSuite(name) || name.indexOf('..') !== -1 || ignored(path.join(RUN, name))) throw refused('not-a-production-script');
  if (!there(name)) throw refused('no-such-file');
  return name;
}
function exposedSet(a) {
  const given = a && a.script;
  if (!given || typeof given !== 'object' || typeof given.name !== 'string' || typeof given.hash !== 'string') throw refused('bad-request');
  if (!Array.isArray(a.exposed) || a.exposed.some(function (e) { return typeof e !== 'string' || !SPIRIT_PATH.test(e) || e === 'spirit' || Buffer.byteLength(e) > 107; })) throw refused('bad-request');
  const name = exposedName(given.name);
  exposed.set(name, given.hash, a.exposed);
  return {};
}
function exposedGet(a) {
  const name = exposedName(a && a.script);
  const got = exposed.get(name);
  return { script: name, exposed: got.exposed, stale: !got.hash || got.hash !== hashOf(name) };
}
function clearScriptJson() {
  const skip = function (name, full) { return name === 'state' || name === 'app-state' || name === '.git' || name === 'node_modules' || VENDORED_FOLDERS.holds(full); };
  const clearOne = function (file) {
    let kept = null;
    try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); kept = j && typeof j === 'object' && !Array.isArray(j) && j.spec !== undefined ? { spec: j.spec } : null; } catch (e) { kept = null; }
    if (kept) fs.writeFileSync(file, JSON.stringify(kept)); else fs.unlinkSync(file);
  };
  (function walk(dir) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      const full = path.join(dir, d.name);
      if (d.isDirectory()) { if (!skip(d.name, full)) walk(full); } else if (d.name === 'script.json' && path.basename(dir) === 'test') { try { clearOne(full); } catch (e) { logError('scriptJson.clear ' + full, e); } }
    });
  })(RUN);
  return {};
}
function startRunAll() {
  const now = Date.now();
  const runnable = function (r) { return r.suite !== CLASSIFY && !isCognitive(r.suite) && there(r.script) && there(r.suite) && !ownSuite(r.suite) && !blocked(r.script) && !unfit(r.script, r.suite); };
  const rows = everySuiteRow.all().filter(runnable);
  const held = Object.create(null);
  rows.forEach(function (r) { held[r.script + '|' + r.suite] = true; });
  Q.allScripts.all().forEach(function (sr) {
    const own = ownTestOf(sr.name);
    const row = { script: sr.name, suite: own, ms: 0 };
    if (!held[row.script + '|' + row.suite] && !isSuite(sr.name) && runnable(row)) rows.push(row);
  });
  const queue = [];
  const general = Object.create(null);
  rows.forEach(function (r) {
    Q.putSuite.run(r.script, r.suite, hashOf(r.suite), now);
    tell('suite', suiteServed(Q.suiteRow.get(r.script, r.suite)), 'updated');
    if (isGeneral(r.suite)) {
      if (!general[r.suite]) { general[r.suite] = { resume: true, script: '', suite: r.suite, title: '', ms: 0 }; queue.push(general[r.suite]); }
      general[r.suite].ms += Number(r.ms) || 0;
    } else queue.push({ script: r.script, suite: r.suite, title: '', ms: Number(r.ms) || 0 });
  });
  queue.sort(function (a, b) { return a.ms - b.ms || (a.suite < b.suite ? -1 : a.suite > b.suite ? 1 : 0) || (a.script < b.script ? -1 : a.script > b.script ? 1 : 0); });
  front.length = 0;
  queue.forEach(function (q) { front.push({ resume: q.resume === true, script: q.script, suite: q.suite, title: '' }); });
  runAllNow = { started: now, rows: rows };
  if (job) stopJob(job, 'runAll', true);
  if (!job && !quiet) nextJob();
}
function runAll() {
  pairs().then(function (P) {
    const missing = Object.keys(P.byFile).filter(function (rel) { const row = Q.script.get(rel); return inScope(rel) && there(rel) && (!row || row.deleted); });
    if (missing.length) apply(missing, P);
  }, function () {  }).then(startRunAll).then(null, function (e) { logError('runAll', e); });
  return { started: true };
}
function timeLimit(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const row = T.current.get(script, suite, String(a.test || ''));
  if (!row) throw refused('no-such-test');
  T.limitSet.run(Math.floor(Number(a.ms)) || 0, Number(row.id));
  const out = testServed(T.row.get(Number(row.id)));
  tell('testicle', out, 'updated');
  if (there(script) && there(suite) && isSuite(suite) && suite !== CLASSIFY) press(script, suite, '');
  return out;
}
function setPreferences(a) {
  const given = a && a.preferences;
  if (given !== undefined) {
    if (given === null || typeof given !== 'object' || Array.isArray(given)) throw refused('no-such-argument');
    Object.keys(given).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(PREFS_DEFAULT, k) || typeof given[k] !== 'boolean') throw refused('no-such-argument'); });
    const next = Object.assign({}, prefs, given);
    if (next.interactive !== prefs.interactive || next.scriptJson !== prefs.scriptJson || next.labsHeld !== prefs.labsHeld) {
      const wasInteractive = prefs.interactive;
      fs.writeFileSync(PREFS_FILE, JSON.stringify(Object.assign(DEBUG ? { debug: true } : {}, { interactive: next.interactive, scriptJson: next.scriptJson }), null, 2) + '\n');
      prefs = next;
      appServer.publish({ testicle: { preferences: Object.assign({}, prefs), busy: busyNow() } });
      if (!prefs.labsHeld && next.labsHeld !== undefined) soon();
      if (prefs.interactive !== wasInteractive) {
        if (!prefs.interactive) soon();
        else if (job) stopJob(job, 'switched to interactive', true);
      }
    }
  }
  return { preferences: Object.assign({}, prefs) };
}
function classify(a) {
  const name = posix(String(a.script || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(name) || name.indexOf('..') !== -1 || ignored(path.join(RUN, name))) throw refused('not-a-production-script');
  if (a.browserOnly === true && a.nodeOnly === true) throw refused('bad-request');
  const row = Q.script.get(name);
  if (!row || row.deleted) throw refused('no-such-file');
  const stale = !!(job && job.classify && job.hashes && job.hashes[name] !== undefined && job.hashes[name] !== row.hash);
  setClass.run(a.browserOnly === true ? 1 : 0, a.nodeOnly === true ? 1 : 0, stale ? 1 : 0, Date.now(), name);
  if (typeof a.requires === 'string') { dependency.set(name, requiresOf(name, a.requires)); }
  const now = served(Q.script.get(name));
  tell('script', now, 'updated');
  pruneUnfit(name);
  return now;
}
function busy() { return busyNow(); }
function scriptGet(a) {
  const name = posix(String(a.name || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(name) || isSuite(name) || name.indexOf('..') !== -1 || ignored(path.join(RUN, name))) throw refused('not-a-production-script');
  if (!there(name)) throw refused('no-such-file');
  const row = Q.script.get(name);
  const own = ownTestOf(name);
  if (row && there(own) && !Q.suiteRow.get(name, own)) {
    Q.putSuite.run(name, own, hashOf(own), Date.now());
    tell('suite', suiteServed(Q.suiteRow.get(name, own)), 'added');
    soon();
  }
  if (row) return served(row);
  getting += 1;
  told();
  return pairs().then(function (P) { apply([name], P); return served(Q.script.get(name)); })
    .finally(function () { getting -= 1; told(); });
}
function suiteSearch(a) {
  const words = String(a.text || '').trim();
  const bucket = createProbabilityBucket(Infinity);
  const script = String(a.script || '');
  let n = 0;
  (script ? Q.suitesOfScript.all(script) : Q.everySuite.all().map(function (r) { return Object.assign({ script: '', outcome: '' }, r); })).forEach(function (r) {
    if (r.deleted) return;
    const row = suiteServed(r);
    if (a.result !== undefined && row.outcome !== (a.result === 'red' ? 'red' : 'green')) return;
    const score = words ? Number(probabilityStringObjectMatch(words, row)) || 0 : 1;
    n += 1;
    const lean = { key: row.key, script: row.script, suite: row.suite, test: row.test, status: row.status, deleted: row.deleted };
    bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), { key: row.key, label: JSON.stringify(lean) });
  });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
function scriptSearch(a) {
  const words = String((a && a.text) || '').trim();
  const bucket = createProbabilityBucket(Infinity);
  let n = 0;
  Q.allScripts.all().forEach(function (r) {
    const row = served(r);
    const lean = { name: row.name, changed: row.changed, reClassify: row.reClassify, browserOnly: row.browserOnly, nodeOnly: row.nodeOnly };
    const score = words ? Number(probabilityStringObjectMatch(words, lean)) || 0 : 1;
    n += 1;
    bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), { key: row.name, label: JSON.stringify(lean) });
  });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
function suiteSuccess(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const toolWithRow = isSuite(script) && !!Q.script.get(script);
  if (!/\.js$/.test(script) || (isSuite(script) && !toolWithRow) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  if (!suite || typeof a.success !== 'boolean') throw refused('bad-request');
  if (!there(script)) throw refused('no-such-file');
  const ran = job && job.batch && job.suite === suite && job.hashes && job.hashes[script] !== undefined ? job.hashes[script]
    : job && job.script === script && job.suite === suite ? job.scriptHash : null;
  const sr = Q.script.get(script);
  if (ran && sr && sr.hash !== ran) return { script: script, suite: suite, success: a.success };
  if (suite === CLASSIFY) classifierRow(script, job && job.classify ? job.suiteHash : hashOf(suite));
  else if (there(suite) && !Q.suiteRow.get(script, suite)) Q.putSuite.run(script, suite, hashOf(suite), Date.now());
  if (!Q.suiteRow.get(script, suite)) throw refused('no-such-file');
  if (ran && job && job.suite === suite && job.reported) { job.reported[script] = true; if (job.batch && job.timer) armLimit(job); }
  if (ran && job && job.suite === suite) judgeLitter(job, script, ran);
  judgeSuite.run(a.success ? 'green' : 'red', Date.now(), script, suite);
  if (ran && job && job.suite === suite) {
    const now = Date.now();
    setMs.run(Math.max(0, now - (job.lastVerdict || job.started || now)), script, suite);
    job.lastVerdict = now;
    if (job.script === script) job.gotVerdict = true;
  }
  const broke = !a.success && (a.reason === 'crashed' || a.reason === 'hung');
  if (broke) setReason.run(a.reason, script, suite);
  if (!a.success && a.reason === 'duplicateTitles') setReason.run('duplicate titles', script, suite);
  if (ran && job && job.suite === suite && job.started && !job.killed && !broke && suite !== CLASSIFY) eraseUnreported(script, suite, job.started);
  if (job && job.whole && job.suite === suite && script === suite) { if (broke) job.wholeBroke = true; else job.wholeSuccess = true; }
  if (suite === ownTestOf(script)) requiresOf(script, a.requires).forEach(function (r) { dependency.add(script, r); });
  tell('suite', suiteServed(Q.suiteRow.get(script, suite)), 'updated');
  return { script: script, suite: suite, success: a.success };
}
function testTitle(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const old = String(a.oldTitle || '');
  if (!script || !suite || !old || script.indexOf('..') !== -1 || suite.indexOf('..') !== -1 || !/\.js$/.test(suite) || !isSuite(suite)) throw refused('bad-request');
  if (!T.rowsOf.all(script, suite, old).length) throw refused('no-such-test');
  const bad = titleProblem(a.title);
  if (bad) throw Object.assign(refused('bad-title'), { extra: { why: bad } });
  const title = spirit.normalizeString(a.title);
  if (title === old) throw refused('same-title');
  if (T.titleInSuite.get(suite, title)) throw refused('duplicate-title');
  if (!there(suite)) throw refused('no-such-file');
  return renameTitle(script, suite, old, title);
}
function testSet(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const name = String(a.test || '');
  const toolWithRow = isSuite(script) && !!Q.script.get(script);
  if (!/\.js$/.test(script) || (isSuite(script) && !toolWithRow) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  if (!suite || !name) throw refused('bad-request');
  if (!fits(script, suite)) throw refused('not-applicable');
  const severity = Math.max(0, Math.min(1, Number(a.severity) || 0));
  if (job && !job.classify && job.suite === suite && (job.batch ? job.scripts.indexOf(script) !== -1 : job.script === script)) { job.tested = (job.tested || 0) + 1; job.last = { script: script, test: name, ok: a.verified === true }; told(); }
  const row = Q.script.get(script);
  if (!there(script)) throw refused('no-such-file');
  const stale = !row || (there(script) && row.hash !== hashOf(script));
  getting += 1;
  told();
  return Promise.resolve(stale && there(script) ? pairs().then(function (P) { apply([script], P); }) : null).then(function () {
    if (suite === CLASSIFY) classifierRow(script, job && job.classify ? job.suiteHash : hashOf(suite));
    else if (there(suite) && !Q.suiteRow.get(script, suite)) {
      Q.putSuite.run(script, suite, hashOf(suite), Date.now());
      tell('suite', suiteServed(Q.suiteRow.get(script, suite)), 'added');
      soon();
    }
    const asClassified = job && job.classify && suite === CLASSIFY && job.hashes && job.hashes[script] !== undefined ? job : null;
    const inBatch = job && job.batch && job.suite === suite && job.hashes[script] !== undefined ? job : null;
    const listed = asClassified || inBatch;
    const own = listed || (job && job.script === script && job.suite === suite ? job : null);
    let scriptHash = listed ? listed.hashes[script] : own ? own.scriptHash : ((Q.script.get(script) || {}).hash || hashOf(script));
    let suiteHash = own ? own.suiteHash : ((Q.suiteRow.get(script, suite) || {}).hash || hashOf(suite));
    const late = own ? null : killed.get(script + '|' + suite);
    const isLate = !!late && late.scriptHash === scriptHash && late.suiteHash === suiteHash;
    if (late && !isLate) killed.delete(script + '|' + suite);
    const out = setResult(script, suite, name, isLate ? false : !!a.verified, severity, scriptHash, suiteHash, String(a.testHash || ''), a.ms);
    if (isCognitive(suite) && Q.suiteRow.get(script, suite)) {
      judgeSuite.run(a.verified === true ? 'green' : 'red', Date.now(), script, suite);
      tell('suite', suiteServed(Q.suiteRow.get(script, suite)), 'updated');
    }
    if (asClassified && !asClassified.seen[script]) { asClassified.seen[script] = true; asClassified.done += 1; asClassified.lastClassified = script; told(); }
    return out;
  }).finally(function () { getting -= 1; told(); });
}
function dueSearch(a, words) {
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const title = String(a.test || '');
  if (!suite || !title) throw refused('bad-request');
  const judged = new Map(T.ofTitle.all(suite, title).filter(function (r) { return !!r.current; }).map(function (r) { return [r.script, r.judged]; }));
  const bucket = createProbabilityBucket(Infinity);
  let n = 0;
  Q.allScripts.all().forEach(function (r) {
    if (r.deleted || isSuite(r.name) || (a.script && r.name !== a.script) || judged.get(r.name) === r.hash || !there(r.name) || ignored(path.join(RUN, r.name))) return;
    const row = served(r);
    const score = words ? Number(probabilityStringObjectMatch(words, row)) || 0 : 1;
    const key = r.name + '|' + suite + '|' + title + '|0';
    n += 1;
    bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), { key: key, label: JSON.stringify({ script: r.name }) });
  });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
function testSearch(a) {
  const words = String(a.text || '').trim();
  if (a.due === true) return dueSearch(a, words);
  const kept = function (row) {
    return a.result === undefined || row.verified === (a.result === 'green');
  };
  if (a.test !== undefined) return mostSevereFirst(T.history.all(a.script, a.suite, a.test).map(testServed).filter(kept));
  const rows = T.currents.all().filter(function (r) { return (a.script === undefined || r.script === a.script) && (a.suite === undefined || r.suite === a.suite); })
    .map(testServed).filter(kept);
  if (words) {
    const score = new Map(rows.map(function (r) { return [r, Number(probabilityStringObjectMatch(words, r)) || 0]; }));
    rows.sort(function (x, y) { return score.get(y) - score.get(x); });
  }
  return mostSevereFirst(rows, true);
}
function reds() { return mostSevereFirst(T.reds.all().map(testServed), true); }
const RED_FIRST = 10;
function redVerb() {
  const sure = T.reds.all().filter(function (r) { const sr = Q.suiteRow.get(r.script, r.suite); return !(sr && sr.test && !sr.deleted); });
  return mostSevereFirst(sure.slice(0, RED_FIRST).map(testServed), true);
}
function hold(a, caller) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const name = String(a.test || '');
  if (!script || !suite || !name) throw refused('key-missing');
  const asker = String((caller && caller.key) || '');
  const row = T.current.get(script, suite, name);
  if (!row || row.verified) throw refused('no-current-red');
  const now = Date.now();
  const by = String(row.heldBy || '');
  const standing = !!by && now - Number(row.heldSince || 0) < HOLD_MS;
  if (by && !standing) T.hold.run('', 0, Number(row.id));
  if (a.holder === undefined) {
    if (!standing) return { holder: '' };
    if (by === asker) { T.hold.run('', 0, Number(row.id)); return { holder: '' }; }
    return { holder: by };
  }
  if (String(a.holder) !== asker) throw refused('not-the-asker');
  if (standing) throw Object.assign(refused('held'), { extra: { heldBy: by, heldSince: Number(row.heldSince) } });
  T.hold.run(asker, now, Number(row.id));
  return { holder: asker };
}
const CODES = {
  'no-such-slot': { status: 404, text: 'no such slot in the lab' },
  'slot-free': { status: 409, text: 'that slot of the lab is free' },
  'node-not-up': { status: 504, text: 'the node of the slot did not come up' },
  'lab-full': { status: 409, text: 'every slot of the lab is held' },
  'not-a-production-script': { status: 400, text: 'not a production script' },
  'not-a-suite': { status: 400, text: 'not a suite' },
  'no-such-file': { status: 404, text: 'no such file' },
  'not-applicable': { status: 409, text: 'this suite does not apply to this script' },
  'no-such-test': { status: 404, text: 'no row of that script, suite and title' },
  'bad-title': { status: 400, text: 'the title breaks the description rule' },
  'same-title': { status: 400, text: 'the new title is the old one' },
  'duplicate-title': { status: 409, text: 'that title is already in the suite' },
  'not-found-once': { status: 409, text: 'the title is not written exactly once in its suite file' },
  'suite-has-edits': { status: 409, text: 'the suite file or its spec has edits of its own' },
  'push-failed': { status: 409, text: 'the change could not be pushed, and was put back' },
  'key-missing': { status: 400, text: 'key argument missing' },
  'no-current-red': { status: 404, text: 'no current red row for that key' },
  'not-the-asker': { status: 400, text: 'holder must be the asker\'s own ID' },
  'held': { status: 409, text: 'the red is held, and the hold has not expired' },
};

module.exports = { exposedSet: exposedSet, exposedGet: exposedGet, clearScriptJson: clearScriptJson, scriptSearch: scriptSearch, redVerb: redVerb, run: run, runAll: runAll, timeLimit: timeLimit, runLimitGet: runLimitGet, runLimitSet: runLimitSet, setPreferences: setPreferences, classify: classify, busy: busy, scriptGet: scriptGet, suiteSearch: suiteSearch,
  suiteSuccess: suiteSuccess, testTitle: testTitle, testSet: testSet, testSearch: testSearch, reds: reds, hold: hold, refused: refused, CODES: CODES };
