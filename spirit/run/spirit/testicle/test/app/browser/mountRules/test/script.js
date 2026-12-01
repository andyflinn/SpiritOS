'use strict';
require('../../../../../../script.js');

// spirit/run/spirit/testicle/test/app/browser/mountRules/test/script.js
// The test of the app browser rule module, ../script.js, run through its runner spirit/testicle/run/browser/script.js, on this
// module alone (SPIRIT_RULE_MODULES; goal/G49.27,
// step 2b: the runner's test moved here with the module it now calls; spec: ./script.md): THE BROWSER TESTS ON ONE PAGE
// (goal/G47.1, box v144, "this cycle, first: the browser tests on one page"). The general test is run as testicle runs it,
// handed a list of scripts: six real elements of testicle's face and one planted script under spirit/app/testicle/ that never
// ends, a file of its own for the run (a git-ignored file never reaches the node the general test takes). What it starts is
// counted from outside, among its own processes; its time is taken from its start to its end; what reaches testicle is read
// from the testicle of the node it reports to (spirit/testicle/testReport/script.js, reportToTesticle).
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const SUBJECT = path.join(RUN, 'spirit', 'testicle', 'run', 'browser', 'script.js');
const SUITE = 'spirit/testicle/run/browser/script.js';
const test = S.requireScript('spirit/testicle/testReport/script.js');

// THE MODULE'S SHAPE (goal/G49.27, step 2b): { appliesTo, resource, own, forbids, checks }, as every rule module hands out.
const RULE = S.requireScript('spirit/testicle/test/app/browser/mountRules/script.js');
test.run('it hands out appliesTo, its resource browser, own true, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === true && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const ELEMENTS = ['spirit/element/statusBox/script.js', 'spirit/element/settingsPanel/script.js', 'spirit/element/scriptDetail/script.js',
  'spirit/element/search/suite/list/script.js', 'spirit/element/search/suite/row/script.js', 'spirit/element/search/testicle/row/script.js'];
const HANG = 'spirit/app/testicle/zzBrowserHang.js';
// box v144: "measured before: script-sibling-browser.js ~10 s a script on cw's Windows ..., 3.7 s on wsl"; "the target: at
// least 80% less test time" (the before measured on spirit/testicle/test/browser/pageRules/script.js, the same shape).
const BEFORE_S = process.platform === 'win32' ? 10 : 3.7;

// Every process descended from pid, with its command line (Linux: ps; elsewhere the counts are not judged). The run's own:
// a node it started is counted, what that node's servers start in their turn is not (the scratch node's testicle classifies
// at its start, with a node and a Chrome of its own).
function descendants(pid) {
  if (process.platform !== 'linux') return null;
  let rows = [];
  try { rows = execFileSync('ps', ['-eo', 'pid=,ppid=,args='], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n'); } catch (e) { return []; }
  const kids = {};
  const args = {};
  rows.forEach(function (l) { const m = /^\s*(\d+)\s+(\d+)\s+(.*)$/.exec(l); if (!m) return; (kids[m[2]] = kids[m[2]] || []).push(m[1]); args[m[1]] = m[3]; });
  const out = [];
  const walk = function (p) { (kids[p] || []).forEach(function (k) { out.push({ pid: k, args: args[k] }); if (!/spirit\/server\/script\.js --port/.test(args[k])) walk(k); }); };
  walk(String(pid));
  return out;
}

// One run of the general test on a list, watched: the nodes and Chromes it started, its output, its time, and the first
// moment the first script's result stood in testicle.
const W = { nodes: new Set(), chromes: new Set(), out: '', ms: 0, firstAt: 0, endAt: 0, startAt: 0 };
function testicleBase() {
  // The node this checkout reports to: its environment, as spirit.js reads it.
  try { const env = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'state', 'environment.json'), 'utf8')); if (env && env.PORT) return "http://127.0.0.1:" + env.PORT; } catch (e) { /* none */ }
  return '';
}
async function newestTested(base, script) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' },
      // testicle's branch is its id, spirit.app.testicle (goal/G49.19); its test table is the testicle verb, op search (goal/G49.36).
      body: JSON.stringify({ call: 'spirit.app.testicle.testicle', args: { op: 'search', script: script, suite: SUITE, text: '' } }) });
    const b = await r.json();
    return ((b && b.items) || []).map(function (i) { try { return Number(JSON.parse(i.label).tested) || 0; } catch (e) { return 0; } }).reduce(function (a, c) { return Math.max(a, c); }, 0);
  } catch (e) { return 0; }
}
// A PLANT LIVES ONLY AS LONG AS THE RUN THAT JUDGES IT (cw's find, goal/G49.40: pageRules' zzBrowserHang.js stayed untracked in
// Andy's tree, and this test plants the same way): taken away the moment its run has ended, and one a killed run left behind is
// taken away when this test starts; test.after alone never runs when the test itself is killed by its time limit.
function unplant(rel) { try { fs.rmSync(path.join(RUN, rel), { force: true }); } catch (e) { /* gone */ } }
unplant(HANG);
test.after(function () { unplant(HANG); });

test.run('a script that never ends is planted', 0.2, function () {
  const f = path.join(RUN, HANG);
  fs.writeFileSync(f, '\'use strict\';\n// planted by spirit/testicle/test/app/browser/mountRules/test/script.js: it never ends\nfor (;;) { /* hang */ }\n');
  return fs.existsSync(f) || false;
}, test.limit.quick);
test.run('the general test is run on six elements, the hang among them, and watched from outside', 0.2, async function () {
  const list = ELEMENTS.slice(0, 2).concat([HANG]).concat(ELEMENTS.slice(2));
  const base = testicleBase();
  W.startAt = Date.now();
  const kid = spawn(process.execPath, [SUBJECT].concat(list), { cwd: RUN, stdio: ['ignore', 'pipe', 'pipe'], env: Object.assign({}, process.env, { SPIRIT_RULE_MODULES: 'spirit/testicle/test/app/browser/mountRules' }) });
  kid.stdout.on('data', function (d) { W.out += d; });
  kid.stderr.on('data', function (d) { W.out += d; });
  let ended = false;
  const done = new Promise(function (r) { kid.on('close', function () { ended = true; W.endAt = Date.now(); r(); }); });
  // Watched four times a second until it ends, or for four minutes: a run still going then is ended, with all it started.
  while (!ended && Date.now() - W.startAt < 240000) {
    (descendants(kid.pid) || []).forEach(function (p) {
      if (/spirit\/server\/script\.js --port/.test(p.args)) W.nodes.add(p.pid);
      // One Chrome is its browser process; its zygotes, renderers and utilities carry --type=.
      if (/chrome/.test(p.args) && /--headless/.test(p.args) && /--user-data-dir=/.test(p.args) && !/--type=/.test(p.args)) W.chromes.add(p.pid);
    });
    if (base && !W.firstAt && (await newestTested(base, ELEMENTS[0])) > W.startAt) W.firstAt = Date.now();
    await sleep(250);
  }
  if (!ended) {
    W.hung = true;
    (descendants(kid.pid) || []).forEach(function (p) { try { process.kill(Number(p.pid), 'SIGKILL'); } catch (e) { /* gone */ } });
    try { kid.kill('SIGKILL'); } catch (e) { /* gone */ }
    await done;
  }
  unplant(HANG);
  W.ms = W.endAt - W.startAt;
  W.list = list;
  // What each element reported, read from testicle once the run is over: the newest of its rows, tested after the run began.
  W.tested = {};
  if (base) for (const f of ELEMENTS) W.tested[f] = await newestTested(base, f);
  return true;
}, test.limit.long, { why: 'it runs the browser runner on six elements' });

// box v144: "spirit/test/script-sibling-browser.js and spirit/test/app-child-browser.js run on one node and one Chrome for
// the whole run"
test.run('the planted script is taken away once its run has ended', 0.4, function () {
  return (!!W.list && !fs.existsSync(path.join(RUN, HANG))) || false;
}, test.limit.quick);
test.run('the run ends by itself, within four minutes', 0.4, function () {
  return (!!W.list && !W.hung) || false;
}, test.limit.quick);
test.run('the whole run starts one node', 0.4, function () {
  if (process.platform !== 'linux') return false;
  return W.nodes.size === 1 || false;
}, test.limit.quick);
test.run('the whole run starts one Chrome', 0.4, function () {
  if (process.platform !== 'linux') return false;
  return W.chromes.size === 1 || false;
}, test.limit.quick);
// box v144: "only a hung page is reloaded: a main page that does not answer within 1 s is hung; a script's load waits as
// long as the page still answers."
test.run('every element after the hung script is judged, its results standing in testicle from this run', 0.4, function () {
  if (!testicleBase()) return false;
  if (!W.tested) return false;
  const after = ELEMENTS.slice(2).filter(function (f) { return !(W.tested[f] > W.startAt); });
  return after.length === 0 || false;
}, test.limit.quick);
test.run('the hung script is judged red', 0.4, function () {
  // A red line (its title and ❌) under the hung script's heading (spirit/testicle/testReport/script.js).
  let under = false;
  return W.out.split('\n').some(function (l) { if (!/[✅❌]\s*$/.test(l)) { under = l.indexOf('zzBrowserHang') !== -1; return false; } return under && /❌\s*$/.test(l); });
}, test.limit.quick);
// box v144: "every result reaches testicle the moment the page knows it"
test.run('the first element\'s result stands in testicle while the run still goes', 0.4, function () {
  if (!testicleBase()) return false;
  return (W.firstAt > 0 && W.firstAt < W.endAt) || false;
}, test.limit.quick);
// box v144: "the target: at least 80% less test time"
test.run('the run takes at least 80% less than the time measured before', 0.4, function () {
  const most = 0.2 * BEFORE_S * 1000 * (ELEMENTS.length + 1);
  return (W.ms > 0 && W.ms <= most) || false;
}, test.limit.quick);
// box v144: "no fixed sleeps in the checks: each wait ends the moment the page has settled."
test.run('no fixed sleep in the browser runner or in the mount rules', 0.4, function () {
  const bad = [];
  // The runner and the module it runs (goal/G49.27, step 2b: its waits moved into the module).
  ['spirit/testicle/run/browser/script.js', 'spirit/testicle/run/none/script.js', 'spirit/testicle/test/app/browser/mountRules/script.js'].forEach(function (n) {
    const lines = fs.readFileSync(path.join(RUN, n), 'utf8').split('\n');
    lines.forEach(function (l, i) {
      const code = l.replace(/\/\/.*$/, '');
      if (/\bsleep\s*\(\s*\d/.test(code) || /setTimeout\s*\([^,]*,\s*\d+\s*\)/.test(code)) bad.push(i + 1);
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);
