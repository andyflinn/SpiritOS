'use strict';
require('../../../script.js');

// spirit/run/spirit/testicle/testReport/test/script.js
// The tests of spirit/testicle/testReport/script.js, the product test system's reporter, and of no other module (spec:
// ./script.md; goal/G47.2). The box: "Every test inside every suite has its unique (within the suite) title. Every test
// supplies its severity and reports itself to testicle, with the appropriate severity if the test hangs or crashes, else
// with the default severity. Every test holds on one single string, the title, which is supplied with the report, success
// or failure." Its report carries "the tested filename, scoped to run://", "the suite filename, scoped to run://", "the test
// title", "the result (success|fail)", "the severity". "One call per test, the reporter's", "test.run(title, severity,
// function)", "a throw or a rejection, that test fails at 0.7 under its own title, the error as detail, and the next runs",
// "each test raced against its own time limit set from its measured run time with a margin, 0.7 under its title", "each
// suite can run one test only, if that test is supplied as an extra argument, its title", "if a test depends on other tests
// running first, then the sequence is run up to the specified test", and from goal/G47.1: "the reporter reports every check
// to testicle.testicle (op set) of the node of the checkout it runs in ... a checkout with no node running reports nowhere and still
// prints its lines".
//
// THE CALL, as this test asks it (goal/G47.2, the shapes the box leaves to the builder, wsl's):
//   test.run(title, severity, body, limitMs)   one test: body() returns true to pass, false to fail; it may be async.
//                                              limitMs is its time limit.
//   test.after(fn)                             run once every test has run, whatever they did: stopping what the tests started.
// The reporter runs the tests in the order they were given, one at a time, prints a line for each, reports each to the
// node, then prints the completion line and ends the process, its exit code 1 when any test failed.
//
// HOW IT IS TRIED: a scratch run tree under the system's temporary folder holds a copy of this tree's spirit/ (its state
// and test folders left out) and of spirit/testicle/testReport/script.js, with planted suites that use it. Its environment.json names
// the port of a fake node this test stands up, which answers api {branch: testicle} with testicle's real api.js and keeps
// every testicle.testicle (op set) it is sent. Neither Andy's node nor an agent's is touched.

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/testicle/testReport/test/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/testicle/testReport/test'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;

// THE PLANTED SUITES, each a file of the scratch tree, its tests through test.run.
const REPORTER_FROM = function (depth) { return "require(require('path').join(__dirname, " + new Array(depth + 1).join("'..', ") + "'spirit', 'testicle', 'testReport', 'script.js'))"; };
const PROBE = [
  "'use strict';",
  "const fs = require('fs');",
  "const test = " + REPORTER_FROM(2) + ";",
  "test.run('it passes', 0.2, function () { return true; }, 1000);",
  // goal/G47.2: once a test is reported, a module loading the spirit object later still finds it the global it makes.
  "test.run('the spirit object stays global after a report', 0.2, function () { require(require('path').join(__dirname, '..', '..', 'spirit', 'script.js')); return (!!globalThis.spirit && typeof globalThis.spirit === 'object') || false; }, 1000);",
  "test.run('it fails with false', 0.2, function () { return false; }, 1000);",
  "test.run('it throws', 0.2, function () { throw new Error(); }, 1000);",
  "test.run('it rejects', 0.2, async function () { await null; throw new Error(); }, 1000);",
  "test.run('it never answers', 0.2, function () { return new Promise(function () {}); }, 300);",
  "test.run('a security check', 0.8, function () { return false; }, 1000);",
  "test.run('it passes after a hang', 0.2, async function () { await new Promise(function (r) { setTimeout(r, 10); }); return true; }, 1000);",
  // goal/G49.27, Q5 (Andy: "good idea!"): every check a second or less; one that needs more says why, or it is red.
  "test.run('a longer limit with no why', 0.2, function () { return true; }, 5000);",
  "test.run('a longer limit that says why', 0.2, function () { return true; }, 5000, { why: 'it waits on a planted node' });",
  "test.run('no limit given and past a second', 0.2, async function () { await new Promise(function (r) { setTimeout(r, 2600); }); return true; }, undefined, { why: 'only its time decides it' });",
  // A body that never yields cannot be stopped by a timer, so its time is judged when it answers (goal/G49.27, the file runner).
  "test.run('a body that never yields and runs past its limit', 0.2, function () { const end = Date.now() + 2600; while (Date.now() < end) { /* busy */ } return true; }, 1000);",
  "test.after(function () { fs.writeFileSync(require('path').join(__dirname, 'after.txt'), 'after ran'); });",
].join('\n');
const TWICE = [
  "'use strict';",
  "const test = " + REPORTER_FROM(2) + ";",
  "test.run('one title', 0.2, function () { return true; }, 1000);",
  "test.run('one title', 0.2, function () { return true; }, 1000);",
  "test.run('a severity out of range', 2, function () { return true; }, 1000);",
  // goal/G47.4: a title keeps the description rule, 128 bytes at most (an 'é' is two bytes).
  "test.run('" + 'é'.repeat(64) + "', 0.2, function () { return true; }, 1000);",
  "test.run('" + 'é'.repeat(64) + "x', 0.2, function () { return true; }, 1000);",
  // goal/G47.4, box v52: "that field rule will demand that desctiptions are NOT empty": an empty title, passing by its body.
  "test.run('', 0.2, function () { return true; }, 1000);",
].join('\n');
// Asked every 200 ms until it holds or the time is up.
const until = async function (fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { try { if (await fn()) return true; } catch (e) { /* not yet */ } await new Promise(function (r) { setTimeout(r, 200); }); } return false; };
// A SUITE STOPPED WHILE IT RUNS (goal/G48.4; Andy: "WHY THE FUCK ARE TEST RUNS STILL LITTERING SHIT ALL OVER THE PLACE",
// "step 1 for now. and we continue."; the cause, testicle ending runs with SIGKILL, and testReport.js with no stop handler
// at all): its first test says it started and then waits; its test.after writes stopped-after.txt.
const STOPPED = [
  "'use strict';",
  "const fs = require('fs');",
  "const path = require('path');",
  "const test = " + REPORTER_FROM(2) + ";",
  "test.run('it waits to be stopped', 0.2, function () { fs.writeFileSync(path.join(__dirname, 'stopped-started.txt'), 'started'); return new Promise(function () {}); }, 60000, { why: 'it waits until it is stopped' });",
  "test.after(function () { fs.writeFileSync(path.join(__dirname, 'stopped-after.txt'), 'after ran'); });",
].join('\n');
// THE TIMED LIMIT (goal/G49.55; Andy: "the system needs to keep track of single-test-performance, and once a successTime is logged, a limit
// should be derived from that. I'm not going to fucking compromise in a way that reduces the strictness of QA"; the shape, cw's: the
// engine writes {title: ms} of the suite's tests that have a best time into a json file and names it in SPIRIT_TEST_TIMES; a test with a
// time gets 1.5 times it, never below 100 ms, and never more than the fixed number it was written with; one with no time keeps its
// fixed number). Every test below waits as it says and carries the same fixed number, 5000 ms, with its why.
const TIMED = [
  "'use strict';",
  "const test = " + REPORTER_FROM(2) + ";",
  "const wait = function (ms) { return new Promise(function (r) { setTimeout(function () { r(true); }, ms); }); };",
  "test.run('timed, as long as its best time', 0.2, function () { return wait(100); }, 5000, { why: 'it waits as long as its best time' });",
  "test.run('timed, well past its best time', 0.2, function () { return wait(400); }, 5000, { why: 'it waits four times its best time' });",
  "test.run('timed, with no time yet', 0.2, function () { return wait(400); }, 5000, { why: 'it has no best time and keeps its fixed number' });",
  "test.run('timed, past the floor of a tiny best time', 0.2, function () { return wait(250); }, 5000, { why: 'its best time is 5 ms, whose limit is never below 100 ms' });",
  "test.run('timed, inside the floor of a tiny best time', 0.2, function () { return wait(40); }, 5000, { why: 'its best time is 5 ms, whose limit is never below 100 ms' });",
  "test.run('timed, a best time above its fixed number', 0.2, function () { return wait(1500); }, 1000);",
].join('\n');
const TIMES = { 'timed, as long as its best time': 100, 'timed, well past its best time': 100, 'timed, past the floor of a tiny best time': 5,
  'timed, inside the floor of a tiny best time': 5, 'timed, a best time above its fixed number': 4000 };
// THE STEPS OF A TEST WITH NO TIME (goal/G49.55, box v10, point 6; Andy: "a test that starts with let's say 1000ms limit, should only
// increase its limit by its initialize-limit", then, 2026-12-07 04:34: "even a hang-verdict should be issued fairly fast ... where the
// expectation was 1s timout it should never be given 60s, maybe 2s"; so one step, cw's read: the one run is waited on, not run
// again, its body having effects): a quick test with no best time and none by hand is waited on to 2 s in all; green inside it
// says 'needed N ms, past its fixed 1000 ms'; past 2 s, red as a hang. A test with a best time gets no step.
const STEPPED = [
  "'use strict';",
  "const test = " + REPORTER_FROM(2) + ";",
  "const wait = function (ms) { return new Promise(function (r) { setTimeout(function () { r(true); }, ms); }); };",
  "test.run('stepped, a fast one', 0.2, function () { return wait(50); }, test.limit.quick);",
  "test.run('stepped, takes 1500 ms', 0.2, function () { return wait(1500); }, test.limit.quick);",
  "test.run('stepped, takes 2500 ms', 0.2, function () { return wait(2500); }, test.limit.quick);",
  "test.run('stepped, takes 3600 ms', 0.2, function () { return wait(3600); }, test.limit.quick);",
  "test.run('stepped, never answers', 0.2, function () { return new Promise(function () {}); }, test.limit.quick);",
  "test.run('stepped, a timed one takes 1500 ms', 0.2, function () { return wait(1500); }, test.limit.quick);",
].join('\n');
const GENERAL = [
  "'use strict';",
  "const test = " + REPORTER_FROM(2) + ";",
  "test.run('a general rule holds', 0.4, function () { return false; }, 1000);",
].join('\n');

// A GENERAL TEST JUDGING TWO SCRIPTS (goal/G47.1, box v129, testicle.suite (op set)): the first passes, the second fails.
const GENERAL_TWO = [
  "'use strict';",
  "const test = " + REPORTER_FROM(2) + ";",
  "test.forScript('probe/probe.js', function () { test.run('a rule per script', 0.4, function () { return true; }, 1000); });",
  "test.forScript('probe/twice.js', function () { test.run('a rule per script', 0.4, function () { return false; }, 1000); });",
].join('\n');

// A ROW WITH A SUITE OF ITS OWN (goal/G49.65, box v23: cognitiveRules' rows are filed under the cognitiveRules script, not under the runner): test.run takes opts.suite,
// and the result is reported with that suite; a row with no opts.suite keeps the suite file that ran it.
const OWN_SUITE = [
  "'use strict';",
  "const test = " + REPORTER_FROM(2) + ";",
  "test.forScript('probe/probe.js', function () {",
  "  test.run('a row with a suite of its own', 0.4, function () { return false; }, 1000, { suite: 'spirit/zz/ownSuite/script.js' });",
  "  test.run('a row with none', 0.4, function () { return false; }, 1000);",
  "});",
].join('\n');

// A WHOLE-TREE CHECK OVER A LIST OF FILES (goal/G49.27; Andy: "why cannot a "whole-tree-red" set a testicle row for the failing
// script and itself as the suite?"; the shape, cw reviewed: test.over(title, severity, files, judge, limit, opts), each file the
// judge answers false for a red row of its own under that file, none for a file it answers true for; none false, one green
// row under the suite's own script; a judge that throws is false for that file; the walk one test in time, one limit, one why).
const OVER = [
  "'use strict';",
  "const test = " + REPORTER_FROM(2) + ";",
  "test.over('over, two of three files fail', 0.4, ['probe/probe.js', 'probe/twice.js', 'probe/third.js'], function (f) { return f === 'probe/probe.js'; }, test.limit.quick);",
  "test.over('over, every file holds', 0.4, function () { return ['probe/probe.js', 'probe/twice.js']; }, async function (f) { await null; return true; }, test.limit.quick);",
  "test.over('over, a judge that throws', 0.4, ['probe/probe.js', 'probe/twice.js'], function (f) { if (f === 'probe/twice.js') throw new Error(); return true; }, test.limit.quick);",
  "test.over('over, a longer limit with no why', 0.4, ['probe/probe.js'], function () { return true; }, test.limit.slow);",
  "test.over('over, a longer limit that says why', 0.4, ['probe/probe.js'], function () { return true; }, test.limit.slow, { why: 'it walks a planted list' });",
  "test.over('over, a list that is no list', 0.4, function () { return null; }, function () { return true; }, test.limit.quick);",
  "test.over('over, a file testicle refuses fails', 0.4, ['probe/notes.md', 'probe/test/probe.js', 'probe/probe.js'], function (f) { return false; }, test.limit.quick);",
  "test.over('over, a walk past its limit', 0.4, ['probe/probe.js', 'probe/twice.js'], function () { const end = Date.now() + 1300; while (Date.now() < end) { /* busy */ } return true; }, test.limit.quick);",
].join('\n');

function scratchTree(port) {
  const root = ownTemp('g472-report-');
  const run = path.join(root, 'run');
  const SKIP = ['state', 'test'];
  (function copy(from, to) {
    fs.mkdirSync(to, { recursive: true });
    fs.readdirSync(from, { withFileTypes: true }).forEach(function (d) {
      const f = path.join(from, d.name);
      if (SKIP.indexOf(d.name) !== -1 || VENDORED_FOLDERS.holds(f)) return;
      if (d.isDirectory()) copy(f, path.join(to, d.name));
      else if (d.isFile() && /\.(js|json)$/.test(d.name)) fs.copyFileSync(f, path.join(to, d.name));
    });
  }(path.join(RUN, 'spirit'), path.join(run, 'spirit')));
  fs.mkdirSync(path.join(run, 'spirit', 'test'), { recursive: true });
  fs.copyFileSync(path.join(RUN, 'spirit', 'testicle', 'testReport', 'script.js'), path.join(run, 'spirit', 'testicle', 'testReport', 'script.js'));
  if (port) {
    fs.mkdirSync(path.join(run, 'spirit', 'state'), { recursive: true });
    fs.writeFileSync(path.join(run, 'spirit', 'state', 'environment.json'), JSON.stringify({ PORT: port }));
  }
  const put = function (rel, text) { fs.mkdirSync(path.dirname(path.join(run, rel)), { recursive: true }); fs.writeFileSync(path.join(run, rel), text); };
  put('probe/probe.js', "'use strict';\n// the production script the probe tests\n");
  put('probe/test/probe.js', PROBE);
  put('probe/test/twice.js', TWICE);
  put('probe/twice.js', "'use strict';\n");
  put('probe/test/stopped.js', STOPPED);
  put('probe/over.js', "'use strict';\n");
  put('probe/notes.md', '# notes\n');
  put('probe/third.js', "'use strict';\n");
  put('probe/test/over.js', OVER);
  put('probe/test/timed.js', TIMED);
  put('probe/times.json', JSON.stringify(TIMES));
  put('probe/test/stepped.js', STEPPED);
  put('probe/steppedTimes.json', JSON.stringify({ 'stepped, a timed one takes 1500 ms': 100 }));
  // A general test is named <name>-sibling-<what>.js beside ./<name>.js: spirit/script.js is in the copy.
  put('spirit/test/script-sibling-zzProbeRules.js', GENERAL);
  put('spirit/test/script-sibling-zzProbeTwo.js', GENERAL_TWO);
  put('spirit/test/script-sibling-zzProbeOwn.js', OWN_SUITE);
  return { root: root, run: run };
}

// testicle's branch on the wire is its id, its folder's path in dots (goal/G49.19).
const TESTICLE = 'spirit.app.testicle';
// The fake node: its door, /spirit, keeping each spirit.app.testicle.testicle.result. The reporter reads testicle's interface from
// its own disc and asks the node for none (goal/G49.41; the node's 'api' ask gone with goal/G49.45), so the fake answers none.
// Each report answered as its verb file describes the reply (goal/G49.42: the caller checks every reply by it).
const rowOf = function (a) { return { key: a.script + '|' + a.suite + '|' + a.test, id: 1, script: a.script, suite: a.suite, test: a.test, current: true, verified: a.verified === true, tested: 1, judged: 'zzhash', suiteHash: 'zzhash', severity: a.severity, ms: Number.isInteger(a.ms) && a.verified === true ? a.ms : 0, limitMs: 0 }; };
const successReply = function (a) { return { script: a.script, suite: a.suite, success: a.success === true }; };
function fakeNode() {
  const sets = [];
  const asked = [];
  // goal/G47.1, box v129: testicle's suite.set {script, suite, success}, each kept, and every report in the order it came.
  const successes = [];
  const order = [];
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () {
      let msg = null;
      try { msg = JSON.parse(body); } catch (e) { msg = null; }
      asked.push(msg && msg.call);
      const send = function (status, obj) { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
      if (req.method !== 'POST' || req.url !== '/spirit' || !msg) return send(404, { ok: false, code: 'not-found' });
      // ONE VERB PER ACTION (goal/G49.50, box v2): a report is testicle.result, a suite's success suite.set.
      const setOf = function (verb) { return msg.call === TESTICLE + '.' + verb && !!msg.args; };
      const rec = function () { return Object.assign({}, msg.args); };
      if (setOf('testicle.result')) { const a = rec(); sets.push(a); order.push({ verb: 'set', args: a }); return send(200, rowOf(a)); }
      if (setOf('suite.set')) { const a = rec(); successes.push(a); order.push({ verb: 'success', args: a }); return send(200, successReply(a)); }
      return send(404, { ok: false, code: 'no-such-verb' });
    });
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () { resolve({ port: server.address().port, sets: sets, asked: asked, successes: successes, order: order, close: function () { server.close(); } }); });
  });
}

function runSuite(run, rel, args, extraEnv) {
  return new Promise(function (resolve) {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k)) delete env[k]; });
    Object.assign(env, extraEnv || {});
    const file = path.join(run, rel);
    const kid = spawn(process.execPath, [file].concat(args || []), { cwd: run, env: env, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    kid.stdout.on('data', function (c) { out += c; });
    kid.stderr.on('data', function (c) { out += c; });
    const timer = setTimeout(function () { kid.kill('SIGKILL'); }, 30000);
    kid.on('close', function (code) { clearTimeout(timer); resolve({ code: code, out: out }); });
  });
}

// What the scratch tree and its runs hold, shared by the tests below; each test reads it, the first ones make it.
const W = { timed: null, node: null, tree: null, probe: null, alone: null, twice: null, general: null, two: null, quiet: null, quietTree: null };
const setOf = function (title) { return ((W.node && W.node.sets) || []).filter(function (s) { return s && s.suite === 'probe/test/probe.js' && s.test === title; }); };
// A TEST'S LINE IS ITS TITLE AND ITS MARK (goal/G47.1, Andy: "A TEST ANSWERS SUCCESS OR FAILURE WITH IT's FUCKING TITLE
// STRING, THE FUCKING FAILURE STRING GETS DELETED FROM EVERY FUCKING TEST"): the mark a run printed after a title, '' when none.
const markIn = function (out, title) {
  let mark = '';
  String(out || '').split('\n').forEach(function (l) { const t = l.replace(/^\*+\s*/, '').trim(); if (t === title + ' ✅' || t === title + ' ❌') mark = t.slice(-1); });
  return mark;
};
const lineOf = function (out, title) { return String(out || '').split('\n').map(function (l) { return l.replace(/^\*+\s*/, '').trim(); }).filter(function (t) { return t.indexOf(title + ' ') === 0; })[0] || ''; };
const passed = function (title) { return !!W.probe && markIn(W.probe.out, title) === '✅'; };
const failed = function (title) { return !!W.probe && markIn(W.probe.out, title) === '❌'; };

test.run('a fake node and a scratch tree with planted suites stand up', 0.2, async function () {
  W.node = await fakeNode();
  W.tree = scratchTree(W.node.port);
  return fs.existsSync(path.join(W.tree.run, 'probe', 'test', 'probe.js')) && W.node.port > 0 || false;
}, test.limit.slow, { why: 'it copies the tree and starts a fake node' });

test.run('the probe suite runs to its end', 0.2, async function () {
  W.probe = await runSuite(W.tree.run, 'probe/test/probe.js');
  return /Test completed\./.test(W.probe.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });

// ── A TEST'S RESULT ──
test.run('a body returning true passes, its title printed with ✅', 0.2, function () {
  return passed('it passes');
}, test.limit.quick);
test.run('a body returning false fails, its title printed with ❌', 0.2, function () {
  return failed('it fails with false');
}, test.limit.quick);

// ── A CRASH AND A HANG ──
test.run('a body that throws fails, its title printed with ❌', 0.2, function () {
  return failed('it throws');
}, test.limit.quick);
test.run('a body that rejects fails, its title printed with ❌', 0.2, function () {
  return failed('it rejects');
}, test.limit.quick);
test.run('a body past its time limit fails, its title printed with ❌', 0.2, function () {
  return failed('it never answers');
}, test.limit.quick);
// goal/G49.27, Q5 (Andy: "good idea!" to "Does every test check get a one-second limit now, so every slower check turns red until it
// says why it needs more"; the box: "every check is timed alone ... a second or less; a check needing more says why beside it").
test.run('test.limit.quick is one second', 0.4, function () {
  return test.limit.quick === 1000;
}, test.limit.quick);
test.run('a check given a longer limit and no why fails, its title printed with ❌', 0.4, function () {
  return failed('a longer limit with no why');
}, test.limit.quick);
test.run('a check given a longer limit and its why passes by its body', 0.4, function () {
  return passed('a longer limit that says why');
}, test.limit.quick);
test.run('a body that never yields and answers past its limit fails as a hang', 0.4, function () {
  return failed('a body that never yields and runs past its limit');
}, test.limit.quick);
test.run('a check given no limit is held to one second', 0.4, function () {
  return failed('no limit given and past a second');
}, test.limit.quick);

// ── A SUITE THAT JUDGES NOTHING IS RED (Andy's rule: nothing to judge is a red; wsl's find on goal/G49.37: joinSteps' test threw at
// load once join.json was gone, ran no test, and ended "Test completed." with exit 0; cw's 22c680815) ──
// Two planted suites: one that asks for no test at all, one whose checks are lost to a throw it catches itself.
const NOTHING = ["'use strict';", "const test = " + REPORTER_FROM(2) + ";", "// no test.run: it asks for nothing"];
const LOST = ["'use strict';", "const test = " + REPORTER_FROM(2) + ";", "try { throw new Error('lost at load'); test.run('never asked', 0.2, function () { return true; }, 1000); } catch (e) { /* swallowed */ }"];
test.run('a suite that asks for no test ends red, saying nothing was judged, its exit not 0', 0.4, async function () {
  if (!W.tree) return false;
  const at = path.join(W.tree.run, 'nothing', 'test', 'nothing.js');
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, NOTHING.join('\n') + '\n');
  const r = await runSuite(W.tree.run, 'nothing/test/nothing.js');
  return (r.code !== 0 && /nothing was judged/.test(r.out)) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
test.run('a suite whose checks are lost to a throw it caught ends red, saying nothing was judged', 0.4, async function () {
  if (!W.tree) return false;
  const at = path.join(W.tree.run, 'lost', 'test', 'lost.js');
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, LOST.join('\n') + '\n');
  const r = await runSuite(W.tree.run, 'lost/test/lost.js');
  return (r.code !== 0 && /nothing was judged/.test(r.out)) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
test.run('a module loading the spirit object after a report finds it global', 0.2, function () {
  return passed('the spirit object stays global after a report');
}, test.limit.quick);
test.run('the tests after a crash and a hang still run', 0.2, function () {
  return passed('it passes after a hang');
}, test.limit.quick);
test.run('test.after runs once every test has run', 0.2, function () {
  return fs.existsSync(path.join(W.tree.run, 'probe', 'test', 'after.txt')) || false;
}, test.limit.quick);
// goal/G48.4: a suite asked to stop runs its test.after and ends by itself, so what it started is cleaned up and nothing
// of it is left to be killed. Asked by a stop message on its message channel, as testicle will ask on every system (cw: "on
// Windows a child cannot catch SIGTERM ... testicle starts each suite with a message channel to it (node's ipc) ... and
// asks it to stop by sending a stop message on that channel"), the message { stop: true }; and by SIGTERM where a system
// has one.
const stopProbe = async function (stop, file) {
  if (!W.tree) return false;
  const dir = path.join(W.tree.run, 'probe', 'test');
  ['stopped-started.txt', 'stopped-after.txt'].forEach(function (f) { try { fs.rmSync(path.join(dir, f), { force: true }); } catch (e) { /* none */ } });
  const env = Object.assign({}, process.env);
  Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k)) delete env[k]; });
  const kid = spawn(process.execPath, [path.join(dir, file)], { cwd: W.tree.run, env: env, stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  let ended = false;
  kid.on('exit', function () { ended = true; });
  const started = await until(function () { return Promise.resolve(fs.existsSync(path.join(dir, 'stopped-started.txt'))); }, 20000);
  if (!started) { try { kid.kill('SIGKILL'); } catch (e) { /* gone */ } return false; }
  stop(kid);
  const gone = await until(function () { return Promise.resolve(ended); }, 10000);
  if (!gone) { try { kid.kill('SIGKILL'); } catch (e) { /* gone */ } }
  return !!gone && fs.existsSync(path.join(dir, 'stopped-after.txt'));
};
test.run('a suite sent the stop message while a test runs runs its test.after and ends by itself within 10 seconds', 0.4, async function () {
  return (await stopProbe(function (kid) { kid.send({ stop: true }); }, 'stopped.js')) || false;
}, test.limit.slow, { why: 'it waits up to 10 s for a stopped suite to end' });
if (process.platform !== 'win32') {
  test.run('a suite sent SIGTERM while a test runs runs its test.after and ends by itself within 10 seconds', 0.4, async function () {
    return (await stopProbe(function (kid) { kid.kill('SIGTERM'); }, 'stopped.js')) || false;
  }, test.limit.slow, { why: 'it waits up to 10 s for a stopped suite to end' });
}
test.run('the completion line counts every test, and the exit code says a test failed', 0.2, function () {
  return (/✅:4\s+❌:8/.test(W.probe.out) && W.probe.code === 1) || false;
}, test.limit.quick);

// ── THE REPORT ──
test.run('each test is reported to spirit.app.testicle.testicle.result of the node of its checkout, once', 0.2, function () {
  const titles = ['it passes', 'the spirit object stays global after a report', 'it fails with false', 'it throws', 'it rejects', 'it never answers', 'a security check', 'it passes after a hang'];
  const counts = titles.map(function (t) { return setOf(t).length; });
  return counts.every(function (n) { return n === 1; }) || false;
}, test.limit.quick);
test.run('a report carries the tested script and the suite, scoped to run://', 0.2, function () {
  const s = setOf('it passes')[0] || {};
  return (s.script === 'probe/probe.js' && s.suite === 'probe/test/probe.js') || false;
}, test.limit.quick);
test.run('a report carries the title as the test, and the result', 0.2, function () {
  const p = setOf('it passes')[0] || {};
  const f = setOf('it fails with false')[0] || {};
  return (p.test === 'it passes' && p.verified === true && f.test === 'it fails with false' && f.verified === false) || false;
}, test.limit.quick);
// goal/G49.6, box v18 (Andy: "i opt for the new testHash field"): "each result row keeps the hash of its own test's block, the
// source of its function ... The reporter holds that function, so it sends the hash with each result". Two tests of different
// bodies carry different hashes.
test.run('a report carries testHash, the hash of its own test\'s block, different for different tests', 0.4, function () {
  const p = setOf('it passes')[0] || {};
  const f = setOf('it fails with false')[0] || {};
  return (typeof p.testHash === 'string' && p.testHash.length > 0 && typeof f.testHash === 'string' && f.testHash.length > 0 && p.testHash !== f.testHash) || false;
}, test.limit.quick);
// goal/G49.55, box v10 (Andy: "the system needs to keep track of single-test-performance, and once a successTime is logged, a limit
// should be derived from that"): the report of a test that held carries ms, the whole milliseconds it took, which testicle keeps as
// the test's best time.
test.run('the report of a test that held carries ms, a whole number of milliseconds of 0 or more', 0.4, function () {
  const p = setOf('it passes')[0] || {};
  return (p.verified === true && Number.isInteger(p.ms) && p.ms >= 0) || false;
}, test.limit.quick);
test.run('a report carries the severity the test gives', 0.2, function () {
  const p = setOf('it passes')[0] || {};
  const sec = setOf('a security check')[0] || {};
  return (p.severity === 0.2 && sec.severity === 0.8) || false;
}, test.limit.quick);
test.run('a crash and a hang are reported at 0.7', 0.2, function () {
  const sev = ['it throws', 'it rejects', 'it never answers'].map(function (t) { return (setOf(t)[0] || {}).severity; });
  return JSON.stringify(sev) === JSON.stringify([0.7, 0.7, 0.7]) || false;
}, test.limit.quick);

// ── A GENERAL TEST ──
test.run('a general test runs with the file it judges', 0.2, async function () {
  W.general = await runSuite(W.tree.run, 'spirit/test/script-sibling-zzProbeRules.js', ['probe/probe.js']);
  return /Test completed\./.test(W.general.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
test.run('a general test reports the file it judges as its script', 0.4, function () {
  const g = ((W.node && W.node.sets) || []).filter(function (s) { return s && s.suite === 'spirit/test/script-sibling-zzProbeRules.js'; });
  return (g.length === 1 && g[0].script === 'probe/probe.js' && g[0].test === 'a general rule holds' && g[0].severity === 0.4) || false;
}, test.limit.quick);

// ── A SUITE'S SUCCESS (goal/G47.1, box v129: "the reporter reports a suite's success or failure for a script through the
// new verb testicle.suite.set {script, suite, success}, a general test once per script, at the time it knows"; Andy:
// "any suite, including general ones know at the TIME if it was a success") ──
const successOf = function (suite) { return ((W.node && W.node.successes) || []).filter(function (x) { return x && x.suite === suite; }); };
test.run('a suite reports its success or failure for its script once, through spirit.app.testicle.suite.set', 0.4, function () {
  const got = successOf('probe/test/probe.js');
  return (got.length === 1 && got[0].script === 'probe/probe.js' && got[0].success === false) || false;
}, test.limit.quick);
test.run('a general test judging two scripts runs, handed both', 0.2, async function () {
  W.two = await runSuite(W.tree.run, 'spirit/test/script-sibling-zzProbeTwo.js', ['probe/probe.js', 'probe/twice.js']);
  return /Test completed\./.test(W.two.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
test.run('a general test reports success once per script: the one that held true, the one that failed false', 0.4, function () {
  const got = successOf('spirit/test/script-sibling-zzProbeTwo.js');
  const a = got.filter(function (x) { return x.script === 'probe/probe.js'; }), b = got.filter(function (x) { return x.script === 'probe/twice.js'; });
  return (a.length === 1 && a[0].success === true && b.length === 1 && b[0].success === false) || false;
}, test.limit.quick);
test.run('a general test reports the first script\'s success at the time it knows, before any result of the second script', 0.4, function () {
  const o = ((W.node && W.node.order) || []).filter(function (x) { return x.args && x.args.suite === 'spirit/test/script-sibling-zzProbeTwo.js'; });
  const first = o.findIndex(function (x) { return x.verb === 'success' && x.args.script === 'probe/probe.js'; });
  const second = o.findIndex(function (x) { return x.verb === 'set' && x.args.script === 'probe/twice.js'; });
  return (first !== -1 && second !== -1 && first < second) || false;
}, test.limit.quick);

const ownSets = function (title) { return ((W.node && W.node.sets) || []).filter(function (x) { return x && x.test === title; }); };
test.run('a general test with a row that has a suite of its own runs', 0.2, async function () {
  W.own = await runSuite(W.tree.run, 'spirit/test/script-sibling-zzProbeOwn.js', ['probe/probe.js']);
  return /Test completed\./.test(W.own.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
test.run('a row run with opts.suite is reported under that suite', 0.4, function () {
  const got = ownSets('a row with a suite of its own');
  return (got.length === 1 && got[0].suite === 'spirit/zz/ownSuite/script.js' && got[0].script === 'probe/probe.js') || false;
}, test.limit.quick);
test.run('a row run with no opts.suite is reported under the suite file that ran it, as before', 0.4, function () {
  const got = ownSets('a row with none');
  return (got.length === 1 && got[0].suite === 'spirit/test/script-sibling-zzProbeOwn.js') || false;
}, test.limit.quick);

// ── A WHOLE-TREE CHECK OVER A LIST OF FILES (goal/G49.27, test.over; OVER above) ──
const overOf = function (title) { return ((W.node && W.node.sets) || []).filter(function (s) { return s && s.suite === 'probe/test/over.js' && s.test === title; }); };
const rowsSay = function (title, want) {
  const got = overOf(title).map(function (s) { return s.script + ' ' + s.verified; }).sort();
  return JSON.stringify(got) === JSON.stringify(want.slice().sort());
};
test.run('a suite of whole-tree checks over lists of files runs', 0.2, async function () {
  W.over = await runSuite(W.tree.run, 'probe/test/over.js');
  return /Test completed\./.test(W.over.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
test.run('test.over reports one red row under each file its judge answers false for, and none for a file it holds', 0.4, function () {
  return rowsSay('over, two of three files fail', ['probe/twice.js false', 'probe/third.js false']) || false;
}, test.limit.quick);
test.run('test.over whose judge holds every file reports one green row under the suite\'s own script', 0.4, function () {
  return rowsSay('over, every file holds', ['probe/over.js true']) || false;
}, test.limit.quick);
test.run('test.over counts a judge that throws as false for that file', 0.4, function () {
  return rowsSay('over, a judge that throws', ['probe/twice.js false']) || false;
}, test.limit.quick);
test.run('test.over given a longer limit and no why is red, and with its why is green', 0.4, function () {
  return (rowsSay('over, a longer limit with no why', ['probe/over.js false']) && rowsSay('over, a longer limit that says why', ['probe/over.js true'])) || false;
}, test.limit.quick);
test.run('test.over whose files answer no list is one red under the suite\'s own script, at its severity', 0.4, function () {
  const r = overOf('over, a list that is no list');
  return (rowsSay('over, a list that is no list', ['probe/over.js false']) && r[0].severity === 0.4) || false;
}, test.limit.quick);
// A FILE TESTICLE WOULD REFUSE AS A ROW'S SCRIPT (not a .js, in a test folder, or outside the run: the testicle verb's set rule) is no
// row of its own: the walk says one red under the suite's own script for it, so the red stays seen; a file it takes keeps its own.
test.run('test.over reports a failing file testicle refuses as one red under the suite\'s own script, and a file it takes under that file', 0.4, function () {
  return rowsSay('over, a file testicle refuses fails', ['probe/over.js false', 'probe/probe.js false']) || false;
}, test.limit.quick);
test.run('test.over times its whole walk under its one limit: a walk past it is a red under the suite\'s own script', 0.4, function () {
  return rowsSay('over, a walk past its limit', ['probe/over.js false']) || false;
}, test.limit.quick);
test.run('test.over prints each failing file\'s row under that file, and counts each red row', 0.4, function () {
  const out = String((W.over && W.over.out) || '').split('\n').map(function (l) { return l.replace(/^\*+\s*/, '').trim(); });
  const at = out.indexOf('probe/third.js');
  return (at !== -1 && out[at + 1] === 'over, two of three files fail ❌' && /✅:2\s+❌:8/.test(W.over.out)) || false;
}, test.limit.quick);

// ── ONE TEST ALONE ──
test.run('the probe suite runs with one test named', 0.2, async function () {
  const before = W.node.sets.length;
  W.alone = await runSuite(W.tree.run, 'probe/test/probe.js', ['--test', 'it fails with false']);
  W.alone.sets = W.node.sets.slice(before);
  return /Test completed\./.test(W.alone.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
test.run('one test named runs the sequence up to it, and no test after it', 0.2, function () {
  const ran = W.alone.sets.map(function (s) { return s.test; });
  return JSON.stringify(ran) === JSON.stringify(['it passes', 'the spirit object stays global after a report', 'it fails with false']) || false;
}, test.limit.quick);

// ── A TITLE TWICE, A SEVERITY OUT OF RANGE ──
test.run('a suite that says a title twice runs', 0.2, async function () {
  W.twice = await runSuite(W.tree.run, 'probe/test/twice.js');
  return /Test completed\./.test(W.twice.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
// TWO TESTS OF ONE TITLE FAIL THE SUITE, NOT A TEST (goal/G49.6; Andy: "that refusal has to be a suite level failure", "rule
// one wins": every test is run and reported as it ends): both run, and the suite's success goes out false, duplicateTitles.
test.run('a title said twice in a suite runs both times, and the suite reports success false as duplicateTitles', 0.2, function () {
  const lines = W.twice.out.split('\n').map(function (l) { return l.replace(/^\*+\s*/, '').trim(); }).filter(function (t) { return t === 'one title ✅' || t === 'one title ❌'; });
  const said = ((W.node && W.node.successes) || []).filter(function (s) { return s && s.suite === 'probe/test/twice.js'; });
  return (lines.length === 2 && lines[0] === 'one title ✅' && lines[1] === 'one title ✅' && said.some(function (s) { return s.success === false && s.reason === 'duplicateTitles'; })) || false;
}, test.limit.quick);
test.run('a severity outside 0.0 to 1.0 fails its test', 0.2, function () {
  return markIn(W.twice.out, 'a severity out of range') === '❌';
}, test.limit.quick);
// A TITLE PAST THE DESCRIPTION RULE (goal/G47.4, the box: "test titles are constrained BY DESCRIPTION_MAX_BYTES, in
// spirit/fieldRules/script.js"), counted in bytes; since goal/G49.6 a longer one is cut before the character that overflows (Andy: "cut
// before the character that causes overflow"), never refused: at 128 it passes, and one byte past is cut to the same 128.
test.run('a title of 128 bytes passes, and one of 129 bytes is cut to its first 128 and run', 0.2, function () {
  return (markIn(W.twice.out, 'é'.repeat(64)) === '✅' && ((W.node && W.node.sets) || []).some(function (s) { return s && s.test === 'é'.repeat(64); })) || false;
}, test.limit.quick);
test.run('an empty title fails its test', 0.2, function () {
  const marks = W.twice.out.split('\n').map(function (l) { return l.replace(/^\*+\s*/, '').trim(); });
  return (marks.indexOf('❌') !== -1 && marks.indexOf('✅') === -1) || false;
}, test.limit.quick);

// ── NO NODE ──
test.run('a checkout with no node runs the probe suite', 0.2, async function () {
  W.quietTree = scratchTree(0);
  W.quiet = await runSuite(W.quietTree.run, 'probe/test/probe.js');
  return true;
}, test.limit.slow, { why: 'it copies a second tree and runs a planted suite in it' });
test.run('with no node a suite reports nowhere and still prints its lines', 0.2, function () {
  return (markIn(W.quiet.out, 'it passes') === '✅' && /Test completed\./.test(W.quiet.out)) || false;
}, test.limit.quick);

// EVERY RESULT REACHES TESTICLE THE MOMENT ITS TEST IS DONE (goal/G49.5; Andy: "write the red to ensure that the testicle
// server gets a report IMMEDIATELY after completion of a test"; box v144: "every result reaches testicle the moment the page
// knows it"; and "it is supposed to pick up there where it was interrupted", so nothing may wait in a queue). A planted
// suite of 100 quick tests, each printing when it ended, against a stand-in node that takes 60 ms to answer each report.
// Reports sent one after the other would land the last at about 6 s; sent as each test ends, each lands well inside a second.
const FLOOD = [
  "'use strict';",
  "const test = " + REPORTER_FROM(2) + ";",
  "for (let i = 0; i < 100; i++) test.run('flood ' + i, 0.2, function () { process.stdout.write('ENDED ' + i + ' ' + Date.now() + '\\n'); return true; }, 1000);",
].join('\n') + '\n';
function slowNode(ms) {
  const landed = {};
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () {
      let msg = null;
      try { msg = JSON.parse(body); } catch (e) { msg = null; }
      const send = function (status, obj) { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
      if (!msg) return send(404, { ok: false });
      // When the suite's success came (goal/G49.8, below): after every report of its tests, or before some.
      if (msg.call === TESTICLE + '.suite.set' && msg.args && landed.success === undefined) landed.success = Date.now();
      if (msg.call === TESTICLE + '.testicle.result' && msg.args && /^flood \d+$/.test(String(msg.args.test))) {
        if (landed[msg.args.test] === undefined) landed[msg.args.test] = Date.now();
        return setTimeout(function () { send(200, rowOf(msg.args)); }, ms);
      }
      return setTimeout(function () { send(200, msg.call === TESTICLE + '.suite.set' ? successReply(msg.args || {}) : { ok: true }); }, ms);
    });
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () { resolve({ port: server.address().port, landed: landed, close: function () { server.close(); } }); });
  });
}
const F = {};
test.run('a planted suite of 100 quick tests runs against a node that takes 60 ms to answer each report', 0.2, async function () {
  F.node = await slowNode(60);
  F.tree = scratchTree(F.node.port);
  fs.mkdirSync(path.join(F.tree.run, 'flood', 'test'), { recursive: true });
  fs.writeFileSync(path.join(F.tree.run, 'flood', 'flood.js'), "'use strict';\n");
  fs.writeFileSync(path.join(F.tree.run, 'flood', 'test', 'flood.js'), FLOOD);
  const r = await runSuite(F.tree.run, 'flood/test/flood.js');
  F.ended = {};
  String(r.out).split('\n').forEach(function (l) { const m = /^ENDED (\d+) (\d+)$/.exec(l.trim()); if (m) F.ended['flood ' + m[1]] = Number(m[2]); });
  return Object.keys(F.ended).length === 100 || false;
}, test.limit.slow, { why: 'it runs a planted suite of 100 tests against a slow node' });
test.run('every one of the 100 reports reaches the node within a second of its test ending', 0.4, function () {
  if (!F.ended || Object.keys(F.ended).length !== 100) return false;
  const late = Object.keys(F.ended).filter(function (t) { return !(F.node.landed[t] !== undefined && F.node.landed[t] - F.ended[t] < 1000); });
  return late.length === 0 || false;
}, test.limit.quick);
// A TEST DOES NOT WAIT FOR THE REPORT BEFORE IT (goal/G49.8; Andy: "make it smaller! make it faster! do it.", after the timing
// of -general: 41 checks a script, each waiting its report's round trip): 100 quick tests against a node taking 60 ms a report
// would take 6 s if each waited; sent without waiting, they end long before. Every report still goes out at once (the check
// above, a second at most), and a suite's success only after every report of its tests, as testicle erases a title a
// completed run did not report.
test.run('a test does not wait for the report of the one before it: 100 quick tests end within 3 s though each report takes 60 ms', 0.4, function () {
  if (!F.ended || Object.keys(F.ended).length !== 100) return false;
  const at = Object.keys(F.ended).map(function (t) { return F.ended[t]; });
  return (Math.max.apply(null, at) - Math.min.apply(null, at) < 3000) || false;
}, test.limit.quick);
test.run('the suite\'s success reaches the node only after every report of its tests', 0.4, function () {
  if (!F.ended || Object.keys(F.ended).length !== 100 || F.node.landed.success === undefined) return false;
  const reports = Object.keys(F.ended).map(function (t) { return F.node.landed[t]; });
  return (reports.every(function (x) { return x !== undefined; }) && F.node.landed.success >= Math.max.apply(null, reports)) || false;
}, test.limit.quick);

// ── THE TIMED LIMIT ──
test.run('a suite given its tests best times runs to its end', 0.4, async function () {
  W.timed = await runSuite(W.tree.run, 'probe/test/timed.js', [], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'probe', 'times.json') });
  return /Test completed\./.test(W.timed.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite as a process' });
test.run('a test that takes as long as its best time passes', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, as long as its best time') === '✅';
}, test.limit.quick);
test.run('a test that takes four times its best time is red, as a hang, its limit being 1.5 times the best', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, well past its best time') === '❌';
}, test.limit.quick);
test.run('a test with no best time keeps its fixed number and passes', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, with no time yet') === '✅';
}, test.limit.quick);
test.run('a tiny best time never gives a limit below 100 ms: 250 ms is red', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, past the floor of a tiny best time') === '❌';
}, test.limit.quick);
test.run('a tiny best time never gives a limit below 100 ms: 40 ms passes', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, inside the floor of a tiny best time') === '✅';
}, test.limit.quick);
test.run('a best time above the fixed number never loosens it: 1500 ms past a 1000 ms fixed limit is red', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, a best time above its fixed number') === '❌';
}, test.limit.quick);

// ── THE STEPS OF A TEST WITH NO TIME ──
test.run('a suite whose tests have no time, or a long one, runs to its end', 0.4, async function () {
  W.stepped = await runSuite(W.tree.run, 'probe/test/stepped.js', [], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'probe', 'steppedTimes.json') });
  return /Test completed\./.test(W.stepped.out) || false;
}, test.limit.slow, { why: 'it runs a planted suite whose tests wait seconds, as a process' });
test.run('a test with no time that takes 1500 ms against its fixed 1000 passes, saying what it needed', 0.4, function () {
  const l = lineOf(W.stepped && W.stepped.out, 'stepped, takes 1500 ms');
  return (/✅/.test(l) && /needed \d+ ms, past its fixed 1000 ms/.test(l)) || false;
}, test.limit.quick);
test.run('a test with no time that takes 2500 ms is red, a hang, past its two steps (2 s in all)', 0.4, function () {
  return /❌/.test(lineOf(W.stepped && W.stepped.out, 'stepped, takes 2500 ms'));
}, test.limit.quick);
test.run('a test with no time that takes 3600 ms is red, a hang, as at 2500 ms', 0.4, function () {
  return /❌/.test(lineOf(W.stepped && W.stepped.out, 'stepped, takes 3600 ms'));
}, test.limit.quick);
test.run('a test with no time that never answers is red, a hang', 0.4, function () {
  return /❌/.test(lineOf(W.stepped && W.stepped.out, 'stepped, never answers'));
}, test.limit.quick);
test.run('a test inside its fixed limit passes and says nothing of needing more', 0.4, function () {
  const l = lineOf(W.stepped && W.stepped.out, 'stepped, a fast one');
  return (/✅/.test(l) && !/needed/.test(l)) || false;
}, test.limit.quick);
test.run('a test with a best time gets no step: 1500 ms against a best of 100 ms is red', 0.4, function () {
  const l = lineOf(W.stepped && W.stepped.out, 'stepped, a timed one takes 1500 ms');
  return (/❌/.test(l) && !/needed/.test(l)) || false;
}, test.limit.quick);

test.after(function () {
  try { if (F.node) F.node.close(); } catch (e) { /* closed */ }
  try { if (F.tree) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree({ root: F.tree.root }); } catch (e) { /* temp */ }
});

test.after(function () {
  try { if (W.node) W.node.close(); } catch (e) { /* closed */ }
  [W.tree, W.quietTree].forEach(function (t) { try { if (t) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(t); } catch (e) { /* scratch */ } });
});
