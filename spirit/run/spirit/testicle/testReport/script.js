'use strict';


function spiritObject(asGlobal, inside) {
  const own = globalThis.spirit;
  const ownWindow = globalThis.window;
  globalThis.spirit = undefined;
  globalThis.window = undefined;
  let real = null;
  let got;
  try { real = require('../../script.js'); got = typeof inside === 'function' ? inside(real) : real; }
  finally { globalThis.spirit = own !== undefined ? own : ((asGlobal && real) || undefined); globalThis.window = ownWindow; }
  return got;
}
const path = require('path');
function kind() { return require('../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js'); }
let TITLE_TYPE = null;
function titleType() {
  if (!TITLE_TYPE) {
    const before = new Set(loadedNow());
    TITLE_TYPE = spiritObject(false, function (real) { return real.requireScript('spirit/type/string/description/script.js'); });
    loadedNow().forEach(function (k) { if (!before.has(k)) reporterOwn.add(k); });
  }
  return TITLE_TYPE;
}
function titleProblem(v) { try { titleType().isValid(v); return ''; } catch (e) { return (e && e.message) || 'not a valid title'; } }

const STARS = '**************************************************************************';
const LINE_LENGTH = STARS.length;
const INDENT_LENGTH = 3;
const MAX_TITLE_LENGTH = LINE_LENGTH - INDENT_LENGTH * 4;
const PAD_STARS = '*'.repeat(INDENT_LENGTH);
const PAD_SPACES = ' '.repeat(INDENT_LENGTH);
const ICON = { SUCCESS: '✅', ERROR: '❌' };

const RECORD_WAIT_MS = 10000;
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

const RUN_ROOT = path.join(__dirname, '..', '..', '..');
function runRel(f) {
  const r = path.relative(RUN_ROOT, f);
  return r && r.indexOf('..') !== 0 && !path.isAbsolute(r) ? r.split(path.sep).join('/') : '';
}
const ARGV = process.argv.slice(2);
const ONLY = ARGV.indexOf('--test') !== -1 ? String(ARGV[ARGV.indexOf('--test') + 1] || '') : null;
const PLAIN_ARGS = ARGV.filter(function (a, i) { return a.indexOf('--') !== 0 && ARGV[i - 1] !== '--test'; });
const SUITE_FILE = runRel(path.resolve(String(process.argv[1] || ''))) || path.basename(String(process.argv[1] || ''));
const SCRIPT = (function () {
  if (/^(?:spirit\/app\/testicle\/temp\/)?spirit\/testicle\/run\/[^/]+\/script\.js$/.test(SUITE_FILE) && PLAIN_ARGS[0]) {
    for (const p of [path.resolve(PLAIN_ARGS[0]), path.join(RUN_ROOT, PLAIN_ARGS[0]), path.join(RUN_ROOT, '..', '..', PLAIN_ARGS[0])]) {
      const r = runRel(p);
      if (r && require('fs').existsSync(p)) return r;
    }
    return String(PLAIN_ARGS[0]);
  }
  const dir = path.posix.dirname(SUITE_FILE);
  const above = path.posix.basename(dir) === 'test' ? path.posix.dirname(dir) : dir;
  return (above === '.' ? '' : above + '/') + path.posix.basename(SUITE_FILE);
}());

let testicle = null;
(function warm() {
  try {
    spiritObject(true, function (real) {
      globalThis.spirit = real;
      real.requireScript('spirit/app/testicle/script.js');
      ['testicle.result', 'suite.set'].forEach(function (verb) {
        let held = null;
        try { held = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'app', 'testicle', verb + '.json'), 'utf8')); } catch (e) { held = null; }
        const seen = {};
        (function walk(v) {
          if (typeof v === 'string') { const p = v.replace(/\?$/, ''); if (/^spirit\/.*\/script\.js$/.test(p) && !seen[p]) { seen[p] = true; let m = null; try { m = real.requireScript(p); } catch (e) { m = null; } if (m && typeof m.then !== 'function' && m.members && typeof m.members === 'object') walk(m.members); } }
          else if (Array.isArray(v)) v.forEach(walk);
          else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { walk(v[k]); });
        }(held && [held.request, held.reply]));
      });
    });
  } catch (e) {  }
}());
let reportsOut = 0;
let lastSent = null;
let sentOnce = false;
const LANDING_MS = 5;
const FIRST_LANDING_MS = 2000;
const REPORTS_AHEAD = 200;
let reportGate = Promise.resolve();
const reportsLanded = [];
let reportChain = Promise.resolve();
const pendingOf = Object.create(null);
let nowhere = process.env.SPIRIT_NO_TESTICLE === '1';
const lostReports = [];
function unreachable(e) { return !!e && (e.code === 'no-node' || (!!e.cause && e.cause.code === 'ECONNREFUSED')); }
const reporterOwn = new Set();
function loadedNow() { return Object.keys(require.cache); }
function reportToTesticle(rec, verb, after) {
  const before = new Set(loadedNow());
  try {
    const real = spiritObject(true);
    testicle = testicle || real.requireScript('spirit/app/testicle/script.js');
    if (testicle && typeof testicle.then === 'function') testicle.then(null, function () {  });
    loadedNow().forEach(function (k) { if (!before.has(k)) reporterOwn.add(k); });
    reportsOut += 1;
    const once = function () {
      if (nowhere) return Promise.resolve();
      testicle = testicle || real.requireScript('spirit/app/testicle/script.js');
      if (testicle && typeof testicle.then === 'function') testicle.then(null, function () {  });
      return Promise.resolve(testicle).then(function (f) { return f[verb || 'testicle.result'](Object.assign({}, rec)); }, function (e) { testicle = null; throw e; });
    };
    const wait = function () { return new Promise(function (r) { ownTimeout(r, 1000); }); };
    const sent = Promise.resolve(after).then(function () {
      const again = function (e) { if (unreachable(e)) { nowhere = true; return undefined; } return wait().then(once); };
      return once().catch(again).catch(again)
        .catch(function (e) { if (nowhere || unreachable(e)) return; lostReports.push(String((e && (e.message || e)) || e).slice(0, 300)); });
    }).then(function () { reportsOut -= 1; });
    reportsLanded.push(sent);
    const key = String(rec.script || '');
    (pendingOf[key] = pendingOf[key] || []).push(sent);
    return sent;
  } catch (e) {  }
}

let vendoredFolders = null;
function vendored(rel) {
  if (!vendoredFolders) {
    const before = new Set(loadedNow());
    vendoredFolders = spiritObject(true, function (real) { return real.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS; });
    loadedNow().forEach(function (k) { if (!before.has(k)) reporterOwn.add(k); });
  }
  return vendoredFolders.holds(path.join(RUN_ROOT, rel));
}
function takesRow(rel) {
  const r = String(rel || '');
  if (!/\.js$/.test(r) || path.isAbsolute(r) || r.indexOf('..') !== -1) return false;
  if (kind().ownTest(r)) return false;
  if (r.split('/').some(function (part) { return part === 'state' || part === 'app-state' || part === '.git'; })) return false;
  try { if (vendored(r)) return false; } catch (e) { return false; }
  try { return require('fs').statSync(path.join(RUN_ROOT, r)).isFile(); } catch (e) { return false; }
}

const ownTimeout = setTimeout;
const ownImmediate = setImmediate;
const SLEEP_MS = 100;
const SLEEP_TITLE = 'no test sleeps on a fixed timer: every wait ends when what it waits for comes';
const sleptOf = Object.create(null);
function setterOf(stack) {
  const lines = String(stack || '').split('\n').slice(1);
  for (const l of lines) {
    const m = /\((.*):\d+:\d+\)\s*$/.exec(l) || /at (.*):\d+:\d+\s*$/.exec(l);
    if (!m) continue;
    const file = m[1];
    if (/^node:|^internal\//.test(file) || path.resolve(file) === __filename) continue;
    return runRel(path.resolve(file)) || '';
  }
  return '';
}
function testCode(rel) { return /(^|\/)test\//.test(rel) || rel.indexOf('spirit/testicle/') === 0; }
global.setTimeout = function (fn, ms) {
  const n = Number(ms) || 0;
  const t = current;
  if (n < SLEEP_MS || !t || typeof fn !== 'function') return ownTimeout.apply(this, arguments);
  const at = setterOf(new Error().stack);
  if (!at || !testCode(at)) return ownTimeout.apply(this, arguments);
  const args = Array.prototype.slice.call(arguments);
  args[0] = function () {
    if (current === t && !t.done) { const s = t.script || SCRIPT; (sleptOf[s] = sleptOf[s] || []).push({ test: String(t.title), ms: n, at: at }); }
    return fn.apply(this, arguments);
  };
  return ownTimeout.apply(this, args);
};
const queue = [];
const afters = [];
let started = false;
function start() { if (!started) { started = true; ownImmediate(runAll); } }
test.limit = Object.freeze({ quick: 1000, slow: 15000, long: 30000 });
let forScript = '';
test.forScript = function (script, fn) {
  const was = forScript;
  forScript = String(script || '');
  try { fn(); } finally { forScript = was; }
};
let holds = 0;
let woken = null;
function wake() { if (woken) { const w = woken; woken = null; w(); } }
test.hold = function () { holds += 1; start(); };
test.release = function () { holds = Math.max(0, holds - 1); wake(); };
let drains = [];
let fed = false;
test.feed = function (on) { fed = !!on; start(); wake(); };
test.drained = function () { return new Promise(function (r) { drains.push(r); start(); wake(); }); };
test.run = function (title, severity, body, limitMs, opts) {
  const own = opts && typeof opts.script === 'string' && opts.script ? opts.script : forScript;
  const ruleModule = opts && typeof opts.module === 'string' ? opts.module : '';
  const why = opts && typeof opts.why === 'string' ? opts.why.trim() : '';
  const ownSuite = opts && typeof opts.suite === 'string' ? opts.suite : '';
  queue.push({ title: title, severity: severity, body: body, limit: limitMs, why: why, script: own, module: ruleModule, suite: ownSuite });
  start();
  wake();
};
test.over = function (title, severity, files, judge, limitMs, opts) {
  const own = opts && typeof opts.script === 'string' && opts.script ? opts.script : forScript;
  const ruleModule = opts && typeof opts.module === 'string' ? opts.module : '';
  const why = opts && typeof opts.why === 'string' ? opts.why.trim() : '';
  const ownSuite = opts && typeof opts.suite === 'string' ? opts.suite : '';
  const t = { title: title, severity: severity, limit: limitMs, why: why, script: own, module: ruleModule, suite: ownSuite, over: true, judge: judge };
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

let current = null;
function settle(t, verdict) { if (current === t && !t.done) { t.done = true; t.verdict = verdict; t.resolve(); } }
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

const TIMED_FLOOR_MS = 2000;
const TIMED_FACTOR = 5;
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
let limitsHeld = null;
function handLimits() {
  if (limitsHeld) return limitsHeld;
  limitsHeld = {};
  const file = process.env.SPIRIT_TEST_LIMITS;
  if (!file) return limitsHeld;
  try {
    const v = JSON.parse(require('fs').readFileSync(file, 'utf8'));
    if (v && typeof v === 'object' && !Array.isArray(v)) limitsHeld = v;
  } catch (e) { limitsHeld = {}; }
  return limitsHeld;
}
function limitOf(t) {
  const byHand = Number(handLimits()[t.title]);
  if (byHand > 0) return byHand;
  const fixed = Number(t.limit) > 0 ? Number(t.limit) : test.limit.quick;
  const best = Number(bestTimes()[t.title]);
  if (!(best > 0)) return fixed;
  return Math.min(fixed, Math.max(TIMED_FLOOR_MS, Math.ceil(best * TIMED_FACTOR), Math.ceil(fixed / 2)));
}

function one(t) {
  return new Promise(function (resolve) {
    t.resolve = resolve;
    current = t;
    const limit = limitOf(t);
    const unsaid = Number(t.limit) > test.limit.quick && !t.why;
    const hung = function () { settle(t, { pass: false, crash: true, hung: true }); };
    let timer = ownTimeout(hung, limit);
    let began = Date.now();
    let waits = 0;
    let since = 0;
    const on = function () {
      waits -= 1;
      if (waits > 0 || t.done) return;
      began += Date.now() - since;
      timer = ownTimeout(hung, Math.max(0, limit - (Date.now() - began)));
    };
    t.waits = function (p) {
      if (waits === 0) { since = Date.now(); clearTimeout(timer); }
      waits += 1;
      const late = ownTimeout(hung, WAIT_MAX_MS);
      p.then(function () { clearTimeout(late); on(); }, function () { clearTimeout(late); on(); });
    };
    const late = function () { return Date.now() - began > limit; };
    let answered;
    try { answered = Promise.resolve(t.body()); } catch (e) { answered = Promise.reject(e); }
    answered.then(function (v) {
      if (late()) { hung(); return; }
      t.tookMs = Math.max(1, Date.now() - began);
      if (v === true && t.tookMs > limit) t.needed = 'needed ' + t.tookMs + ' ms, past its fixed ' + limit + ' ms';
      settle(t, { pass: v === true && !unsaid });
    }, function () { settle(t, { pass: false, crash: true }); });
  }).then(function () { current = null; });
}

function ownSuiteOf(script) { return path.posix.join(path.posix.dirname(script), 'test', path.posix.basename(script)); }
function requiresOfSuite(script) {
  return loadedNow().filter(function (k) { return !reporterOwn.has(k); }).map(runRel)
    .filter(function (r) { return r && /\.js$/.test(r) && r !== script && !kind().underTest(r) && r.indexOf('node_modules/') === -1; });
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
    lastSent = reportToTesticle({ script: script, suite: SUITE_FILE, test: cutTitle(SLEEP_TITLE), verified: pass, severity: 0.5, testHash: testHash }, undefined, reportGate);
  };
  const succeeded = function (script) {
    sleepRow(script);
    if (ONLY === null) foreignVerdicts(script);
    if (ONLY !== null || (reported[script] && !since[script])) return;
    reported[script] = true;
    since[script] = 0;
    const rec = { script: script, suite: SUITE_FILE, success: held[script] !== false };
    if (!rec.success && dupTitles[script]) rec.reason = 'duplicate';
    else if (!rec.success && reasonOf[script]) rec.reason = reasonOf[script];
    if (SUITE_FILE === ownSuiteOf(script)) rec.requires = JSON.stringify(requiresOfSuite(script));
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
    if (lastSent) { const landed = lastSent; lastSent = null; await Promise.race([landed, new Promise(function (r) { ownTimeout(r, sentOnce ? LANDING_MS : FIRST_LANDING_MS); })]); sentOnce = true; }
    if (titleProblem(title) || typeof t.severity !== 'number' || !(sev >= 0 && sev <= 1) || typeof t.body !== 'function') t.verdict = { pass: false, crash: true };
    else { await one(t); ranHere[script] = true; }
    seen[once] = true;
    const v = t.verdict || { pass: false };
    const severity = v.crash ? 0.7 : (sev >= 0 && sev <= 1 ? sev : 0.7);
    const testHash = require('crypto').createHash('sha256').update(String(t.over ? t.judge : t.body)).digest('hex').slice(0, 32);
    const row = function (rowScript, pass, rowSeverity) {
      if (pass) { test.successCount++; line(title + ' ' + ICON.SUCCESS + (t.needed ? ' (' + t.needed + ')' : '')); }
      else {
        test.failureCount++; line(title + ' ' + ICON.ERROR);
        if (t.module) process.stderr.write(ICON.ERROR + ' ' + rowScript + ' | ' + t.module + ' | ' + title + '\n');
      }
      const rowSuite = t.suite || SUITE_FILE;
      if (rowSuite !== SUITE_FILE) { const key = rowScript + '\n' + rowSuite; foreign[key] = !pass ? false : (foreign[key] === false ? false : true); }
      else if (!pass) held[rowScript] = false;
      const result = { script: rowScript, suite: rowSuite, test: title, verified: !!pass, severity: rowSeverity, testHash: testHash };
      if (pass && t.tookMs > 0) result.ms = t.tookMs;
      lastSent = reportToTesticle(result, undefined, reportGate);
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
        if (seen[f + '|' + title]) { dupTitles[f] = true; held[f] = false; }
        seen[f + '|' + title] = true;
        row(f, false, severity);
      }
    }
  }
  if (crashedOutside && doing !== null) { held[doing] = false; reasonOf[doing] = 'crashed'; }
  if (doing !== null) { succeeded(doing); await reportChain; }
  await runAfters();
  test.reportSuccessFailureCount();
  for (;;) {
    const left = reportsOut;
    if (left <= 0) break;
    await Promise.race([Promise.all(reportsLanded), new Promise(function (r) { ownTimeout(r, RECORD_WAIT_MS); })]);
    if (reportsOut <= 0 || reportsOut >= left) break;
  }
  if (lostReports.length) { process.stderr.write('\n' + lostReports.length + ' report(s) to testicle were refused and are lost, the first: ' + lostReports[0] + '\n'); }
  process.exit(test.failureCount > 0 || lostReports.length ? 1 : 0);
}

module.exports = test;
