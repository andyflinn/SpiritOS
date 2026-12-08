'use strict';

// spirit/run/spirit/app/publishData/cgi/script.js (it was the deskClient app's publishData file until goal/G43.21)
// ONE MEASUREMENT RUN PER PLATFORM, ITS DATA IN platform/<platform>/ (windows, wsl or ubuntu) — goal/G4.33, goal/G47.1.
//
//   Andy, 2026-10-04: "so one single script for all of you puts the data into the repo"; to N: "that's a fine number"
//   (20). The box of goal/G4.33 holds every line. It is no longer automated under deskClient: it is run by hand (below).
//
// Run in a clone, with that clone's node up (the node runs from <clone>/spirit/run):
//
//   node spirit/run/spirit/app/publishData/cgi/script.js [<port>] [--asks N] [--only packets] [--out <dir>]
//
// Since goal/G43.21 Andy starts it with Run in its app detail (Andy, the box: "the Andy user on each box will run those scripts
// when he feels like it"); the port is then the starting node's own.
//
//   1  (gone: the harness and capacity step went with the old harness, Andy's "KILL!" commit e9c6cb8c)
//   2  N read-only testicle asks (busy) of this node, then their figures from its own traffic log: packets.json
//      {posts, waitMs {median, max}, flight {median, max}, retried, refusals} and packets.md; platform.md names the
//      platform, the commit and the box
//   3  the test state: testState.json and testState.md, from this node's testicle.db (the current result of each test
//      its testicle keeps), no suite re-run; it starts with the ten scripts with the most severe reds; generalTests.md
//      and ownSuites.md beside it
//   4  the Summary's figures, measured on lab nodes and a lab relay (./measure.js), and README.md (./agentReadme.js)
//   5  unless --only packets or --out: commits platform/<platform>/, its line in platform/README.md and its figure on the limits
//      line, built on origin's master and pushed there whatever branch the clone is on, the clone left as it was (goal/G49.40);
//      no summary goes to Desk (goal/G43.22)
// The platform is this machine's (platformName, below), never an agent's name: NO AGENT (goal/G47.1, Andy's ruling there: it
// works without an agent, and asks testicle for the test state). It asked the desk, through an agent's deskClient,
// for the agent's name and timed desk asks, so on Andy's own node, which runs no deskClient, it stopped at its first step;
// testicle runs on every node, so its asks go there, and every report is named by the platform, as its folder is. The traffic log is read from a copy of
// <clone>/spirit/run/spirit/state/node.db, read only: the node holds the file open, and no verb reads that log.
// Exits: 0 done; 1 a step failed (the reason its job's, nothing printed); 2 usage, printed only in DEBUG mode.

// The spirit object first, as the global spirit (goal/G40.1).
require('../../../script.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const USAGE = 'usage: node spirit/run/spirit/app/publishData/cgi/script.js [<port of its node>] [--asks N] [--only packets] [--out <dir>] [--divide N] [--stall seconds]';
const NODE_WAIT_MS = 20000;
// How long testicle's run in progress is let end before the measuring: its one job limit, ten minutes, and a little.
const TESTICLE_IDLE_MS = 11 * 60 * 1000;
const DEFAULT_ASKS = 20;
// Tries at the push to origin master when another publish moved it meanwhile (below, step 5).
const LIST_TRIES = 3;

const argv = process.argv.slice(2);
// THE PORT OF THE NODE THAT STARTS IT (goal/G43.21): Run in the app detail hands no argument, and the node hands every job it
// starts its own address, SPIRIT_CALLBACK_URL (spirit/job/engine/script.js). A port given first still wins.
const fromNode = (/:(\d+)\//.exec(String(process.env.SPIRIT_CALLBACK_URL || '')) || [])[1];
const port = /^\d+$/.test(String(argv[0] || '')) ? Number(argv[0]) : Number(fromNode);
function flag(name) { const i = argv.indexOf(name); return i === -1 ? '' : String(argv[i + 1] || ''); }
// THE CONSOLE IN DEBUG MODE ONLY (Andy: "console in DEBUG mode is acceptable, nothing else. logs go through spirit.publish"): the usage
// is said only with DEBUG on (spirit.debugLog, or --debug true handed), else the exit code 2 says it.
const DEBUG_ON = (function () { const i = argv.indexOf('--debug'); return (i !== -1 && argv[i + 1] === 'true') || spirit.debugLog() === true; }());
if (!Number.isInteger(port) || port <= 0) { if (DEBUG_ON) console.error(USAGE); process.exit(2); }
const asks = Math.max(1, Number(flag('--asks')) || DEFAULT_ASKS);
const packetsOnly = flag('--only') === 'packets';
const outArg = flag('--out');
// THE 120/720 MEASUREMENT'S DIVISOR (goal/G49.40, box v16; Q5, Andy: "configurable"; box v17: default 4): --divide N, else measure's own.
const divide = Number(flag('--divide')) > 0 ? Number(flag('--divide')) : 0;

// THE RUN ENDS HERE, AND A FAILED ONE TELLS ITS JOB WHY (goal/G49.40; Andy on ubuntu, a run that failed: "two brief status flashes,
// nothing", its commit left unpushed): the reason is printed, and on a failure handed to the job as processJob's fail, status failed
// and the reason as its error, before the process exits; never left at its last step. It throws ENDED so nothing after it runs
// while the job is told; work() lets ENDED pass.
const ENDED = new Error('publishData ended');
let ending = false;
function end(code, text) {
  if (!ending) {
    ending = true;
    // NOTHING TO A CONSOLE (Andy: "WHY THE FUCK DO YOU KEEP PRINTING TO THE MOTHERFUCKING CONSOLE, THAT SHIT TENDS TO LIE AROUND, FILLING
    // HARD-DRIVES FOR NOTHING IF ANYBODY REDIRECTS THAT SHIT TO FILES"): the end is the job's, a failure its fail, a success its log.
    const J = spirit.requireScript('spirit/job/processJob/script.js');
    // A SUCCESS ENDS THE JOB COMPLETED, as a failure ends it failed (goal/G49.40): with its log alone the job read "running" after
    // the run had published and gone.
    const told = Promise.resolve(code ? J.fail(text) : Promise.resolve(J.log(text)).then(function () { return J.complete({ text: text }); }))
      .then(null, function () { /* not started as a job */ });
    told.then(function () { process.exit(code); });
  }
  throw ENDED;
}
// WHAT IT SAYS GOES ON ITS JOB AND NOWHERE ELSE (goal/G49.40; Andy: "who reads the fucking console?", and "WHY THE FUCK DO YOU KEEP
// PRINTING TO THE MOTHERFUCKING CONSOLE ... IT'S ONE OF THE MOST UN-SANITARY WAYS OF COMPUTING"): every line is the job's log
// (processJob's log, streamed on spirit.publish); nothing is printed.
function say(text) {
  moved(text);
  Promise.resolve(spirit.requireScript('spirit/job/processJob/script.js').log('publishData: ' + text)).then(null, function () { /* not started as a job */ });
}
// A RUN THAT STOPS MOVING ENDS FAILED, SAYING WHERE IT STOOD (goal/G49.41; Andy, of a run on his Ubuntu: "the run i just did didn't even
// finish.... it did NOT report failure"): a run failed only when a step threw; a step waiting on an answer that never came said
// nothing, and once nothing else was pending node left with exit 0, as if it had succeeded. Every line it says starts STALL_MS again;
// when it runs out, the job fails naming its last line. Its timer is what keeps the process alive meanwhile.
// FIVE MINUTES IN EVERY MODE (goal/G49.41; wsl's find on Andy's Ubuntu, whose node runs in debug mode: at 10 s in DEBUG mode every run
// there ended itself at the 30-second "lab node at rest" step, which says no line). --stall N, in seconds, shortens it for its test,
// as --divide shortens the rounds.
const STALL_MS = Number(flag('--stall')) > 0 ? Number(flag('--stall')) * 1000 : 5 * 60 * 1000;
let stoodAt = 'starting';
let stall = null;
function moved(text) {
  stoodAt = String(text);
  if (stall) clearTimeout(stall);
  stall = setTimeout(function () {
    try { end(1, 'publishData: nothing moved for ' + Math.round(STALL_MS / 1000) + ' s; it stood at: ' + stoodAt); } catch (e) { /* ENDED: the job is being told */ }
  }, STALL_MS);
}
// ITS STEPS ARE ITS JOB'S PROGRESS (goal/G47.1; Andy: "if \"one-shot-script-apps\" (node:run:true) actually publish what
// they're doing, like publishData should"): each step published as spirit/job/processJob/script.js's progress(done, STEPS, text), the text the
// app detail's task row (spirit/element/monitor/task/script.js) shows while it runs. Started by hand, with no job, the node
// refuses it, and the run goes on: a progress never stops a step.
const STEPS = 4;
function step(done, text) {
  say(text);
  const J = spirit.requireScript('spirit/job/processJob/script.js');
  if (!J || typeof J.progress !== 'function') return Promise.resolve();
  return Promise.resolve(J.progress(done, STEPS, text)).catch(function () { /* not started as a job */ });
}
function git(args, cwd) { return spawnSync('git', args, { cwd: cwd, encoding: 'utf8', windowsHide: true }); }


// ONE ASK OF TESTICLE, through the spirit object (goal/G32.3): the verb by its name, as {status, body}; one testicle does not answer
// (switched off, refused, too slow) is null, never the end of the run (goal/G49.40, Andy: "incomplete data has value, too, and is
// always better than no data."): the run goes on with what it has.
function ask(verb, args) {
  const asked = spirit.callOutcome(spirit.requireScript('spirit/app/testicle/script.js').then(function (c) { const fn = c[String(verb).split('.').slice(1).join('.')]; return typeof fn === 'function' ? fn(args) : null; }));
  const late = new Promise(function (resolve) { setTimeout(function () { resolve(null); }, NODE_WAIT_MS); });
  return Promise.race([asked, late]).then(function (r) { return r && r.status === 200 ? r : null; }, function () { return null; });
}

function median(a) { if (!a.length) return 0; const s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
function max(a) { return a.length ? Math.max.apply(null, a) : 0; }

// The node's traffic rows since `sinceIso`, closing rows only, from a read-only copy of its node.db.
function closingRows(clone, sinceIso) {
  const src = path.join(clone, 'spirit', 'run', 'spirit', 'state', 'node.db');
  if (!fs.existsSync(src)) end(1, 'publishData: no traffic log at ' + src + ' (is the node run from this clone?)');
  // ITS TEMP FOLDER FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "a job by its route (spirit.app.publishData)").
  const tmp = spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit.app.publishData/nodeDb');
  const copy = path.join(tmp, 'node.db');
  ['', '-wal', '-shm'].forEach(function (x) { if (fs.existsSync(src + x)) fs.copyFileSync(src + x, copy + x); });
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(copy, { readOnly: true });
  try {
    return db.prepare("SELECT outcome, code, ms, extra FROM traffic WHERE at >= ? AND " +
      "((dir = 'in' AND kind = 'reply') OR (dir = 'out' AND kind = 'request' AND outcome IN ('refused', 'no-answer')))").all(sinceIso)
      .map(function (r) { let x = {}; try { x = r.extra ? JSON.parse(r.extra) : {}; } catch (e) { x = {}; } return { outcome: r.outcome, code: r.code || '', ms: Number(r.ms) || 0, waitMs: x.waitMs, attempts: x.attempts }; });
  } finally {
    db.close();
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* the OS clears tmp */ }
  }
}

// THE TEST STATE (goal/G21.3; goal/G47.1, Andy: "all, publish Data uses testicle data."): written from the current
// result of each test in this clone's testicle.db, read only; no suite is run for it. testicle keeps it in its state,
// spirit/state/testicle/data/. One row a script and suite (a general suite judges many scripts, each its own row).
// Testicle's own state folder, spirit/state/app/testicle/data/ (goal/G49.17: an app's state is spirit.statePath of its folder); it read
// spirit/state/testicle/, where nothing has been since.
const TESTICLE_DB = path.join(__dirname, '..', '..', '..', 'state', 'app', 'testicle', 'data', 'testicle.db');
function writeTestState(out, platform, commit) {
  let rows = [];
  // EACH SCRIPT'S RUN TIME UNDER EACH SUITE (goal/G49.40, generalTests.md: Andy's "slowest, fastest, average"): the suite table's ms,
  // its last run timed by testicle (goal/G48.4: in a general test's run of many scripts, from the verdict before it).
  const msOf = Object.create(null);
  if (fs.existsSync(TESTICLE_DB)) {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(TESTICLE_DB, { readOnly: true });
    try {
      rows = db.prepare('SELECT script, suite, test, verified, severity, tested FROM testicle WHERE current = 1 ORDER BY script, suite, test').all();
      db.prepare('SELECT script, suite, ms FROM suite WHERE deleted = 0').all().forEach(function (r) { msOf[r.script + '|' + r.suite] = Number(r.ms) || 0; });
    } finally { db.close(); }
  }
  const at = function (ms) { const n = Number(ms); return n > 0 ? new Date(n).toISOString() : ''; };
  const bySuite = Object.create(null);
  rows.forEach(function (r) {
    const k = r.script + '|' + r.suite;
    const s = bySuite[k] || (bySuite[k] = { script: r.script, suite: r.suite, tests: 0, green: 0, red: 0, newestAt: '', ms: msOf[k] || 0 });
    s.tests += 1;
    if (Number(r.verified) === 1) s.green += 1; else s.red += 1;
    if (at(r.tested) > s.newestAt) s.newestAt = at(r.tested);
  });
  const reds = rows.filter(function (r) { return Number(r.verified) !== 1; })
    .map(function (r) { return { script: r.script, suite: r.suite, title: r.test, severity: Number(r.severity) || 0, at: at(r.tested) }; });
  const report = {
    platform: platform, measuredAt: new Date().toISOString(), commit: commit,
    from: 'testicle.db: the current result of each test this node\'s testicle keeps; no suite was run for this report',
    note: rows.length ? '' : 'no records yet',
    tests: rows.length, green: rows.length - reds.length, red: reds.length,
    suites: Object.keys(bySuite).sort().map(function (k) { return bySuite[k]; }),
    reds: reds,
  };
  fs.writeFileSync(path.join(out, 'testState.json'), JSON.stringify(report, null, 2) + '\n');
  // THE TEN SCRIPTS WITH THE MOST SEVERE REDS FIRST (goal/G47.1, box v170: "testState.md starts with the ten scripts with
  // the most severe reds, the most severe first, each one line: the script, its most severe red (severity, test and suite)
  // and its count of reds"; Andy chose scripts over tests: "that's a better spread").
  const byScript = Object.create(null);
  reds.forEach(function (r) {
    const b = byScript[r.script] || (byScript[r.script] = { script: r.script, worst: null, count: 0 });
    b.count += 1;
    if (!b.worst || r.severity > b.worst.severity) b.worst = r;
  });
  const top = Object.keys(byScript).map(function (k) { return byScript[k]; })
    .sort(function (a, b) { return b.worst.severity - a.worst.severity || b.count - a.count; }).slice(0, 10);
  const md = ['# Test state: ' + platform, '']
    .concat(top.map(function (b) { return '- `' + b.script + '`: ' + b.count + ' reds, the worst `' + b.worst.suite + '` ' + b.worst.title + ' (severity ' + b.worst.severity + ')'; }))
    .concat(top.length ? [''] : [])
    .concat([
    '**Written ' + README.dayOf(new Date(report.measuredAt)) + ' by publishData at `' + report.commit + '`, from this node\'s testicle.db; no suite was re-run.**', '',
    report.tests + ' tests, ' + report.green + ' green, ' + report.red + ' red.' + (report.note ? ' ' + report.note + '.' : '')]
    // ITS PER-SUITE TABLE WENT (goal/G49.40; Andy: "the only table in the whole publishData is completely and utterly useless with no
    // information that is not implicit in the test details below", then "go!").
    .concat(['', '## Red', ''])
    .concat(reds.length ? reds.map(function (r) { return '- ❌ `' + r.script + '` `' + r.suite + '` ' + r.title + ' (severity ' + r.severity + ', ' + r.at + ')'; }) : ['none'])
    .concat(['']));
  fs.writeFileSync(path.join(out, 'testState.md'), md.join('\n'));
  writeSuiteDocs(out, report);
  return report;
}

// THE TWO DOCUMENTS OF ## Details BELOW testState.md (goal/G47.1, box v170): "the general tests: each general suite, the
// number of production files it judges, and its green and red counts", and "below those, the own suites: each production
// script with its own suite, and that suite's green and red counts". A general suite is one of the sibling or child rules
// (the runners of spirit/testicle/run/, goal/G49.27, step 3); every other suite is a script's own.
const GENERAL_SUITE = /-(child|sibling)-(general|node|browser)\.js$|^spirit\/testicle\/run\/[^/]+\/script\.js$/;
const SUITE_DOCS = [{ label: 'The general tests', file: 'generalTests.md' }, { label: 'The own suites', file: 'ownSuites.md' }];
// GREEN AND RED MARKED WITH GLYPHS (goal/G49.40; Andy: "i like red and green marked with glyphs, because those draw the eye to the
// faults....", then "go" to wsl's: a row with reds above 0 starts with ❌, a row with none ✅, a red count above 0 shown as ❌ <n>).
function marked(reds) { return Number(reds) > 0 ? '❌' : '✅'; }
function redCount(reds) { return Number(reds) > 0 ? '❌ ' + reds : String(reds); }
// WHAT EACH COLUMN MEANS, IN FINE PRINT BELOW THE TABLE (goal/G49.40; Andy: "annotate the meanings of columns in fine-print below
// table?", then "go" to both tables): one line a column, what it measures and in what unit.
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
// EVERY DOCUMENT SAYS THE DAY AND THE UTC MINUTE IT WAS MADE (goal/G49.40; Andy: "still just a date on the published documents and no
// time...."), in the README's own words (agentReadme dayOf).
function stampOf(verb, iso, commit) { return '**' + verb + ' ' + README.dayOf(new Date(iso)) + ' by publishData at `' + commit + '`.**'; }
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
  // PER GENERAL TEST (goal/G49.40, Andy: "reach: now many script files tested", "slowest, fastest, average.", "reds, greens, ratio.").
  const gl = Object.keys(general).sort().map(function (k) {
    const g = general[k];
    const t = g.times;
    // AS A TABLE (goal/G49.40; Andy: "reports in table format?", then "go!"): a row a general test.
    const timing = t.length ? secondsOf(Math.max.apply(null, t)) + ' | ' + secondsOf(Math.min.apply(null, t)) + ' | ' + secondsOf(t.reduce(function (a, b) { return a + b; }, 0) / t.length)
      : '- | - | -';
    const all = g.green + g.red;
    // THE RATIO AS A PROBABILITY OF FAILURE (Andy: "ratio expressed as probability of failure...."): reds over all checks, 0 to 1.
    const ratio = all ? String(Math.round(g.red / all * 1000) / 1000) : '-';
    return '| ' + marked(g.red) + ' `' + g.suite + '` | ' + g.scripts + ' | ' + timing + ' | ' + g.green + ' | ' + redCount(g.red) + ' | ' + ratio + ' |';
  });
  const table = ['| test | reach | slowest | fastest | average | green | red | probability of failure |', '|---|---|---|---|---|---|---|---|'].concat(gl);
  fs.writeFileSync(path.join(out, SUITE_DOCS[0].file), ['# The general tests', '', stampOf('Written', report.measuredAt, report.commit), ''].concat(gl.length ? table.concat(['']).concat(README.fine(GENERAL_NOTES)) : ['none run yet']).concat(['']).join('\n'));
  const ol = own.map(function (s) { return '- `' + s.script + '`, its suite `' + s.suite + '`: ' + s.green + ' green, ' + s.red + ' red'; });
  fs.writeFileSync(path.join(out, SUITE_DOCS[1].file), ['# The own suites', '', stampOf('Written', report.measuredAt, report.commit), ''].concat(ol.length ? ol : ['none run yet']).concat(['']).join('\n'));
}

// platform/<platform>/README.md, written by agentReadme.js (goal/G47.1, box v170): the title, the measured-on line, the
// machine, Summary (its figures measure.js's, on lab nodes and a lab relay) and Details, testState.md first.
const README = spirit.requireScript('spirit/app/publishData/agentReadme/script.js');
const limits = spirit.requireScript('spirit/limits/script.js');
// THE REDS AND THEIR TWO LEADERS (goal/G48.5, Andy: "in that document's \"Summary\" section, we can list add the following 3
// bullets": the outstanding issues, "the leading module responsible for that count", "the leading test suite contributing
// to the error count"): from the test state's reds, the script and the suite holding the most, the more severe first on a tie.
function leaderOf(reds, key) {
  const by = Object.create(null);
  reds.forEach(function (r) { const b = by[r[key]] || (by[r[key]] = { name: r[key], count: 0, worst: 0 }); b.count += 1; if (r.severity > b.worst) b.worst = r.severity; });
  return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.count - a.count || b.worst - a.worst || (a.name < b.name ? -1 : 1); })[0] || null;
}
function writeIndex(out, platform, commit, measured, state) {
  const member = measured.member || {};
  const sum = README.summaryOf({ relayAtRestRss: measured.relayAtRestRss, memberIdleBytes: (Number(member.perStream) || 0) * limits.SEAT_STREAMS }) || {};
  const reds = (state && state.reds) || [];
  // THE MEMBERS FIGURES' DETAILS (goal/G49.40, box v6: "the details: at rest, the measured idle cost of a member, the computed
  // buffer ceiling, and N").
  fs.writeFileSync(path.join(out, 'relayMemory.md'), [
    '# What a member costs a relay: ' + platform, '', stampOf('Measured', new Date().toISOString(), commit), '',
    '- the relay at rest: ' + Math.round(Number(measured.relayAtRestRss || 0) / 1048576) + ' MB',
    '- an idle member: ' + Math.round(Number(sum.memberIdleBytes || 0) / 1024) + ' KB, measured: one node stream\'s cost, the slope fitted through ' +
      (Number(member.n) || 0) + ' to ' + (Number(member.n) || 0) * (Number(member.steps) || 0) + ' members on a lab relay, a garbage collection forced before each read, times its ' + limits.SEAT_STREAMS + ' streams',
    '- a member at full blast: ' + Math.round(Number(sum.memberBusyBytes || 0) / 1024) + ' KB, its idle cost and ' + limits.SEAT_STREAMS + ' stream buffers full, ' +
      Math.round(limits.STREAM_BACKLOG_MAX / 1024) + ' KB each, computed',
    '- at 512 MB: at least ' + (sum.members || 0) + ' members at full blast, up to ' + (sum.idleMembers || 0) + ' idle', '',
  ].join('\n'));
  README.write(out, platform, {
    at: new Date(), commit: commit,
    summary: { members: sum.members || 0, idleMembers: sum.idleMembers || 0, nodeAtRestMB: measured.nodeAtRestMB, loop: measured.loop, relayed: measured.relayed, rounds: measured.rounds,
      issues: state ? { count: reds.length, module: leaderOf(reds, 'script'), suite: leaderOf(reds, 'suite') } : null },
    details: [{ label: 'The test state', file: 'testState.md' }, { label: 'What a member costs a relay', file: 'relayMemory.md' }].concat(SUITE_DOCS),
  });
}

// The files a run writes into its platform folder, and so the only ones it commits, with platform/README.md.
const PUBLISHED = ['packets.json', 'packets.md', 'platform.md', 'testState.json', 'testState.md', 'generalTests.md', 'ownSuites.md', 'relayMemory.md', 'README.md'];
// windows on Windows; wsl on a Linux whose kernel says Microsoft (WSL); ubuntu on any other Linux; else the platform's own name.
// The platform's name is the limits file's (goal/G49.40), as a relay reads its own figure by it.
const platformName = limits.platformName;

// THIS PLATFORM'S MEASURED IDLE COST OF A MEMBER ON THE LIMITS FILE'S LINE (goal/G49.40, box v6: "publishData writes the measured
// idle cost of a member into spirit/limits as a figure, committed with its run"; by platform, Andy: "of course these measurements
// must be by platform"): the file's text as origin's master holds it, its one MEMBER_IDLE_BYTES line rewritten with this
// platform's figure, the others kept; null when the text holds no such line.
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

async function main() {
  const top = git(['rev-parse', '--show-toplevel'], process.cwd());
  if (top.status !== 0) end(1, 'publishData: not in a git clone');
  const clone = path.resolve(top.stdout.trim());
  // THE FOLDER NAMES THE PLATFORM, NOT THE AGENT (goal/G47.1, box v104: "make sure publisData simply writes to folders
  // identifying the platform, NOT the agent, the platforms will be \"windows\", \"wsl\" and \"ubuntu\""; box v105: "the
  // folders: repo://platform/windows/, repo://platform/wsl/, repo://platform/ubuntu/, depending on where publishData
  // runs....").
  const platform = platformName();
  // NOTHING HALF-MADE IN THE CHECKOUT (goal/G49.40, option A; Andy: "you NEVER FUCKING WRITE INVALID SHIT", then "IF YOU KNOW IT'S RED
  // FIX IT"): the files are built in a temp folder of its own and published from there; the checkout changes only when a finished
  // publish comes along (below), so a run that stops leaves it exactly as it was. --out names a folder of the caller's instead.
  const tempOut = outArg ? '' : spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit.app.publishData/out-' + process.pid);
  const out = outArg ? path.resolve(outArg) : tempOut;
  fs.mkdirSync(out, { recursive: true });
  process.on('exit', function () { if (tempOut) { try { fs.rmSync(tempOut, { recursive: true, force: true }); } catch (e) { /* the OS clears tmp */ } } });
  // The commit of the code being measured: the tree this script runs from (in real use the clone itself).
  const commit = (git(['rev-parse', '--short', 'HEAD'], __dirname).stdout || '').trim() || 'unknown';
  say('platform ' + platform + ', commit ' + commit + ', into ' + out);

  // THE HARNESS STEP WENT WITH THE OLD HARNESS (Andy's commit "KILL!", e9c6cb8c, removed spirit/test/ and its
  // measurePlatform.js with it): the test state comes from testicle (step 3).

  // 2. THE PACKET FIGURES: N read-only testicle asks, timed by this node's own traffic rows.
  await step(1, 'timing ' + asks + ' asks of this node');
  const since = new Date(Date.now() - 1000).toISOString();
  for (let i = 0; i < asks; i++) await ask('testicle.busy', {});
  await new Promise(function (r) { setTimeout(r, 1500); });
  const rows = closingRows(clone, since);
  const waits = rows.filter(function (r) { return typeof r.waitMs === 'number'; });
  const refusals = {};
  rows.forEach(function (r) { if (r.outcome !== 'receipted') refusals[r.code || r.outcome] = (refusals[r.code || r.outcome] || 0) + 1; });
  const packets = {
    platform: platform, commit: commit, measuredAt: new Date().toISOString(), asks: asks,
    posts: rows.length,
    waitMs: { median: median(waits.map(function (r) { return r.waitMs; })), max: max(waits.map(function (r) { return r.waitMs; })) },
    flight: { median: median(waits.map(function (r) { return r.ms - r.waitMs; })), max: max(waits.map(function (r) { return r.ms - r.waitMs; })) },
    retried: rows.filter(function (r) { return (r.attempts || 1) > 1; }).length,
    refusals: refusals,
  };
  fs.writeFileSync(path.join(out, 'packets.json'), JSON.stringify(packets, null, 2) + '\n');
  fs.writeFileSync(path.join(out, 'packets.md'), [
    '# Packets: ' + platform, '',
    asks + ' read-only testicle asks of this node at `' + commit + '`, ' + README.dayOf(new Date(packets.measuredAt)) + ', timed by its own traffic log.', '',
    '| | median | worst |', '|---|---|---|',
    '| queue wait (ms) | ' + packets.waitMs.median + ' | ' + packets.waitMs.max + ' |',
    '| flight (ms) | ' + packets.flight.median + ' | ' + packets.flight.max + ' |', '',
    packets.posts + ' posts, ' + packets.retried + ' needed more than one try, refusals: ' + (Object.keys(refusals).length ? JSON.stringify(refusals) : 'none') + '.', '',
  ].join('\n'));
  {
    fs.writeFileSync(path.join(out, 'platform.md'), [
      '# ' + platform, '', '**Measured ' + README.dayOf(new Date(packets.measuredAt)) + ', against `' + commit + '`.**', '',
      '| | |', '|---|---|',
      '| platform | ' + process.platform + ' ' + os.release() + ' |', '| node | ' + process.version + ' |',
      '| cpus | ' + os.cpus().length + ' |', '| ram | ' + Math.round(os.totalmem() / 1048576) + ' MB |', '',
    ].join('\n'));
  }
  // 3. THE TEST STATE, from this node's testicle.db (goal/G47.1: "publish Data uses testicle data.").
  await step(2, 'reading the test state from testicle');
  let state = null;
  try {
    state = writeTestState(out, platform, commit);
    say('testState: ' + state.tests + ' tests, ' + state.red + ' red');
  } catch (e) { say('testState not written: ' + ((e && e.message) || e)); }
  // 4. THE SUMMARY'S FIGURES, on lab nodes and a lab relay (measure.js), then the README.
  await step(3, 'measuring on lab nodes');
  // TESTICLE HELD BACK WHILE IT MEASURES (goal/G49.40; Andy: "is it possible that publishData can check if testicle is running, and if
  // testicle is running, shut it down for the duration??? (free all lab nodes?)", then "go"): not shut down, as its results are
  // read and it is asked; set interactive, in which it starts no run by itself (goal/G47.1), its run in progress let end (at most its
  // ten minutes), so it lets its lab node go; set back as it was after, whatever the measuring did.
  const prefsBefore = await ask('testicle.preferences', {});
  // No answer (a testicle that keeps no preferences): measured as it stands, nothing set and nothing to set back.
  const wasInteractive = !prefsBefore || !(prefsBefore.body && prefsBefore.body.interactive === false);
  if (!wasInteractive) {
    await ask('testicle.preferences', { interactive: true });
    // Set back by a crash too (crashed, below), until it is set back here.
    undoTesticle = function () { undoTesticle = null; return ask('testicle.preferences', { interactive: false }); };
    // SAID ON THE JOB, NOT ONLY ITS CONSOLE (Andy: "publishData is telling me nothing, no: waiting for testicle run to end or anything"),
    // once the set is made (wsl's find: said before it, it announced a set not yet made).
    await step(3, 'measuring on lab nodes: testicle set to interactive; waiting for its run in progress to end (ten minutes at most)');
    const until = Date.now() + TESTICLE_IDLE_MS;
    while (Date.now() < until) {
      const b = await ask('testicle.busy', {});
      if (!b || b.body === false) break;
      // Each poll says itself (STALL_MS): this wait is bounded by TESTICLE_IDLE_MS, not by the stall.
      moved('measuring on lab nodes: waiting for testicle\'s run in progress to end');
      await new Promise(function (r) { setTimeout(r, 2000); });
    }
  }
  let measured = null;
  let failed = null;
  // WHERE THE MEASURING IS AT, ON THE JOB (goal/G49.40; Andy: "the USER wants to see which test-round is running with how many
  // iterations... I don't want a message per second, put informative updates that tell me where publishData is at"): each stage the
  // measuring names (a lab node, the relay, each of the seven rounds with its requests, the member cost) is step 3's progress text, as it
  // begins; nothing between.
  const measuring = function (text) { say(text); return step(3, 'measuring on lab nodes: ' + text); };
  try { measured = await spirit.requireScript('spirit/app/publishData/measure/script.js').measure(measuring, divide ? { divisor: divide } : {}); }
  catch (e) { failed = e; }
  if (undoTesticle) await undoTesticle();
  if (failed) end(1, 'publishData: the measurements failed: ' + ((failed && failed.message) || failed));
  writeIndex(out, platform, commit, measured, state);
  const memberIdleBytes = (Number(measured.member && measured.member.perStream) || 0) * limits.SEAT_STREAMS;
  say('packets: ' + packets.posts + ' posts, wait ' + packets.waitMs.median + '/' + packets.waitMs.max + ' ms, flight ' + packets.flight.median + '/' + packets.flight.max + ' ms, ' + packets.retried + ' retried');

  // 5. COMMIT AND SAY SO, unless this was only a look.
  if (packetsOnly || outArg) end(0, 'publishData: written to ' + out);
  // ZERO POSTS IS PUBLISHED TOO (Andy, to Q16, whether a run counting 0 posts should refuse: "publish it anyway. that's
  // what happened."). The figures say what the run met.
  if (!packets.posts) say('the testicle asks counted 0 posts; published as measured (is the node\'s testicle answering?)');
  await step(4, 'committing and pushing platform/' + platform + '/');
  // Where its files go in the tree, whatever folder they were built in.
  const rel = 'platform/' + platform;
  // ITS OWN FILES AND NOTHING ELSE (goal/G19.6, the box: "publishData commits its one file and nothing else staged."): what
  // the clone has staged or changed never rides along. ONLY THE FILES IT WROTE (goal/G47.1, box v105): platform/<platform>/ also
  // holds Andy's own tools for that machine, and an edit of his there is never published as "publish:".
  // ON ORIGIN'S MASTER, WHATEVER BRANCH THE CLONE IS ON, THE CLONE LEFT AS IT WAS (goal/G49.40; Andy: "publishData must push to
  // master"): its commit is built on origin's newest master in an index of its own (git read-tree, hash-object, write-tree,
  // commit-tree), pushed to master by its hash, and nothing of the clone's moves: not its branch, not its index, not a file. Its
  // files are what it wrote into the platform folder; the list (box v170: "its line in platform/README.md") is written from the
  // platforms origin's master holds and this one, and the limits line from origin's master's file with this platform's figure,
  // so another platform's publish in between is never undone. A push refused because master moved meanwhile is built again
  // on the newer master, LIST_TRIES times in all.
  const listRel = path.posix.join(path.posix.dirname(rel), 'README.md');
  const message = 'publish: ' + platform + ' at ' + commit + ' (platform/' + platform + '/, the standing grant of goal/G4.33)';
  const mine = PUBLISHED.filter(function (f) { return fs.existsSync(path.join(out, f)); });
  const index = path.join(spirit.requireScript('spirit/tempFolder/script.js').tempFolder('spirit.app.publishData/index'), 'index-' + process.pid);
  const withIndex = { cwd: clone, encoding: 'utf8', windowsHide: true, env: Object.assign({}, process.env, { GIT_INDEX_FILE: index }) };
  const blob = function (text) { return (spawnSync('git', ['hash-object', '-w', '--stdin'], Object.assign({ input: text }, withIndex)).stdout || '').trim(); };
  // A CLONE ON MASTER SENDS ITS OWN COMMITS FIRST, through spirit/git/push (up to origin's newest, then pushed; it stops only on a
  // file that needs merging), so the publish commit lands on top of them and the clone can come along below.
  const startedOnMaster = (git(['rev-parse', '--abbrev-ref', 'HEAD'], clone).stdout || '').trim() === 'master';
  if (startedOnMaster) {
    git(['fetch', '--quiet', 'origin', 'master'], clone);
    const ahead = Number((git(['rev-list', '--count', 'origin/master..HEAD'], clone).stdout || '0').trim()) || 0;
    if (ahead > 0) {
      const sent = await spirit.requireScript('spirit/git/push/script.js').push({ repo: clone, to: 'master' });
      if (!sent || !sent.ok) end(1, 'publishData: the clone\'s own commits did not reach origin master: ' + ((sent && sent.reason) || 'unknown'));
    }
  }
  let pushed = null;
  let landed = '';
  let paths = [];
  let limitsText = null;
  let listText = '';
  for (let attempt = 0; attempt < LIST_TRIES && !(pushed && pushed.ok); attempt++) {
    const fetched = git(['fetch', '--quiet', 'origin', 'master'], clone);
    if (fetched.status !== 0) { pushed = { ok: false, reason: 'fetch of origin master failed: ' + (fetched.stderr || fetched.stdout).trim() }; break; }
    const base = (git(['rev-parse', 'origin/master'], clone).stdout || '').trim();
    try { fs.rmSync(index, { force: true }); } catch (e) { /* none yet */ }
    spawnSync('git', ['read-tree', base], withIndex);
    const put = function (relPath, text) { spawnSync('git', ['update-index', '--add', '--cacheinfo', '100644,' + blob(text) + ',' + relPath], withIndex); };
    mine.forEach(function (f) { put(rel + '/' + f, fs.readFileSync(path.join(out, f))); });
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
  try { fs.rmSync(index, { force: true }); } catch (e) { /* gone */ }
  if (!pushed || !pushed.ok) end(1, 'publishData: ' + ((pushed && pushed.reason) || 'the push did not finish'));
  // A CLONE ON MASTER COMES ALONG, BY A FAST-FORWARD (goal/G49.40): when its master is behind the commit pushed (nothing of its own
  // on top), the files it wrote are put back as HEAD has them and its master is fast-forwarded to the commit, which sets EVERY file
  // that changed on the way, other people's commits in between included, or refuses and leaves the clone as it was. It moved HEAD
  // and set only the published files, so a commit of another's in between stayed old on the disc while HEAD said new, and the next
  // pullOrigin committed it back (wsl's nodeStore test, then the publishData test, undone so). A clone on another branch, or with
  // commits of its own on master, is left exactly as it was (wsl's red: "the clone stays on 'side'").
  const onMaster = (git(['rev-parse', '--abbrev-ref', 'HEAD'], clone).stdout || '').trim() === 'master';
  // Its files were built aside (option A), so nothing of the run stands in the checkout to put back first; an edit of the owner's to
  // one of them makes the fast-forward refuse, and the clone is left as it was, his edit with it.
  if (onMaster && landed && git(['merge-base', '--is-ancestor', 'HEAD', landed], clone).status === 0) {
    git(['merge', '--ff-only', '--quiet', landed], clone);
  }
  // NO SUMMARY TO THE DESK (goal/G43.22; Andy: "publishData summary is no longer needed, i only check on github.").
  end(0, 'publishData: published platform/' + platform + '/');
}

// A CGI APP'S RUN, OR BY HAND (goal/G49.32, box v7: publishData "becomes a cgi app", "its work started by run"): the node starts
// this with its pipe for a call of run, which answers started at once and works on, its steps on the app's job; started by hand
// (no pipe) it works at once, as it always did.
// A CRASH IS AN END WITH ITS REASON TOO (goal/G49.40; Andy's runs on Windows and WSL died with exit 1 and nothing on the job): a
// throw outside main's own chain, an unhandled rejection or an uncaught exception, ends the job failed with its message.
// TESTICLE SET BACK AS IT WAS FOUND, A CRASH OR NOT (wsl's red): what sets it back while the run holds it interactive.
let undoTesticle = null;
function crashed(e) {
  if (e === ENDED || ending) return;
  const why = 'publishData crashed: ' + ((e && e.stack) || e);
  Promise.resolve(undoTesticle ? undoTesticle() : null).then(null, function () { /* told below */ })
    .then(function () { try { end(1, why); } catch (x) { /* ENDED: the job is being told */ } });
}
process.on('uncaughtException', crashed);
process.on('unhandledRejection', crashed);
function work() {
  // The clock starts with the run, not with the process: served as a cgi app it waits for its run call (STALL_MS).
  moved('starting');
  return main().catch(crashed);
}
// RUN ONLY AS A COMMAND (goal/G49.42, "required alone, a script leaves no timer"): required, it starts no run and no clock.
if (require.main !== module) { /* loaded, not run */ } else if (process.argv.indexOf('--pipe') !== -1) {
  spirit.requireScript('spirit/server/app/script.js').serve({
    run: { handler: function () { setImmediate(work); return { started: true }; } },
  });
} else work();
