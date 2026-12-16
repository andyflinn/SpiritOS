'use strict';
const SPIRIT = require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/pageRules/script.js');
test.run('it hands out appliesTo, its resource browser, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const ELEMENTS = ['spirit/element/busyButton/script.js', 'spirit/element/progressBar/script.js', 'spirit/element/panel/script.js', 'spirit/element/icon/script.js',
  'spirit/element/fieldInput/script.js', 'spirit/element/armingButton/script.js'];
const HANG = 'spirit/element/zzBrowserHang.js';

function processRows() {
  if (process.platform === 'linux') return execFileSync('ps', ['-eo', 'pid=,ppid=,args='], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n');
  if (process.platform === 'win32') {
    const out = execFileSync('powershell', ['-NoProfile', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { "$($_.ProcessId) $($_.ParentProcessId) $($_.CommandLine)" }'], { encoding: 'utf8', maxBuffer: 1 << 26, windowsHide: true });
    return out.split(/\r?\n/).map(function (l) { return l.split('\\').join('/'); });
  }
  return [];
}
function ownEnv(extra) { const e = Object.assign({}, process.env, extra || {}); delete e.SPIRIT_CHROME_PORT; delete e.SPIRIT_MOUNT_BASE; delete e.SPIRIT_MOUNT_RUN; return e; }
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
const SCR = { tree: null, run: '', subject: '', base: '', server: null, sets: [] };
function gitStatus() { try { return execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--ignored'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(function (l) { return l && !/spirit\/run\/spirit\/state\/|\/temp\/|node_modules\/|^.. lab\//.test(l); }).sort().join('\n'); } catch (e) { return null; } }
const STATUS_BEFORE = gitStatus();
async function scratch() {
  if (SCR.tree) return true;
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
  SCR.tree = LABH.scratchTree();
  SCR.run = SCR.tree.run;
  SCR.subject = path.join(SCR.run, 'spirit', 'testicle', 'run', 'browser', 'script.js');
  fs.mkdirSync(path.join(SCR.run, 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(SCR.run, 'spirit', 'state', 'environment.json'), JSON.stringify({ PORT: SCR.server.address().port }));
  return fs.existsSync(SCR.subject);
}
test.after(function () { try { if (SCR.tree) LABH.freeTree(SCR.tree); } catch (e) {  } try { if (SCR.server) SCR.server.close(); } catch (e) {  } });
function plant(rel, text) { const file = path.join(SCR.run, ...rel.split('/')); fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); return file; }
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
  const kid = spawn(process.execPath, [SCR.subject].concat(list), { cwd: SCR.run, stdio: ['ignore', 'pipe', 'pipe'], env: ownEnv({ SPIRIT_RULE_MODULES: 'spirit/testicle/test/browser' }) });
  kid.stdout.on('data', function (d) { W.out += d; });
  kid.stderr.on('data', function (d) { W.out += d; });
  let ended = false;
  const done = new Promise(function (r) { kid.on('close', function () { ended = true; W.endAt = Date.now(); r(); }); });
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
    try { kid.kill('SIGKILL'); } catch (e) {  }
    await done;
  }
  W.list = list;
  W.tested = {};
  for (const f of ELEMENTS) W.tested[f] = newestTested(f);
  return true;
}, test.limit.long, { why: 'it runs the browser runner on six elements' });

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

const FLAG = 'spirit/element/zzBrowserFlag.js';
const FLAG_CLIENT = 'spirit/zzflag/client/script.js';
test.run('a change written into a row of true or false fields alone redraws the element that draws it', 0.4, async function () {
  if (!(await scratch())) return false;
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
    '    return S.requireScript(\'' + FLAG_CLIENT + '\').then(function (C) {',
    '      var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el);',
    '      C.setFlag({ on: false });',
    '      var paint = function () { var r = C.flag(); var t = r && r.on ? \'on\' : \'off\'; if (el.textContent !== t) el.textContent = t; };',
    '      var un = C.watchFlag(paint); paint();',
    '      return { destroy: function () { if (typeof un === \'function\') un(); el.remove(); } };',
    '    });',
    '  }',
    '  module.exports = { create: create };',
    '})();', ''].join('\n'));
  let out = '';
  const kid = spawn(process.execPath, [SCR.subject, FLAG], { cwd: SCR.run, stdio: ['ignore', 'pipe', 'pipe'], env: ownEnv() });
  kid.stdout.on('data', function (d) { out += d; });
  kid.stderr.on('data', function (d) { out += d; });
  await new Promise(function (r) { kid.on('close', r); });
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
async function judged(src) {
  if (!(await scratch())) return '';
  plant(LEAK, src);
  let out = '';
  const kid = spawn(process.execPath, [SCR.subject, LEAK], { cwd: SCR.run, stdio: ['ignore', 'pipe', 'pipe'], env: ownEnv() });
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
test.run('the real tree\'s git status is as it was before this test began', 0.4, function () {
  const now = gitStatus();
  return (STATUS_BEFORE !== null && now === STATUS_BEFORE) || false;
}, test.limit.slow, { why: 'it asks git for the whole tree\'s status' });
test.run('its loadMount loads a script alone on the mount page, counts only that load\'s errors, and takes its watch script off the page after', 0.4, async function () {
  const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
  const node = await H.scratchNode({});
  const page = node.up ? await H.providedPage(H.findChrome()) : null;
  try {
    if (!node.up || !page || page.error || typeof RULE.loadMount !== 'function') return false;
    page.heard.push({ method: 'Runtime.consoleAPICalled', params: { type: 'error', args: [] } });
    const P = await RULE.loadMount({ stage: 'chrome', fail: false }, page, node, 'spirit/element/busyButton/script.js');
    await page.send('Page.navigate', { url: node.base + '/' });
    const settled = await H.until(function () { return page.evaluate('document.readyState === "complete"'); }, 20000);
    const watchGone = settled && (await page.evaluate('document["spirit/testicle/test/browser/pageRules"] === undefined')) === true;
    return (P.debugStatus === 200 && !!P.report && P.report.state === 'mounted' && Array.isArray(P.errors) && P.errors.length === 0 && watchGone) || false;
  } finally {
    try { if (page && page.sock) page.sock.close(); } catch (e) {  }
    try { await node.release(); } catch (e) {  }
  }
}, test.limit.long, { why: 'it starts a node and loads a script in Chrome' });
