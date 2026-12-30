'use strict';


const SPIRIT = spirit;
const path = require('path');
const RUN_VARIABLES = Object.freeze(['SPIRIT_TESTICLE_RUN', 'SPIRIT_RUN_PIDS']);
function startedByTesticle() {
  const fs = require('fs');
  const mark = String(process.env[RUN_VARIABLES[0]] || '');
  const pids = String(process.env[RUN_VARIABLES[1]] || '');
  if (!mark || !pids || path.basename(pids) !== mark || path.basename(path.dirname(pids)) !== 'pids') return false;
  const owner = Number(mark.split('-')[0]);
  if (!(owner > 0)) return false;
  try { process.kill(owner, 0); } catch (e) { if (e.code !== 'EPERM') return false; }
  return fs.existsSync(path.join(pids, String(process.pid)));
}
if (!startedByTesticle()) {
  process.stderr.write('a suite runs only when testicle starts it: press it through spirit.app.testicle.run\n');
  process.exit(1);
}
function paths() { return SPIRIT.requireScript('spirit/path/script.js'); }
function titleType() { return SPIRIT.requireScript('spirit/type/string/description/script.js'); }
function titleProblem(v) { try { titleType().isValid(v); return ''; } catch (e) { return (e && e.message) || 'not a valid title'; } }

const STARS = '**************************************************************************';
const LINE_LENGTH = STARS.length;
const INDENT_LENGTH = 3;
const MAX_TITLE_LENGTH = LINE_LENGTH - INDENT_LENGTH * 4;
const PAD_STARS = '*'.repeat(INDENT_LENGTH);
const PAD_SPACES = ' '.repeat(INDENT_LENGTH);
const ICON = { SUCCESS: '✅', ERROR: '❌' };

function line(text) { console.log(PAD_STARS + PAD_SPACES + text); }
function titleLine(title) {
  let t = String(title);
  if (t.length > MAX_TITLE_LENGTH) t = t.substring(0, MAX_TITLE_LENGTH - 3) + '...';
  const padded = PAD_SPACES + t + PAD_SPACES;
  const start = (LINE_LENGTH - padded.length) / 2;
  let line = '';
  for (let i = 0; i < start; i++) line += '*';
  line += padded;
  for (let i = line.length; i < LINE_LENGTH; i++) line += '*';
  console.log(line);
}

const test = {
  counter: 0,
  successCount: 0,
  failureCount: 0,

  startTest: function (suite) {
    this.counter++; this.successCount = this.failureCount = 0;
    console.log('\n' + STARS);
    titleLine(suite);
    console.log(STARS + '\n');
  },
  reportSuccessFailureCount: function () {
    console.log('\n');
    if (this.successCount === 0 && this.failureCount === 0) { this.failureCount = 1; titleLine('nothing was judged ' + ICON.ERROR); }
    let result = 'Test completed.  ';
    if (this.successCount > 0) result += ICON.SUCCESS + ':' + this.successCount;
    if (this.successCount > 0 && this.failureCount > 0) result += '  ';
    if (this.failureCount > 0) result += ICON.ERROR + ':' + this.failureCount;
    titleLine(result);
    console.log('\n');
    if (this.failureCount > 0) process.exitCode = 1;
  },
};

const RUN_ROOT = SPIRIT.runRoot;
function runRel(f) {
  const r = path.relative(RUN_ROOT, f);
  const slashed = r.split(path.sep).join('/');
  return paths().inRun(slashed) ? slashed : '';
}
const ARGV = process.argv.slice(2);
const ONLY = ARGV.indexOf('--test') !== -1 ? String(ARGV[ARGV.indexOf('--test') + 1] || '') : null;
const PLAIN_ARGS = ARGV.filter(function (a, i) { return a.indexOf('--') !== 0 && ARGV[i - 1] !== '--test'; });
const SUITE_FILE = runRel(path.resolve(String(process.argv[1] || ''))) || path.basename(String(process.argv[1] || ''));
const SCRIPT = (function () {
  if (paths().isRunner(SUITE_FILE) && PLAIN_ARGS[0]) {
    for (const p of [path.resolve(PLAIN_ARGS[0]), path.join(RUN_ROOT, PLAIN_ARGS[0]), path.join(RUN_ROOT, '..', '..', PLAIN_ARGS[0])]) {
      const r = runRel(p);
      if (r && require('fs').existsSync(p)) return r;
    }
    return String(PLAIN_ARGS[0]);
  }
  return paths().isSuite(SUITE_FILE) ? paths().fileOfOwnTest(SUITE_FILE) : SUITE_FILE;
}());

let reportsOut = 0;
let firstSent = null;
let firstLanded = false;
const REPORTS_AHEAD = 200;
let reportGate = Promise.resolve();
const reportsLanded = [];
let reportChain = Promise.resolve();
const pendingOf = Object.create(null);
const lostReports = [];
function reportToTesticle(rec, verb, after) {
  reportsOut += 1;
  const sent = Promise.resolve(after).then(function () {
    return Promise.resolve(SPIRIT.requireScript('spirit/app/testicle/script.js')).then(function (f) {
      if (f instanceof Error) throw f;
      return f[verb || 'testicle.result'](Object.assign({}, rec));
    });
  }).then(null, function (e) {
    lostReports.push(String((e && (e.message || e)) || e).slice(0, 300));
  }).then(function () { reportsOut -= 1; });
  reportsLanded.push(sent);
  const key = String(rec.script || '');
  (pendingOf[key] = pendingOf[key] || []).push(sent);
  return sent;
}

function takesRow(rel) {
  const r = String(rel || '');
  if (!/\.js$/.test(r) || !paths().inRun(r) || paths().isSuite(r) || paths().inStateFolder(r) || paths().isVendored(r)) return false;
  try { return require('fs').statSync(path.join(RUN_ROOT, r)).isFile(); } catch (e) { return false; }
}

const ownTimeout = setTimeout;
const ownImmediate = setImmediate;
const SLEEP_MS = 100;
const PAGE_ASK_MS = 500;
const SLEEP_TITLE = 'no test sleeps on a fixed timer: every wait ends when what it waits for comes';
const sleptOf = Object.create(null);
const GLOBALS_TITLE = 'the suite adds no name to the global object or to process but spirit';
const REACH_TITLE = 'no production module loads a file of a test folder';
const reached = [];
(function watchReach() {
  const Module = require('module');
  const P = SPIRIT.requireScript('spirit/path/script.js');
  const relOf = function (f) { const r = path.relative(RUN_ROOT, String(f || '')).split(path.sep).join('/'); return r && r.indexOf('..') !== 0 && !path.isAbsolute(r) ? r : ''; };
  const CORE = 'spirit/script.js';
  const OWN = relOf(__filename);
  const callerOf = function (mod) {
    const direct = relOf(mod && mod.filename);
    if (direct && direct !== CORE) return direct;
    const frames = String(new Error().stack || '').split('\n').slice(1);
    for (let k = 0; k < frames.length; k++) {
      const m = /\(?((?:[A-Za-z]:)?[^():]+\.js):\d+:\d+\)?\s*$/.exec(frames[k]);
      const rel = m ? relOf(m[1]) : '';
      if (rel && rel !== CORE && rel !== OWN) return rel;
    }
    return '';
  };
  const plain = Module.prototype.require;
  Module.prototype.require = function (id) {
    let target = '';
    try { target = relOf(Module._resolveFilename(id, this)); } catch (e) { target = ''; }
    if (target && P.isUnderTest(target) && target !== SUITE_FILE) {
      const by = callerOf(this);
      if (by && by !== SUITE_FILE && !P.isUnderTest(by) && !P.isRunner(by)) reached.push(by + ' loads ' + target);
    }
    return plain.apply(this, arguments);
  };
}());
function testReach() { return reached.slice(); }
const namesNow = function () { return { g: Object.getOwnPropertyNames(globalThis), p: Object.getOwnPropertyNames(process) }; };
const namesHad = namesNow();
namesHad.g = null;
const namesReady = new Promise(function (resolve) {
  try {
    const bare = new (require('worker_threads').Worker)(new URL('data:text/javascript,' + encodeURIComponent('import { parentPort } from "node:worker_threads"; parentPort.postMessage(Object.getOwnPropertyNames(globalThis));')));
    bare.unref();
    bare.once('message', function (names) { if (Array.isArray(names)) namesHad.g = names; bare.terminate(); resolve(); });
    bare.once('error', function () { resolve(); });
    bare.once('exit', function () { resolve(); });
  } catch (e) { resolve(); }
});
function freshNames() {
  if (!namesHad.g) return ['the names of a bare node could not be read'];
  const now = namesNow();
  const fresh = now.g.filter(function (k) { return k !== 'spirit' && namesHad.g.indexOf(k) === -1; }).map(function (k) { return 'globalThis.' + k; })
    .concat(now.p.filter(function (k) { return namesHad.p.indexOf(k) === -1; }).map(function (k) { return 'process.' + k; }));
  now.g.forEach(function (k) { if (namesHad.g.indexOf(k) === -1) namesHad.g.push(k); });
  now.p.forEach(function (k) { if (namesHad.p.indexOf(k) === -1) namesHad.p.push(k); });
  return fresh;
}
function stackSites() {
  const keep = Error.prepareStackTrace;
  Error.prepareStackTrace = function (e, sites) { return sites; };
  const h = {};
  Error.captureStackTrace(h, stackSites);
  const sites = h.stack;
  Error.prepareStackTrace = keep;
  return Array.isArray(sites) ? sites : [];
}
function setterOf(sites) {
  for (const site of sites) {
    const file = site.getFileName() || '';
    if (!file || /^node:|^internal\//.test(file) || path.resolve(file) === __filename) continue;
    return runRel(path.resolve(file)) || '';
  }
  return '';
}
const ONE_TITLE = 'no check starts while another check still runs';
const runningBodies = new Set();
const overlapOf = Object.create(null);
function overlapped(t) {
  if (!runningBodies.size) return;
  const s = t.script || SCRIPT;
  (overlapOf[s] = overlapOf[s] || []).push({ test: String(t.title), during: Array.from(runningBodies).map(function (o) { return String(o.title); }) });
}
function slept(t, ms, at) { const s = t.script || SCRIPT; (sleptOf[s] = sleptOf[s] || []).push({ test: String(t.title), ms: ms, at: at }); }
function testCode(rel) { return /(^|\/)test\//.test(rel) || rel.indexOf('spirit/testicle/') === 0; }
const WATCH = SPIRIT.requireScript('spirit/testicle/testWatch/script.js');
const watched = WATCH.inNode(globalThis);
const EVALUATED = 'code the test ran in the page';
function setterInStack(stack) {
  const lines = String(stack || '').split('\n').slice(2);
  for (const l of lines) {
    if (/<anonymous>:\d+:\d+/.test(l)) return EVALUATED;
    const url = /(https?:\/\/[^/\s]+)?(\/[^\s():]+|[A-Za-z]:\\[^():]+?)(\?[^\s():]*)?:\d+:\d+/.exec(l);
    if (!url) continue;
    const where = url[2];
    if (/^node:|internal\//.test(where)) continue;
    const rel = url[1] ? where.replace(/^\//, '') : runRel(path.resolve(where));
    if (!rel || rel === 'spirit/script.js' || rel === 'spirit/testicle/testReport/script.js') continue;
    return rel;
  }
  return '';
}
function pageAsk(ws, exprs) {
  return new Promise(function (resolve) {
    let sock = null;
    const said = exprs.map(function () { return null; });
    let left = exprs.length;
    const done = function () { try { if (sock) sock.close(); } catch (e) {  } resolve(said); };
    const cap = ownTimeout(done, PAGE_ASK_MS);
    try { sock = new WebSocket(ws); } catch (e) { clearTimeout(cap); return resolve(said); }
    sock.onerror = function () { clearTimeout(cap); done(); };
    sock.onopen = function () { exprs.forEach(function (expr, k) { sock.send(JSON.stringify({ id: k + 1, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true } })); }); };
    sock.onmessage = function (m) {
      let o = null; try { o = JSON.parse(String(m.data)); } catch (e) { o = null; }
      if (!o || !(o.id >= 1 && o.id <= exprs.length) || said[o.id - 1] !== null) return;
      said[o.id - 1] = o.result && o.result.result ? o.result.result.value : '[]';
      if (--left === 0) { clearTimeout(cap); done(); }
    };
  });
}
const PAGE_KINDS = ['timers', 'errors', 'loads'];
async function pageWatch(since) {
  const out = { timers: [], errors: [], loads: [] };
  const port = process.env.SPIRIT_CHROME_PORT;
  if (!port) return out;
  let list = [];
  try { list = await fetch('http://127.0.0.1:' + port + '/json/list').then(function (r) { return r.json(); }); } catch (e) { return out; }
  for (const p of (Array.isArray(list) ? list : []).filter(function (x) { return x && x.type === 'page' && x.webSocketDebuggerUrl; })) {
    const said = await pageAsk(p.webSocketDebuggerUrl, PAGE_KINDS.map(function (k) { return WATCH.pageRead(since, k); }));
    PAGE_KINDS.forEach(function (k, i) {
      let rows = [];
      try { rows = JSON.parse(String(said[i] || '[]')); } catch (e) { rows = []; }
      (Array.isArray(rows) ? rows : []).forEach(function (r) { out[k].push(r); });
    });
  }
  return out;
}
async function watchedPages(t) {
  if (!t || !t.startedAt) return;
  const to = t.endedAt || Date.now();
  const page = await pageWatch(t.startedAt);
  watched.timers(t.startedAt).concat(page.timers).forEach(function (r) {
    if (!r || Number(r.at) > to || Number(r.ms) < SLEEP_MS) return;
    const at = setterInStack(r.stack);
    if (at === EVALUATED || (at && testCode(at))) slept(t, Number(r.ms), at);
  });
  page.errors.forEach(function (r) {
    if (!r || Number(r.at) > to) return;
    t.verdict = { pass: false, crash: true };
    process.stderr.write(ICON.ERROR + ' a page threw during ' + String(t.title) + ': ' + String(r.what || '').split('\n')[0] + '\n');
  });
  const P = SPIRIT.requireScript('spirit/path/script.js');
  page.loads.forEach(function (r) {
    if (!r || Number(r.at) > to) return;
    const by = setterInStack(r.stack);
    if (by && by !== EVALUATED && by !== SUITE_FILE && !P.isUnderTest(by) && !P.isRunner(by)) reached.push(by + ' loads ' + String(r.file));
  });
}
test.ranOut = function (ms) {
  const t = current;
  const n = Number(ms) || 0;
  if (n < SLEEP_MS || !t || t.done) return;
  const at = setterOf(stackSites());
  if (at && testCode(at)) slept(t, n, at);
};
const queue = [];
const afters = [];
let started = false;
function start() { if (!started) { started = true; ownImmediate(runAll); } }
test.runVariables = RUN_VARIABLES;
let forScript = '';
test.forScript = function (script, fn) {
  const was = forScript;
  forScript = String(script || '');
  try { fn(); } finally { forScript = was; }
};
let holds = 0;
let woken = null;
function wake() { if (woken) { const w = woken; woken = null; w(); } }
let wholeLabAsked = false;
test.wholeLab = function () { wholeLabAsked = true; };
function askWholeLab() {
  if (!wholeLabAsked) return Promise.resolve(null);
  return Promise.resolve(SPIRIT.requireScript('spirit/app/testicle/script.js')).then(function (f) {
    if (f instanceof Error) return null;
    return f['suite.whole.lab']({ suite: SUITE_FILE });
  }).then(null, function () { return null; });
}
test.hold = function () { holds += 1; start(); };
test.release = function () { holds = Math.max(0, holds - 1); wake(); };
let drains = [];
let fed = false;
test.feed = function (on) { fed = !!on; start(); wake(); };
test.drained = function () { return new Promise(function (r) { drains.push(r); start(); wake(); }); };
test.run = function (title, severity, body, opts) {
  const own = opts && typeof opts.script === 'string' && opts.script ? opts.script : forScript;
  const ruleModule = opts && typeof opts.module === 'string' ? opts.module : '';
  const why = opts && typeof opts.why === 'string' ? opts.why.trim() : '';
  const ownSuite = opts && typeof opts.suite === 'string' ? opts.suite : '';
  queue.push({ title: title, severity: severity, body: body, why: why, script: own, module: ruleModule, suite: ownSuite, setup: !!opts && opts.setup === true });
  start();
  wake();
};
test.over = function (title, severity, files, judge, opts) {
  const own = opts && typeof opts.script === 'string' && opts.script ? opts.script : forScript;
  const ruleModule = opts && typeof opts.module === 'string' ? opts.module : '';
  const why = opts && typeof opts.why === 'string' ? opts.why.trim() : '';
  const ownSuite = opts && typeof opts.suite === 'string' ? opts.suite : '';
  const t = { title: title, severity: severity, why: why, script: own, module: ruleModule, suite: ownSuite, over: true, judge: judge };
  t.body = typeof judge !== 'function' ? null : async function () {
    const list = typeof files === 'function' ? await files() : files;
    if (!Array.isArray(list)) return false;
    const failing = [];
    for (const f of list) {
      let v = false;
      try { v = await judge(f); } catch (e) { v = false; }
      if (v !== true) failing.push(String(f));
    }
    t.failing = failing;
    return failing.length === 0;
  };
  queue.push(t);
  start();
  wake();
};
const WAIT_MAX_MS = 50000;
test.waits = function (p) { const t = current; const w = Promise.resolve(p); if (t && !t.done && t.waits) t.waits(w); return w; };
test.after = function (fn) { afters.push(fn); start(); };
test.limitFor = function (body) { return limitOf({ body: body }); };

let current = null;
function settle(t, verdict) { if (current === t && !t.done) { t.done = true; t.endedAt = Date.now(); t.verdict = verdict; t.resolve(); } }
let crashedOutside = false;
function thrown() {
  if (current) { settle(current, { pass: false, crash: true }); return; }
  if (!crashedOutside) test.failureCount++;
  crashedOutside = true;
  holds = 0;
  start();
  wake();
}
process.on('uncaughtException', thrown);
process.on('unhandledRejection', thrown);
process.on('beforeExit', function () {
  if (started) return;
  started = true;
  test.reportSuccessFailureCount();
});
let aftersRan = false;
async function runAfters() { if (aftersRan) return; aftersRan = true; for (const fn of afters) { try { await fn(); } catch (e) {  } } }
let stopping = false;
function stopAsked() { if (stopping) return; stopping = true; runAfters().then(function () { process.exit(1); }, function () { process.exit(1); }); }
process.on('SIGTERM', stopAsked);
process.on('message', function (m) { if (m && m.stop === true) stopAsked(); });
if (process.channel) process.channel.unref();

const cutHeld = [];
const TIMED_FACTOR = 1.5;
const LEAST_MS = 50;
const NO_BEST_MS = 1000;
const GAP_MARGIN_MS = 100;
function engineLimits() { return SPIRIT.requireScript('spirit/app/testicle/engine/limits/script.js'); }
function gapCut() {
  return Math.max(0, Number(engineLimits().firstResultMs()) - GAP_MARGIN_MS);
}
function holdSilence(title) {
  return Promise.all(reportsLanded.slice()).then(function () {
    return SPIRIT.requireScript('spirit/app/testicle/script.js');
  }).then(function (f) {
    if (!f || f instanceof Error) return null;
    return f.setup({ script: SCRIPT, suite: SUITE_FILE, test: title });
  }).then(null, function () { return null; });
}
const LATE_SEVERITY = 0.9;
let timesHeld = null;
function bestTimes() {
  if (timesHeld) return timesHeld;
  timesHeld = {};
  const file = process.env.SPIRIT_TEST_TIMES;
  if (!file) return timesHeld;
  try {
    const v = JSON.parse(require('fs').readFileSync(file, 'utf8'));
    if (v && typeof v === 'object' && !Array.isArray(v)) timesHeld = v;
  } catch (e) { timesHeld = {}; }
  return timesHeld;
}
function bodyHash(t) { return require('crypto').createHash('sha256').update(String(t.over ? t.judge : t.body)).digest('hex').slice(0, 32); }
function limitOf(t) {
  const best = Number(bestTimes()[bodyHash(t)]);
  const own = best > 0 ? Math.max(LEAST_MS, Math.ceil(best * TIMED_FACTOR)) : NO_BEST_MS;
  let granted = 0;
  try { granted = SPIRIT.requireScript('spirit/testPermit/script.js').grantFor(t.suite || SUITE_FILE, cutTitle(t.title), bodyHash(t)); } catch (e) { granted = 0; }
  return Math.max(own, granted);
}

function one(t) {
  let wall = null;
  return new Promise(function (resolve) {
    t.resolve = resolve;
    current = t;
    t.startedAt = Date.now();
    const cut = gapCut();
    const limit = limitOf(t);
    const hung = function () { if (!t.done) t.tookMs = Math.max(1, Date.now() - began); settle(t, { pass: false, crash: true, hung: true }); };
    const over = function () { t.late = true; };
    let timer = ownTimeout(over, limit);
    wall = t.setup ? null : ownTimeout(hung, cut);
    let began = Date.now();
    let waits = 0;
    let since = 0;
    const on = function () {
      waits -= 1;
      if (waits > 0 || t.done) return;
      began += Date.now() - since;
      timer = ownTimeout(over, Math.max(0, limit - (Date.now() - began)));
    };
    t.waits = function (p) {
      if (waits === 0) { since = Date.now(); clearTimeout(timer); }
      waits += 1;
      const late = ownTimeout(over, Math.min(WAIT_MAX_MS, cut));
      p.then(function () { clearTimeout(late); on(); }, function () { clearTimeout(late); on(); });
    };
    const late = function () { return Date.now() - began > limit; };
    let answered;
    overlapped(t);
    runningBodies.add(t);
    try { answered = Promise.resolve(t.body()); } catch (e) { answered = Promise.reject(e); }
    const finished = function () { runningBodies.delete(t); };
    answered.then(finished, finished);
    answered.then(function (v) {
      clearTimeout(timer);
      if (t.done && t.verdict && t.verdict.hung) { t.realMs = Math.max(1, Date.now() - began); if (typeof t.realSend === 'function') t.realSend(t.realMs); return; }
      if (t.late || late()) { t.tookMs = Math.max(1, Date.now() - began); if (t.setup) t.needed = 'needed ' + t.tookMs + ' ms, past its limit of ' + limit + ' ms'; settle(t, { pass: false, late: true }); return; }
      t.tookMs = Math.max(1, Date.now() - began);
      settle(t, { pass: v === true });
    }, function () { settle(t, { pass: false, crash: true }); });
  }).then(function () { clearTimeout(wall); current = null; });
}

const TITLE_MAX_BYTES = 128;
function cutTitle(title) {
  const s = String(title).trim();
  if (Buffer.byteLength(s, 'utf8') <= TITLE_MAX_BYTES) return s;
  let out = '';
  let bytes = 0;
  for (const ch of s) {
    const b = Buffer.byteLength(ch, 'utf8');
    if (bytes + b > TITLE_MAX_BYTES) break;
    out += ch;
    bytes += b;
  }
  return out;
}
async function runAll() {
  await namesReady;
  await askWholeLab();
  test.startTest(SUITE_FILE);
  const seen = Object.create(null);
  const lastOf = function () { return ONLY === null ? queue.length - 1 : queue.map(function (t) { return t.title; }).indexOf(ONLY); };
  let doing = null;
  const held = Object.create(null);
  const reported = Object.create(null);
  const reasonOf = Object.create(null);
  const dupTitles = Object.create(null);
  const since = Object.create(null);
  const byOver = Object.create(null);
  const foreign = Object.create(null);
  const foreignVerdicts = function (script) {
    Object.keys(foreign).forEach(function (key) {
      const at = key.indexOf('\n');
      if (key.slice(0, at) !== script || foreign[key] === null) return;
      reportChain = reportToTesticle({ script: script, suite: key.slice(at + 1), success: foreign[key] }, 'suite.set', Promise.all(pendingOf[script] || [])) || reportChain;
      foreign[key] = null;
    });
  };
  const ranHere = Object.create(null);
  const sleepTold = Object.create(null);
  const sleepRow = function (script) {
    if (ONLY !== null || !ranHere[script] || sleepTold[script]) return;
    sleepTold[script] = true;
    const slept = sleptOf[script] || [];
    const pass = slept.length === 0;
    if (pass) { test.successCount++; line(SLEEP_TITLE + ' ' + ICON.SUCCESS); }
    else {
      test.failureCount++; line(SLEEP_TITLE + ' ' + ICON.ERROR);
      held[script] = false;
      slept.forEach(function (s) { process.stderr.write(ICON.ERROR + ' ' + script + ' | slept ' + s.ms + ' ms, set in ' + s.at + ', in the test: ' + s.test + '\n'); });
    }
    const testHash = require('crypto').createHash('sha256').update(SLEEP_TITLE).digest('hex').slice(0, 32);
    reportToTesticle({ script: script, suite: SUITE_FILE, test: cutTitle(SLEEP_TITLE), verified: pass, severity: 0.5, testHash: testHash }, undefined, reportGate);
  };
  const globalsTold = Object.create(null);
  const globalsRow = function (script) {
    if (ONLY !== null || !ranHere[script] || globalsTold[script]) return;
    globalsTold[script] = true;
    const fresh = freshNames();
    const pass = fresh.length === 0;
    if (pass) { test.successCount++; line(GLOBALS_TITLE + ' ' + ICON.SUCCESS); }
    else {
      test.failureCount++; line(GLOBALS_TITLE + ' ' + ICON.ERROR);
      held[script] = false;
      process.stderr.write(ICON.ERROR + ' ' + script + ' | names added: ' + fresh.join(', ') + '\n');
    }
    const testHash = require('crypto').createHash('sha256').update(GLOBALS_TITLE).digest('hex').slice(0, 32);
    reportToTesticle({ script: script, suite: SUITE_FILE, test: cutTitle(GLOBALS_TITLE), verified: pass, severity: 0.7, testHash: testHash }, undefined, reportGate);
  };
  const reachTold = Object.create(null);
  const reachRow = function (script) {
    if (ONLY !== null || !ranHere[script] || reachTold[script]) return;
    reachTold[script] = true;
    const loads = testReach();
    const pass = loads.length === 0;
    if (pass) { test.successCount++; line(REACH_TITLE + ' ' + ICON.SUCCESS); }
    else {
      test.failureCount++; line(REACH_TITLE + ' ' + ICON.ERROR);
      held[script] = false;
      loads.forEach(function (l) { process.stderr.write(ICON.ERROR + ' ' + script + ' | ' + l + '\n'); });
    }
    const testHash = require('crypto').createHash('sha256').update(REACH_TITLE).digest('hex').slice(0, 32);
    reportToTesticle({ script: script, suite: SUITE_FILE, test: cutTitle(REACH_TITLE), verified: pass, severity: 0.9, testHash: testHash }, undefined, reportGate);
  };
  const oneTold = Object.create(null);
  const oneRow = function (script) {
    if (ONLY !== null || !ranHere[script] || oneTold[script]) return;
    oneTold[script] = true;
    const over = overlapOf[script] || [];
    const pass = over.length === 0;
    if (pass) { test.successCount++; line(ONE_TITLE + ' ' + ICON.SUCCESS); }
    else {
      test.failureCount++; line(ONE_TITLE + ' ' + ICON.ERROR);
      held[script] = false;
      over.forEach(function (o) { process.stderr.write(ICON.ERROR + ' ' + script + ' | the check ' + o.test + ' started while still running: ' + o.during.join('; ') + '\n'); });
    }
    const testHash = require('crypto').createHash('sha256').update(ONE_TITLE).digest('hex').slice(0, 32);
    reportToTesticle({ script: script, suite: SUITE_FILE, test: cutTitle(ONE_TITLE), verified: pass, severity: 0.9, testHash: testHash }, undefined, reportGate);
  };
  const succeeded = function (script) {
    sleepRow(script);
    oneRow(script);
    reachRow(script);
    globalsRow(script);
    if (ONLY === null) foreignVerdicts(script);
    if (ONLY !== null || (reported[script] && !since[script])) return;
    reported[script] = true;
    since[script] = 0;
    const rec = { script: script, suite: SUITE_FILE, success: held[script] !== false };
    if (!rec.success && dupTitles[script]) rec.reason = 'duplicate';
    else if (!rec.success && reasonOf[script]) rec.reason = reasonOf[script];
    reportChain = reportToTesticle(rec, 'suite.set', Promise.all(pendingOf[script] || [])) || reportChain;
  };
  for (let i = 0; ; i++) {
    while (i > lastOf() && (holds > 0 || fed)) {
      const more = new Promise(function (r) { woken = r; });
      drains.splice(0).forEach(function (r) { r(); });
      await more;
    }
    if (i > lastOf()) break;
    const t = queue[i];
    const title = cutTitle(String(t.title));
    let sev = Number(t.severity);
    const script = t.script || SCRIPT;
    if (doing !== null && doing !== script) { succeeded(doing); if (!byOver[doing]) { reportGate = reportChain; if (reportsOut > REPORTS_AHEAD) await reportChain; } }
    if (doing !== script) { doing = script; if (!(script in held)) held[script] = true; line(script); }
    since[script] = (since[script] || 0) + 1;
    const once = script + '|' + title;
    if (seen[once]) { dupTitles[script] = true; held[script] = false; }
    if (firstSent && !firstLanded) { await firstSent; firstLanded = true; } else await new Promise(function (r) { ownImmediate(r); });
    if (titleProblem(title) || typeof t.severity !== 'number' || !(sev >= 0 && sev <= 1) || typeof t.body !== 'function') t.verdict = { pass: false, crash: true };
    else { if (t.setup) await holdSilence(title); await one(t); await watchedPages(t); ranHere[script] = true; }
    seen[once] = true;
    const v = t.verdict || { pass: false };
    const severity = v.late ? LATE_SEVERITY : v.crash ? 0.7 : (sev >= 0 && sev <= 1 ? sev : 0.7);
    const testHash = bodyHash(t);
    const row = function (rowScript, pass, rowSeverity) {
      if (pass) { test.successCount++; line(title + ' ' + ICON.SUCCESS + (t.needed ? ' (' + t.needed + ')' : '')); }
      else {
        test.failureCount++; line(title + ' ' + ICON.ERROR + (t.needed ? ' (' + t.needed + ')' : ''));
        if (t.module) process.stderr.write(ICON.ERROR + ' ' + rowScript + ' | ' + t.module + ' | ' + title + '\n');
      }
      const rowSuite = t.suite || SUITE_FILE;
      if (rowSuite !== SUITE_FILE) { const key = rowScript + '\n' + rowSuite; foreign[key] = !pass ? false : (foreign[key] === false ? false : true); }
      else if (!pass) held[rowScript] = false;
      const result = { script: rowScript, suite: rowSuite, test: title, verified: !!pass, severity: rowSeverity, testHash: testHash };
      if ((pass || v.late || v.hung) && t.tookMs > 0) result.ms = t.tookMs;
      if (!pass && (v.late || v.hung)) result.slow = true;
      if (!pass && v.hung && !(t.realMs > 0)) {
        let gone = false;
        t.realSend = function (ms) { if (gone) return; gone = true; if (ms > 0) result.ms = ms; const s = reportToTesticle(result, undefined, reportGate); if (!firstSent) firstSent = s; };
        cutHeld.push(t);
      } else {
        if (!pass && v.hung) result.ms = t.realMs;
        const sent = reportToTesticle(result, undefined, reportGate);
        if (!firstSent) firstSent = sent;
      }
    };
    const perFile = !!t.over && !v.pass && !v.crash && Array.isArray(t.failing) && t.failing.length > 0;
    const ownRows = perFile ? t.failing.filter(takesRow) : [];
    const refused = perFile && ownRows.length < t.failing.length;
    if (refused) row(script, false, severity);
    if (!perFile) {
      if (!v.pass && v.crash) reasonOf[script] = (v.hung || reasonOf[script] === 'hung') ? 'hung' : 'crashed';
      row(script, v.pass, severity);
    } else {
      for (const f of ownRows) {
        if (doing !== f) { succeeded(doing); doing = f; if (!(f in held)) { held[f] = true; byOver[f] = true; } line(f); }
        since[f] = (since[f] || 0) + 1;
        if (f !== script && seen[f + '|' + title]) { dupTitles[f] = true; held[f] = false; }
        seen[f + '|' + title] = true;
        row(f, false, severity);
      }
    }
  }
  if (crashedOutside && doing !== null) { held[doing] = false; reasonOf[doing] = 'crashed'; }
  if (doing !== null) { succeeded(doing); await reportChain; }
  cutHeld.forEach(function (t) { t.realSend(0); });
  await runAfters();
  test.reportSuccessFailureCount();
  await Promise.all(reportsLanded);
  if (lostReports.length) { process.stderr.write('\n' + lostReports.length + ' report(s) to testicle were refused or unheard and are lost, the first: ' + lostReports[0] + '\n'); }
  process.exit(test.failureCount > 0 || lostReports.length ? 1 : 0);
}

module.exports = test;
