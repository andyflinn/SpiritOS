'use strict';
require('../../../../../../script.js');

const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const SUITE = 'spirit/testicle/run/browser/script.js';
const test = S.requireScript('spirit/testicle/testReport/script.js');

const RULE = S.requireScript('spirit/testicle/test/app/browser/mountRules/script.js');
test.run('it hands out appliesTo, its resource browser, own false (it takes the node its runner hands it), its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);

function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const HANDED = 'spirit/app/desk/element/desk/script.js';
async function judgedOnHanded(holds) {
  const asked = { evaluate: 0, keys: [] };
  const page = { evaluate: function () { asked.evaluate += 1; return Promise.resolve(holds); } };
  const said = {};
  let released = null;
  const done = new Promise(function (r) { released = r; });
  const T = {
    limit: test.limit,
    run: function (title, severity, body) { const v = body(); said[title] = v === true; },
    forScript: function (rel, fn) { fn(); },
    hold: function () {  },
    release: function () { released(); },
    after: function () {  }
  };
  const tools = {
    test: T,
    files: function () { return { all: [HANDED], scripts: [HANDED] }; },
    shared: function (key) { asked.keys.push(key); return Promise.resolve({ stage: 'mounted', fail: false, debugStatus: 200, report: { state: 'mounted' }, page: page }); }
  };
  RULE.checks(HANDED, tools);
  let over = false;
  done.then(function () { over = true; });
  const ended = !!(await S.requireScript('spirit/testicle/headLessChrome/script.js').until(function () { return Promise.resolve(over); }, 60000));
  return { ended: ended, asked: asked, said: said };
}
const HELD_TITLE = 'mounted alone with its app\'s server on, it loaded its own app\'s script.js and client/script.js';
test.run('handed a load shared by the runner, it judges the script on that load: asked for the shared page of the script, the page holding its app\'s script.js and client/script.js, it is green', 0.4, async function () {
  const r = await judgedOnHanded(['verbs', 'client']);
  return (r.ended && r.asked.keys.indexOf('page:' + HANDED) !== -1 && r.asked.evaluate > 0 && r.said[HELD_TITLE] === true) || false;
}, test.limit.slow, { why: 'it waits on the rule\'s judgement of a handed page' });
test.run('handed a load shared by the runner whose page holds neither its app\'s script.js nor client/script.js, it is red', 0.4, async function () {
  const r = await judgedOnHanded([]);
  return (r.ended && r.asked.evaluate > 0 && r.said[HELD_TITLE] === false) || false;
}, test.limit.slow, { why: 'it waits on the rule\'s judgement of a handed page' });

const ELEMENTS = ['spirit/app/testicle/element/script.js', 'spirit/app/desk/element/appHeader/script.js', 'spirit/app/desk/element/script.js',
  'spirit/app/desk/element/desk/script.js', 'spirit/app/desk/element/deskDetails/script.js', 'spirit/app/chat/element/contactLabel/script.js'];
const HANG = 'spirit/app/testicle/zzBrowserHang.js';

function ownEnv(extra) { const e = Object.assign({}, process.env, extra || {}); delete e.SPIRIT_MOUNT_BASE; delete e.SPIRIT_MOUNT_RUN; return e; }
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

const W = { nodes: new Set(), chromes: new Set(), out: '', firstAt: 0, endAt: 0, startAt: 0 };
const LABH = S.requireScript('spirit/testicle/headLessChrome/script.js');
const http = require('http');
const SCR = { node: null, plants: null, run: '', subject: '', env: '', kept: null, server: null, sets: [] };
function gitStatus() { try { return execFileSync('git', ['status', '--porcelain', '--untracked-files=all', '--ignored'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(function (l) { return l && !/spirit\/run\/spirit\/state\/|\/temp\/|node_modules\/|^.. lab\//.test(l); }).sort().join('\n'); } catch (e) { return null; } }
const STATUS_BEFORE = gitStatus();
async function provided() {
  if (SCR.node) return SCR.node.up;
  SCR.server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (d) { body += d; });
    req.on('end', function () {
      let j = null; try { j = JSON.parse(body); } catch (e) { j = null; }
      if (j && /\.testicle\.result$|\.suite\.set$/.test(String(j.call || '')) && j.args) SCR.sets.push({ at: Date.now(), args: j.args });
      const a = (j && j.args) || {};
      res.writeHead(200, { 'content-type': 'application/json' });
      if (j && /\.suite\.set$/.test(String(j.call || ''))) { res.end(JSON.stringify({ script: String(a.script || ''), suite: String(a.suite || ''), success: a.success === true })); return; }
      res.end(JSON.stringify({ key: String(a.script) + '|' + String(a.suite) + '|' + String(a.test), id: SCR.sets.length, script: String(a.script || ''), suite: String(a.suite || ''), test: String(a.test || ''), current: true, verified: a.verified === true, tested: Date.now(), judged: '', suiteHash: '00', severity: Number(a.severity) || 0, ms: Math.max(0, Math.floor(Number(a.ms) || 0)), limitMs: 0 }));
    });
  });
  await new Promise(function (r) { SCR.server.listen(0, '127.0.0.1', r); });
  SCR.node = await LABH.providedNode();
  if (!SCR.node.up || !SCR.node.run) return false;
  SCR.run = SCR.node.run;
  SCR.subject = path.join(SCR.run, 'spirit', 'testicle', 'run', 'browser', 'script.js');
  SCR.env = path.join(SCR.run, 'spirit', 'state', 'environment.json');
  SCR.kept = fs.readFileSync(SCR.env, 'utf8');
  SCR.plants = S.requireScript('spirit/testicle/planter/script.js').planter(SCR.run, test);
  return fs.existsSync(SCR.subject);
}
async function onStub(fn) {
  await SCR.node.stop();
  SCR.plants.plant('spirit/state/environment.json', JSON.stringify({ PORT: SCR.server.address().port }));
  try { return await fn(); } finally { SCR.plants.restore(); await SCR.node.start(); }
}
test.after(async function () {
  try { if (SCR.node && SCR.node.run && !SCR.node.up) await SCR.node.start(); } catch (e) {  }
  try { if (SCR.server) SCR.server.close(); } catch (e) {  }
});
function newestTested(script) {
  return SCR.sets.filter(function (x) { return x.args.script === script; }).reduce(function (a, x) { return Math.max(a, x.at); }, 0);
}

test.run('a script that never ends is planted, in the provided node\'s tree', 0.2, async function () {
  if (!(await provided())) return false;
  const f = SCR.plants.plant(HANG, '\'use strict\';\nfor (;;) {  }\n');
  return fs.existsSync(f) || false;
}, test.limit.slow, { why: 'it waits for the provided node and starts a stand-in testicle' });
test.run('the general test is run on six elements, the hang among them, and watched from outside', 0.2, async function () {
  const list = ELEMENTS.slice(0, 2).concat([HANG]).concat(ELEMENTS.slice(2));
  if (!SCR.node || !SCR.node.up) return false;
  return onStub(async function () {
  W.startAt = Date.now();
  const kid = spawn(process.execPath, S.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/browser/script.js', list), { cwd: SCR.run, stdio: ['ignore', 'pipe', 'pipe'], env: ownEnv({ SPIRIT_RULE_MODULES: 'spirit/testicle/test/app/browser/mountRules' }) });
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
    await Promise.race([done, pause(90)]);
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
  });
}, test.limit.long, { why: 'it runs the browser runner on six elements' });

test.run('the real tree holds no plant after the run: the planted path is not there', 0.4, function () {
  return (!!W.list && !fs.existsSync(path.join(RUN, ...HANG.split('/')))) || false;
}, test.limit.quick);
test.run('the run ends by itself, within four minutes', 0.4, function () {
  return (!!W.list && !W.hung) || false;
}, test.limit.quick);
test.run('the whole run starts one node', 0.4, function () {
  if (process.platform !== 'linux') return false;
  return W.nodes.size === 1 || false;
}, test.limit.quick);
test.run('the whole run starts no Chrome: it takes the one provided', 0.4, function () {
  if (process.platform !== 'linux') return false;
  return (!!W.list && W.chromes.size === 0) || false;
}, test.limit.quick);
test.run('after the run the provided node answers again, its environment.json as it was', 0.4, async function () {
  if (!W.list) return false;
  return (SCR.node.up && fs.readFileSync(SCR.env, 'utf8') === SCR.kept) || false;
}, test.limit.quick);
test.run('every element after the hung script is judged, its results standing in testicle from this run', 0.4, function () {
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
test.run('no fixed sleep in the browser runner or in the mount rules', 0.4, function () {
  const bad = [];
  ['spirit/testicle/run/browser/script.js', 'spirit/testicle/run/none/script.js', 'spirit/testicle/test/app/browser/mountRules/script.js'].forEach(function (n) {
    const lines = fs.readFileSync(path.join(RUN, n), 'utf8').split('\n');
    lines.forEach(function (l, i) {
      const code = l.replace(/\/\/.*$/, '');
      if (/\bsleep\s*\(\s*\d/.test(code) || /setTimeout\s*\([^,]*,\s*\d+\s*\)/.test(code)) bad.push(i + 1);
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);
test.run('the real tree\'s git status is as it was before this test began', 0.4, function () {
  const now = gitStatus();
  return (STATUS_BEFORE !== null && now === STATUS_BEFORE) || false;
}, test.limit.slow, { why: 'it asks git for the whole tree\'s status' });
