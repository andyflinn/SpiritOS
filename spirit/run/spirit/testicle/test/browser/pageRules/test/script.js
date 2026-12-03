'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/browser/pageRules/test/script.js
// The test of the page rules module, ../script.js, run through its runner spirit/testicle/run/browser/script.js, on the
// modules of spirit/testicle/test/browser/ alone (SPIRIT_RULE_MODULES; goal/G49.27,
// step 2b: the runner's test moved here with the module it now calls; spec: ./script.md): THE BROWSER TESTS ON ONE PAGE
// (goal/G47.1, box v144, "this cycle, first: the browser tests on one page"). The general test is run as testicle runs it,
// handed a list of scripts: six real elements and one planted script that never ends, a file of its own beside them for the
// run (a git-ignored file never reaches the node the general test takes). What it starts is counted from outside, among its
// own processes; its time is taken from its start to its end; what reaches testicle is read from the testicle of the node it
// reports to (spirit/testicle/testReport/script.js, reportToTesticle).
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

// THE MODULE'S SHAPE (goal/G49.27, step 2b): { appliesTo, resource, own, forbids, checks }, as every rule module hands out.
const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/pageRules/script.js');
test.run('it hands out appliesTo, its resource browser, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const ELEMENTS = ['spirit/element/busyButton/script.js', 'spirit/element/progressBar/script.js', 'spirit/element/panel/script.js', 'spirit/element/icon/script.js',
  'spirit/element/fieldInput/script.js', 'spirit/element/armingButton/script.js'];
const HANG = 'spirit/element/zzBrowserHang.js';
// box v144: "measured before: script-sibling-browser.js ~10 s a script on cw's Windows ..., 3.7 s on wsl"; "the target: at
// least 80% less test time".
const BEFORE_S = process.platform === 'win32' ? 10 : 3.7;

// Every process descended from pid, with its command line (Linux: ps; elsewhere the counts are not judged). The run's own:
// a node it started is counted, what that node's servers start in their turn is not (the scratch node's testicle classifies
// at its start, with a node and a Chrome of its own).
// EVERY PROCESS UNDER pid, on Linux by ps, on Windows by its process table (Win32_Process: ProcessId, ParentProcessId,
// CommandLine), so the one node and the one Chrome are counted where testicle runs too, never left red for want of a way.
function processRows() {
  if (process.platform === 'linux') return execFileSync('ps', ['-eo', 'pid=,ppid=,args='], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n');
  if (process.platform === 'win32') {
    const out = execFileSync('powershell', ['-NoProfile', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $($_.CommandLine)" }'], { encoding: 'utf8', maxBuffer: 1 << 26, windowsHide: true });
    return out.split(/\r?\n/).map(function (l) { return l.split('\\').join('/'); });
  }
  return [];
}
function descendants(pid) {
  let rows = [];
  try { rows = processRows(); } catch (e) { return []; }
  const kids = {};
  const args = {};
  rows.forEach(function (l) { const m = /^\s*(\d+)\s+(\d+)\s*(.*)$/.exec(l); if (!m) return; (kids[m[2]] = kids[m[2]] || []).push(m[1]); args[m[1]] = m[3]; });
  const out = [];
  const walk = function (p) { (kids[p] || []).forEach(function (k) { out.push({ pid: k, args: args[k] }); if (!/spirit\/server\/script\.js --port/.test(args[k])) walk(k); }); };
  walk(String(pid));
  return out;
}

// One run of the general test on a list, watched: the nodes and Chromes it started, its output, its time, and the first
// moment the first script's result stood in testicle.
const W = { nodes: new Set(), chromes: new Set(), out: '', ms: 0, firstAt: 0, endAt: 0, startAt: 0 };
// EVERY PLANT IN A SCRATCH COPY OF THE TREE, NEVER IN THE REAL ONE (goal/G49.41; Andy: no test writes into his repo, and
// zzBrowserHang.js, planted in spirit/element/ while this test ran, was judged by his testicle as a product script): the runner runs
// in a lab tree (LABH.scratchTree, freed after), every plant is written there, and its reports go to a stand-in testicle this test
// listens with, named in that tree's environment, so neither the real tree nor the real node's testicle ever sees a plant.
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const http = require('http');
const SCR = { tree: null, run: '', subject: '', base: '', server: null, sets: [] };
// IGNORED FILES COUNT TOO (a plant path is git-ignored since e85a7e928, so plain status never saw one): every file git knows of or
// ignores, outside the node's own state and temp folders, which a running node writes to anyway, and the lab's own folders, where the scratch copies live.
function gitStatus() { try { return execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--ignored'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(function (l) { return l && !/spirit\/run\/spirit\/state\/|\/temp\/|node_modules\/|^.. lab\//.test(l); }).sort().join('\n'); } catch (e) { return null; } }
const STATUS_BEFORE = gitStatus();
async function scratch() {
  if (SCR.tree) return true;
  SCR.server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (d) { body += d; });
    req.on('end', function () {
      let j = null; try { j = JSON.parse(body); } catch (e) { j = null; }
      if (j && /\.testicle$|\.suite$/.test(String(j.call || '')) && j.args && j.args.op === 'set') SCR.sets.push({ at: Date.now(), args: j.args });
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });
  });
  await new Promise(function (r) { SCR.server.listen(0, '127.0.0.1', r); });
  SCR.base = 'http://127.0.0.1:' + SCR.server.address().port;
  SCR.tree = LABH.scratchTree();
  SCR.run = SCR.tree.run;
  SCR.subject = path.join(SCR.run, 'spirit', 'testicle', 'run', 'browser', 'script.js');
  fs.mkdirSync(path.join(SCR.run, 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(SCR.run, 'spirit', 'state', 'environment.json'), JSON.stringify({ PORT: SCR.server.address().port }));
  return fs.existsSync(SCR.subject);
}
test.after(function () { try { if (SCR.tree) LABH.freeTree(SCR.tree); } catch (e) { /* freed when this process ends */ } try { if (SCR.server) SCR.server.close(); } catch (e) { /* gone */ } });
function plant(rel, text) { const file = path.join(SCR.run, ...rel.split('/')); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); return file; }
// The newest report of a script from the runner's suite, as the stand-in testicle received it.
function newestTested(script) {
  return SCR.sets.filter(function (x) { return x.args.script === script; }).reduce(function (a, x) { return Math.max(a, x.at); }, 0);
}

test.run('a script that never ends is planted, in a scratch copy of the tree', 0.2, async function () {
  if (!(await scratch())) return false;
  const f = plant(HANG, '\'use strict\';\n// planted by spirit/testicle/test/browser/pageRules/test/script.js: it never ends\nfor (;;) { /* hang */ }\n');
  return fs.existsSync(f) || false;
}, test.limit.slow, { why: 'it takes a lab tree and starts a stand-in testicle' });
test.run('the general test runs on six elements with the hung script among them, watched from outside', 0.2, async function () {
  const list = ELEMENTS.slice(0, 2).concat([HANG]).concat(ELEMENTS.slice(2));
  if (!SCR.tree) return false;
  W.startAt = Date.now();
  const kid = spawn(process.execPath, [SCR.subject].concat(list), { cwd: SCR.run, stdio: ['ignore', 'pipe', 'pipe'], env: Object.assign({}, process.env, { SPIRIT_RULE_MODULES: 'spirit/testicle/test/browser' }) });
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
    if (!W.firstAt && newestTested(ELEMENTS[0]) > W.startAt) W.firstAt = Date.now();
    await sleep(250);
  }
  if (!ended) {
    W.hung = true;
    (descendants(kid.pid) || []).forEach(function (p) { try { process.kill(Number(p.pid), 'SIGKILL'); } catch (e) { /* gone */ } });
    try { kid.kill('SIGKILL'); } catch (e) { /* gone */ }
    await done;
  }
  W.ms = W.endAt - W.startAt;
  W.list = list;
  // What each element reported, read from testicle once the run is over: the newest of its rows, tested after the run began.
  W.tested = {};
  for (const f of ELEMENTS) W.tested[f] = newestTested(f);
  return true;
}, test.limit.long, { why: 'it runs the browser runner on six elements' });

// box v144: "spirit/test/script-sibling-browser.js and spirit/test/app-child-browser.js run on one node and one Chrome for
// the whole run"
test.run('the real tree holds no plant after the run: none of the planted paths is there', 0.4, function () {
  return (!!W.list && [HANG, 'spirit/element/zzBrowserFlag.js', 'spirit/element/zzBrowserLeak.js'].every(function (rel) { return !fs.existsSync(path.join(RUN, ...rel.split('/'))); })) || false;
}, test.limit.quick);
test.run('the run ends by itself, within four minutes', 0.4, function () {
  return (!!W.list && !W.hung) || false;
}, test.limit.quick);
test.run('the whole run starts one node', 0.4, function () {
  return W.nodes.size === 1 || false;
}, test.limit.quick);
test.run('the whole run starts one Chrome', 0.4, function () {
  return W.chromes.size === 1 || false;
}, test.limit.quick);
// box v144: "only a hung page is reloaded: a main page that does not answer within 1 s is hung; a script's load waits as
// long as the page still answers."
test.run('every element after the hung script is judged, and its results stand in testicle from this run', 0.4, function () {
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
  return (W.firstAt > 0 && W.firstAt < W.endAt) || false;
}, test.limit.quick);
// box v144: "the target: at least 80% less test time"
test.run('the run takes at least 80% less than the time measured before', 0.4, function () {
  const most = 0.2 * BEFORE_S * 1000 * (ELEMENTS.length + 1);
  return (W.ms > 0 && W.ms <= most) || false;
}, test.limit.quick);
// box v144: "no fixed sleeps in the checks: each wait ends the moment the page has settled."
test.run('the browser runner holds no fixed sleep, nor the page modules it runs', 0.4, function () {
  const bad = [];
  // The runner and the modules it runs (goal/G49.27, step 2b: its waits moved into the modules).
  ['spirit/testicle/run/browser/script.js', 'spirit/testicle/run/none/script.js', 'spirit/testicle/test/browser/pageRules/script.js', 'spirit/testicle/test/browser/placeRules/script.js'].forEach(function (n) {
    const lines = fs.readFileSync(path.join(RUN, n), 'utf8').split('\n');
    lines.forEach(function (l, i) {
      const code = l.replace(/\/\/.*$/, '');
      if (/\bsleep\s*\(\s*\d/.test(code) || /setTimeout\s*\([^,]*,\s*\d+\s*\)/.test(code)) bad.push(true);
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);

// A ROW OF TRUE OR FALSE FIELDS ALONE IS PROBED TOO (goal/G47.1; wsl, of testicle's settings panel: "it rewrites only the
// text fields of a row, the preferences row holds only interactive, true or false, so it writes the same row back and
// nothing can redraw"). A planted element draws a row that holds one true or false field and nothing else; the probe
// flips it, so the element's redraw is seen.
const FLAG = 'spirit/element/zzBrowserFlag.js';
const FLAG_CLIENT = 'spirit/zzflag/client/script.js';
test.run('a change written into a row of true or false fields alone redraws the element that draws it', 0.4, async function () {
  if (!(await scratch())) return false;
  // A planted branch client of its own (goal/G49.39, box v12): its store made by makeStore and placed by the loader at
  // spirit.zzflag.client, where the store finds a path (spirit/client/script.js storeOf), as every branch client is.
  plant(FLAG_CLIENT, [
    '\'use strict\';',
    '// planted by spirit/testicle/test/browser/pageRules/test/script.js: a branch client holding one row of one true or false field',
    '(function () {',
    '  var D = typeof require === \'function\' ? require(\'../../script.js\').requireScript(\'spirit/client/script.js\') : window.spirit.client;',
    '  if (!D) return;',
    '  D.makeStore(typeof module !== \'undefined\' && module ? module.exports : {}, \'spirit.zzflag\', function (V) {',
    '    return { flag: function () { return V.get(\'zz/flag\'); }, setFlag: function (v) { V.set(\'zz/flag\', v); }, watchFlag: function (fn) { return V.watch(\'zz/flag\', fn); } };',
    '  });',
    '}());', ''].join('\n'));
  plant(FLAG, [
    '\'use strict\';',
    '// planted by spirit/testicle/test/browser/pageRules/test/script.js: it draws a row that holds one true or false field alone',
    '(function () {',
    '  var S = window.spirit;',
    // goal/G49.23 (Andy: "no spirit.dataStore"): it requires its branch's client itself, and reads and watches through it.
    '  function create(container) {',
    '    return S.requireScript(\'' + FLAG_CLIENT + '\').then(function (C) {',
    '      var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el);',
    '      C.setFlag({ on: false });',
    // Redrawn only when what it shows changes, as a real panel is: the same row written back draws nothing.
    '      var paint = function () { var r = C.flag(); var t = r && r.on ? \'on\' : \'off\'; if (el.textContent !== t) el.textContent = t; };',
    '      var un = C.watchFlag(paint); paint();',
    '      return { destroy: function () { if (typeof un === \'function\') un(); el.remove(); } };',
    '    });',
    '  }',
    // goal/G49.23: an element sets module.exports, and the loader places it at its path.
    '  module.exports = { create: create };',
    '})();', ''].join('\n'));
  let out = '';
  const kid = spawn(process.execPath, [SCR.subject, FLAG], { cwd: SCR.run, stdio: ['ignore', 'pipe', 'pipe'] });
  kid.stdout.on('data', function (d) { out += d; });
  kid.stderr.on('data', function (d) { out += d; });
  await new Promise(function (r) { kid.on('close', r); });
  return out.split('\n').some(function (l) { return l.indexOf('a change written into what it watches redraws it \u2705') !== -1; }) || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });

// IT DOES NOT POLLUTE THE WINDOW NAMESPACE (goal/G47.1; Andy: "a test \"does NOT pullute the windows namespace\" NOW!!!!"):
// three planted elements, alike but for what they leave on the window: a top-level var, a top-level const, and the same
// code wrapped in one function. The first two are red, the wrapped one green.
const LEAK = 'spirit/element/zzBrowserLeak.js';
const POLLUTE = 'it does not pollute the window namespace: no name of its own lands on the window';
function planted(top, wrapped) {
  const body = [
    '  var S = window.spirit;',
    '  function create(container) { var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el); return { destroy: function () { el.remove(); } }; }',
    // goal/G49.23: an element sets module.exports, and the loader places it at its path.
    '  module.exports = { create: create };'];
  return ['\'use strict\';', '// planted by spirit/testicle/test/browser/pageRules/test/script.js: what it leaves on the window', top]
    .concat(wrapped ? ['(function () {'].concat(body, ['}());']) : ['(function () {'].concat(body, ['}());'])).concat(['']).join('\n');
}
async function judged(src) {
  if (!(await scratch())) return '';
  plant(LEAK, src);
  let out = '';
  const kid = spawn(process.execPath, [SCR.subject, LEAK], { cwd: SCR.run, stdio: ['ignore', 'pipe', 'pipe'] });
  kid.stdout.on('data', function (d) { out += d; });
  kid.stderr.on('data', function (d) { out += d; });
  await new Promise(function (r) { kid.on('close', r); });
  return out.split('\n').filter(function (l) { return l.indexOf(POLLUTE) !== -1; }).map(function (l) { return /✅\s*$/.test(l) ? 'green' : /❌\s*$/.test(l) ? 'red' : ''; })[0] || '';
}
test.run('an element that declares a var outside any function is judged red for polluting the window', 0.4, async function () {
  return (await judged(planted('var zzLeakVar = 1;', false))) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('an element that declares a const outside any function is judged red for polluting the window', 0.4, async function () {
  return (await judged(planted('const zzLeakConst = 1;', false))) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('the same element with every name inside its one function is judged green', 0.4, async function () {
  return (await judged(planted('', true))) === 'green' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
// THE REAL TREE UNTOUCHED (Andy: no test writes into his repo): its git status after every run is what it was before this test began.
test.run('the real tree\'s git status is as it was before this test began', 0.4, function () {
  const now = gitStatus();
  return (STATUS_BEFORE !== null && now === STATUS_BEFORE) || false;
}, test.limit.slow, { why: 'it asks git for the whole tree\'s status' });
