'use strict';
const spiritTime = spirit.requireScript('spirit/time/script.js');


const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const EventEmitter = require('events');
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
  k.stdin = { write: function (text) { h.write(text); }, end: function () { h.closeInput(); } };
  k.send = function (m) { h.send(m); };
  k.kill = function () { h.kill(); };
  h.done.then(function (d) { k.exitCode = d.exitCode; k.connected = false; k.emit('exit', d.exitCode); });
  k.handle = h;
  return k;
}
const PATH = spirit.requireScript('spirit/path/script.js');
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
const RUN = spirit.runRoot;
const testModule = spirit.requireScript('spirit/testicle/testModule/script.js');
const STAND_IN = 'spirit/app/testicle/temp';

const db = spirit.requireScript('spirit/app/testicle/database/script.js').open({ dir: STATE });
let publishing = false;
let broken = '';
let brokenRetry = null;
const BROKEN_RETRY_MS = 60000;
const scripts = spirit.requireScript('spirit/app/testicle/script/script.js').open(db);
const suiteTable = spirit.requireScript('spirit/app/testicle/suite/script.js').open(db);
const dependency = spirit.requireScript('spirit/app/testicle/dependency/script.js').open(db);
const exposed = spirit.requireScript('spirit/app/testicle/exposed/script.js').open(db);

const testTable = spirit.requireScript('spirit/app/testicle/testicle/script.js').open(db);
testTable.shedAll(10);
function isCognitive(suite) { return spirit.requireScript('spirit/type/object/cognitiveJob/script.js').isPlace(suite); }
function titleProblem(v) { try { spirit.requireScript('spirit/type/string/description/script.js').isValid(v); return ''; } catch (e) { return (e && e.message) || 'not a valid title'; } }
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
const serve = spirit.requireScript('spirit/app/testicle/rowsServed/script.js');

function posix(p) { return String(p).split(path.sep).join('/'); }
function hashOf(rel) { try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(RUN, rel))).digest('hex'); } catch (e) { return ''; } }
var NAMES_KEEP_MS = 3000;
var namesKept = new Map();
function namesIn(dir) {
  const at = Date.now();
  const k = namesKept.get(dir);
  if (k && at - k.at < NAMES_KEEP_MS) return k.names;
  if (namesKept.size > 5000) namesKept.clear();
  let names = null;
  try { names = new Set(fs.readdirSync(dir)); } catch (e) { names = new Set(); }
  namesKept.set(dir, { at: at, names: names });
  return names;
}
function exactCase(rel) {
  const parts = posix(rel).split('/').filter(Boolean);
  let dir = RUN;
  for (const p of parts) {
    if (!namesIn(dir).has(p)) { namesKept.delete(dir); if (!namesIn(dir).has(p)) return false; }
    dir = path.join(dir, p);
  }
  return true;
}
function there(rel) { if (!inScope(posix(rel)) || PATH.isVendored(posix(rel))) return false; try { return fs.statSync(path.join(RUN, rel)).isFile() && exactCase(rel); } catch (e) { return false; } }
function ignored(full) {
  const rel = posix(path.relative(RUN, path.resolve(full)));
  if (!rel || rel.indexOf('..') === 0) return false;
  return rel.split('/').some(PATH.isStateFolder) || PATH.isVendored(rel) || !onTheWay(rel);
}
function isSuite(rel) { return PATH.isSuite(rel); }
function ownTestOf(file) { return PATH.ownTestOf(file); }
function fileOfOwnTest(suite) { return PATH.fileOfOwnTest(suite); }

const QUIET_MS = 1000;
const LIMITS = spirit.requireScript('spirit/app/testicle/engine/limits/script.js');
function jobLimitMs() { return LIMITS.firstResultMs(DEBUG); }
function generalLimitMs() { return LIMITS.betweenResultsMs(DEBUG); }
function silentLimitMs() { return generalLimitMs(); }
function armLimit(j, ms) { return GAP.arm(j, ms || jobLimitMs(), killJob); }
let job = null;
let classifyMs = 0;
let classifyNext = 0;
let spentNow = 0;
let recordedAt = 0;
let periodExpect = 0;
let periodAt = 0;
let workPending = false;
let ceilAt = -1;
let ttlMemoAt = 0;
let ttlMemo;
let ttlMemoJob = null;
let ttlTold = 0;
const front = [];
let quiet = null;
const ORDER = spirit.requireScript('spirit/app/testicle/engine/order/script.js');
const RESULT = spirit.requireScript('spirit/app/testicle/engine/result/script.js');
const TTL = spirit.requireScript('spirit/app/testicle/engine/ttl/script.js');
const STARTS = spirit.requireScript('spirit/app/testicle/engine/starts/script.js');
const HOLD = spirit.requireScript('spirit/app/testicle/engine/hold/script.js');
const CHOOSE = spirit.requireScript('spirit/app/testicle/engine/choose/script.js');
const VERDICT = spirit.requireScript('spirit/app/testicle/engine/verdict/script.js');
const GAP = spirit.requireScript('spirit/app/testicle/engine/gap/script.js');
const LEFTOVERS = spirit.requireScript('spirit/app/testicle/engine/leftover/script.js');
const isGeneral = ORDER.isGeneral;
const preferences = spirit.requireScript('spirit/app/testicle/preferences/script.js').open(path.join(STATE, 'preferences.json'));
const runLimits = spirit.requireScript('spirit/app/testicle/runLimit/script.js').open(path.join(STATE, 'runLimit.json'), function (text) { appServer.publish({ testicle: { alarm: text } }); });
function wholeRunStarts() { runLimits.start(); }
function wholeRunEnds() { runLimits.end(); }
function runLimitGet() { return { runLimit: runLimits.get() }; }
function runLimitSet(a) {
  const n = runLimits.set(a.runLimit);
  appServer.publish({ testicle: { runLimit: n } });
  return { runLimit: n };
}
const DEBUG_SCOPE = STAND_IN + '/';
const DEBUG = spirit.requireScript('spirit/testicle/labNodes/script.js').NESTED;
function inScope(rel) { return !DEBUG || String(rel).indexOf(DEBUG_SCOPE) === 0; }
function onTheWay(rel) {
  return !DEBUG || !rel || DEBUG_SCOPE.indexOf(rel + '/') === 0 || String(rel).indexOf(DEBUG_SCOPE) === 0;
}
if (DEBUG) console.error('testicle: debug mode, its scope ' + DEBUG_SCOPE);
const WHOLE_RUNNERS = ['spirit/testicle/run/none/script.js', 'spirit/testicle/run/node/script.js', 'spirit/testicle/run/browser/script.js'].map(function (p) { return (DEBUG ? DEBUG_SCOPE : '') + p; });
const wholeAt = Object.create(null);
function wholeOwed() {
  for (const r of WHOLE_RUNNERS) if (wholeAt[r] !== treeChangedAt && there(r)) return { whole: true, script: r, suite: r, title: '' };
  return null;
}
function soon() {
  if (quiet) clearTimeout(quiet);
  quiet = setTimeout(function () { quiet = null; nextJob(); }, QUIET_MS);
}
const CLASSIFY = (DEBUG ? DEBUG_SCOPE : '') + 'spirit/testicle/scriptClassify/script.js';
const CLASSIFYABLE = 'it loads, so it can be classified';
const MOUNT_PAGE = 'spirit/app/testicle/pages/mount.html';
function classifierParts() {
  let text = '';
  try { text = fs.readFileSync(path.join(RUN, CLASSIFY), 'utf8'); } catch (e) { text = ''; }
  return [CLASSIFY].concat(PATH.scriptsNamedIn(text, CLASSIFY), [MOUNT_PAGE]);
}
function classifierHash() {
  return crypto.createHash('sha256').update(classifierParts().map(function (p) { return p + ' ' + hashOf(p); }).join('\n')).digest('hex');
}
const CLASSIFY_SEVERITY = 0.8;
const TOOL_DOWN = 3;
const CLASSIFY_RETRY_MS = 60000;
let classifyAfter = 0;
function blocked(script) { const r = testTable.current(script, CLASSIFY, CLASSIFYABLE); return !!r && !r.verified; }
function fits(script, suite) {
  const kind = PATH.runnerKind(suite);
  if (!kind || kind === 'none') return true;
  const sr = scripts.get(script);
  if (!sr) return true;
  return kind === 'node' ? !sr.browserOnly : !sr.nodeOnly;
}
function unfit(script, suite) {
  if (fits(script, suite)) return false;
  if (suiteTable.drop(script, suite, Date.now())) {
    tell('suite', serve.suite(suiteTable.get(script, suite)), 'deleted');
    testTable.ofSuite(script, suite).forEach(function (t) {
      testTable.retire(t.id);
      tell('testicle', serve.test(testTable.row(t.id)), 'updated');
    });
    purgeGone();
  }
  return true;
}
function purgeGone() {
  db.exec('BEGIN');
  try {
    const names = scripts.purge();
    suiteTable.purge(names).forEach(function (p) { testTable.dropPair(p.script, p.suite); });
    names.forEach(function (name) {
      testTable.dropScript(name);
      exposed.drop(name);
    });
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); logError('purgeGone', e); }
}
function purgeMissing() {
  const names = new Set();
  testTable.named().forEach(function (name) { names.add(name); });
  suiteTable.named().forEach(function (name) { names.add(name); });
  scripts.names().forEach(function (name) { names.add(name); });
  const gone = Array.from(names).filter(function (n) { if (PATH.isVendored(n)) return true; try { return !fs.statSync(path.join(RUN, n)).isFile(); } catch (e) { return true; } });
  if (!gone.length) return;
  db.exec('BEGIN');
  try {
    gone.forEach(function (n) {
      testTable.dropNamed(n);
      suiteTable.dropNamed(n);
      exposed.drop(n);
      scripts.drop(n);
    });
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); logError('purgeMissing', e); }
}
function pruneUnfit(script) { suiteTable.ofScript(script).forEach(function (r) { if (!r.deleted) unfit(script, r.suite); }); }
function refit(script) {
  if (!production(script) || !there(script)) return false;
  const row = scripts.get(script);
  if (!row || row.deleted) return false;
  let added = false;
  runnersNow().forEach(function (suite) {
    const w = worldOf(suite);
    if (w && script.indexOf(w + '/') !== 0) return;
    if (!fits(script, suite)) return;
    const was = suiteTable.get(script, suite);
    if (was && !was.deleted) return;
    suiteTable.put(script, suite, hashOf(suite), Date.now());
    tell('suite', serve.suite(suiteTable.get(script, suite)), 'added');
    added = true;
  });
  return added;
}
function usable(script, suite) { return there(script) && there(suite) && !blocked(script) && !unfit(script, suite); }
let classifyPressed = false;
function chooseJob() {
  const ready = there(CLASSIFY) && Date.now() >= classifyAfter;
  const pressedClassify = classifyPressed && ready;
  const next = CHOOSE.choose({
    paused: paused(), interactive: preferences.get().interactive && !pressedClassify, runAll: !!runAllNow, front: front, classifier: CLASSIFY,
    classifyReady: ready,
    owed: function () { const unclassified = scripts.unclassified(); if (unclassified.some(function (r) { return PATH.isVendored(r.name); })) purgeMissing(); return unclassified.filter(function (r) { return there(r.name); }); },
    usable: usable,
    flagged: function () { return pressedClassify ? [] : suiteTable.flagged().filter(function (r) { return r.suite !== CLASSIFY && !isCognitive(r.suite) && usable(r.script, r.suite); }); },
    batchOf: batchOf, wholeOwed: function () { return pressedClassify ? null : wholeOwed(); }
  });
  if (pressedClassify && !paused()) classifyPressed = false;
  return next;
}
function batchOf(suite) {
  const mine = suiteTable.flagged().filter(function (r) { return r.suite === suite && there(r.script) && there(r.suite) && !blocked(r.script) && !unfit(r.script, r.suite); })
    .sort(function (a, b) { return a.script < b.script ? -1 : a.script > b.script ? 1 : 0; });
  if (!mine.length) return null;
  const hashes = Object.create(null);
  mine.forEach(function (r) { const sr = scripts.get(r.script); hashes[r.script] = (sr && sr.hash) || hashOf(r.script); });
  return { batch: true, script: '', suite: suite, title: '', scripts: mine.map(function (r) { return r.script; }), hashes: hashes };
}
let waitedFor = '';
let idle = true;
const LAB_NODES = spirit.requireScript('spirit/testicle/labNodes/script.js').NODES;
const pidFolders = [];
function pidFolder(j) {
  try {
    j.pids = spirit.requireScript('spirit/tempFolder/script.js').path('spirit/app/testicle/pids/' + j.mark);
    fs.mkdirSync(j.pids, { recursive: true });
    pidFolders.push(j.pids);
    while (pidFolders.length > 4) fs.rmSync(pidFolders.shift(), { recursive: true, force: true });
    return { SPIRIT_RUN_PIDS: j.pids };
  } catch (e) { logError('pidFolder', e); return {}; }
}
const PROCESSES = spirit.requireScript('spirit/app/testicle/engine/processes/script.js');
let sweeping = Promise.resolve();
let swept = null;
function slotOf(f) { return f.replace(/\.pid$/, ''); }
function worldOwns(r) { return !!(world && world.kid) && LAB.WORLD.node.concat(LAB.WORLD.relay).indexOf(slotOf(r.f)) !== -1; }
function foldersIn(dir) { try { return dir ? fs.readdirSync(dir) : []; } catch (e) { return []; } }
function nothingNew(records, folders) {
  return !!swept && folders.every(function (n) { return swept.folders.indexOf(n) !== -1; }) && records.every(function (r) {
    return worldOwns(r) || (r.pid && swept.pids.indexOf(r.pid) !== -1 && alive(r.pid));
  });
}
function sweep(when) {
  sweeping = sweeping.then(function () { return sweepNow(when); }).then(null, function (e) { logError('sweep ' + when, e); });
  return sweeping;
}
function sweepNow(when) {
  const records = [];
  try {
    fs.readdirSync(LAB_NODES).filter(function (f) { return /\.pid$/.test(f) && LAB.POOLS.suite.indexOf(slotOf(f)) === -1; }).forEach(function (f) {
      const at = path.join(LAB_NODES, f);
      let said = []; try { said = fs.readFileSync(at, 'utf8').trim().split(/\s+/); } catch (e) { said = []; }
      records.push({ f: f, at: at, pid: Number(said[0]) || 0 });
    });
  } catch (e) {  }
  let profiles = '';
  try { profiles = spirit.requireScript('spirit/tempFolder/script.js').path(spirit.requireScript('spirit/app/testicle/job/headlessbrowser/script.js').ROUTE); } catch (e) { profiles = ''; }
  if (process.platform === 'linux') { endLoiterers(when, records, profiles, null); return null; }
  const folders = foldersIn(profiles);
  if (when === 'before the run' && nothingNew(records, folders)) return null;
  swept = null;
  return PROCESSES.list().then(function (rows) {
    if (!rows) { logError('sweep ' + when + ': no list of the processes, nothing ended', null); return; }
    const spared = endLoiterers(when, records, profiles, rows);
    swept = { folders: folders, pids: records.map(function (r) { return r.pid; }).filter(function (p) { return p && spared(p); }) };
  });
}
function endLoiterers(when, records, profiles, rows) {
  const own = profiles ? chromesOn(profiles, rows) : [];
  const chromes = own.concat(orphanChromes().filter(function (p) { return own.indexOf(p) === -1; }));
  const pairs = records.length || chromes.length ? processPairs(rows) : [];
  const mine = world && world.kid && world.kid.pid ? treeOf(world.kid.pid, pairs) : [];
  const beside = [];
  pairs.forEach(function (p) { if (p[1] === process.ppid && p[0] !== process.pid && records.some(function (r) { return r.pid === p[0]; })) beside.push.apply(beside, treeOf(p[0], pairs)); });
  const above = [];
  for (let at = process.pid, step = 0; step < 64; step += 1) { const up = pairs.filter(function (p) { return p[0] === at; })[0]; if (!up || !up[1] || above.indexOf(up[1]) !== -1) break; above.push(up[1]); at = up[1]; }
  above.push(process.ppid);
  const held = [];
  records.forEach(function (r) {
    if (!r.pid || (above.indexOf(r.pid) === -1 && !worldOwns(r))) return;
    held.push.apply(held, treeOf(r.pid, pairs));
  });
  const spare = mine.concat(beside, above, held);
  const spared = function (pid) { return pid === process.pid || spare.indexOf(pid) !== -1; };
  let pids = [];
  records.forEach(function (r) {
    if (!r.pid || spared(r.pid)) return;
    let now = '';
    try { now = fs.readFileSync(r.at, 'utf8').trim(); } catch (e) { return; }
    if ((Number(now.split(/\s+/)[0]) || 0) !== r.pid) return;
    if (r.pid && pids.indexOf(r.pid) === -1) pids.push(r.pid);
    try { fs.rmSync(r.at, { force: true }); } catch (e) { logError('sweep ' + when + ': ' + r.f, e); }
  });
  chromes.forEach(function (p) { if (!spared(p) && pids.indexOf(p) === -1) pids.push(p); });
  pids = pids.filter(alive);
  if (!pids.length) return spared;
  logError('sweep ' + when + ': ending ' + pids.length + ' loitering process(es): ' + pids.join(' '), null);
  pids.forEach(jobRun.endTree);
  return spared;
}
function processPairs(rows) {
  let pairs = [];
  try {
    if (process.platform === 'linux') {
      pairs = fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d); }).map(function (d) {
        try { const st = fs.readFileSync('/proc/' + d + '/stat', 'utf8'); return [Number(d), Number(st.slice(st.lastIndexOf(')') + 2).split(' ')[1])]; } catch (e) { return null; }
      }).filter(Boolean);
    } else {
      pairs = (rows || []).map(function (r) { return [r.pid, r.parent]; });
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
function orphanChromes() {
  if (process.platform !== 'linux') return [];
  const route = spirit.requireScript('spirit/app/testicle/job/headlessbrowser/script.js').ROUTE.toLowerCase();
  const parentOf = function (d) { try { const st = fs.readFileSync('/proc/' + d + '/stat', 'utf8'); return Number(st.slice(st.lastIndexOf(')') + 2).split(' ')[1]) || 0; } catch (e) { return 0; } };
  const nameOf = function (d) { try { return fs.readFileSync('/proc/' + d + '/comm', 'utf8').trim(); } catch (e) { return ''; } };
  try {
    return fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d); }).filter(function (d) {
      let line = '';
      try { line = fs.readFileSync('/proc/' + d + '/cmdline', 'utf8').split('\0').join(' ').toLowerCase(); } catch (e) { return false; }
      if (line.indexOf(route) === -1 || line.indexOf('--remote-debugging-port') === -1 || line.indexOf('--type=') !== -1) return false;
      const up = parentOf(d);
      return up === 1 || nameOf(up) === 'systemd';
    }).map(Number);
  } catch (e) { return []; }
}
function chromesOn(profiles, rows) {
  const want = path.resolve(profiles).toLowerCase();
  if (process.platform === 'linux') {
    try {
      return fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d); }).filter(function (d) {
        try { return fs.readFileSync('/proc/' + d + '/cmdline', 'utf8').split('\0').join(' ').toLowerCase().indexOf(want) !== -1; } catch (e) { return false; }
      }).map(Number);
    } catch (e) { return []; }
  }
  return (rows || []).filter(function (r) { return r.line.toLowerCase().split('/').join(path.sep).indexOf(want) !== -1; }).map(function (r) { return r.pid; });
}
function waits(why) {
  if (why === waitedFor) return;
  waitedFor = why;
  let owed = 0;
  try { owed = classifyOwed(); } catch (e) { owed = -1; }
  if (owed) logError('runner waits, ' + owed + ' scripts owed a class: ' + why, null);
}
function nextJob() {
  if (job || quiet) { waits(job ? 'a job runs' : 'the quiet second'); return; }
  if (working || timer || pending.size) { waits(working ? 'a write runs' : timer ? 'a write is due' : pending.size + ' changes pending'); return; }
  const n = chooseJob();
  if (!n) { waits('nothing chosen'); lastSurvival.then(function () { if (!job) dropWorld(); }); if (!idle) { idle = true; wholeRunEnds(); runAllEnds(); sweep('after the run').then(function () { if (idle) PROCESSES.close(); }); } told(); return; }
  if (idle) wholeRunStarts();
  idle = false;
  if (n.classify) logError('runner: classifying ' + n.scripts.length + ' scripts (' + (preferences.get().interactive ? 'interactive' : 'auto') + ')', null);
  const many = !!(n.classify || n.batch);
  const sr = many ? null : scripts.get(n.script);
  const ur = many ? null : suiteTable.get(n.script, n.suite);
  const j = { script: n.script, suite: n.suite, title: n.title || '', scriptHash: (sr && sr.hash) || (many ? '' : hashOf(n.script)),
    suiteHash: n.classify ? classifierHash() : (ur && ur.hash) || hashOf(n.suite), started: Date.now(), kid: null, timer: null, killed: false,
    classify: !!n.classify, batch: !!n.batch, scripts: n.scripts || [], hashes: n.hashes || null, done: 0, seen: Object.create(null),
    reported: Object.create(null), whole: !!n.whole };
  j.expect = expectedOf(j);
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
    if (periodAt && j.started >= periodAt) periodExpect += j.expect > 0 ? j.expect : (j.expectDone || 0);
    if (j.release) j.release();
    if (j.timer) j.timer.stop();
    if (job === j) job = null;
    ending += 1;
    learnClassify(j);
    dropTimes(j);
    judgeStray(j);
    judgeStarts(j);
    judgeLeftovers(j);
    judgeSurvival(j);
    try { jobEnded(j); } catch (e) { logError('jobEnded ' + j.script + ' ' + j.suite, e); }
    ending -= 1;
    try { nextJob(); } catch (e) { logError('nextJob', e); }
    told();
  };
  const launch = function (extra, cwd) {
    if (done) return;
    if (j.killed || j.stopped) { end(); return; }
    j.cwd = cwd;
    j.worldAsk = (extra && extra.SPIRIT_WORLD_ASK) || '';
    if (!j.classify) j.runNames = runNames(cwd);
    j.mark = j.mark || String(process.pid) + '-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    ranAs.push({ mark: j.mark, suite: j.suite });
    while (ranAs.length > 200) ranAs.shift();
    j.launchedAt = Date.now();
    const env = suiteEnv(Object.assign({}, process.env, extra || {}, { [RUN_MARK]: j.mark }, pidFolder(j), timesEnv(j), listEnv()));
    j.kid = kidOf(j.classify ? classifyJob.start({ classifier: n.suite, scripts: j.scripts, cwd: cwd, env: env }) : suiteJob.start({ suite: n.suite, args: args.slice(1), cwd: cwd, env: env }));
    j.kid.on('exit', function (code) { j.exitCode = code; end(); });
    armLimit(j, jobLimitMs());
  };
  held.then(function () { return lastSurvival; }).then(function () { return sweep('before the run'); }).then(labEnv).then(function (lab) {
    return suiteRun(lab.SPIRIT_LAB_SHA).then(function (cwd) {
      if (DEBUG) launch(lab, cwd);
      else handWorld().then(function (w) {
        j.mark = String(process.pid) + '-' + Date.now() + '-' + Math.random().toString(36).slice(2);
        return handNode(w, j.mark).then(function () { launch(Object.assign({}, lab, w.env), cwd); });
      }, function () { launch(lab, cwd); });
    }, function (e) { logError('runner: no suite tree, ' + j.suite + ' not started', e); end(); });
  });
  armLimit(j, jobLimitMs());
}
const SUITES = { lab: null, door: null, clean: null };
function nodePort() {
  try { return Number(JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'state', 'environment.json'), 'utf8')).PORT) || 0; } catch (e) { return 0; }
}
function testicleDoor() {
  if (SUITES.door) return SUITES.door;
  const http = require('http');
  SUITES.door = new Promise(function (resolve, reject) {
    const door = http.createServer(function (q, r) {
      const parts = [];
      q.on('data', function (d) { parts.push(d); });
      q.on('end', function () {
        const body = Buffer.concat(parts);
        let call = '';
        try { call = String(JSON.parse(String(body)).call || ''); } catch (e) { call = ''; }
        if (q.method !== 'POST' || q.url !== '/spirit' || call.indexOf(TESTICLE_CALLS) !== 0) {
          r.writeHead(403, { 'content-type': 'application/json' });
          r.end(JSON.stringify({ ok: false, code: 'not-the-launching-node', error: 'a suite reaches the node that launched it only for testicle' }));
          return;
        }
        const port = nodePort();
        const on = http.request({ host: '127.0.0.1', port: port, path: '/spirit', method: 'POST', headers: Object.assign({}, q.headers, { host: '127.0.0.1:' + port }) }, function (a) { r.writeHead(a.statusCode, a.headers); a.pipe(r); });
        on.on('error', function () { if (!r.headersSent) r.writeHead(502); r.end(); });
        on.end(body);
      });
    });
    door.on('error', reject);
    door.listen(0, '127.0.0.1', function () { resolve(door.address().port); });
  });
  return SUITES.door;
}
const TESTICLE_CALLS = 'spirit.app.testicle.';
function treeState(root) {
  const said = jobRun.runSync({ command: 'git', args: ['status', '--porcelain', '--ignored', '--untracked-files=all'], cwd: root, limitMs: 30000 });
  return said.exitCode === 0 ? said.stdout : null;
}
async function suiteRun(sha) {
  if (!SUITES.lab) SUITES.lab = await LAB.node(LAB.POOLS.suite[LAB.NESTED ? 1 : 0]);
  const lab = SUITES.lab;
  const ready = async function () {
    const states = path.join(lab.run, 'spirit', 'state');
    const AUTH = spirit.requireScript('spirit/relayAuth/script.js');
    const identity = AUTH.loadIdentity(lab.run) || AUTH.generateIdentity(lab.name);
    fs.rmSync(states, { recursive: true, force: true });
    AUTH.saveIdentity(lab.run, identity);
    fs.rmSync(path.dirname(spirit.requireScript('spirit/tempFolder/script.js').path('x', { run: lab.run })), { recursive: true, force: true });
    fs.mkdirSync(states, { recursive: true });
    fs.writeFileSync(path.join(states, 'environment.json'), JSON.stringify({ PORT: await testicleDoor() }));
    if (DEBUG) {
      fs.rmSync(path.join(lab.run, STAND_IN), { recursive: true, force: true });
      fs.cpSync(path.join(RUN, STAND_IN), path.join(lab.run, STAND_IN), { recursive: true, force: true });
    }
    return treeState(lab.root);
  };
  const now = await ready();
  if ((sha && lab.sha !== sha) || now === null || now !== SUITES.clean) {
    await LAB.reset(lab.name, sha || lab.sha);
    if (sha) lab.sha = sha;
    SUITES.clean = await ready();
  }
  return lab.run;
}
let world = null;
let worldBoot = null;
let worldGone = Promise.resolve();
let worldsLiving = 0;
let treeChangedAt = 0;
const LAB = spirit.requireScript('spirit/testicle/labNodes/script.js');
let labShot = null;
function labEnv() {
  const head = LAB.headNow();
  if (labShot && labShot.at > treeChangedAt && labShot.head === head) return Promise.resolve(labShot.env);
  const at = Date.now();
  return Promise.resolve().then(function () { return LAB.snapshotNow(); }).then(function (s) {
    labShot = { at: at, head: s.head, env: s.head ? { SPIRIT_LAB_SHA: s.sha } : {} };
    return labShot.env;
  }, function () { return {}; });
}
const WORLD_TOOL = 'spirit/testicle/headLessChrome/script.js';
function handNode(w, mark) {
  const at = w && w.env && w.env.SPIRIT_WORLD_ASK;
  if (!at) return Promise.resolve();
  return fetch(at, { method: 'POST', body: mark }).then(function (r) { return r.text(); }).then(function () {}, function () {});
}
function handWorld() {
  if (world && treeChangedAt >= world.since) dropWorld();
  if (world) return Promise.resolve(world);
  if (!worldBoot) {
    const since = Date.now();
    worldBoot = worldGone.then(function () { return new Promise(function (resolve) {
      const kid = kidOf(jobRun.run({ job: 'spirit.app.testicle.engine', command: process.execPath, args: PATH.startArgs(WORLD_TOOL, ['--world']), cwd: RUN, env: suiteEnv(Object.assign({}, process.env)) }));
      worldsLiving += 1;
      worldGone = new Promise(function (gone) { kid.on('exit', gone); });
      kid.on('exit', function () { worldsLiving = Math.max(0, worldsLiving - 1); tellHeld(); });
      let said = false;
      const say = function (env) { if (said) return; said = true; world = { kid: kid, env: env, since: since }; resolve(world); if (worldDrop) { worldDrop = false; dropWorld(); } };
      kid.handle.onLine(function (line) {
        const b = /^@@BROKEN (.*)$/.exec(line);
        if (b) { worldBroken(b[1]); return; }
        const m = /^@@WORLD (.*)$/.exec(line);
        if (!m || said) return;
        let w = null; try { w = JSON.parse(m[1]); } catch (e) { w = null; }
        const env = {};
        if (w && w.base) { env.SPIRIT_MOUNT_BASE = w.base; env.SPIRIT_MOUNT_RUN = w.run; }
        if (w && w.chromePort) env.SPIRIT_CHROME_PORT = w.chromePort;
        if (w && w.ask) env.SPIRIT_WORLD_ASK = w.ask;
        say(env);
      });
      kid.on('exit', function () { if (world && world.kid === kid) { world = null; worldBoot = null; } say({}); });
    }); });
  }
  return worldBoot;
}
const ranAs = [];
function paused() { return publishing || !!broken; }
function tellHeld() { appServer.publish({ testicle: { broken: broken, busy: busyNow(), running: runningNow(), ttl: ttlNow() } }); }
function worldBroken(text) {
  let at = {};
  try { at = JSON.parse(text) || {}; } catch (e) { at = {}; }
  const left = ranAs.filter(function (r) { return r.mark === at.after; })[0];
  broken = 'the world is broken after ' + (left ? left.suite : 'no suite, at its start') + ': its node did not answer when the next run asked for it, so a suite left it stopped or broken';
  logError('runner: ' + broken + '; testicle runs nothing until a world comes up again', null);
  dropWorld();
  tellHeld();
  retryWorld();
}
function retryWorld() {
  if (brokenRetry) return;
  brokenRetry = setTimeout(function () {
    brokenRetry = null;
    if (!broken) return;
    Promise.resolve(handWorld()).then(function (w) {
      if (w && w.env && w.env.SPIRIT_MOUNT_BASE) { broken = ''; tellHeld(); soon(); }
      else retryWorld();
    }, function () { retryWorld(); });
  }, BROKEN_RETRY_MS);
  if (brokenRetry.unref) brokenRetry.unref();
}
let worldDrop = false;
function dropWorld() {
  if (!world) { if (worldBoot) worldDrop = true; return; }
  const w = world;
  world = null;
  worldBoot = null;
  swept = null;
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
  if (!j.launchedAt) {
    j.stopped = true;
    logError('runner: ' + j.suite + (j.script ? ' for ' + j.script : '') + ' not started: its world was not ready in ' + (j.limitMs || jobLimitMs()) + ' ms; it stays flagged', null);
    if (j.classify) classifyPressed = true;
    else front.unshift(j.batch ? { resume: true, script: '', suite: j.suite, title: '' } : { script: j.script, suite: j.suite, title: j.title || '' });
    return;
  }
  if (j.classify) { if (j.kid) killTree(j, 'killJob'); return; }
  const at = scriptAt(j);
  j.killedAt = at;
  if (at && there(at)) {
    const scriptHash = j.batch ? j.hashes[at] : j.scriptHash;
    killed.set(at + '|' + j.suite, { scriptHash: scriptHash, suiteHash: j.suiteHash });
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
const REPO_ROOT = path.resolve(RUN, '..', '..');
function git(args) {
  const said = jobRun.runSync({ command: 'git', args: args, cwd: REPO_ROOT });
  return said.exitCode === 0 ? Promise.resolve(said.stdout) : Promise.reject(new Error(String(said.stderr || 'git ' + args[0] + ' failed').trim()));
}
const titleRenamer = spirit.requireScript('spirit/app/testicle/titleRename/script.js').open(REPO_ROOT, git);
function renameTitle(script, suite, old, title) {
  return titleRenamer.rename(posix(path.relative(REPO_ROOT, path.join(RUN, suite))), old, title).catch(function (e) {
    if (e && e.refusal === 'push-failed') logError('testicle.title: push failed, put back', e);
    throw e;
  }).then(function () {
    const rows = testTable.ofTitle(suite, old);
    db.exec('BEGIN');
    try { testTable.eraseTitle(suite, old); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
    rows.forEach(function (r) { tell('testicle', serve.test(r), 'deleted'); });
    return { deleted: rows.length };
  });
}
function eraseUnreported(script, suite, started) {
  testTable.titlesOf(script, suite).filter(function (t) { return Number(t.last) < started; }).forEach(function (t) {
    const rows = testTable.rowsOf(script, suite, t.test);
    testTable.erase(script, suite, t.test);
    rows.forEach(function (r) { tell('testicle', serve.test(r), 'deleted'); });
  });
}
function eraseUnreportedElsewhere(suite, started, judged) {
  testTable.titlesElsewhere(suite, suite).filter(function (t) { return Number(t.last) < started && !!judged[t.script]; }).forEach(function (t) {
    const rows = testTable.rowsOf(t.script, suite, t.test);
    testTable.erase(t.script, suite, t.test);
    rows.forEach(function (r) { tell('testicle', serve.test(r), 'deleted'); });
  });
}
function live(script, suite) { const r = suiteTable.get(script, suite); return !!r && !r.deleted; }
function dropPair(script, suite) {
  testTable.titlesOf(script, suite).forEach(function (t) {
    const rows = testTable.rowsOf(script, suite, t.test);
    testTable.erase(script, suite, t.test);
    rows.forEach(function (x) { tell('testicle', serve.test(x), 'deleted'); });
  });
  if (suiteTable.drop(script, suite, Date.now())) tell('suite', serve.suite(suiteTable.get(script, suite)), 'deleted');
}
function jobEnded(j) {
  if (j.stopped) return;
  if (j.classify) return classifyEnded(j);
  if (j.wholeSuccess && !j.wholeBroke && !j.killed) {
    try { eraseUnreportedElsewhere(j.suite, j.started, j.reported || {}); } catch (e) { logError('eraseUnreportedElsewhere ' + j.suite, e); }
  }
  if (j.batch) {
    j.scripts.filter(function (s) { return !j.killed || s === j.killedAt; }).forEach(function (s) {
      try { jobEnded({ script: s, suite: j.suite, title: '', scriptHash: j.hashes[s], suiteHash: j.suiteHash, killed: j.killed, timedOut: j.timedOut, started: j.started, gotVerdict: !!(j.reported && j.reported[s]) }); }
      catch (e) { logError('jobEnded ' + s + ' ' + j.suite, e); }
    });
    return;
  }
  if (j.title) return;
  if (!j.killed && !j.timedOut && !j.gotVerdict && j.exitCode === 0 && ownTestOf(j.script) !== j.suite) { dropPair(j.script, j.suite); return; }
  const row = suiteTable.get(j.script, j.suite);
  const sr = scripts.get(j.script);
  if (!row || row.deleted || !sr || row.hash !== j.suiteHash || sr.hash !== j.scriptHash) {
    if (j.killed) logError('jobEnded: killed ' + j.script + ' ' + j.suite + ' left flagged: ' + (!row ? 'no suite row' : row.deleted ? 'deleted' : !sr ? 'no script row' : 'hashes moved'), null);
    return;
  }
  if (!j.killed && !row.test && j.gotVerdict) return;
  suiteTable.judge(j.script, j.suite, 'red', Date.now());
  suiteTable.reason(j.script, j.suite, GAP.reasonOf(j));
  tell('suite', serve.suite(suiteTable.get(j.script, j.suite)), 'updated');
  try { setResult(j.script, j.suite, ENDS, false, ENDS_SEVERITY, j.scriptHash, j.suiteHash, '', j.started ? Math.max(1, Date.now() - j.started) : 0, !!j.timedOut); }
  catch (e) { logError('jobEnded: the row ' + ENDS + ' of ' + j.script + ' ' + j.suite, e); }
}
function classifierRow(script, suiteHash) {
  const was = suiteTable.get(script, CLASSIFY);
  if (was && !was.deleted && was.hash === suiteHash) return;
  suiteTable.put(script, CLASSIFY, suiteHash, Date.now());
  tell('suite', serve.suite(suiteTable.get(script, CLASSIFY)), was && !was.deleted ? 'updated' : 'added');
}
function classifyEnded(j) {
  const now = Date.now();
  const toolDown = j.exitCode === TOOL_DOWN;
  if (toolDown) { classifyAfter = now + CLASSIFY_RETRY_MS; setTimeout(function () { try { nextJob(); } catch (e) { logError('nextJob', e); } }, CLASSIFY_RETRY_MS + 100); }
  let blamed = false;
  j.scripts.forEach(function (name) {
    const sr = scripts.get(name);
    if (!sr || sr.deleted || sr.hash !== j.hashes[name]) return;
    const row = testTable.current(name, CLASSIFY, CLASSIFYABLE);
    const unjudged = !row || Number(row.tested) < j.started || row.judged !== j.hashes[name];
    if (unjudged && (toolDown || blamed)) return;
    if (unjudged) {
      blamed = true;
      classifierRow(name, j.suiteHash);
      setResult(name, CLASSIFY, CLASSIFYABLE, false, CLASSIFY_SEVERITY, j.hashes[name], j.suiteHash);
      suiteTable.judge(name, CLASSIFY, 'red', now);
      tell('suite', serve.suite(suiteTable.get(name, CLASSIFY)), 'updated');
    }
    if (!unjudged && VERDICT.cleansUnheard({ killed: j.killed, reason: '' })) dropUnheard(name, CLASSIFY, Number(j.started) || 0);
    if (scripts.classified(name, j.hashes[name], now)) tell('script', serve.script(scripts.get(name)), 'updated');
  });
}
const LITTER = VERDICT.TITLES.LITTER;
const LITTER_SEVERITY = 0.7;
function runNames(dir) {
  let top = [];
  try { top = fs.readdirSync(dir); } catch (e) { top = []; }
  let changed = [];
  const said = jobRun.runSync({ command: 'git', args: ['status', '--porcelain', '--untracked-files=all', '--', '.'], cwd: dir, limitMs: 30000 });
  if (said.exitCode === 0) changed = said.stdout.split(/\r?\n/).filter(Boolean);
  return top.concat(changed).sort();
}
function judgeLitter(j, script, scriptHash) {
  if (!j || j.classify || !j.runNames) return;
  const now = runNames(j.cwd);
  const fresh = now.filter(function (n) { return j.runNames.indexOf(n) === -1; });
  j.runNames = now;
  try { setResult(script, j.suite, LITTER, !fresh.length, LITTER_SEVERITY, scriptHash, j.suiteHash); }
  catch (e) { logError('judgeLitter ' + script + ' ' + j.suite, e); }
}
const STRAY = VERDICT.TITLES.STRAY;
const STRAY_SEVERITY = 0.7;
function judgeStray(j) {
  if (!j || j.classify || j.batch || j.stopped || !j.script || !/\.js$/.test(j.suite)) return;
  let left = false;
  try { left = fs.existsSync(spirit.requireScript('spirit/tempFolder/script.js').path(j.suite.replace(/\.js$/, ''), { run: j.cwd })); }
  catch (e) { logError('judgeStray ' + j.script + ' ' + j.suite, e); return; }
  try { setResult(j.script, j.suite, STRAY, !left, STRAY_SEVERITY, j.scriptHash, j.suiteHash); }
  catch (e) { logError('judgeStray ' + j.script + ' ' + j.suite, e); }
}
const RUN_MARK = 'SPIRIT_TESTICLE_RUN';
function suiteEnv(env) {
  delete env.SPIRIT_JOB_ID;
  return env;
}
let timesRuns = 0;
let timesRoot = null;
function timesFolder() { if (!timesRoot) timesRoot = spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit/app/testicle/times'); return timesRoot; }
function listEnv() {
  try {
    const file = path.join(spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit/app/testicle/scripts'), 'list.json');
    fs.writeFileSync(file, JSON.stringify(scripts.all().filter(function (r) { return !r.deleted && thereKeep(r.name); }).map(function (r) { return r.name; })));
    return { SPIRIT_SCRIPT_LIST: file };
  } catch (e) { logError('listEnv', e); return {}; }
}
function timesEnv(j) {
  if (j.classify || j.whole) return {};
  const scripts = j.batch ? j.scripts : [j.script];
  const times = Object.create(null);
  testTable.timed(j.suite).forEach(function (r) {
    if (scripts.indexOf(r.script) === -1) return;
    if (!!r.verified && r.testHash && Number(r.ms) > 0) times[r.testHash] = Math.max(Number(times[r.testHash]) || 0, Number(r.ms));
  });
  if (!Object.keys(times).length) return {};
  try {
    const run = ++timesRuns;
    const env = {};
    j.timesFiles = [];
    { env.SPIRIT_TEST_TIMES = path.join(timesFolder(), 'times-' + run + '.json'); fs.writeFileSync(env.SPIRIT_TEST_TIMES, JSON.stringify(times)); j.timesFiles.push(env.SPIRIT_TEST_TIMES); }
    return env;
  } catch (e) { logError('timesEnv ' + j.script + ' ' + j.suite, e); dropTimes(j); return {}; }
}
function dropTimes(j) {
  if (!j || !j.timesFiles) return;
  j.timesFiles.forEach(function (file) { try { fs.rmSync(file, { force: true }); } catch (e) { logError('dropTimes ' + j.script + ' ' + j.suite, e); } });
  j.timesFiles = null;
}
const LEFTOVER = VERDICT.TITLES.LEFTOVER;
const LEFTOVER_SEVERITY = 0.7;
const ENDS = VERDICT.TITLES.ENDS;
const ENDS_SEVERITY = 0.8;
const SURVIVE_NODE = VERDICT.TITLES.SURVIVE_NODE;
const SURVIVE_BROWSER = VERDICT.TITLES.SURVIVE_BROWSER;
const SURVIVE_APPS = VERDICT.TITLES.SURVIVE_APPS;
const SURVIVE_SEVERITY = 0.8;
const STARTS_NOTHING = VERDICT.TITLES.STARTS_NOTHING;
const STARTS_NO_BROWSER = VERDICT.TITLES.STARTS_NO_BROWSER;
const STARTS_SEVERITY = 0.8;
const FLIPS_KEPT = 10;
let lastSurvival = Promise.resolve();
const RESTART_SUITE = ownTestOf('spirit/testicle/restart/script.js');
function judgeSurvival(j) {
  if (!j || j.classify || j.stopped || j.wholeLab || !j.worldAsk) return;
  const at = j.worldAsk;
  if (j.suite === RESTART_SUITE) {
    lastSurvival = lastSurvival.then(function () { return fetch(at).then(function (r) { return r.json(); }); }).then(null, function () {});
    return;
  }
  lastSurvival = lastSurvival.then(function () {
    return fetch(at).then(function (r) { return r.json(); }).then(null, function () { return { node: false, browser: false, apps: false, broke: ['the run world did not answer'] }; });
  }).then(function (a) {
    const said = a || {};
    if (Array.isArray(said.broke) && said.broke.length) logError('runner: during ' + j.suite + (j.script ? ' for ' + j.script : '') + ': ' + said.broke.join('; '), null);
    const on = j.batch ? j.scripts.map(function (s) { return [s, j.hashes[s]]; }) : j.script ? [[j.script, j.scriptHash]] : [];
    on.forEach(function (p) {
      const row = suiteTable.get(p[0], j.suite);
      if (!row || row.deleted) return;
      [[SURVIVE_NODE, said.node], [SURVIVE_BROWSER, said.browser], [SURVIVE_APPS, said.apps]].forEach(function (t) {
        try { setResult(p[0], j.suite, t[0], t[1] === true, SURVIVE_SEVERITY, p[1], j.suiteHash); }
        catch (e) { logError('judgeSurvival ' + p[0] + ' ' + j.suite, e); }
      });
    });
  }, function (e) { logError('judgeSurvival ' + j.suite, e); });
}
function linesIn(j) {
  return foldersIn(j.pids).map(function (f) {
    try { return JSON.parse(fs.readFileSync(path.join(j.pids, f), 'utf8')); } catch (e) { return null; }
  });
}
function judgeStarts(j) {
  if (!j || j.classify || j.stopped || !j.pids || !/\.js$/.test(j.suite)) return;
  const lines = linesIn(j);
  const own = STARTS.allowed(j.suite);
  const title = own ? STARTS_NO_BROWSER : STARTS_NOTHING;
  const gone = own ? STARTS_NOTHING : STARTS_NO_BROWSER;
  const starts = own ? STARTS.browsersOf(lines) : STARTS.startsOf(lines);
  if (starts.length) logError('runner: ' + j.suite + (j.script ? ' for ' + j.script : '') + ' started ' + starts.length + (own ? ' browser(s)' : ' node(s), browser(s) or relay(s)') + ': ' + starts.map(function (l) { return l.join(' '); }).join('; '), null);
  const stale = testTable.rowsOf(j.script, j.suite, gone);
  if (stale.length) {
    db.exec('BEGIN');
    try { testTable.eraseTitle(j.suite, gone); db.exec('COMMIT'); stale.forEach(function (g) { tell('testicle', serve.test(g), 'deleted'); }); } catch (e) { db.exec('ROLLBACK'); logError('judgeStarts ' + j.suite, e); }
  }
  const on = j.batch ? j.scripts.map(function (s) { return [s, j.hashes[s]]; }) : j.script ? [[j.script, j.scriptHash]] : [];
  on.forEach(function (p) {
    const row = suiteTable.get(p[0], j.suite);
    if (!row || row.deleted) return;
    try { setResult(p[0], j.suite, title, !starts.length, STARTS_SEVERITY, p[1], j.suiteHash); }
    catch (e) { logError('judgeStarts ' + p[0] + ' ' + j.suite, e); }
  });
}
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
    PROCESSES.list().then(function (rows) {
      if (!rows) return resolve([]);
      const kids = Object.create(null);
      const made = Object.create(null);
      rows.forEach(function (r) {
        (kids[r.parent] = kids[r.parent] || []).push(r.pid);
        if (r.made) made[r.pid] = r.made;
      });
      const from = (Number(j.launchedAt) || 0) - 1000;
      const until = (Number(j.endedAt) || Date.now()) + 1000;
      const fits = function (c, direct) { const t = made[c]; if (t === undefined) return process.platform !== 'win32'; return t >= from && (!direct || t <= until); };
      const out = [];
      (function down(pid, direct) { (kids[pid] || []).forEach(function (c) { if (out.indexOf(c) === -1 && c !== process.pid && fits(String(c), direct)) { out.push(c); down(String(c), false); } }); }(String(j.kid.pid), true));
      const noted = function (p) { try { return fs.statSync(path.join(j.pids, String(p))).mtimeMs; } catch (e) { return 0; } };
      foldersIn(j.pids).map(Number).forEach(function (p) { if (p && p !== process.pid && p !== j.kid.pid && out.indexOf(p) === -1 && made[p] >= from && made[p] <= until && made[p] <= noted(p) + 1000) { out.push(p); (kids[p] || []).forEach(function (c) { if (out.indexOf(c) === -1) out.push(c); }); } });
      resolve(out);
    });
  });
}
function endPids(pids) { pids.forEach(function (p) { try { process.kill(p, 'SIGKILL'); } catch (e) {  } }); }
const STOP_GRACE_MS = 5000;
function killTree(j, who) {
  swept = null;
  processesOf(j).then(function (pids) { askThenEnd(j, pids, who); }, function () { askThenEnd(j, [], who); });
}
function askThenEnd(j, pids, who) {
  const kid = j.kid;
  const over = function () { return kid.exitCode !== null || kid.signalCode !== null; };
  let done = false;
  const finish = function () {
    if (done) return;
    done = true;
    const named = foldersIn(j.pids).map(Number).filter(function (p) { return p && p !== process.pid && p !== kid.pid && pids.indexOf(p) === -1; });
    endPids(pids.concat(named).filter(alive));
    if (!over()) { try { kid.kill('SIGKILL'); } catch (e) { logError(who + ': the kill', e); } }
  };
  if (over()) { finish(); return; }
  kid.once('exit', finish);
  try { if (kid.connected) kid.send({ stop: true }); } catch (e) { logError(who + ': the stop message', e); }
  setTimeout(finish, STOP_GRACE_MS);
}
function judgeLeftovers(j) {
  LEFTOVERS.look(j, processesOf, endPids, function (x, clean, pids) {
    if (!clean) logError('runner: ' + x.suite + ' for ' + x.script + ' left ' + pids.length + ' process(es) running: ' + pids.join(' '), null);
    const row = suiteTable.get(x.script, x.suite);
    if (!row || row.deleted) return;
    try { setResult(x.script, x.suite, LEFTOVER, clean, LEFTOVER_SEVERITY, x.scriptHash, x.suiteHash); }
    catch (e) { logError('judgeLeftovers ' + x.script + ' ' + x.suite, e); }
  });
}
function setResult(script, suite, name, verified, severity, scriptHash, suiteHash, testHash, runMs, slow) {
  jobDebit(script, suite, name);
  const ownHash = String(testHash || '');
  const now = Date.now();
  const was = testTable.current(script, suite, name);
  const lands = RESULT.landing(was, { verified: verified, scriptHash: scriptHash, suiteHash: suiteHash, testHash: ownHash, runMs: runMs });
  const same = lands.same;
  const ms = lands.ms;
  let id = 0;
  let shedRows = [];
  db.exec('BEGIN');
  try {
    if (same) { id = Number(was.id); testTable.tested(id, { tested: now, judged: scriptHash, severity: severity, suiteHash: suiteHash, testHash: ownHash, ms: ms, slow: !verified && !!slow }); }
    else {
      if (was) testTable.retire(Number(was.id));
      shedRows = testTable.shed(script, suite, name, FLIPS_KEPT);
      id = testTable.add(script, suite, name, { verified: verified ? 1 : 0, tested: now, judged: scriptHash, severity: severity, suiteHash: suiteHash, testHash: ownHash, ms: ms, slow: !verified && !!slow });
    }
    db.exec('COMMIT');
  } catch (e) { db.exec('ROLLBACK'); throw e; }
  shedRows.forEach(function (r) { tell('testicle', serve.test(r), 'deleted'); });
  if (was && !same) tell('testicle', serve.test(testTable.row(Number(was.id))), 'updated');
  const out = serve.test(testTable.row(id));
  tell('testicle', out, same ? 'updated' : 'added');
  if (VERDICT.turnsRed(name, verified)) {
    const row = suiteTable.get(script, suite);
    if (row && !row.deleted && row.outcome !== 'red') { suiteTable.judge(script, suite, 'red', now); tell('suite', serve.suite(suiteTable.get(script, suite)), 'updated'); }
  }
  return out;
}
const TOP_SCRIPTS = 10;
const TOP_WALK = 500;
const topScripts = {
  all: function () {
    const out = [];
    const scripts = Object.create(null);
    const suites = Object.create(null);
    for (const r of testTable.redsBySeverity(TOP_WALK)) {
      if (out.length >= TOP_SCRIPTS) break;
      if (scripts[r.script] || suites[r.suite]) continue;
      scripts[r.script] = true;
      suites[r.suite] = true;
      out.push({ script: r.script, suite: r.suite, worst: Number(r.severity) });
    }
    return out;
  },
};
function topFix(rel) {
  if (isSuite(rel) || !topScripts.all().some(function (r) { return r.script === rel; })) return;
  const suites = testTable.redSuitesOf(rel).map(function (r) { return r.suite; }).filter(function (s) { return s !== CLASSIFY; });
  for (let k = suites.length - 1; k >= 0; k--) {
    for (let i = front.length - 1; i >= 0; i--) if (front[i].script === rel && front[i].suite === suites[k]) front.splice(i, 1);
    front.unshift({ script: rel, suite: suites[k], title: '' });
  }
  if (job && job.script !== rel) stopJob(job, rel + ' holds a top red and changed');
}
function stopJob(j, why, later) {
  if (!j || job !== j || j.killed || j.stopped) return;
  j.stopped = true;
  if (j.timer) j.timer.stop();
  logError('runner: stopped ' + (j.classify ? 'classifying' : j.suite + (j.batch ? ' (' + j.scripts.length + ' scripts)' : ' for ' + j.script)) + ': ' + why, null);
  if (j.kid) killTree(j, 'stopJob');
  if (j.whole) delete wholeAt[j.suite];
  else if (later) { if (!j.batch && !j.classify && there(j.suite)) suiteTable.put(j.script, j.suite, hashOf(j.suite), Date.now()); }
  else if (j.batch) front.push({ resume: true, script: '', suite: j.suite, title: '' });
  else if (!j.classify && !front.some(function (f) { return f.script === j.script && f.suite === j.suite; })) front.push({ script: j.script, suite: j.suite, title: j.title || '' });
}
function press(script, suite, title) {
  for (let i = front.length - 1; i >= 0; i--) if (front[i].script === script && front[i].suite === suite) front.splice(i, 1);
  front.unshift({ script: script, suite: suite, title: title || '' });
  queue = null;
  if (job && !(job.script === script && job.suite === suite)) stopJob(job, 'a press of ' + suite + ' for ' + script);
  if (!job && !quiet) nextJob();
}

function pairs() { return pairsFresh(); }
function runnersNow() {
  const files = Object.keys(tree.files());
  const at = function (base) {
    return files.filter(function (r) { return PATH.isRunner(r) && (base ? r.indexOf(base + '/') === 0 : r.indexOf(STAND_IN + '/') !== 0); }).sort().filter(function (r) { return there(r) && inScope(r); });
  };
  return at('').concat(DEBUG ? at(STAND_IN) : []);
}
function production(p) { return PATH.isProduction(p) && inScope(p) && !(DEBUG && p === CLASSIFY); }
function worldOf(r) { return r.indexOf(STAND_IN + '/') === 0 ? STAND_IN : ''; }
function pairsFresh() {
  return Promise.resolve().then(function () {
    const runners = runnersNow();
    return {
      forFile: function (rel) { return production(rel) ? runners.filter(function (r) { const w = worldOf(r); return !w || rel.indexOf(w + '/') === 0; }) : []; },
      forSuite: function (rel) {
        if (runners.indexOf(rel) === -1) return [];
        const w = worldOf(rel);
        return scripts.all().filter(function (r) { return !r.deleted && production(r.name) && (!w || r.name.indexOf(w + '/') === 0); }).map(function (r) { return r.name; });
      },
    };
  });
}

let shapedOwed = false;
function apply(changed, P) {
  const now = Date.now();
  const hashes = Object.create(null);
  const hash = function (rel) { if (!(rel in hashes)) hashes[rel] = hashOf(rel); return hashes[rel]; };
  let partsNow = null, classifiedBy = null;
  const parts = function () { if (!partsNow) partsNow = classifierParts(); return partsNow; };
  const classifier = function () { if (classifiedBy === null) classifiedBy = classifierHash(); return classifiedBy; };
  const files = new Set();
  const written = new Map();
  const retired = [];
  let wake = false;
  const had = Object.create(null);
  const before = function (k, get) { if (!(k in had)) had[k] = !!get(); };
  const touched = function (file, suite) { before('suite|' + file + '|' + suite, function () { return suiteTable.get(file, suite); }); written.set(file + '|' + suite, [file, suite]); };
  const fileUp = function (file) { before('script|' + file, function () { return scripts.get(file); }); scripts.put(file, hash(file), now); files.add(file); };
  const suiteUp = function (file, suite) { if (!fits(file, suite)) return; touched(file, suite); suiteTable.put(file, suite, hash(suite), now); };
  const suiteChanged = function (file, suite) { const was = suiteTable.get(file, suite); return !was || !!was.deleted || was.hash !== hash(suite); };
  const scriptUp = function (rel) {
    fileUp(rel);
    const suites = P.forFile(rel).slice();
    const own = ownTestOf(rel);
    if (there(own) && suites.indexOf(own) === -1) suites.push(own);
    suiteTable.ofScript(rel).forEach(function (r) { if (!r.deleted && isCognitive(r.suite) && there(r.suite) && suites.indexOf(r.suite) === -1) suites.push(r.suite); });
    suites.forEach(function (suite) { suiteUp(rel, suite); });
    if (there(CLASSIFY)) { touched(rel, CLASSIFY); suiteTable.put(rel, CLASSIFY, classifier(), now); }
  };
  let shaped = false;
  db.exec('BEGIN');
  try {
    changed.forEach(function (rel) {
      if (there(CLASSIFY) && parts().indexOf(rel) !== -1) {
        const ch = classifier();
        const stale = new Set(testTable.classifiedBy(CLASSIFY, ch));
        suiteTable.ofSuite(CLASSIFY).forEach(function (r) { if (!r.deleted && r.hash !== ch) stale.add(r.script); });
        stale.forEach(function (name) {
          if (!scripts.get(name)) return;
          touched(name, CLASSIFY);
          suiteTable.put(name, CLASSIFY, ch, now);
          before('script|' + name, function () { return scripts.get(name); });
          if (scripts.reclassify(name, now)) files.add(name);
        });
        if (stale.size) wake = true;
      }
      if (!/\.js$/.test(rel)) { shaped = true; return; }
      if (isSuite(rel)) {
        if (!there(rel) || !suiteTable.ofSuite(rel).length) shaped = true;
        if (!there(rel)) {
          suiteTable.ofSuite(rel).forEach(function (r) { touched(r.script, r.suite); });
          suiteTable.goneOfSuite(rel, now);
          const asScript = scripts.get(rel);
          if (asScript && !asScript.deleted) { before('script|' + rel, function () { return asScript; }); scripts.gone(rel, now); files.add(rel); }
          return;
        }
        const concerned = P.forSuite(rel).slice();
        const own = fileOfOwnTest(rel);
        if (there(own) && concerned.indexOf(own) === -1) concerned.push(own);
        concerned.forEach(function (file) { if (!scripts.get(file)) scriptUp(file); if (suiteChanged(file, rel)) suiteUp(file, rel); });
        suiteTable.ofSuite(rel).forEach(function (r) { if (!r.deleted && concerned.indexOf(r.script) === -1 && there(r.script) && suiteChanged(r.script, rel)) { touched(r.script, rel); suiteTable.put(r.script, rel, hash(rel), now); } });
        return;
      }
      if (DEBUG && rel === CLASSIFY) return;
      const known = scripts.get(rel);
      if (!there(rel) || !known || known.deleted) shaped = true;
      if (!there(rel)) { before('script|' + rel, function () { return scripts.get(rel); }); scripts.gone(rel, now); files.add(rel); suiteTable.ofScript(rel).forEach(function (r) { touched(r.script, r.suite); }); suiteTable.goneOfScript(rel, now); return; }
      const row = scripts.get(rel);
      if (row && !row.deleted && row.hash === hash(rel)) return;
      scriptUp(rel);
      if (rel !== 'spirit/script.js') dependency.dependents(rel).forEach(function (d) { const own = ownTestOf(d); if (d !== rel && there(d) && there(own)) suiteUp(d, own); });
    });
    shapedOwed = shapedOwed || shaped;
    const last = pending.size === 0;
    if (last && shapedOwed) suiteTable.reds().forEach(function (r) { const why = (suiteTable.get(r.script, r.suite) || {}).reason; if (isGeneral(r.suite) && there(r.script) && there(r.suite) && why !== 'hung' && why !== 'crashed') suiteUp(r.script, r.suite); });
    if (last && shapedOwed) { dropStale(); shapedOwed = false; }
    written.forEach(function (p) {
      const r = suiteTable.get(p[0], p[1]);
      if (!r || !r.deleted) return;
      testTable.ofSuite(p[0], p[1]).forEach(function (t) { testTable.retire(t.id); retired.push(t.id); });
    });
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  files.forEach(function (file) { const r = scripts.get(file); if (r) tell('script', serve.script(r), r.deleted ? 'deleted' : had['script|' + file] ? 'updated' : 'added'); });
  written.forEach(function (p) { const r = suiteTable.get(p[0], p[1]); if (r) tell('suite', serve.suite(r), r.deleted ? 'deleted' : had['suite|' + p[0] + '|' + p[1]] ? 'updated' : 'added'); });
  retired.forEach(function (id) { tell('testicle', serve.test(testTable.row(id)), 'updated'); });
  if (pending.size === 0) purgeGone();
  if (written.size || wake) soon();
}

function busyNow() { return working || !!timer || pending.size > 0 || getting > 0 || !!job || ending > 0 || !!quiet || runAllAsked > 0 || ttlLeft() > 0 || workPending || (publishing && worldsLiving > 0); }
function ttlLeft() { try { return ttlNow() || 0; } catch (e) { return 0; } }
function runningNow() {
  if (!job) return '';
  if (job.classify) return JSON.stringify({ classifier: job.suite, total: job.scripts.length, classified: job.done || 0, script: job.lastClassified || '', started: job.started });
  return JSON.stringify({ suite: job.suite, total: job.batch ? job.scripts.length : 1, started: job.started, tested: job.tested || 0, script: (job.last && job.last.script) || (job.batch ? job.scripts[0] : job.script) || '' });
}
function leadersNow() {
  return { test: testTable.topTest(), script: testTable.topScript() };
}
let owedTold = '';
let leadersAt = -1;
let leaders = { test: null, script: null };
var THERE_KEEP_MS = 3000;
var thereKept = new Map();
function thereKeep(rel) {
  const at = Date.now();
  const k = thereKept.get(rel);
  if (k && at - k.at < THERE_KEEP_MS) return k.is;
  if (thereKept.size > 5000) thereKept.clear();
  const is = there(rel);
  thereKept.set(rel, { at: at, is: is });
  return is;
}
var COUNTS_KEEP_MS = 2000;
var redsKept = null;
var COUNTS_GAP_MS = 250;
var countsDirty = false;
var countsLater = null;
function countsNow() {
  const age = redsKept ? Date.now() - redsKept.at : Infinity;
  if (redsKept && age < COUNTS_KEEP_MS && !(countsDirty && age >= COUNTS_GAP_MS)) {
    if (countsDirty && !countsLater) countsLater = setTimeout(function () { countsLater = null; toldOwed(); }, COUNTS_GAP_MS - age + 5);
    return redsKept;
  }
  countsDirty = false;
  const reds = testTable.reds().filter(function (r) { return thereKeep(r.script); }).length;
  redsKept = { at: Date.now(), reds: reds, blues: testTable.blueCount() };
  return redsKept;
}
var OWED_GAP_MS = 1000;
var owedToldAt = 0;
var owedLater = null;
function classifyOwed() { return scripts.owed(function (name) { return thereKeep(name); }); }
function owedSuites() {
  let n = suiteTable.owedRows() - suiteTable.flagged().filter(function (r) { return !isCognitive(r.suite) && (r.suite === CLASSIFY || !there(r.script) || !there(r.suite) || blocked(r.script)); }).length;
  const seen = new Set();
  front.forEach(function (f) {
    if (f.resume || f.whole) return;
    const k = f.script + '|' + f.suite;
    if (seen.has(k)) return;
    seen.add(k);
    const row = suiteTable.get(f.script, f.suite);
    if (!(row && Number(row.test) === 1 && !Number(row.deleted))) n += 1;
  });
  return n + WHOLE_RUNNERS.filter(function (r) { return wholeAt[r] !== treeChangedAt && there(r); }).length;
}
function owedNow() { return { suites: owedSuites(), classifications: classifyOwed() }; }
function toldOwed() {
  const since = Date.now() - owedToldAt;
  if (since < OWED_GAP_MS) {
    if (!owedLater) owedLater = setTimeout(function () { owedLater = null; toldOwed(); }, OWED_GAP_MS - since + 5);
    return;
  }
  owedToldAt = Date.now();
  let o = null;
  let reds = 0;
  let blues = 0;
  try {
    o = owedNow();
    const counts = countsNow();
    reds = counts.reds;
    blues = counts.blues;
    if (reds !== leadersAt) { leaders = leadersNow(); leadersAt = reds; }
  } catch (e) { return; }
  const top = leaders;
  const s = JSON.stringify([o, reds, blues, top]);
  if (s === owedTold) return;
  owedTold = s;
  const say = function () { const said = owedTold === s ? stateMessage(ttlNow()) : null; if (said) appServer.publish({ testicle: said }); };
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
    const said = stateMessage(ttlNow());
    if (said) appServer.publish({ testicle: said });
    tellTtl();
  }
  toldOwed();
}
function tell(table, row, change) { if (table === 'testicle') countsDirty = true; appServer.publish({ testicle: { table: table, row: row, change: change, busy: busyNow(), running: runningNow(), ttl: ttlNow() } }); toldOwed(); }

const pending = new Set();
let working = false;
let timer = null;
let getting = 0;
const WRITE_CHUNK = 64;
function kick(more) {
  if (working || timer || !pending.size) { told(); return; }
  timer = setTimeout(function () {
    timer = null;
    working = true;
    const changed = Array.from(pending).slice(0, WRITE_CHUNK);
    changed.forEach(function (rel) { pending.delete(rel); });
    pairs().then(function (P) { apply(changed, P); }).then(null, function (e) {
      logError('the write of a moment', e);
    }).then(function () { working = false; kick(true); if (!working && !timer && !pending.size) soon(); });
  }, more ? 0 : 50);
  told();
}

const tree = spirit.requireScript('spirit/fs/dataset/script.js');
const held = new Set();
function onFile(event, rel) {
  if (!rel || ignored(path.join(RUN, rel))) return;
  if (PATH.isTestState(rel)) return;
  treeChangedAt = Date.now();
  const script = /\.js$/.test(rel);
  if (!script && event === 'change' && rel !== MOUNT_PAGE) return;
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
scripts.restricted().forEach(function (name) { pruneUnfit(name); });
function startScan() {
  testTable.redScriptsOf(CLASSIFY).forEach(function (name) { scripts.reclassify(name, Date.now()); });
  const names = new Set(treeScripts());
  scripts.all().forEach(function (r) { names.add(r.name); });
  suiteTable.liveNames().forEach(function (name) { names.add(name); });
  names.forEach(function (n) { pending.add(n); });
  dropStale();
  suiteTable.goneRows().forEach(function (p) { testTable.retireOfPair(p.script, p.suite); });
  purgeMissing();
  purgeGone();
  scripts.all().forEach(function (r) { if (!r.deleted) refit(r.name); });
  kick();
}
whole();
soon();

function mostSevereFirst(rows, lean) {
  const bucket = createProbabilityBucket(Infinity);
  rows.forEach(function (row, i) { bucket.seatFor(1 - i / (rows.length + 1), { key: row.key, label: JSON.stringify(lean ? serve.lean(row) : row) }); });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
function refused(code) { return Object.assign(new Error(code), { refusal: code }); }
function wholeLab(a) {
  const suite = posix(String((a && a.suite) || '')).replace(/^\.?\//, '');
  if (!job || job.classify || job.suite !== suite) throw refused('suite-not-running');
  if (job.tested) throw refused('suite-past-first-test');
  job.wholeLab = true;
  dropWorld();
  armLimit(job, jobLimitMs());
  return worldGone.then(function () { return { started: true }; });
}


function run(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(script) || isSuite(script) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  if (!/\.js$/.test(suite) || suite.indexOf('..') !== -1 || !(isSuite(suite) || suiteTable.get(script, suite))) throw refused('not-a-suite');
  if (!there(script) || !there(suite)) throw refused('no-such-file');
  if (suite === CLASSIFY) {
    if (scripts.reclassify(script, Date.now())) tell('script', serve.script(scripts.get(script)), 'updated');
    classifyPressed = true;
    soon();
    return { started: true };
  }
  press(script, suite, String(a.testicle || ''));
  return { started: true };
}
const runAllResults = spirit.requireScript('spirit/app/testicle/runAllResults/script.js');
const runAllKept = runAllResults.open(path.join(STATE, 'runAllResults.json'));
let runAllNow = null;
const CLASSIFY_MS_FILE = path.join(STATE, 'classifyMs.json');
try { classifyMs = Number(JSON.parse(fs.readFileSync(CLASSIFY_MS_FILE, 'utf8')).ms) || 0; } catch (e) { classifyMs = 0; }
function learnClassify(j) {
  if (!j.classify || !(j.done > 1) || !j.firstAt) return;
  const per = Math.round((Number(j.lastAt) - Number(j.firstAt)) / (j.done - 1));
  if (!(per > 0)) return;
  classifyNext = per;
  try { fs.writeFileSync(CLASSIFY_MS_FILE, JSON.stringify({ ms: per })); } catch (e) { logError('classifyMs', e); }
}
function jobLeftMs(j) {
  if (!j.plan) {
    j.plan = new Map();
    j.left = 0;
    j.expectDone = 0;
    (j.batch ? j.scripts : [j.script]).forEach(function (s) {
      let rows = [];
      try { rows = testTable.ofSuite(s, j.suite); } catch (e) { rows = []; }
      if (!rows.length) return;
      const own = rows.reduce(function (t, r) { return t + (Number(r.ms) || 0); }, 0);
      const whole = Number((suiteTable.get(s, j.suite) || {}).ms) || 0;
      const share = Math.max(0, whole - own) / rows.length;
      rows.forEach(function (r) {
        if (Number(r.tested) >= (j.started || 0)) return;
        const ms = (Number(r.ms) || 0) + share;
        if (!(ms > 0)) return;
        j.plan.set(s + '\n' + r.test, ms);
        j.left += ms;
      });
    });
    j.overhead = j.expect > j.left ? j.expect - j.left : 0;
  }
  return j.left;
}
function jobDebit(script, suite, name) {
  const j = job;
  if (!j || !j.plan || j.classify || j.suite !== suite) return;
  const key = script + '\n' + name;
  const ms = j.plan.get(key);
  if (!ms) return;
  j.plan.delete(key);
  j.left = Math.max(0, j.left - ms);
  j.expectDone = (j.expectDone || 0) + ms;
}
function pairMs(r, fits, average) {
  if (!fits(r)) return -1;
  const ms = Number(r.ms) > 0 ? Number(r.ms) : Number((suiteTable.get(r.script, r.suite) || {}).ms) || 0;
  return ms > 0 ? ms : average(r.suite);
}
function expectedOf(j) {
  if (j.classify) return j.scripts.length * classifyMs;
  if (j.title) return 0;
  const average = kindAverages();
  let ms = 0;
  (j.batch ? j.scripts : [j.script]).forEach(function (s) { const r = suiteTable.get(s, j.suite); ms += r && Number(r.ms) > 0 ? Number(r.ms) : average(j.suite); });
  return ms;
}
function kindAverages() {
  let timed = [];
  try { timed = suiteTable.timed(); } catch (e) { timed = []; }
  return TTL.averages(timed, CLASSIFY, function () { return testTable.testAverage(CLASSIFY); });
}
let ttlParts = null;
const QUEUE_REST = 20;
let queue = null;
function queueNow(auto, mine, fits) {
  const at = Date.now();
  if (queue && queue.job === job && queue.auto === auto && at - queue.at < queue.cost * QUEUE_REST) return queue;
  const average = kindAverages();
  const q = { job: job, auto: auto, at: at, cost: 0, pending: false, ms: 0 };
  (auto ? suiteTable.flagged() : front).forEach(function (r) {
    if (mine(r)) return;
    const ms = pairMs(r, fits, average);
    if (ms >= 0) { q.pending = true; q.ms += ms; }
  });
  q.at = Date.now();
  q.cost = q.at - at;
  queue = q;
  return q;
}
function rawTtl() {
  let left = 0;
  const parts = { job: 0, classify: 0, queued: 0, runAll: !!runAllNow };
  ttlParts = parts;
  spentNow = 0;
  workPending = false;
  let known = false;
  const isHeld = paused();
  const auto = !preferences.get().interactive || !!runAllNow;
  const mine = function (r) { return !!job && !job.classify && r.suite === job.suite && (job.batch || r.script === job.script); };
  const fits = function (r) { return r.suite !== CLASSIFY && !isCognitive(r.suite) && thereKeep(r.script) && thereKeep(r.suite) && !blocked(r.script) && !unfit(r.script, r.suite); };
  if (job && !job.classify) {
    const ms = jobLeftMs(job) || (job.plan && job.plan.size === 0 && job.expect > 0 ? Math.max(0, job.expect - (Date.now() - (job.started || Date.now()))) : 0);
    if (ms > 0) { known = true; left += ms; parts.job = ms; }
  }
  if (classifyMs > 0 && ((job && job.classify) || (auto && !isHeld && Date.now() >= classifyAfter))) {
    const owed = scripts.unclassified().filter(function (r) { return thereKeep(r.name); }).length;
    if (owed > 0) { known = true; workPending = true; left += owed * classifyMs; parts.classify = owed * classifyMs; }
  }
  if (!isHeld) {
    const q = queueNow(auto, mine, fits);
    if (q.pending) workPending = true;
    if (q.ms > 0) { known = true; left += q.ms; parts.queued = q.ms; }
  }
  return known ? Math.floor(left) : undefined;
}
function ttlNow() {
  if (Date.now() - ttlMemoAt < 200 && ttlMemoJob === job) return ttlMemo;
  ttlMemoAt = Date.now();
  ttlMemoJob = job;
  ttlMemo = ttlFigured();
  return ttlMemo;
}
function ttlFigured() {
  const base = rawTtl();
  if (base === undefined) {
    if (!paused() && (job || working || timer)) { if (ceilAt >= 0) return ceilAt; return base; }
    ceilAt = -1;
    return base;
  }
  if (ceilAt < 0) { periodAt = job ? job.started : Date.now(); periodExpect = 0; }
  const took = Date.now() - periodAt;
  const running = job && !job.classify && job.started >= periodAt && job.plan ? (job.tested > 0 ? job.overhead || 0 : 0) + (job.expectDone || 0) : 0;
  const expected = periodExpect + running;
  const sc = TTL.scaled({ base: base, took: took, expected: expected, quietMs: Date.now() - Math.max(periodAt, recordedAt) });
  spentNow = sc.spent;
  const v = sc.ttl;
  ceilAt = v;
  return v;
}
let measuredOnce = false;
function measured() {
  if (!measuredOnce) measuredOnce = suiteTable.timed().some(function (r) { return r.suite !== CLASSIFY; }) || testTable.testAverage(CLASSIFY) > 0;
  return measuredOnce;
}
function stateMessage(v) {
  const b = busyNow();
  if (b && !(v > 0)) return measured() ? null : { busy: b, running: runningNow() };
  return Object.assign({ busy: b, running: runningNow() }, { ttl: v || 0 }, ttlParts ? { ttlParts: ttlParts } : {});
}
function tellTtl() {
  const v = ttlNow();
  if (v === undefined && classifyNext > 0) classifyMs = classifyNext;
  const said = stateMessage(v);
  if (v === undefined) { if (ttlTold && said) { ttlTold = 0; appServer.publish({ testicle: said }); } return; }
  ttlTold = v || 1;
  if (said) appServer.publish({ testicle: said });
}
setInterval(tellTtl, 1000).unref();

const CRASH_TITLE = 'it ran without a crash';
const CRASH_SEVERITY = 0.95;
const CRASH_SCAN_MS = 5000;
function crashedScripts() {
  const CRASH = spirit.requireScript('spirit/crashFile/script.js');
  const found = [];
  const seen = new Set();
  const add = function (dir, script) { if (!seen.has(dir) && there(script) && CRASH.read(dir)) { seen.add(dir); found.push({ script: script, dir: dir }); } };
  add(CRASH.nodeState(), 'spirit/server/script.js');
  const servers = [], cgis = [];
  scripts.all().forEach(function (r) { if (r.deleted) return; if (/\/server\/script\.js$/.test(r.name)) servers.push(r.name); else if (/\/cgi\/script\.js$/.test(r.name)) cgis.push(r.name); });
  servers.concat(cgis).forEach(function (name) { if (there(path.posix.join(path.posix.dirname(path.posix.dirname(name)), 'manifest.json'))) add(CRASH.appStateOf(name), name); });
  return found;
}
function crashScan() {
  crashedScripts().forEach(function (c) {
    const suite = ownTestOf(c.script);
    if (!suite || !there(suite)) return;
    const rows = testTable.rowsOf(c.script, suite, CRASH_TITLE);
    if (rows.some(function (r) { return r.current && !r.verified; })) return;
    try { setResult(c.script, suite, CRASH_TITLE, false, CRASH_SEVERITY, (scripts.get(c.script) || {}).hash || hashOf(c.script), (suiteTable.get(c.script, suite) || {}).hash || hashOf(suite)); } catch (e) { logError('crashScan ' + c.script, e); }
  });
}
function crashCleared(script, since) {
  crashedScripts().filter(function (c) { return c.script === script; }).forEach(function (c) {
    let at = 0;
    try { at = Number(JSON.parse(fs.readFileSync(path.join(c.dir, 'crash.json'), 'utf8')).at) || 0; } catch (e) { at = 0; }
    if (at && at < since) { try { fs.rmSync(path.join(c.dir, 'crash.json'), { force: true }); } catch (e) {  } }
  });
}
setInterval(function () { try { crashScan(); } catch (e) { logError('crashScan', e); } }, CRASH_SCAN_MS).unref();
function runAllEnds() {
  const was = runAllNow;
  runAllNow = null;
  tellTtl();
  if (!was) return;
  const rows = was.rows.map(function (r) { return suiteTable.get(r.script, r.suite); }).filter(Boolean);
  runAllKept.keep(runAllResults.entryOf(rows, testTable.testsSince(was.started), was.started, Date.now()));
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
const scriptJsonClear = spirit.requireScript('spirit/app/testicle/scriptJsonClear/script.js').open(RUN,
  function (name, full) { return PATH.isStateFolder(name) || PATH.isVendored(full); },
  function (file, e) { logError('scriptJson.clear ' + file, e); });
function clearScriptJson() {
  scriptJsonClear.clear();
  return {};
}
function runnable(r) { return r.suite !== CLASSIFY && !isCognitive(r.suite) && there(r.script) && there(r.suite) && !blocked(r.script) && !unfit(r.script, r.suite); }
function startRunAll() {
  const now = Date.now();
  const rows = suiteTable.live().filter(runnable);
  const held = Object.create(null);
  rows.forEach(function (r) { held[r.script + '|' + r.suite] = true; });
  scripts.all().forEach(function (sr) {
    const own = ownTestOf(sr.name);
    const row = { script: sr.name, suite: own, ms: 0 };
    if (!held[row.script + '|' + row.suite] && !isSuite(sr.name) && runnable(row)) rows.push(row);
  });
  rows.forEach(function (r) {
    suiteTable.put(r.script, r.suite, hashOf(r.suite), now);
    tell('suite', serve.suite(suiteTable.get(r.script, r.suite)), 'updated');
  });
  runAllNow = { started: now, rows: rows };
  labShot = null;
  tellTtl();
  if (job) stopJob(job, 'run.all', true);
  if (!job && !quiet) nextJob();
}
function runAllCancel() {
  if (!runAllNow) return { cancelled: false };
  runAllNow = null;
  tellTtl();
  front.length = 0;
  if (job && !job.classify) stopJob(job, 'run.all.cancel', true);
  return { cancelled: true };
}
function runRed() {
  const now = Date.now();
  const seen = Object.create(null);
  const rows = [];
  const queued = [];
  testTable.reds().forEach(function (r) {
    const key = r.script + '|' + r.suite;
    if (seen[key]) return;
    seen[key] = true;
    if (r.script === r.suite && WHOLE_RUNNERS.indexOf(r.suite) !== -1) { delete wholeAt[r.suite]; queued.push({ whole: true, script: r.suite, suite: r.suite, title: '' }); return; }
    if (runnable(r)) { rows.push({ script: r.script, suite: r.suite }); queued.push({ script: r.script, suite: r.suite, title: '' }); }
  });
  rows.forEach(function (r) {
    suiteTable.put(r.script, r.suite, hashOf(r.suite), now);
    tell('suite', serve.suite(suiteTable.get(r.script, r.suite)), 'updated');
  });
  queued.forEach(function (q) { if (!front.some(function (f) { return f.script === q.script && f.suite === q.suite; })) front.push(q); });
  tellTtl();
  if (!job && !quiet) nextJob();
  return { started: true };
}
var runAllAsked = 0;
var ending = 0;
function runAll() {
  runAllAsked += 1;
  told();
  pairs().then(function (P) {
    const missing = treeScripts().filter(function (rel) { const row = scripts.get(rel); return production(rel) && there(rel) && (!row || row.deleted); });
    if (missing.length) apply(missing, P);
  }, function () {  }).then(startRunAll).then(null, function (e) { logError('run.all', e); }).then(function () { runAllAsked -= 1; told(); });
  return { started: true };
}
function setPreferences(a) {
  const r = preferences.set(a && a.preferences);
  if (r.changed) {
    appServer.publish({ testicle: { preferences: r.preferences, busy: busyNow() } });
    if (r.preferences.interactive !== r.was.interactive) {
      if (!r.preferences.interactive) { if (!job && !quiet) nextJob(); }
      else if (job) stopJob(job, 'switched to interactive', true);
    }
  }
  return { preferences: r.preferences };
}
function heardPublish(row) {
  if (!row || row.id !== 'spirit.app.testicle.job.publishdata') return;
  const ended = row.status !== undefined && String(row.status) !== 'running';
  const told = row.app && row.app.job && typeof row.app.job.state === 'string';
  if (!told && !ended) return;
  const now = !ended && ['start', 'running', 'progress'].indexOf(String(row.app.job.state)) !== -1;
  if (now === publishing) return;
  publishing = now;
  if (publishing && job && !job.classify) stopJob(job, 'publishdata runs', true);
  if (publishing) dropWorld();
  tellHeld();
  if (!publishing) soon();
}
function hearPublish() {
  spirit.eventStream.subscribe({ onUpdate: heardPublish, onSnapshot: function (rows) { (rows || []).forEach(heardPublish); } });
}
hearPublish();
function classify(a) {
  const name = posix(String(a.script || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(name) || name.indexOf('..') !== -1 || ignored(path.join(RUN, name))) throw refused('not-a-production-script');
  if (a.browserOnly === true && a.nodeOnly === true) throw refused('bad-request');
  const row = scripts.get(name);
  if (!row || row.deleted) throw refused('no-such-file');
  const stale = !!(job && job.classify && job.hashes && job.hashes[name] !== undefined && job.hashes[name] !== row.hash);
  scripts.classify(name, { browserOnly: a.browserOnly === true ? 1 : 0, nodeOnly: a.nodeOnly === true ? 1 : 0, reClassify: stale ? 1 : 0, changed: Date.now() });
  if (typeof a.requires === 'string') { dependency.set(name, requiresOf(name, a.requires)); }
  const now = serve.script(scripts.get(name));
  tell('script', now, 'updated');
  pruneUnfit(name);
  if (refit(name)) soon();
  return now;
}
function busy() { return busyNow(); }
function scriptGet(a) {
  const name = posix(String(a.name || '')).replace(/^\.?\//, '');
  if (!/\.js$/.test(name) || isSuite(name) || name.indexOf('..') !== -1 || ignored(path.join(RUN, name))) throw refused('not-a-production-script');
  if (!there(name)) throw refused('no-such-file');
  const row = scripts.get(name);
  const own = ownTestOf(name);
  if (row && there(own) && !suiteTable.get(name, own)) {
    suiteTable.put(name, own, hashOf(own), Date.now());
    tell('suite', serve.suite(suiteTable.get(name, own)), 'added');
    soon();
  }
  if (row) return serve.script(row);
  getting += 1;
  told();
  return pairs().then(function (P) { apply([name], P); return serve.script(scripts.get(name)); })
    .finally(function () { getting -= 1; told(); });
}
function suiteSearch(a) {
  const words = String(a.text || '').trim();
  const bucket = createProbabilityBucket(Infinity);
  const script = String(a.script || '');
  let n = 0;
  (script ? suiteTable.ofScript(script) : suiteTable.everySuite().map(function (r) { return Object.assign({ script: '', outcome: '' }, r); })).forEach(function (r) {
    if (r.deleted) return;
    const row = serve.suite(r);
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
  const name = posix(words).replace(/^\.?\//, '');
  const row = scripts.get(name);
  const unlisted = /\.js$/.test(name) && !isSuite(name) && name.indexOf('..') === -1 && !ignored(path.join(RUN, name)) && there(name) && (!row || row.deleted);
  if (!unlisted) return searchScripts(words);
  getting += 1;
  told();
  return pairs().then(function (P) { apply([name], P); return searchScripts(words); })
    .finally(function () { getting -= 1; told(); });
}
function searchScripts(words) {
  const bucket = createProbabilityBucket(Infinity);
  let n = 0;
  scripts.all().forEach(function (r) {
    const row = serve.script(r);
    const lean = { name: row.name, changed: row.changed, reClassify: row.reClassify, browserOnly: row.browserOnly, nodeOnly: row.nodeOnly };
    const score = words ? Number(probabilityStringObjectMatch(words, lean)) || 0 : 1;
    n += 1;
    bucket.seatFor(score * (1 - 1e-9) + 1e-9 / (1 + n), { key: row.name, label: JSON.stringify(lean) });
  });
  const out = bucket.serialize(null, SEARCH_ROOM);
  return { items: out.items, more: !!out.more };
}
function dropUnheard(script, suite, since) {
  if (!since) return;
  VERDICT.unheard(testTable.ofSuite(script, suite), since).forEach(function (title) {
    const gone = testTable.rowsOf(script, suite, title);
    db.exec('BEGIN');
    try { testTable.erase(script, suite, title); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); logError('dropUnheard ' + suite + ' ' + title, e); return; }
    gone.forEach(function (g) { tell('testicle', serve.test(g), 'deleted'); });
  });
}
function suiteSuccess(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const toolWithRow = isSuite(script) && !!scripts.get(script);
  if (!/\.js$/.test(script) || (isSuite(script) && !toolWithRow) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  if (!suite || typeof a.success !== 'boolean') throw refused('bad-request');
  if (!there(script)) throw refused('no-such-file');
  const ran = job && job.batch && job.suite === suite && job.hashes && job.hashes[script] !== undefined ? job.hashes[script]
    : job && job.script === script && job.suite === suite ? job.scriptHash : null;
  const sr = scripts.get(script);
  if (ran && sr && sr.hash !== ran) return { script: script, suite: suite, success: a.success };
  if (suite === CLASSIFY) classifierRow(script, job && job.classify ? job.suiteHash : classifierHash());
  else if (there(suite) && !live(script, suite)) suiteTable.put(script, suite, hashOf(suite), Date.now());
  if (!suiteTable.get(script, suite)) throw refused('no-such-file');
  if (ran && job && job.suite === suite && job.reported) { job.reported[script] = true; if (job.batch && job.timer) armLimit(job, generalLimitMs()); }
  if (ran && job && job.suite === suite) judgeLitter(job, script, ran);
  suiteTable.judge(script, suite, a.success ? 'green' : 'red', Date.now());
  if (ran && job && job.suite === suite) {
    const now = Date.now();
    suiteTable.ms(script, suite, Math.max(0, now - (job.lastVerdict || job.launchedAt || job.started || now)));
    job.lastVerdict = now;
    if (job.script === script) job.gotVerdict = true;
    if (job.script === script && a.success && ownTestOf(script) === suite) crashCleared(script, Number(job.launchedAt || job.started) || 0);
    if (VERDICT.cleansUnheard({ killed: job.killed, reason: a.reason })) dropUnheard(script, suite, Number(job.launchedAt || job.started) || 0);
  }
  const broke = !a.success && (a.reason === 'crashed' || a.reason === 'hung');
  if (broke) suiteTable.reason(script, suite, a.reason);
  if (broke && suite !== CLASSIFY) {
    const scriptHash = ran || (sr && sr.hash) || hashOf(script);
    const suiteHash = (job && job.suite === suite && job.suiteHash) || (suiteTable.get(script, suite) || {}).hash || hashOf(suite);
    try { setResult(script, suite, ENDS, false, ENDS_SEVERITY, scriptHash, suiteHash); } catch (e) { logError('suiteSuccess: the row ' + ENDS + ' of ' + script + ' ' + suite, e); }
  }
  if (!a.success && a.reason === 'duplicate') suiteTable.reason(script, suite, 'duplicate titles');
  if (ran && job && job.suite === suite && job.started && !job.killed && !broke && suite !== CLASSIFY) eraseUnreported(script, suite, job.started);
  if (job && job.whole && job.suite === suite && script === suite) { if (broke) job.wholeBroke = true; else job.wholeSuccess = true; }
  tell('suite', serve.suite(suiteTable.get(script, suite)), 'updated');
  return { script: script, suite: suite, success: a.success };
}
function permit(a) {
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const title = String(a.title || '');
  if (!suite || !title) throw refused('bad-request');
  const row = db.prepare('SELECT * FROM testicle WHERE suite = ? AND test = ? AND current = 1').get(suite, title);
  if (!row) throw refused('no-such-test');
  const me = spirit.requireScript('spirit/relayAuth/script.js').loadIdentity(RUN);
  const P = spirit.requireScript('spirit/testPermit/script.js');
  if (!me || !me.privateKey || me.publicKey !== P.ownerKeyOf(RUN)) throw refused('owner-only');
  const e = P.make({ suite: suite, title: title, testHash: row.testHash, ms: row.ms }, me.privateKey);
  P.put(e, RUN);
  const rel = posix(path.relative(REPO_ROOT, P.fileOf(RUN)));
  return git(['add', '--', rel])
    .then(function () { return git(['commit', '-q', '-m', 'testicle: a time grant of ' + e.grantMs + ' ms for "' + title + '" in ' + suite, '--', rel]); })
    .then(function () { return git(['rev-parse', '--abbrev-ref', 'HEAD']); })
    .then(function (b) {
      const target = String(b).trim() === 'HEAD' ? 'master' : String(b).trim();
      return git(['push', '-q', 'origin', 'HEAD:refs/heads/' + target]).catch(function () {
        return git(['fetch', '-q', 'origin']).then(function () { return git(['rebase', '-q', 'origin/' + target]); })
          .then(function () { return git(['push', '-q', 'origin', 'HEAD:refs/heads/' + target]); });
      });
    })
    .then(function () { return { suite: e.suite, title: e.title, ms: e.ms, grantMs: e.grantMs, at: e.at }; }, function () { throw refused('push-failed'); });
}
function testTitle(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const old = String(a.oldTitle || '');
  if (!script || !suite || !old || script.indexOf('..') !== -1 || suite.indexOf('..') !== -1 || !/\.js$/.test(suite) || !isSuite(suite)) throw refused('bad-request');
  if (!testTable.rowsOf(script, suite, old).length) throw refused('no-such-test');
  const bad = titleProblem(a.title);
  if (bad) throw Object.assign(refused('bad-title'), { extra: { why: bad } });
  const title = spirit.normalizeString(a.title);
  if (title === old) throw refused('same-title');
  if (testTable.titleInSuite(suite, title)) throw refused('duplicate-title');
  if (!there(suite)) throw refused('no-such-file');
  return renameTitle(script, suite, old, title);
}
function setupStarts(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const name = String(a.test || '');
  if (!script || !suite || !name) throw refused('bad-request');
  const ours = !!job && !job.classify && job.suite === suite && (!job.batch || job.scripts.indexOf(script) !== -1);
  const held = ours && !!job.timer && !job.killed && !job.stopped && job.timer.hold();
  return !!held;
}
function testSet(a) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const name = String(a.test || '');
  const toolWithRow = isSuite(script) && !!scripts.get(script);
  if (!/\.js$/.test(script) || (isSuite(script) && !toolWithRow) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script))) throw refused('not-a-production-script');
  if (!suite || !name) throw refused('bad-request');
  if (!fits(script, suite)) throw refused('not-applicable');
  const severity = Math.max(0, Math.min(1, Number(a.severity) || 0));
  if (job && job.classify && suite === CLASSIFY && job.timer && !job.killed && !job.stopped && job.scripts.indexOf(script) !== -1) armLimit(job, silentLimitMs());
  if (job && !job.classify && job.suite === suite && (!job.batch || job.scripts.indexOf(script) !== -1)) { job.tested = (job.tested || 0) + 1; job.lastRecordAt = Date.now(); recordedAt = job.lastRecordAt; if (job.timer && !job.killed && !job.stopped) armLimit(job, silentLimitMs()); job.last = { script: script, test: name, ok: a.verified === true }; told(); }
  const row = scripts.get(script);
  if (!there(script)) throw refused('no-such-file');
  const stale = !row || (there(script) && row.hash !== hashOf(script));
  getting += 1;
  told();
  return Promise.resolve(stale && there(script) ? pairs().then(function (P) { apply([script], P); }) : null).then(function () {
    if (suite === CLASSIFY) classifierRow(script, job && job.classify ? job.suiteHash : hashOf(suite));
    else if (there(suite) && !live(script, suite)) {
      suiteTable.put(script, suite, hashOf(suite), Date.now());
      tell('suite', serve.suite(suiteTable.get(script, suite)), 'added');
      soon();
    }
    const asClassified = job && job.classify && suite === CLASSIFY && job.hashes && job.hashes[script] !== undefined ? job : null;
    const inBatch = job && job.batch && job.suite === suite && job.hashes[script] !== undefined ? job : null;
    const listed = asClassified || inBatch;
    const own = listed || (job && job.script === script && job.suite === suite ? job : null);
    let scriptHash = listed ? listed.hashes[script] : own ? own.scriptHash : ((scripts.get(script) || {}).hash || hashOf(script));
    let suiteHash = own ? own.suiteHash : ((suiteTable.get(script, suite) || {}).hash || hashOf(suite));
    const late = own ? null : killed.get(script + '|' + suite);
    const isLate = !!late && late.scriptHash === scriptHash && late.suiteHash === suiteHash;
    if (late && !isLate) killed.delete(script + '|' + suite);
    const out = setResult(script, suite, name, GAP.written(a.verified, true, isLate), severity, scriptHash, suiteHash, String(a.testHash || ''), a.ms, a.slow === true);
    if (isCognitive(suite) && suiteTable.get(script, suite)) {
      suiteTable.judge(script, suite, a.verified === true ? 'green' : 'red', Date.now());
      tell('suite', serve.suite(suiteTable.get(script, suite)), 'updated');
    }
    if (asClassified && !asClassified.seen[script]) { asClassified.seen[script] = true; asClassified.done += 1; asClassified.lastAt = Date.now(); if (!asClassified.firstAt) asClassified.firstAt = asClassified.lastAt; asClassified.lastClassified = script; told(); }
    return out;
  }).finally(function () { getting -= 1; told(); });
}
function dueSearch(a, words) {
  const suite = posix(String(a.suite || '')).replace(/^\.?\//, '');
  const title = String(a.test || '');
  if (!suite || !title) throw refused('bad-request');
  const judged = new Map(testTable.ofTitle(suite, title).filter(function (r) { return !!r.current; }).map(function (r) { return [r.script, r.judged]; }));
  const bucket = createProbabilityBucket(Infinity);
  let n = 0;
  scripts.all().forEach(function (r) {
    if (r.deleted || isSuite(r.name) || (a.script && r.name !== a.script) || judged.get(r.name) === r.hash || !there(r.name) || ignored(path.join(RUN, r.name))) return;
    const row = serve.script(r);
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
    if (a.slow === true && !(!row.verified && row.slow)) return false;
    return a.result === undefined || row.verified === (a.result === 'green');
  };
  if (a.test !== undefined) return mostSevereFirst(testTable.history(a.script, a.suite, a.test).map(serve.test).filter(kept));
  const rows = testTable.currents().filter(function (r) { return (a.script === undefined || r.script === a.script) && (a.suite === undefined || r.suite === a.suite); })
    .map(serve.test).filter(kept);
  if (words) {
    const score = new Map(rows.map(function (r) { return [r, Number(probabilityStringObjectMatch(words, r)) || 0]; }));
    rows.sort(function (x, y) { return score.get(y) - score.get(x); });
  }
  return mostSevereFirst(rows, true);
}
function reds() { return mostSevereFirst(testTable.reds().map(serve.test), true); }
const RED_FIRST = 10;
function redVerb() {
  const sure = testTable.reds().filter(function (r) { const sr = suiteTable.get(r.script, r.suite); return !(sr && sr.test && !sr.deleted); });
  return mostSevereFirst(sure.slice(0, RED_FIRST).map(serve.test), true);
}
function hold(a, caller) {
  const script = posix(String(a.script || '')).replace(/^\.?\//, '');
  if (!script) throw refused('key-missing');
  if (!/\.js$/.test(script) || isSuite(script) || script.indexOf('..') !== -1 || ignored(path.join(RUN, script)) || !there(script)) throw refused('not-a-production-script');
  const asker = String((caller && caller.key) || '');
  const row = scripts.get(script);
  const red = testTable.redSuitesOf(script).length > 0;
  const now = Date.now();
  const d = HOLD.decide({ by: row && row.heldBy, since: row && row.heldSince, red: red, asker: asker, holder: a.holder, now: now });
  if (d.clear) scripts.hold(script, '', 0);
  if (d.refused === 'held') throw Object.assign(refused('held'), { extra: { heldBy: d.heldBy, heldSince: d.heldSince } });
  if (d.refused) throw refused(d.refused);
  if (d.take) scripts.hold(script, asker, now);
  return { holder: d.holder };
}
const CODES = {
  'no-such-slot': { status: 404, text: 'no such slot in the lab' },
  'slot-free': { status: 409, text: 'that slot of the lab is free' },
  'node-not-up': { status: 504, text: 'the node of the slot did not come up' },
  'lab-full': { status: 409, text: 'every slot of the lab is held' },
  'not-a-production-script': { status: 400, text: 'not a production script' },
  'not-a-suite': { status: 400, text: 'not a suite' },
  'suite-not-running': { status: 409, text: 'that suite is not the one running' },
  'suite-past-first-test': { status: 409, text: 'that suite has already run a test' },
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
  'no-current-red': { status: 404, text: 'the script has no current red' },
  'not-the-asker': { status: 400, text: 'holder must be the asker\'s own ID' },
  'held': { status: 409, text: 'the script is held, and the hold has not expired' },
};

module.exports = { wholeLab: wholeLab, runRed: runRed, exposedSet: exposedSet, exposedGet: exposedGet, clearScriptJson: clearScriptJson, scriptSearch: scriptSearch, redVerb: redVerb, run: run, runAll: runAll, runAllCancel: runAllCancel, runLimitGet: runLimitGet, runLimitSet: runLimitSet, setPreferences: setPreferences, classify: classify, busy: busy, scriptGet: scriptGet, suiteSearch: suiteSearch,
  suiteSuccess: suiteSuccess, testTitle: testTitle, testSet: testSet, setupStarts: setupStarts, testSearch: testSearch, reds: reds, hold: hold, permit: permit, refused: refused, CODES: CODES };
