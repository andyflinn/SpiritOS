'use strict';


require('../../../../../script.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const USAGE = 'usage: node spirit/run/spirit/app/testicle/job/publishdata/cgi/script.js [<port of its node>] [--asks N] [--only packets] [--out <dir>] [--divide N] [--stall seconds]';
const NODE_WAIT_MS = 20000;
const TESTICLE_IDLE_MS = 11 * 60 * 1000;
const DEFAULT_ASKS = 20;
const LIST_TRIES = 3;

const argv = process.argv.slice(2);
const fromNode = (/:(\d+)\//.exec(String(process.env.SPIRIT_CALLBACK_URL || '')) || [])[1];
const port = /^\d+$/.test(String(argv[0] || '')) ? Number(argv[0]) : Number(fromNode) || (argv.indexOf('--pipe') !== -1 ? Number((spirit.nodeFacts || {}).port) : 0) || 0;
function flag(name) { const i = argv.indexOf(name); return i === -1 ? '' : String(argv[i + 1] || ''); }
const DEBUG_ON = (function () { const i = argv.indexOf('--debug'); return (i !== -1 && argv[i + 1] === 'true') || spirit.debugLog() === true; }());
if (!Number.isInteger(port) || port <= 0) { if (DEBUG_ON) console.error(USAGE); process.exit(2); }
const asks = Math.max(1, Number(flag('--asks')) || DEFAULT_ASKS);
const packetsOnly = flag('--only') === 'packets';
const outArg = flag('--out');
const divide = Number(flag('--divide')) > 0 ? Number(flag('--divide')) : 0;

const ENDED = new Error('publishdata ended');
let ending = false;
function end(code, text) {
  if (!ending) {
    ending = true;
    const J = spirit.requireScript('spirit/server/app/script.js').job;
    const told = Promise.resolve(undoTesticle ? undoTesticle() : null).then(null, function () {  })
      .then(function () { return closeRun(J, code, text); }).then(null, function () {  });
    told.then(function () { spirit.requireScript('spirit/server/app/script.js').leave(code); });
  }
  throw ENDED;
}
function closeRun(J, code, text) {
  if (argv.indexOf('--pipe') !== -1) return Promise.resolve(J.log(text)).then(function () { return J.end(code ? new Error(text) : { text: text }); });
  if (code) return J.fail(text);
  return Promise.resolve(J.log(text)).then(function () { return J.complete({ text: text }); });
}
function say(text) {
  moved(text);
  Promise.resolve(spirit.requireScript('spirit/server/app/script.js').job.log('publishdata: ' + text)).then(null, function () {  });
}
const STALL_MS = Number(flag('--stall')) > 0 ? Number(flag('--stall')) * 1000 : 5 * 60 * 1000;
let stoodAt = 'starting';
let stall = null;
function moved(text) {
  stoodAt = String(text);
  if (stall) clearTimeout(stall);
  stall = setTimeout(function () {
    try { end(1, 'publishdata: nothing moved for ' + Math.round(STALL_MS / 1000) + ' s; it stood at: ' + stoodAt); } catch (e) {  }
  }, STALL_MS);
}
const STEPS = 5;
const times = spirit.requireScript('spirit/app/testicle/job/publishdata/times/script.js');
const startedAt = Date.now();
const stamps = {};
let filedPerFile = 0;
let loopFrom = 0;
const STORED_PER_FILE = times.perFile();
function saveTimes() {
  const now = Date.now();
  const steps = [];
  for (let k = 1; k <= STEPS; k++) {
    const from = stamps[k], to = k < STEPS ? stamps[k + 1] : now;
    steps.push(from !== undefined && to !== undefined ? Math.max(0, to - from) : 0);
  }
  try { times.write({ ms: Math.max(1, now - startedAt), steps: steps, perFile: filedPerFile }); } catch (e) {  }
}
function step(done, text) {
  say(text);
  return tell(done, text);
}
function rateOf(step, into, unitsDone) {
  if (step === 5 && STORED_PER_FILE > 0 && unitsDone < 20) return STORED_PER_FILE;
  return (step === 5 && loopFrom ? Date.now() - loopFrom : into) / unitsDone;
}
function saveSoFar(finished) {
  const before = times.stored();
  if (!before || !Array.isArray(before.steps) || before.steps.length !== STEPS) return;
  const steps = [];
  for (let k = 1; k <= STEPS; k++) {
    const measured = k <= finished && stamps[k] !== undefined && stamps[k + 1] !== undefined ? Math.max(0, stamps[k + 1] - stamps[k]) : undefined;
    steps.push(measured !== undefined ? measured : (typeof before.steps[k - 1] === 'number' ? before.steps[k - 1] : 0));
  }
  try { times.write({ ms: (before && before.ms) || Math.max(1, Date.now() - startedAt), steps: steps, perFile: (before && before.perFile) || 0 }); } catch (e) {  }
}
function tell(done, text, unitsDone, unitsTotal) {
  if (stamps[done] === undefined) { stamps[done] = Date.now(); if (done > 1) saveSoFar(done - 1); }
  const J = spirit.requireScript('spirit/server/app/script.js').job;
  if (!J || typeof J.progress !== 'function') return Promise.resolve();
  const into = Date.now() - stamps[done];
  const eta = unitsTotal > 0 && unitsDone > 0 && unitsDone <= unitsTotal
    ? Math.round(rateOf(done, into, unitsDone) * (unitsTotal - unitsDone)) + (times.read(STEPS, done, 0) || 0)
    : times.read(STEPS, done - 1, into);
  return Promise.resolve(J.progress(done, STEPS, text, eta)).catch(function () {  });
}
function git(args, cwd) { return spawnSync('git', args, { cwd: cwd, encoding: 'utf8', windowsHide: true }); }


function ask(verb, args) {
  const asked = spirit.callOutcome(spirit.requireScript('spirit/app/testicle/script.js').then(function (c) { const fn = c[String(verb).split('.').slice(1).join('.')]; return typeof fn === 'function' ? fn(args) : null; }));
  const late = new Promise(function (resolve) { setTimeout(function () { resolve(null); }, NODE_WAIT_MS); });
  return Promise.race([asked, late]).then(function (r) { return r && r.status === 200 ? r : null; }, function () { return null; });
}

const NODE_STATE = path.join(__dirname, '..', '..', '..', '..', '..', 'state');
function ownerHolds(clone) {
  let owner = '';
  let mine = '';
  git(['fetch', '--quiet', 'origin', 'master'], clone);
  const shown = git(['show', 'origin/master:spirit/run/spirit/repo/owner.json'], clone);
  try { if (shown.status !== 0) throw new Error('none'); owner = String(JSON.parse(shown.stdout).key || ''); } catch (e) { return { ok: false, why: 'origin master has no spirit/repo/owner.json with a key' }; }
  try { mine = String(JSON.parse(fs.readFileSync(path.join(NODE_STATE, 'identity.json'), 'utf8')).publicKey || ''); } catch (e) { return { ok: false, why: 'this node has no identity key' }; }
  if (!owner || owner !== mine) return { ok: false, why: 'this node\'s key is not the repo owner\'s' };
  return { ok: true, why: '' };
}

function filedRecords(clone) {
  const own = ownerHolds(clone);
  if (!own.ok) { say('script records: not filed, ' + own.why); return { told: { written: 0, left: 0 }, dir: '', files: [], notOwner: true }; }
  if (!fs.existsSync(TESTICLE_DB)) return { told: { written: 0, left: 0 }, dir: '', files: [] };
  const tmp = spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit.app.testicle.job.publishdata/records-' + process.pid);
  const copy = path.join(tmp, 'testicle.db');
  ['', '-wal', '-shm'].forEach(function (x) { if (fs.existsSync(TESTICLE_DB + x)) fs.copyFileSync(TESTICLE_DB + x, copy + x); });
  const dir = path.join(tmp, 'out');
  const told = RECORD.writeAll(copy, path.join(clone, 'spirit', 'run'), dir);
  const files = [];
  (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else files.push(path.relative(dir, p).split(path.sep).join('/')); }); }(fs.existsSync(dir) ? dir : tmp));
  return { told: told, dir: dir, files: fs.existsSync(dir) ? files : [] };
}

function median(a) { if (!a.length) return 0; const s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
function max(a) { return a.length ? Math.max.apply(null, a) : 0; }

function closingRows(clone, since) {
  const src = path.join(clone, 'spirit', 'run', 'spirit', 'state', 'node.db');
  if (!fs.existsSync(src)) end(1, 'publishdata: no traffic log at ' + src + ' (is the node run from this clone?)');
  const tmp = spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit.app.testicle.job.publishdata/nodeDb');
  const copy = path.join(tmp, 'node.db');
  ['', '-wal', '-shm'].forEach(function (x) { if (fs.existsSync(src + x)) fs.copyFileSync(src + x, copy + x); });
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(copy, { readOnly: true });
  try {
    return db.prepare("SELECT outcome, code, ms, extra FROM traffic WHERE at >= ? AND " +
      "((dir = 'in' AND kind = 'reply') OR (dir = 'out' AND kind = 'request' AND outcome IN ('refused', 'no-answer')))").all(since)
      .map(function (r) { let x = {}; try { x = r.extra ? JSON.parse(r.extra) : {}; } catch (e) { x = {}; } return { outcome: r.outcome, code: r.code || '', ms: Number(r.ms) || 0, waitMs: x.waitMs, attempts: x.attempts }; });
  } finally {
    db.close();
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {  }
  }
}

const TESTICLE_DB = path.join(__dirname, '..', '..', '..', '..', '..', 'state', 'app', 'testicle', 'data', 'testicle.db');
function newestGaps(script) {
  try {
    const said = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', '..', '..', '..', path.dirname(script), 'test', 'script.json'), 'utf8'));
    return said.cognitive.gaps || [];
  } catch (e) { return []; }
}
function cognitiveTables(cognitive) {
  if (!cognitive.length) return ['none'];
  const byTitle = Object.create(null);
  cognitive.forEach(function (r) { (byTitle[r.title] || (byTitle[r.title] = [])).push(r); });
  const two = function (n) { return n === null ? '' : n.toFixed(2); };
  const most = function (gaps, key) { return gaps.length ? Math.max.apply(null, gaps.map(function (g) { return Number(g && g[key]) || 0; })) : null; };
  return Object.keys(byTitle).sort().reduce(function (all, title) {
    const rows = byTitle[title].map(function (r) {
      const gaps = newestGaps(r.script);
      return { script: r.script, at: r.at, confidence: most(gaps, 'confidence'), severity: gaps.length ? most(gaps, 'severity') : r.severity };
    }).sort(function (a, b) { return b.at - a.at || (a.script < b.script ? -1 : 1); });
    return all.concat(['### ' + title, '',
      'Each file below does not pass this check: a language model read the script, its test and its documentation and found gaps. Confidence is how sure the model is, severity how much a gap matters, both from 0 to 1, the highest among the gaps of the file\'s latest run.', '',
      '| | File | Highest confidence | Highest severity | Checked |', '|---|---|---|---|---|'])
      .concat(rows.map(function (r) { return '| 🔵 | `' + r.script + '` | ' + two(r.confidence) + ' | ' + two(r.severity) + ' | ' + (r.at ? README.dayOf(r.at) : '') + ' |'; })).concat(['']);
  }, []).slice(0, -1);
}
function redCell(text) { return String(text).replace(/\|/g, '\\|').replace(/\r?\n/g, ' '); }
function redTable(files) {
  return ['A red is a check that failed. Each row is one file: how many reds it has, and its most severe one. Severity is from 0 to 1, how much the check matters.', '',
    '| | File | Reds | Highest severity | Its most severe red | Checked |', '|---|---|---|---|---|---|']
    .concat(files.map(function (b) {
      return '| ❌ | `' + b.script + '` | ' + b.count + ' | ' + b.worst.severity.toFixed(2) + ' | `' + b.worst.suite + '` ' + redCell(b.worst.title) + ' | ' + (b.worst.at ? README.dayOf(b.worst.at) : '') + ' |';
    }));
}
function otherReds(reds) {
  return ['Every other red, one row each, the most severe first. The ones in the table above are not listed again.', '',
    '| | File | Severity | Red | Checked |', '|---|---|---|---|---|']
    .concat(reds.map(function (r) {
      return '| ❌ | `' + r.script + '` | ' + r.severity.toFixed(2) + ' | `' + r.suite + '` ' + redCell(r.title) + ' | ' + (r.at ? README.dayOf(r.at) : '') + ' |';
    }));
}
function writeTestState(out, platform, commit) {
  let rows = [];
  const msOf = Object.create(null);
  if (fs.existsSync(TESTICLE_DB)) {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(TESTICLE_DB, { readOnly: true });
    db.exec('PRAGMA busy_timeout = 30000');
    try {
      rows = db.prepare('SELECT script, suite, test, verified, severity, tested FROM testicle WHERE current = 1 ORDER BY script, suite, test').all();
      db.prepare('SELECT script, suite, ms FROM suite WHERE deleted = 0').all().forEach(function (r) { msOf[r.script + '|' + r.suite] = Number(r.ms) || 0; });
    } finally { db.close(); }
  }
  const at = function (ms) { const n = Number(ms); return n > 0 ? n : 0; };
  const COGNITIVE = spirit.requireScript('spirit/type/object/cognitiveJob/script.js');
  const told = function (r) { return { script: r.script, suite: r.suite, title: r.test, severity: Number(r.severity) || 0, at: at(r.tested) }; };
  const cognitive = rows.filter(function (r) { return COGNITIVE.isPlace(r.suite) && Number(r.verified) !== 1; }).map(told);
  rows = rows.filter(function (r) { return !COGNITIVE.isPlace(r.suite); });
  const bySuite = Object.create(null);
  rows.forEach(function (r) {
    const k = r.script + '|' + r.suite;
    const s = bySuite[k] || (bySuite[k] = { script: r.script, suite: r.suite, tests: 0, green: 0, red: 0, newestAt: 0, ms: msOf[k] || 0 });
    s.tests += 1;
    if (Number(r.verified) === 1) s.green += 1; else s.red += 1;
    if (at(r.tested) > s.newestAt) s.newestAt = at(r.tested);
  });
  const reds = rows.filter(function (r) { return Number(r.verified) !== 1; }).map(told);
  const report = {
    platform: platform, measuredAt: Date.now(), commit: commit,
    from: 'testicle.db: the current result of each test this node\'s testicle keeps; no suite was run for this report',
    note: rows.length ? '' : 'no records yet',
    tests: rows.length, green: rows.length - reds.length, red: reds.length,
    suites: Object.keys(bySuite).sort().map(function (k) { return bySuite[k]; }),
    reds: reds,
    cognitive: cognitive,
  };
  fs.writeFileSync(path.join(out, 'testState.json'), JSON.stringify(report, null, 2) + '\n');
  const byScript = Object.create(null);
  reds.forEach(function (r) {
    const b = byScript[r.script] || (byScript[r.script] = { script: r.script, worst: null, count: 0 });
    b.count += 1;
    if (!b.worst || r.severity > b.worst.severity) b.worst = r;
  });
  const worstFirst = Object.keys(byScript).map(function (k) { return byScript[k]; })
    .sort(function (a, b) { return b.worst.severity - a.worst.severity || b.count - a.count || (a.script < b.script ? -1 : 1); });
  const top = worstFirst.slice(0, 10);
  const shown = new Set(top.map(function (b) { return b.worst; }));
  const rest = reds.filter(function (r) { return !shown.has(r); })
    .sort(function (a, b) { return b.severity - a.severity || (a.script < b.script ? -1 : a.script > b.script ? 1 : 0); });
  const md = ['# Test state: ' + platform, '']
    .concat(top.length ? ['## The files with the most severe reds', ''].concat(redTable(top)).concat(['']) : [])
    .concat([
    '**Written ' + README.dayOf(report.measuredAt) + onNode() + ' by publishdata at `' + report.commit + '`, from this node\'s testicle.db; no suite was re-run.**', '',
    report.tests + ' tests, ' + report.green + ' green, ' + report.red + ' red.' + (report.note ? ' ' + report.note + '.' : '')]
    .concat(['', '## Cognitive', '', 'A model\'s gaps in the documentation, not failing tests; they are not counted above.', ''])
    .concat(cognitiveTables(cognitive))
    .concat(['', '## Red', ''])
    .concat(rest.length ? otherReds(rest) : [reds.length ? 'none beyond those above' : 'none'])
    .concat(['']));
  fs.writeFileSync(path.join(out, 'testState.md'), md.join('\n'));
  writeSuiteDocs(out, report);
  return report;
}

const GENERAL_SUITE = /^spirit\/testicle\/run\/[^/]+\/script\.js$/;
const SUITE_DOCS = [{ label: 'The general tests', file: 'generalTests.md' }, { label: 'The own suites', file: 'ownSuites.md' }];
const WORDS = spirit.requireScript('spirit/element/testicleWords/script.js');
function marked(reds) { return WORDS.result(!(Number(reds) > 0)); }
function redCount(reds) { return Number(reds) > 0 ? WORDS.result(false) + ' ' + reds : String(reds); }
const GENERAL_NOTES = [
  'test: the general test; ✅ when none of its checks is red.',
  'reach: how many script files it tested.',
  'slowest: its longest run on one script file, in seconds.',
  'fastest: its shortest run on one script file, in seconds.',
  'average: its mean run over the script files it tested, in seconds.',
  'green: its checks that passed, all files together.',
  'red: its checks that failed, all files together.',
  'probability of failure: red checks over all its checks, from 0 to 1.',
];
function secondsOf(ms) { const n = Number(ms) || 0; return n >= 10000 ? Math.round(n / 1000) + ' s' : (Math.round(n / 100) / 10) + ' s'; }
function onNode() { return README.nodeLabel() ? ' on ' + README.nodeLabel() : ''; }
function stampOf(verb, ms, commit) { return '**' + verb + ' ' + README.dayOf(ms) + onNode() + ' by publishdata at `' + commit + '`.**'; }
function writeSuiteDocs(out, report) {
  const general = Object.create(null);
  const own = [];
  report.suites.forEach(function (s) {
    if (GENERAL_SUITE.test(s.suite)) {
      const g = general[s.suite] || (general[s.suite] = { suite: s.suite, scripts: 0, green: 0, red: 0, times: [] });
      g.scripts += 1; g.green += s.green; g.red += s.red;
      if (s.ms > 0) g.times.push(s.ms);
    } else own.push(s);
  });
  const gl = Object.keys(general).sort().map(function (k) {
    const g = general[k];
    const t = g.times;
    const timing = t.length ? secondsOf(Math.max.apply(null, t)) + ' | ' + secondsOf(Math.min.apply(null, t)) + ' | ' + secondsOf(t.reduce(function (a, b) { return a + b; }, 0) / t.length)
      : '- | - | -';
    const all = g.green + g.red;
    const ratio = all ? String(Math.round(g.red / all * 1000) / 1000) : '-';
    return '| ' + marked(g.red) + ' `' + g.suite + '` | ' + g.scripts + ' | ' + timing + ' | ' + g.green + ' | ' + redCount(g.red) + ' | ' + ratio + ' |';
  });
  const table = ['| test | reach | slowest | fastest | average | green | red | probability of failure |', '|---|---|---|---|---|---|---|---|'].concat(gl);
  fs.writeFileSync(path.join(out, SUITE_DOCS[0].file), ['# The general tests', '', stampOf('Written', report.measuredAt, report.commit), ''].concat(gl.length ? table.concat(['']).concat(README.fine(GENERAL_NOTES)) : ['none run yet']).concat(['']).join('\n'));
  const ol = own.map(function (s) { return '- `' + s.script + '`, its suite `' + s.suite + '`: ' + s.green + ' green, ' + s.red + ' red'; });
  fs.writeFileSync(path.join(out, SUITE_DOCS[1].file), ['# The own suites', '', stampOf('Written', report.measuredAt, report.commit), ''].concat(ol.length ? ol : ['none run yet']).concat(['']).join('\n'));
}

const README = spirit.requireScript('spirit/app/testicle/job/publishdata/agentReadme/script.js');
const RECORD = spirit.requireScript('spirit/app/testicle/job/publishdata/scriptRecord/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
function leaderOf(reds, key) {
  const by = Object.create(null);
  reds.forEach(function (r) { const b = by[r[key]] || (by[r[key]] = { name: r[key], count: 0, worst: 0 }); b.count += 1; if (r.severity > b.worst) b.worst = r.severity; });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.count - a.count || b.worst - a.worst || (a.name < b.name ? -1 : 1); })[0] || null;
}
function writeIndex(out, platform, commit, measured, state) {
  const member = measured.member || {};
  const sum = README.summaryOf({ relayAtRestRss: measured.relayAtRestRss, memberIdleBytes: (Number(member.perStream) || 0) * limits.SEAT_STREAMS }) || {};
  const reds = (state && state.reds) || [];
  fs.writeFileSync(path.join(out, 'relayMemory.md'), [
    '# What a member costs a relay: ' + platform, '', stampOf('Measured', Date.now(), commit), '',
    '- the relay at rest: ' + Math.round(Number(measured.relayAtRestRss || 0) / 1048576) + ' MB',
    '- an idle member: ' + Math.round(Number(sum.memberIdleBytes || 0) / 1024) + ' KB, measured: one node stream\'s cost, the slope fitted through ' +
      (Number(member.n) || 0) + ' to ' + (Number(member.n) || 0) * (Number(member.steps) || 0) + ' members on a lab relay, a garbage collection forced before each read, times its ' + limits.SEAT_STREAMS + ' streams',
    '- a member at full blast: ' + Math.round(Number(sum.memberBusyBytes || 0) / 1024) + ' KB, its idle cost and ' + limits.SEAT_STREAMS + ' stream buffers full, ' +
      Math.round(limits.STREAM_BACKLOG_MAX / 1024) + ' KB each, computed',
    '- at 512 MB: at least ' + (sum.members || 0) + ' members at full blast, up to ' + (sum.idleMembers || 0) + ' idle', '',
  ].join('\n'));
  README.write(out, platform, {
    at: Date.now(), commit: commit,
    summary: { members: sum.members || 0, idleMembers: sum.idleMembers || 0, nodeAtRestMB: measured.nodeAtRestMB, loop: measured.loop, relayed: measured.relayed, rounds: measured.rounds,
      issues: state ? { count: reds.length, module: leaderOf(reds, 'script'), suite: leaderOf(reds, 'suite') } : null,
      cognitive: state ? { scripts: new Set((state.cognitive || []).map(function (r) { return r.script; })).size } : null },
    details: [{ label: 'The test state', file: 'testState.md' }, { label: 'What a member costs a relay', file: 'relayMemory.md' }].concat(SUITE_DOCS),
  });
}

const PUBLISHED = ['packets.json', 'packets.md', 'platform.md', 'testState.json', 'testState.md', 'generalTests.md', 'ownSuites.md', 'relayMemory.md', 'README.md'];
const platformName = limits.platformName;

const LIMITS_REL = 'spirit/run/spirit/limits/script.js';
function memberCostText(src, platform, bytes) {
  const at = /^var MEMBER_IDLE_BYTES = \{([^}\n]*)\};\r?$/m.exec(String(src || ''));
  if (!at) return null;
  const by = {};
  at[1].split(',').forEach(function (p) { const m = /^\s*(\w+)\s*:\s*(\d+)\s*$/.exec(p); if (m) by[m[1]] = Number(m[2]); });
  by[platform] = Math.round(Number(bytes));
  const line = 'var MEMBER_IDLE_BYTES = { ' + Object.keys(by).sort().map(function (k) { return k + ': ' + by[k]; }).join(', ') + ' };';
  return String(src).replace(/^var MEMBER_IDLE_BYTES = \{[^}\n]*\};/m, line);
}

function owedClassifications() {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(TESTICLE_DB, { readOnly: true });
  try { return Number(db.prepare('SELECT COUNT(*) AS n FROM script WHERE reClassify = 1 AND deleted = 0').get().n) || 0; }
  finally { db.close(); }
}

const MODE_FILE = path.join(NODE_STATE, 'job', 'publishdata', 'mode.json');

async function main() {
  const top = git(['rev-parse', '--show-toplevel'], process.cwd());
  if (top.status !== 0) end(1, 'publishdata: not in a git clone');
  const clone = path.resolve(top.stdout.trim());
  const platform = platformName();
  const tempOut = outArg ? '' : spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit.app.testicle.job.publishdata/out-' + process.pid);
  const out = outArg ? path.resolve(outArg) : tempOut;
  fs.mkdirSync(out, { recursive: true });
  process.on('exit', function () { if (tempOut) { try { fs.rmSync(tempOut, { recursive: true, force: true }); } catch (e) {  } } });
  const commit = (git(['rev-parse', '--short', 'HEAD'], __dirname).stdout || '').trim() || 'unknown';
  say('platform ' + platform + ', commit ' + commit + ', into ' + out);


  await step(1, 'waiting for every script to be classified');
  await ask('testicle.preferences', { preferences: { labsHeld: false } });
  const modeAtStart = await ask('testicle.preferences', {});
  const wasInteractive = !modeAtStart || !(modeAtStart.body && modeAtStart.body.preferences && modeAtStart.body.preferences.interactive === false);
  fs.mkdirSync(path.dirname(MODE_FILE), { recursive: true });
  fs.writeFileSync(MODE_FILE, JSON.stringify({ interactive: wasInteractive }));
  undoTesticle = function () {
    undoTesticle = null;
    return Promise.resolve(ask('testicle.preferences', { preferences: { interactive: wasInteractive } })).then(function (answer) {
      if (answer) { try { fs.unlinkSync(MODE_FILE); } catch (e) {  } }
      return answer;
    });
  };
  let owed = 0;
  try { owed = owedClassifications(); } catch (e) { say('classification count not read: ' + ((e && e.message) || e)); }
  if (owed > 0) {
    if (wasInteractive) await ask('testicle.preferences', { preferences: { interactive: false } });
    let left = owed;
    let toldAt = Date.now();
    say('classification: ' + left + ' scripts owed');
    while (left > 0) {
      await new Promise(function (r) { setTimeout(r, 2000); });
      let now = left;
      try { now = owedClassifications(); } catch (e) { now = left; }
      if (now < left) { await tell(1, 'waiting for the classification: ' + now + ' left', owed - now, owed); toldAt = Date.now(); }
      else if (Date.now() - toldAt >= 10000) { await tell(1, 'waiting for the classification: ' + now + ' left', owed - now, owed); toldAt = Date.now(); }
      left = now;
    }
  }
  await step(2, 'timing ' + asks + ' asks of this node');
  const since = Date.now() - 1000;
  for (let i = 0; i < asks; i++) await ask('testicle.busy', {});
  await new Promise(function (r) { setTimeout(r, 1500); });
  const rows = closingRows(clone, since);
  const waits = rows.filter(function (r) { return typeof r.waitMs === 'number'; });
  const refusals = {};
  rows.forEach(function (r) { if (r.outcome !== 'receipted') refusals[r.code || r.outcome] = (refusals[r.code || r.outcome] || 0) + 1; });
  const packets = {
    platform: platform, commit: commit, measuredAt: Date.now(), asks: asks,
    posts: rows.length,
    waitMs: { median: median(waits.map(function (r) { return r.waitMs; })), max: max(waits.map(function (r) { return r.waitMs; })) },
    flight: { median: median(waits.map(function (r) { return r.ms - r.waitMs; })), max: max(waits.map(function (r) { return r.ms - r.waitMs; })) },
    retried: rows.filter(function (r) { return (r.attempts || 1) > 1; }).length,
    refusals: refusals,
  };
  fs.writeFileSync(path.join(out, 'packets.json'), JSON.stringify(packets, null, 2) + '\n');
  fs.writeFileSync(path.join(out, 'packets.md'), [
    '# Packets: ' + platform, '',
    asks + ' read-only testicle asks of this node at `' + commit + '`, ' + README.dayOf(packets.measuredAt) + onNode() + ', timed by its own traffic log.', '',
    '| | median | worst |', '|---|---|---|',
    '| queue wait (ms) | ' + packets.waitMs.median + ' | ' + packets.waitMs.max + ' |',
    '| flight (ms) | ' + packets.flight.median + ' | ' + packets.flight.max + ' |', '',
    packets.posts + ' posts, ' + packets.retried + ' needed more than one try, refusals: ' + (Object.keys(refusals).length ? JSON.stringify(refusals) : 'none') + '.', '',
  ].join('\n'));
  {
    fs.writeFileSync(path.join(out, 'platform.md'), [
      '# ' + platform, '', '**Measured ' + README.dayOf(packets.measuredAt) + onNode() + ', against `' + commit + '`.**', '',
      '| | |', '|---|---|',
      '| platform | ' + process.platform + ' ' + os.release() + ' |', '| node | ' + process.version + ' |',
      '| cpus | ' + os.cpus().length + ' |', '| ram | ' + Math.round(os.totalmem() / 1048576) + ' MB |', '',
    ].join('\n'));
  }
  await step(3, 'reading the test state from testicle');
  let state = null;
  try {
    state = writeTestState(out, platform, commit);
    say('testState: ' + state.tests + ' tests, ' + state.red + ' red');
  } catch (e) { say('testState not written: ' + ((e && e.message) || e)); }
  await step(4, 'measuring on lab nodes');
  if (!(wasInteractive && owed === 0)) {
    await ask('testicle.run.all.cancel', {});
    await ask('testicle.preferences', { preferences: { interactive: true, labsHeld: true } });
    await step(4, 'waiting for testicle\'s run to end');
    const until = Date.now() + TESTICLE_IDLE_MS;
    const from = Date.now();
    let told = from;
    while (Date.now() < until) {
      const b = await ask('testicle.busy', {});
      if (!b || b.body === false) break;
      moved('measuring on lab nodes: waiting for testicle\'s run in progress to end');
      if (Date.now() - told >= 30000) { told = Date.now(); say('still waiting for testicle, ' + Math.round((told - from) / 1000) + ' s'); }
      await new Promise(function (r) { setTimeout(r, 2000); });
    }
  }
  await ask('testicle.preferences', { preferences: { labsHeld: true } });
  let measured = null;
  let failed = null;
  const measuring = function (text) { say(text); return step(4, 'measuring on lab nodes: ' + text); };
  try { measured = await spirit.requireScript('spirit/app/testicle/job/publishdata/measure/script.js').measure(measuring, divide ? { divisor: divide } : {}); }
  catch (e) { failed = e; }
  await ask('testicle.preferences', { preferences: { labsHeld: false } });
  if (undoTesticle) await undoTesticle();
  if (failed) end(1, 'publishdata: the measurements failed: ' + ((failed && failed.message) || failed));
  writeIndex(out, platform, commit, measured, state);
  const memberIdleBytes = (Number(measured.member && measured.member.perStream) || 0) * limits.SEAT_STREAMS;
  say('packets: ' + packets.posts + ' posts, wait ' + packets.waitMs.median + '/' + packets.waitMs.max + ' ms, flight ' + packets.flight.median + '/' + packets.flight.max + ' ms, ' + packets.retried + ' retried');

  if (packetsOnly || outArg) end(0, 'publishdata: written to ' + out);
  if (!packets.posts) say('the testicle asks counted 0 posts; published as measured (is the node\'s testicle answering?)');
  let records = { told: { written: 0, left: 0 }, dir: '', files: [] };
  try { records = filedRecords(clone); } catch (e) { say('script records: not filed: ' + ((e && e.message) || e)); }
  if (!records.notOwner) say('script records: ' + records.told.written + ' filed, ' + records.told.left + ' left out, still to be classified' + (records.told.refused ? ', ' + records.told.refused + ' refused: their spec is not a valid doc' : ''));
  const holder = ownerHolds(clone);
  if (!holder.ok) {
    say('no commit and no push: ' + holder.why);
    saveTimes();
    end(0, 'publishdata: written, not committed: ' + holder.why);
  }
  await step(5, 'committing and pushing platform/' + platform + '/');
  const rel = 'platform/' + platform;
  const listRel = path.posix.join(path.posix.dirname(rel), 'README.md');
  const message = 'publish: ' + platform + ' at ' + commit + ' (platform/' + platform + '/, the standing grant of goal/G4.33)';
  const mine = PUBLISHED.filter(function (f) { return fs.existsSync(path.join(out, f)); });
  const index = path.join(spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit.app.testicle.job.publishdata/index'), 'index-' + process.pid);
  const withIndex = { cwd: clone, encoding: 'utf8', windowsHide: true, env: Object.assign({}, process.env, { GIT_INDEX_FILE: index }) };
  const blob = function (text) { return (spawnSync('git', ['hash-object', '-w', '--stdin'], Object.assign({ input: text }, withIndex)).stdout || '').trim(); };
  const startedOnMaster = (git(['rev-parse', '--abbrev-ref', 'HEAD'], clone).stdout || '').trim() === 'master';
  if (startedOnMaster) {
    git(['fetch', '--quiet', 'origin', 'master'], clone);
    const ahead = Number((git(['rev-list', '--count', 'origin/master..HEAD'], clone).stdout || '0').trim()) || 0;
    if (ahead > 0) {
      const sent = await spirit.requireScript('spirit/git/push/script.js').push({ repo: clone, to: 'master' });
      if (!sent || !sent.ok) end(1, 'publishdata: the clone\'s own commits did not reach origin master: ' + ((sent && sent.reason) || 'unknown'));
    }
  }
  let toldAt = Date.now();
  let pushed = null;
  let landed = '';
  let paths = [];
  let limitsText = null;
  let listText = '';
  for (let attempt = 0; attempt < LIST_TRIES && !(pushed && pushed.ok); attempt++) {
    const fetched = git(['fetch', '--quiet', 'origin', 'master'], clone);
    if (fetched.status !== 0) { pushed = { ok: false, reason: 'fetch of origin master failed: ' + (fetched.stderr || fetched.stdout).trim() }; break; }
    const base = (git(['rev-parse', 'origin/master'], clone).stdout || '').trim();
    try { fs.rmSync(index, { force: true }); } catch (e) {  }
    spawnSync('git', ['read-tree', base], withIndex);
    const put = function (relPath, text) { spawnSync('git', ['update-index', '--add', '--cacheinfo', '100644,' + blob(text) + ',' + relPath], withIndex); };
    mine.forEach(function (f) { put(rel + '/' + f, fs.readFileSync(path.join(out, f))); });
    let seen = 0;
    loopFrom = Date.now();
    for (const f of records.files) {
      seen += 1;
      if (Date.now() - toldAt >= 3000) { toldAt = Date.now(); await tell(5, 'committing and pushing platform/' + platform + '/: ' + seen + ' of ' + records.files.length + ' script records', seen, records.files.length); }
      const repoPath = 'spirit/run/' + f;
      const held = git(['show', base + ':' + repoPath], clone);
      const was = held.status === 0 ? held.stdout : '';
      let text = was;
      try { text = RECORD.mergeText(was, { fact: JSON.parse(fs.readFileSync(path.join(records.dir, f), 'utf8')).fact }); } catch (e) { continue; }
      if (text !== was) put(repoPath, text);
    }
    if (records.files.length) filedPerFile = Math.round((Date.now() - loopFrom) / records.files.length * 1000) / 1000;
    const listed = (git(['ls-tree', '--name-only', base, path.posix.dirname(rel) + '/'], clone).stdout || '').split('\n')
      .map(function (l) { return l.trim().split('/').pop(); })
      .filter(function (p) { return p && git(['cat-file', '-e', base + ':' + path.posix.dirname(rel) + '/' + p + '/README.md'], clone).status === 0; });
    listText = README.listOf(listed.concat([platform]));
    put(listRel, listText);
    paths = mine.map(function (f) { return rel + '/' + f; }).concat([listRel]);
    if (memberIdleBytes > 0) {
      const now = git(['show', base + ':' + LIMITS_REL], clone);
      const text = now.status === 0 ? memberCostText(now.stdout, platform, memberIdleBytes) : null;
      if (text !== null) { put(LIMITS_REL, text); limitsText = text; }
    }
    const tree = (spawnSync('git', ['write-tree'], withIndex).stdout || '').trim();
    const made = git(['commit-tree', tree, '-p', base, '-m', message], clone);
    const sha = (made.stdout || '').trim();
    if (made.status !== 0 || !sha) { pushed = { ok: false, reason: 'the commit was refused: ' + (made.stderr || made.stdout).trim() }; break; }
    const p = git(['push', '--quiet', 'origin', sha + ':refs/heads/master'], clone);
    if (p.status === 0) landed = sha;
    pushed = p.status === 0 ? { ok: true } : { ok: false, reason: 'push to origin master refused: ' + (p.stderr || p.stdout).trim() };
    if (!pushed.ok) say('origin master moved meanwhile; built again on its newest');
  }
  try { fs.rmSync(index, { force: true }); } catch (e) {  }
  if (!pushed || !pushed.ok) end(1, 'publishdata: ' + ((pushed && pushed.reason) || 'the push did not finish'));
  const onMaster = (git(['rev-parse', '--abbrev-ref', 'HEAD'], clone).stdout || '').trim() === 'master';
  if (onMaster && landed && git(['merge-base', '--is-ancestor', 'HEAD', landed], clone).status === 0) {
    git(['merge', '--ff-only', '--quiet', landed], clone);
  }
  saveTimes();
  end(0, 'publishdata: published platform/' + platform + '/');
}

let undoTesticle = null;
function crashed(e) {
  if (e === ENDED || ending) return;
  const why = 'publishdata crashed: ' + ((e && e.stack) || e);
  Promise.resolve(undoTesticle ? undoTesticle() : null).then(null, function () {  })
    .then(function () { try { end(1, why); } catch (x) {  } });
}
process.on('uncaughtException', crashed);
process.on('unhandledRejection', crashed);
function work() {
  moved('starting');
  return main().catch(crashed);
}
if (process.argv.indexOf('--pipe') !== -1) {
  spirit.requireScript('spirit/server/app/script.js').serve(module.exports = {
    run: { handler: function () { setImmediate(work); return { started: true }; } },
  });
} else if (require.main === module) work();
