'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;

const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/pageRules/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
test.run('it hands out appliesTo, its resource browser, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const ELEMENTS = ['spirit/element/busyButton/script.js', 'spirit/element/progressBar/script.js', 'spirit/element/panel/script.js', 'spirit/element/icon/script.js',
  'spirit/element/fieldInput/script.js', 'spirit/element/armingButton/script.js'];
const HANG = 'spirit/element/zzBrowserHang.js';

function processRows() {
  if (process.platform === 'linux') return jobRun.output({ command: 'ps', args: ['-eo', 'pid=,ppid=,args='] }).split('\n');
  if (process.platform === 'win32') {
    const out = jobRun.output({ command: 'powershell', args: ['-NoProfile', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $($_.CommandLine)" }'] });
    return out.split(/\r?\n/).map(function (l) { return l.split('\\').join('/'); });
  }
  return [];
}
function ownEnv(extra) { return Object.assign({}, process.env, extra || {}); }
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

const W = { nodes: new Set(), chromes: new Set(), out: '', firstAt: 0, endAt: 0, startAt: 0 };
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const http = require('http');
const SCR = { node: null, plants: null, planted: false, run: '', subject: '', env: '', kept: null, base: '', server: null, sets: [] };
function gitStatus() { try { return jobRun.output({ command: 'git', args: ['status', '--porcelain', '--untracked-files=all', '--ignored'], cwd: RUN }).split('\n').filter(function (l) { return l && !/spirit\/run\/spirit\/state\/|\/temp\/|node_modules\/|^.. lab\//.test(l); }).sort().join('\n'); } catch (e) { return null; } }
const STATUS_BEFORE = gitStatus();
async function provided() {
  if (SCR.node) return SCR.node.up;
  SCR.server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (d) { body += d; });
    req.on('end', function () {
      let j = null; try { j = JSON.parse(body); } catch (e) { j = null; }
      if (j && /\.testicle\.result$/.test(String(j.call || '')) && j.args && j.args.script) SCR.sets.push({ at: Date.now(), args: j.args });
      const a = (j && j.args) || {};
      res.writeHead(200, { 'content-type': 'application/json' });
      if (j && /\.suite\.set$/.test(String(j.call || ''))) { res.end(JSON.stringify({ script: String(a.script || ''), suite: String(a.suite || ''), success: a.success === true })); return; }
      res.end(JSON.stringify({ key: String(a.script) + '|' + String(a.suite) + '|' + String(a.test), id: SCR.sets.length, script: String(a.script || ''), suite: String(a.suite || ''), test: String(a.test || ''), current: true, verified: a.verified === true, tested: Date.now(), judged: '', suiteHash: '00', severity: Number(a.severity) || 0, ms: Math.max(0, Math.floor(Number(a.ms) || 0)), limitMs: 0 }));
    });
  });
  await new Promise(function (r) { SCR.server.listen(0, '127.0.0.1', r); });
  SCR.base = 'http://127.0.0.1:' + SCR.server.address().port;
  SCR.node = await LABH.providedNode();
  if (!SCR.node.up || !SCR.node.run) return false;
  SCR.run = SCR.node.run;
  SCR.subject = path.join(SCR.run, 'spirit', 'testicle', 'run', 'browser', 'script.js');
  SCR.env = path.join(SCR.run, 'spirit', 'state', 'environment.json');
  SCR.kept = fs.readFileSync(SCR.env, 'utf8');
  SCR.plants = SPIRIT.requireScript('spirit/testicle/planter/script.js').planter(SCR.run, test);
  return fs.existsSync(SCR.subject);
}
async function onStub(fn) {
  const stub = SPIRIT.requireScript('spirit/testicle/planter/script.js').planter(SCR.run, test);
  stub.plant('spirit/state/environment.json', JSON.stringify({ PORT: SCR.server.address().port }));
  try { return await fn(); } finally { stub.restore(); }
}
test.after(async function () {
  try { if (SCR.plants) SCR.plants.restore(); } catch (e) {  }
  try { if (SCR.node && SCR.node.run && (SCR.planted || !SCR.node.up)) await SCR.node.restart(); } catch (e) {  }
  try { if (SCR.server) SCR.server.close(); } catch (e) {  }
});
function plant(rel, text) { SCR.planted = true; return SCR.plants.plant(rel, text); }
function newestTested(script) {
  return SCR.sets.filter(function (x) { return x.args.script === script; }).reduce(function (a, x) { return Math.max(a, x.at); }, 0);
}

const HUNG_RULE = 'spirit/testicle/test/browser/zzHang/script.js';
const HUNG_BODY = 'function () { return new Promise(function () {}); }';
const HUNG_TIMES = 'spirit/zzhang/times.json';
test.run('a script with one check that never ends is planted, in the provided node\'s tree', 0.2, async function () {
  if (!(await provided())) return false;
  const f = plant(HANG, ['\'use strict\';', '(function () {', '  function create(container) { var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el); return { destroy: function () { el.remove(); } }; }', '  module.exports = { create: create };', '}());', ''].join('\n'));
  const r = plant(HUNG_RULE, ['\'use strict\';', 'const HUNG = ' + HUNG_BODY + ';', 'module.exports = { appliesTo: function (s) { return s === ' + JSON.stringify(HANG) + '; }, resource: \'browser\', own: false, stage: 1, forbids: [],', '  checks: function (script, tools) { tools.test.forScript(script, function () { tools.test.run(\'it answers\', 0.5, HUNG, tools.test.limit.quick); }); return Promise.resolve(); } };', ''].join('\n'));
  const times = {};
  times[require('crypto').createHash('sha256').update(HUNG_BODY).digest('hex').slice(0, 32)] = 60;
  const t = plant(HUNG_TIMES, JSON.stringify(times));
  return (fs.existsSync(f) && fs.existsSync(r) && fs.existsSync(t)) || false;
}, test.limit.slow, { why: 'it waits for the provided node and starts a stand-in testicle' });
test.run('the general test runs on six elements with the hung script among them, watched from outside', 0.2, async function () {
  const list = ELEMENTS.slice(0, 2).concat([HANG]).concat(ELEMENTS.slice(2));
  if (!SCR.node || !SCR.node.up) return false;
  return onStub(async function () {
  W.startAt = Date.now();
  const kid = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/browser/script.js', list), cwd: SCR.run, env: ownEnv({ SPIRIT_RULE_MODULES: 'spirit/testicle/test/browser', SPIRIT_TEST_TIMES: path.join(SCR.run, ...HUNG_TIMES.split('/')) }) });
  kid.onStdout(function (d) { W.out += d; });
  kid.onStderr(function (d) { W.out += d; });
  let ended = false;
  const done = new Promise(function (r) { kid.done.then(function () { ended = true; W.endAt = Date.now(); r(); }); });
  while (!ended && Date.now() - W.startAt < 240000) {
    (descendants(kid.pid) || []).forEach(function (p) {
      if (/spirit\/server\/script\.js --port/.test(p.args)) W.nodes.add(p.pid);
      if (/chrome/.test(p.args) && /--headless/.test(p.args) && /--user-data-dir=/.test(p.args) && !/--type=/.test(p.args)) W.chromes.add(p.pid);
    });
    if (!W.firstAt && newestTested(ELEMENTS[0]) > W.startAt) W.firstAt = Date.now();
    await Promise.race([done, sleep(90)]);
  }
  if (!ended) {
    W.hung = true;
    (descendants(kid.pid) || []).forEach(function (p) { try { process.kill(Number(p.pid), 'SIGKILL'); } catch (e) {  } });
    try { kid.kill(); } catch (e) {  }
    await done;
  }
  W.list = list;
  W.tested = {};
  for (const f of ELEMENTS) W.tested[f] = newestTested(f);
  return true;
  });
}, test.limit.long, { why: 'it runs the browser runner on six elements' });

test.run('the real tree holds no plant after the run: none of the planted paths is there', 0.4, function () {
  return (!!W.list && [HANG, 'spirit/element/zzBrowserFlag.js', 'spirit/element/zzBrowserLeak.js'].every(function (rel) { return !fs.existsSync(path.join(RUN, ...rel.split('/'))); })) || false;
}, test.limit.quick);
test.run('the run ends by itself, within four minutes', 0.4, function () {
  return (!!W.list && !W.hung) || false;
}, test.limit.quick);
test.run('the whole run starts no node: it takes the one provided', 0.4, function () {
  return (!!W.list && W.nodes.size === 0) || false;
}, test.limit.quick);
test.run('the whole run starts no Chrome: it takes the one provided', 0.4, function () {
  return (!!W.list && W.chromes.size === 0) || false;
}, test.limit.quick);
test.run('after the run the provided node answers again, its environment.json as it was', 0.4, function () {
  if (!W.list) return false;
  return (SCR.node.up && fs.readFileSync(SCR.env, 'utf8') === SCR.kept) || false;
}, test.limit.quick);
test.run('every element after the hung script is judged, and its results stand in testicle from this run', 0.4, function () {
  if (!W.tested) return false;
  const after = ELEMENTS.slice(2).filter(function (f) { return !(W.tested[f] > W.startAt); });
  return after.length === 0 || false;
}, test.limit.quick);
test.run('the hung script is judged red', 0.4, function () {
  let under = false;
  return W.out.split('\n').some(function (l) { if (!/[✅❌]\s*$/.test(l)) { under = l.indexOf('zzBrowserHang') !== -1; return false; } return under && /❌\s*$/.test(l); });
}, test.limit.quick);
test.run('the first element\'s result stands in testicle while the run still goes', 0.4, function () {
  return (W.firstAt > 0 && W.firstAt < W.endAt) || false;
}, test.limit.quick);
test.run('the browser runner holds no fixed sleep, nor the page modules it runs', 0.4, function () {
  const bad = [];
  ['spirit/testicle/run/browser/script.js', 'spirit/testicle/run/none/script.js', 'spirit/testicle/test/browser/pageRules/script.js', 'spirit/testicle/test/browser/placeRules/script.js'].forEach(function (n) {
    const lines = fs.readFileSync(path.join(RUN, n), 'utf8').split('\n');
    lines.forEach(function (l, i) {
      const code = l.replace(/\/\/.*$/, '');
      if (/\bsleep\s*\(\s*\d/.test(code) || /setTimeout\s*\([^,]*,\s*\d+\s*\)/.test(code)) bad.push(true);
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);

function ranOn(rel) {
  return onStub(function () {
    return new Promise(function (r) {
      let out = '';
      const kid = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/browser/script.js', [rel]), cwd: SCR.run, env: ownEnv() });
      kid.onStdout(function (d) { out += d; });
      kid.onStderr(function (d) { out += d; });
      kid.done.then(function () { r(out); });
    });
  });
}
const FLAG = 'spirit/element/zzBrowserFlag.js';
const FLAG_CLIENT = 'spirit/zzflag/client/script.js';
test.run('a change written into a row of true or false fields alone redraws the element that draws it', 0.4, async function () {
  if (!(await provided())) return false;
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
    '  function create(container) {',
    '    return Promise.resolve(S.requireScript(\'' + FLAG_CLIENT + '\')).then(function (C) {',
    '      var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el);',
    '      C.setFlag({ on: false });',
    '      var paint = function () { var r = C.flag(); var t = r && r.on ? \'on\' : \'off\'; if (el.textContent !== t) el.textContent = t; };',
    '      var un = C.watchFlag(paint); paint();',
    '      return { destroy: function () { if (typeof un === \'function\') un(); el.remove(); } };',
    '    });',
    '  }',
    '  module.exports = { create: create };',
    '})();', ''].join('\n'));
  const out = await ranOn(FLAG);
  return out.split('\n').some(function (l) { return l.indexOf('a change written into what it watches redraws it \u2705') !== -1; }) || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });

const LEAK = 'spirit/element/zzBrowserLeak.js';
const POLLUTE = 'it does not pollute the window namespace: no name of its own lands on the window';
function planted(top, wrapped) {
  const body = [
    '  var S = window.spirit;',
    '  function create(container) { var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el); return { destroy: function () { el.remove(); } }; }',
    '  module.exports = { create: create };'];
  return ['\'use strict\';', '// planted by spirit/testicle/test/browser/pageRules/test/script.js: what it leaves on the window', top]
    .concat(wrapped ? ['(function () {'].concat(body, ['}());']) : ['(function () {'].concat(body, ['}());'])).concat(['']).join('\n');
}
const PAGE_HOLDS = 'the page it is mounted on holds no name on the window but spirit';
async function judged(src, title) {
  if (!(await provided())) return '';
  plant(LEAK, src);
  const out = await ranOn(LEAK);
  return out.split('\n').filter(function (l) { return l.indexOf(title || POLLUTE) !== -1; }).map(function (l) { return /✅\s*$/.test(l) ? 'green' : /❌\s*$/.test(l) ? 'red' : ''; })[0] || '';
}
test.run('an element that declares a var outside any function is judged red for polluting the window', 0.4, async function () {
  return (await judged(planted('var zzLeakVar = 1;', false))) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('an element that declares a const outside any function is judged red for polluting the window', 0.4, async function () {
  return (await judged(planted('const zzLeakConst = 1;', false))) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('an element that puts a name on the window only after it has loaded, in a timer, leaves the page it is mounted on red', 0.4, async function () {
  return (await judged(planted('setTimeout(function () { window.zzLateLeak = 1; }, 0);', false), PAGE_HOLDS)) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('the same element with every name inside its one function is judged green', 0.4, async function () {
  return (await judged(planted('', true))) === 'green' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
const JUDGE_IF = 'spirit/zzjudge/script.js';
const JUDGE_HELPER = 'spirit/zzjudge/helper/script.js';
const JUDGED = 'every BRANCH it calls or watches could be judged';
function judgeBranch() {
  plant(JUDGE_IF, '\'use strict\';\nmodule.exports = { verbs: {} };\n');
  plant('spirit/zzjudge/client/script.js', '\'use strict\';\nmodule.exports = {};\n');
  plant(JUDGE_HELPER, ['\'use strict\';', '(function () {', '  for (var i = 0; i < 25; i += 1) window.spirit.requireScript(\'' + JUDGE_IF + '\');', '  module.exports = { ready: true };', '}());', ''].join('\n'));
}
function judging(first) {
  const own = '      S.requireScript(\'' + JUDGE_IF + '\');';
  return ['\'use strict\';', '(function () {', '  var S = window.spirit;', '  function create(container) {']
    .concat(first ? [own] : [])
    .concat(['    return Promise.resolve(S.requireScript(\'' + JUDGE_HELPER + '\')).then(function () {'])
    .concat(first ? [] : [own])
    .concat(['      var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el);',
      '      var un = S.client.watchPath(\'spirit.zzjudge/x\', function () {});',
      '      return { destroy: function () { if (typeof un === \'function\') un(); el.remove(); } };',
      '    });', '  }', '  module.exports = { create: create };', '}());', '']).join('\n');
}
async function judgedLine(rel, src, title) {
  if (!(await provided())) return '';
  judgeBranch();
  plant(rel, src);
  const out = await ranOn(rel);
  const lines = out.split('\n');
  if (!lines.some(function (l) { return l.indexOf('it mounts by itself on a bare page') !== -1 && /\u2705\s*$/.test(l); })) return '';
  return lines.filter(function (l) { return l.indexOf(title) !== -1; }).map(function (l) { return /\u2705\s*$/.test(l) ? 'green' : /\u274c\s*$/.test(l) ? 'red' : ''; })[0] || '';
}
test.run('an element that watches a BRANCH whose interface other scripts asked 25 times before it asked itself mounts, and is red on could be judged', 0.4, async function () {
  return (await judgedLine('spirit/element/zzJudgeLate.js', judging(false), JUDGED)) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('the same element asking the BRANCH\'s interface itself before the others mounts, and is green on could be judged', 0.4, async function () {
  return (await judgedLine('spirit/element/zzJudgeFirst.js', judging(true), JUDGED)) === 'green' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('the real tree\'s git status is as it was before this test began', 0.4, function () {
  const now = gitStatus();
  return (STATUS_BEFORE !== null && now === STATUS_BEFORE) || false;
}, test.limit.slow, { why: 'it asks git for the whole tree\'s status' });
test.run('handed a node by its base alone, it turns on that node the servers a script of an app with a server needs, and asks it for the app\'s verbs', 0.4, async function () {
  const calls = [];
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (d) { body += d; });
    req.on('end', function () {
      let j = null; try { j = JSON.parse(body); } catch (e) { j = null; }
      if (j) calls.push(j);
      if (req.method !== 'POST') { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(j && j.call === 'spirit.verb' ? { verbs: ['busy'] } : {}));
    });
  });
  await new Promise(function (r) { server.listen(0, '127.0.0.1', r); });
  let P = null;
  try {
    P = await RULE.opened('spirit/app/testicle/element/script.js', { test: test, node: { node: { base: 'http://127.0.0.1:' + server.address().port } } });
  } finally {
    try { if (P && typeof P.close === 'function') await P.close(); } catch (e) {  }
    server.close();
  }
  const on = function (key) { return calls.some(function (c) { return c.call === 'spirit.app.active' && c.args && c.args.key === key && c.args.active === true; }); };
  const asked = calls.some(function (c) { return c.call === 'spirit.verb' && c.args && c.args.branch === 'spirit.app.testicle'; });
  return (on('spirit.app.agent') && on('spirit.app.testicle') && asked) || false;
}, test.limit.long, { why: 'it waits on a stand-in node answering over http and a page loaded from it' });
