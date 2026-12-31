'use strict';


const SPIRIT = spirit;
const fs = require('fs');
const net = require('net');
const path = require('path');
const JOB_RUN = 'spirit/job/run/script.js';
const jobRun = SPIRIT.requireScript('spirit/job/run/script.js');

const RUN = spirit.runRoot;
const WAIT = 20000;

const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
function reporter() { const r = require.cache[path.join(RUN, 'spirit/testicle/testReport/script.js')]; return r && r.exports ? r.exports : null; }
async function until(fn, ms) { const end = Date.now() + ms; let gap = 1; while (Date.now() < end) { try { if (await fn()) return true; } catch (e) {  } await sleep(gap); gap = Math.min(gap * 1.5, 50); } const r = reporter(); if (r && typeof r.ranOut === 'function') r.ranOut(ms); return false; }
function freePort() { return new Promise(function (resolve) { const s = net.createServer(); s.listen(0, '127.0.0.1', function () { const p = s.address().port; s.close(function () { resolve(p); }); }); }); }

function labCall(port, verb, args) {
  const at = Number(port);
  if (!Number.isInteger(at) || at < 1 || at > 65535) return Promise.resolve({ status: 0, body: null, text: '' });
  return fetch('http://127.0.0.1:' + at + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: String(verb), args: args === undefined ? {} : args }) })
    .then(function (r) {
      return r.text().then(function (text) {
        let body = null;
        try { body = JSON.parse(text); } catch (e) { body = null; }
        return { status: r.status, body: body, text: text };
      });
    }, function () { return { status: 0, body: null, text: '' }; });
}
function runPattern(name) { return new RegExp('spirit[\\\\/]app[\\\\/]' + name + '[\\\\/](?:server|cgi)[\\\\/]script\\.js'); }
function appRuns(root, name) {
  const want = runPattern(name);
  const out = [];
  if (process.platform === 'win32') {
    let text = '';
    text = jobRun.runSync({ command: 'powershell', args: ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object { [string]$_.ProcessId + ' ' + $_.CommandLine }"] }).stdout;
    text.split(/\r?\n/).forEach(function (l) { if (want.test(l) && l.toLowerCase().indexOf(String(root).toLowerCase()) !== -1) out.push(l.split(' ')[0]); });
    return out;
  }
  let pids = [];
  try { pids = fs.readdirSync('/proc').filter(function (p) { return /^\d+$/.test(p); }); } catch (e) { pids = []; }
  pids.forEach(function (p) {
    let cmd = '';
    let cwd = '';
    try { cmd = fs.readFileSync('/proc/' + p + '/cmdline', 'utf8').split('\0').join(' '); } catch (e) { return; }
    if (!want.test(cmd)) return;
    try { cwd = fs.readlinkSync('/proc/' + p + '/cwd'); } catch (e) { cwd = ''; }
    if (cmd.indexOf(root) !== -1 || cwd.indexOf(root) === 0) out.push(p);
  });
  return out;
}
function watchRuns(root, name, opts) {
  let most = 0;
  let seen = 0;
  const take = function (n) { most = Math.max(most, n); if (n) seen += 1; };
  const pids = new Set();
  let asking = !!(opts && opts.base);
  const asked = (async function () {
    while (asking) {
      try {
        const b = (await labCall(new URL(opts.base).port, 'spirit.job.get', { key: 'spirit.app.' + name })).body;
        const pid = b && b.job && b.job.data && b.job.data.pid;
        if (pid) pids.add(String(pid));
      } catch (e) {  }
      await sleep(5);
    }
  }());
  const finish = function (r) { asking = false; return asked.then(function () { r.pids = pids.size; return r; }); };
  if (process.platform === 'win32') {
    const want = runPattern(name).source.replace(/'/g, "''");
    const at = String(root).toLowerCase().replace(/'/g, "''");
    const loop = "while ($true) { $n = @(Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.CommandLine -match '" + want + "' -and $_.CommandLine.ToLower().Contains('" + at + "') }).Count; [Console]::Out.WriteLine('N ' + $n); [Console]::Out.Flush(); Start-Sleep -Milliseconds 10 }";
    const kid = jobRun.run({ command: 'powershell', args: ['-NoProfile', '-Command', loop] });
    kid.closeInput();
    kid.onLine(function (l) { const m = /^N (\d+)/.exec(l); if (m) take(Number(m[1])); });
    return { stop: function () { kid.kill(); return finish({ most: most, seen: seen }); } };
  }
  let on = true;
  const done = (async function () { while (on) { take(appRuns(root, name).length); await sleep(10); } }());
  return { stop: function () { on = false; return done.then(function () { return finish({ most: most, seen: seen }); }); } };
}

function findChrome() {
  const env = process.env.SPIRIT_CHROME;
  if (env && fs.existsSync(env)) return env;
  const win = ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe')];
  if (process.platform === 'win32') return win.filter(function (p) { return fs.existsSync(p); })[0] || '';
  const dirs = String(process.env.PATH || '').split(path.delimiter).filter(Boolean);
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    for (const d of dirs) { const p = path.join(d, name); try { fs.accessSync(p, fs.constants.X_OK); if (fs.statSync(p).isFile()) return p; } catch (e) {  } }
  }
  return '';
}

let LAB_MODULE = null;
const AS_WORLD = SPIRIT.requireScript('spirit/path/script.js').isStarted('spirit/testicle/headLessChrome/script.js') && process.argv.indexOf('--world') !== -1;
process.on('exit', function () { if (LAB_MODULE) LAB.using.forEach(function (name) { LAB_MODULE.stopNode(name); }); });
const LAB = {
  get: function () {
    if (LAB_MODULE) return LAB_MODULE;
    const lab = SPIRIT.requireScript('spirit/testicle/labNodes/script.js');
    LAB.nested = lab.NESTED === true;
    LAB_MODULE = lab;
    return LAB_MODULE;
  },
  nested: false,
  using: new Set(),
  nodeOf: function (kind) {
    const L = LAB.get();
    const names = (AS_WORLD && !LAB.nested ? L.WORLD : L.OTHERS)[kind] || [];
    const name = names.filter(function (x) { return !LAB.using.has(x); })[0];
    if (!name) return Promise.reject(new Error('every lab ' + kind + ' of this run is in use: ' + names.join(', ')));
    LAB.using.add(name);
    return L.node(name).then(function (lab) {
      const stop = lab.release;
      lab.release = function () { LAB.using.delete(name); stop(); };
      return LAB.own(lab);
    }, function (e) { LAB.using.delete(name); throw e; });
  },
  own: async function (lab) {
    if (LAB.nested) await syncChanged(RUN, lab);
    return lab;
  },
};
function treeHead(run) {
  try {
    const root = path.resolve(run, '..', '..');
    let gitDir = path.join(root, '.git');
    if (fs.statSync(gitDir).isFile()) gitDir = path.resolve(root, fs.readFileSync(gitDir, 'utf8').replace(/^gitdir:\s*/, '').trim());
    const head = fs.readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim();
    return /^[0-9a-f]{40,64}$/.test(head) ? head : '';
  } catch (e) { return ''; }
}
async function syncChanged(from, lab) {
  const to = lab.run;
  if (!lab.sha || treeHead(from) !== lab.sha) { syncTree(from, to); return; }
  const said = await jobRun.runAsync({ command: 'git', args: ['-C', path.resolve(from, '..', '..'), '-c', 'core.quotepath=false', 'status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all', '--ignored', '--', 'spirit/run'] });
  if (said.exitCode !== 0) { syncTree(from, to); return; }
  const P = SPIRIT.requireScript('spirit/path/script.js');
  String(said.stdout).split('\0').filter(Boolean).forEach(function (entry) {
    const code = entry.slice(0, 2);
    const rel = entry.slice(3);
    if (rel.indexOf('spirit/run/') !== 0) return;
    const inRun = rel.slice('spirit/run/'.length).replace(/\/$/, '');
    if (!inRun || inRun.split('/').some(P.isStateFolder)) return;
    const src = path.join(from, ...inRun.split('/'));
    const dst = path.join(to, ...inRun.split('/'));
    if (code.indexOf('D') !== -1) { try { fs.rmSync(dst, { force: true }); } catch (e) {  } return; }
    let st = null;
    try { st = fs.statSync(src); } catch (e) { return; }
    if (st.isDirectory()) { syncTree(src, dst); return; }
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
    try { fs.utimesSync(dst, st.atime, st.mtime); } catch (e) {  }
  });
}
function syncTree(from, to) {
  const walk = function (dir, fn) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) { if (d.isDirectory()) { if (!SPIRIT.requireScript('spirit/path/script.js').isStateFolder(d.name)) walk(path.join(dir, d.name), fn); } else if (d.isFile()) fn(path.join(dir, d.name)); });
  };
  walk(from, function (src) {
    const dst = path.join(to, path.relative(from, src));
    let same = false;
    let a = null;
    try { a = fs.statSync(src); const b = fs.statSync(dst); same = a.size === b.size && Math.floor(a.mtimeMs) === Math.floor(b.mtimeMs); } catch (e) { same = false; }
    if (!same) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
      try { if (a) fs.utimesSync(dst, a.atime, a.mtime); } catch (e) {  }
    }
  });
  walk(to, function (dst) {
    const src = path.join(from, path.relative(to, dst));
    if (!fs.existsSync(src)) { try { fs.rmSync(dst, { force: true }); } catch (e) {  } }
  });
}

function homeInTree(run) {
  const file = path.join(run, 'spirit', 'state', 'config.json');
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch (e) { cfg = {}; }
  if (cfg.spiritHome) return;
  cfg.spiritHome = path.join(path.dirname(path.dirname(run)), '.spiritHome');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(cfg, null, 2));
}
async function startNode(lab, port) {
  const at = port || await freePort();
  homeInTree(lab.run);
  const child = jobRun.run({ command: process.execPath, args: ['spirit/server/script.js', '--port', String(at)], cwd: lab.run });
  child.closeInput();
  lab.started(child.pid);
  const base = 'http://127.0.0.1:' + at;
  let answered = false;
  let over = false;
  child.done.then(function () { over = true; });
  await until(function () {
    if (over) return true;
    return labCall(at, 'spirit.branch').then(function (r) { answered = r.status === 200; return answered; });
  }, 60000);
  const up = answered;
  const debug = up ? await labCall(at, 'spirit.debug', { debug: { on: true } }).then(function (r) { return !!(r.body && r.body.debug === true); }) : false;
  return { child: child, base: base, port: at, up: up, debug: debug };
}
function stopChild(child) {
  if (!child) return Promise.resolve();
  child.kill();
  return child.done.then(function () {});
}

let takenNode = null;
function takeNode() {
  const at = process.env.SPIRIT_WORLD_ASK;
  if (!at) return Promise.resolve(true);
  const mark = process.env.SPIRIT_TESTICLE_RUN;
  if (!takenNode) takenNode = fetch(at, { method: 'POST', body: mark }).then(function (r) { return r.json(); }).then(function (a) { return !!(a && a.up); }, function () { return false; });
  return takenNode;
}
async function handed(opts) {
  const ready = await takeNode();
  const base = process.env.SPIRIT_MOUNT_BASE;
  const run = process.env.SPIRIT_MOUNT_RUN ? path.resolve(process.env.SPIRIT_MOUNT_RUN) : '';
  const post = function (call, args) { return labCall(new URL(base).port, call, args); };
  const root = run ? path.dirname(path.dirname(run)) : '';
  const name = path.basename(root);
  const port = Number(new URL(base).port);
  const answers = function () { return post('spirit.branch', {}).then(function (r) { return r.status === 200; }); };
  const n = { base: base, root: root, run: run, port: port, child: null, up: true, debug: true, shared: true,
    startPage: function () { return Promise.resolve(true); }, release: function () { return Promise.resolve(); } };
  n.stop = async function () {
    LAB.get().stopNode(name);
    n.up = false;
    return !!(await until(function () { return answers().then(function (a) { return !a; }); }, 10000));
  };
  n.start = async function () {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k)) delete env[k]; });
    const launch = 'const k = require(' + JSON.stringify(path.join(run, JOB_RUN)) + ').run({ command: process.execPath, args: ["spirit/server/script.js", "--port", ' + JSON.stringify(String(port)) + '], cwd: process.cwd(), detached: true }); process.stdout.write(String(k.pid), function () { process.exit(0); });';
    const pid = Number((await jobRun.runAsync({ command: process.execPath, args: ['-e', launch], cwd: run, env: env, limitMs: 30000 })).stdout.trim()) || 0;
    if (pid) LAB.get().noteNode(name, pid);
    n.up = !!(await until(answers, 60000));
    if (n.up) await post('spirit.debug', { debug: { on: true } });
    return n.up;
  };
  n.restart = async function () { await n.stop(); return n.start(); };
  if (!ready) { n.up = false; n.error = 'the world could not hand out its node clean'; return n; }
  if (run && typeof opts.before === 'function') {
    await opts.before(run);
    await until(function () { const t = Date.now(); return answers().then(function (a) { return a && Date.now() - t < 100; }); }, 4000);
  }
  for (const app of opts.servers || []) {
    await post('spirit.app.active', { key: app, active: true });
    await until(function () { return post('spirit.verb', { branch: app, which: '' }).then(function (r) { return !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.length > 0; }); }, 30000);
  }
  return n;
}
async function scratchNode(o) {
  const opts = o || {};
  if (process.env.SPIRIT_MOUNT_BASE && opts.shared === true) return handed(opts);
  const lab = await LAB.nodeOf('node');
  const run = lab.run;
  trees.set(path.resolve(run), lab);
  (opts.servers || []).forEach(function (name) {
    const S = SPIRIT;
    const dir = path.join(run, ...S.statePath(S.slashedPath(name)).split('/'));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'node.json'), JSON.stringify({ active: true }));
  });
  if (typeof opts.before === 'function') await opts.before(run);
  const n = { root: lab.root, run: run, name: lab.name, sha: lab.sha, base: '', port: opts.port || 0, child: null, up: false, debug: false };
  n.start = async function () {
    const s = await startNode(lab, n.port);
    Object.assign(n, s);
    return n.up;
  };
  n.stop = function () { const c = n.child; n.up = false; return stopChild(c); };
  n.restart = async function () { await n.stop(); return n.start(); };
  n.release = async function () { await n.stop(); lab.release(); };
  if (opts.start !== false) await n.start();
  return n;
}

const trees = new Map();
async function scratchTree() {
  const lab = await LAB.nodeOf('node');
  trees.set(path.resolve(lab.run), lab);
  return { root: lab.root, run: lab.run, name: lab.name, release: function () { trees.delete(path.resolve(lab.run)); lab.release(); } };
}
function startNodeOn(run, port) {
  const lab = trees.get(path.resolve(run));
  if (!lab) throw new Error('startNodeOn: ' + run + ' is no lab node handed out by scratchTree');
  homeInTree(lab.run);
  const child = jobRun.run({ command: process.execPath, args: ['spirit/server/script.js', '--port', String(port)], cwd: lab.run });
  child.closeInput();
  lab.started(child.pid);
  return child;
}

function freeTree(x) {
  if (!x) return;
  if (typeof x.release === 'function') { try { x.release(); } catch (e) {  } return; }
  const run = path.resolve(x.run || path.join(String(x.root || ''), 'spirit', 'run'));
  const lab = trees.get(run);
  if (lab) { trees.delete(run); lab.release(); return; }
  const root = path.resolve(String(x.root || ''));
  const labNodes = SPIRIT.requireScript('spirit/testicle/labNodes/script.js').NODES;
  const inLab = root === labNodes || root.indexOf(labNodes + path.sep) === 0;
  if (x.root && !inLab) {
    try { fs.rmSync(root, { recursive: true, force: true }); } catch (e) {  }
  }
}

const RELAY_PRELOAD = 'spirit/testicle/headLessChrome/relayPreload/script.js';
function relayArgs(run, port) { return ['-r', path.join(run, RELAY_PRELOAD), 'spirit/server/script.js', '--relay', '--port', String(port)]; }
function relayEnv(port, ask) { return Object.assign({}, process.env, { PORT: String(port), SPIRIT_SCRATCH_RELAY: JSON.stringify(ask) }); }
function relayAuth() { return SPIRIT.requireScript('spirit/relayAuth/script.js'); }
async function scratchRelay(o) {
  const opts = o || {};
  const lab = await LAB.nodeOf('relay');
  const root = lab.root;
  const run = lab.run;
  const auth = relayAuth();
  auth.nameIdentity(run, 'relay');
  const owner = opts.owner || auth.generateIdentity('owner');
  auth.writeOwner(run, owner.publicKey);
  fs.mkdirSync(path.join(run, 'spirit', 'state'), { recursive: true });
  if (opts.faceDomain) fs.writeFileSync(path.join(run, 'spirit', 'state', 'face.json'), JSON.stringify({ domain: opts.faceDomain }));
  if (opts.ramLimitMB) fs.writeFileSync(path.join(run, 'spirit', 'state', 'config.json'), JSON.stringify({ ramLimitMB: opts.ramLimitMB, discLimitMB: 64 }));
  const port = await freePort();
  const child = jobRun.run({ command: process.execPath, args: relayArgs(run, port), cwd: run, env: relayEnv(port, { debug: !!opts.debug }) });
  child.closeInput();
  lab.started(child.pid);
  const base = 'http://127.0.0.1:' + port;
  const up = await until(function () { return fetch(base + '/').then(function (r) { return r.status > 0; }); }, 30000);
  return { root: root, run: run, base: base, port: port, child: child, up: up, owner: owner, auth: auth, name: lab.name,
    release: async function () { await stopChild(child); lab.release(); } };
}

async function scratchFaceRelay(o) {
  const opts = o || {};
  const domain = opts.faceDomain || 'relay.example';
  const names = opts.members || ['harbour', 'quay'];
  const lab = await LAB.nodeOf('relay');
  const root = lab.root;
  const run = lab.run;
  const auth = relayAuth();
  auth.nameIdentity(run, 'relay');
  auth.writeOwner(run, opts.ownerKey || auth.generateIdentity('owner').publicKey);
  fs.mkdirSync(path.join(run, 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(run, 'spirit', 'state', 'face.json'), JSON.stringify({ domain: domain }));
  const port = await freePort();
  const start = function () { const c = jobRun.run({ command: process.execPath, args: relayArgs(run, port), cwd: run, env: relayEnv(port, { faces: names, domain: domain }) }); c.closeInput(); return c; };
  let child = start();
  lab.started(child.pid);
  const base = 'http://127.0.0.1:' + port;
  const lines = [];
  const mailed = [];
  let ready = null;
  const seated = {};
  const hear = function (m) { if (m && m.ready) ready = m.ready; else if (m && m.mail) mailed.push(m.mail); else if (m && m.stream) lines.push(m); else if (m && m.seated) { const w = seated[m.seated.name]; delete seated[m.seated.name]; if (w) w(m.seated.member); } };
  child.onMessage(hear);
  const up = await until(function () { return ready ? fetch(base + '/').then(function (r) { return r.status > 0; }) : false; }, 30000);
  return { up: up && !!ready, root: root, run: run, base: base, port: port, child: child, auth: auth, relayKey: ready && ready.relayKey, members: ready ? ready.members : {}, lines: lines, mailed: mailed, setFace: function (key, name, mail) { child.send({ setFace: [key, name, mail] }); },
    seat: function (name) { return new Promise(function (r) { seated[name] = r; child.send({ seat: String(name) }); }); },
    becomeOwned: async function (key) {
      child.kill();
      await child.done;
      auth.writeOwner(run, key);
      ready = null;
      child = start();
      lab.started(child.pid);
      child.onMessage(hear);
      return until(function () { return ready ? fetch(base + '/').then(function (r) { return r.status > 0; }) : false; }, 30000);
    },
    stop: async function () { await stopChild(child); lab.release(); } };
}

const browserJob = SPIRIT.requireScript('spirit/app/testicle/job/headlessbrowser/script.js');
const OPEN_LIMIT_MS = 5000;
async function pageOf(port) {
  let timer = null;
  const late = new Promise(function (r) { timer = setTimeout(function () { r(null); }, OPEN_LIMIT_MS); });
  const opened = await Promise.race([openPage(port), late]);
  clearTimeout(timer);
  if (opened && !opened.error) return opened;
  return opened || { error: 'the shared Chrome opened no page in ' + (OPEN_LIMIT_MS / 1000) + ' s' };
}
async function openPage(port) {
  const version = await fetch('http://127.0.0.1:' + port + '/json/version').then(function (r) { return r.json(); }, function (e) { return { error: String(e && e.message || e) }; });
  if (!version || !version.webSocketDebuggerUrl) return { error: 'the shared Chrome answered no version: ' + JSON.stringify(version).slice(0, 200) };
  let browser = null;
  try { browser = await connect(version.webSocketDebuggerUrl); } catch (e) { return { error: 'the shared Chrome took no connection' }; }
  const drop = function () { try { browser.sock.close(); } catch (e) {  } };
  const context = await browser.send('Target.createBrowserContext', { disposeOnDetach: true });
  const contextId = context && context.result && context.result.browserContextId;
  const made = contextId ? await browser.send('Target.createTarget', { url: 'about:blank', browserContextId: contextId }) : context;
  const id = made && made.result && made.result.targetId;
  if (!id) { drop(); return { error: 'the shared Chrome opened no page: ' + JSON.stringify(made).slice(0, 200) }; }
  return Object.assign(await attach('ws://127.0.0.1:' + port + '/devtools/page/' + id), { kid: { kill: drop, pid: 0 }, profile: '', port: port, shared: true });
}
async function connect(url) {
  const sock = new WebSocket(url);
  await new Promise(function (resolve, reject) { sock.onopen = resolve; sock.onerror = reject; });
  let n = 0;
  const waiting = {};
  const heard = [];
  sock.onmessage = function (m) {
    const msg = JSON.parse(String(m.data));
    if (msg.id && waiting[msg.id]) { waiting[msg.id](msg); delete waiting[msg.id]; } else if (msg.method) heard.push(msg);
  };
  const send = function (method, params) { const id = ++n; sock.send(JSON.stringify({ id: id, method: method, params: params || {} })); return new Promise(function (r) { waiting[id] = r; }); };
  const evaluate = function (expr) {
    return send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }).then(function (r) {
      return r.result && r.result.result ? r.result.result.value : undefined;
    });
  };
  return { send: send, evaluate: evaluate, heard: heard, sock: sock };
}
async function attach(url) {
  const page = await connect(url);
  await page.send('Runtime.enable'); await page.send('Network.enable'); await page.send('Log.enable'); await page.send('Page.enable');
  if (process.env.SPIRIT_TESTICLE_RUN) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: SPIRIT.requireScript('spirit/testicle/testWatch/script.js').pageSource() });
  return page;
}
function providedNode(o) {
  if (o && o.second === true) {
    return takeNode().then(function () { return worldDoor('node/second'); }).then(function (w) {
      if (!w || !w.base) return { base: '', root: '', run: '', up: false, shared: true, error: 'no second node is provided: ' + (w && w.why ? w.why : 'the world named none'), release: function () { return Promise.resolve(); } };
      return { base: w.base, root: w.root, run: w.run, port: Number(w.port), name: w.name, child: null, up: true, debug: true, shared: true, second: true, release: function () { return Promise.resolve(); } };
    });
  }
  if (!process.env.SPIRIT_MOUNT_BASE) return Promise.resolve({ base: '', root: '', run: '', child: null, up: false, debug: false, shared: true, error: 'no node is provided: SPIRIT_MOUNT_BASE names none', release: function () { return Promise.resolve(); } });
  return handed(o || {});
}
function worldDoor(p, body) {
  const ask = String(process.env.SPIRIT_WORLD_ASK || '');
  if (!ask) return Promise.resolve(null);
  const o = body === undefined ? { method: 'GET' } : { method: 'POST', body: JSON.stringify(body) };
  return fetch(ask + p, o).then(function (r) { return r.json(); }).then(null, function () { return null; });
}
function providedRelay(kind) {
  const k = kind === 'plain' ? 'plain' : 'face';
  return takeNode().then(function () { return worldDoor('relay/info/' + k); }).then(function (w) {
    if (!w || !w.base) return { up: false, base: '', port: 0, error: 'no ' + k + ' relay is provided: the world named none' };
    return { up: true, shared: true, kind: k, base: w.base, port: Number(w.port), run: w.run, child: { pid: Number(w.pid) || 0 }, relayKey: w.relayKey, owner: w.owner, domain: w.domain,
      mails: function () { return worldDoor('relay/mail/' + k).then(function (m) { return Array.isArray(m) ? m : []; }); },
      setFace: function (key, name, mail) { return worldDoor('relay/face', { key: key, name: name, mail: mail }); },
      seat: function (name) { return worldDoor('relay/seat', { name: name }); },
      lines: function () { return worldDoor('relay/lines/' + k).then(function (l) { return Array.isArray(l) ? l : []; }); },
      auth: relayAuth(),
      stop: function () { return Promise.resolve(); }, release: function () { return Promise.resolve(); } };
  });
}
function lendRelays() { return worldDoor('relay/lend').then(function (a) { return !!(a && a.lent); }); }
function takeRelaysBack() { return worldDoor('relay/back').then(function (a) { return !!(a && a.back); }); }
function providedPage() {
  const port = process.env.SPIRIT_CHROME_PORT;
  if (!port) return Promise.resolve({ error: 'no browser is provided: SPIRIT_CHROME_PORT names none' });
  return takeNode().then(function (ready) { return ready ? pageOf(port) : { error: 'the world could not hand out its node clean' }; });
}

function pageSpirit(s, loaded, o) {
  const sp = s || {};
  const opts = o || {};
  ['slashedPath', 'dottedPath', 'statePath', 'appParts'].forEach(function (n) { if (typeof sp[n] !== 'function') sp[n] = SPIRIT[n]; });
  const listed = Object.create(null);
  if (Array.isArray(opts.real)) opts.real.forEach(function (p) { listed[String(p).replace(/^\/+/, '')] = true; });
  const isReal = function (at) { return typeof opts.real === 'function' ? !!opts.real(at) : !!listed[at]; };
  const ran = Object.create(null);
  const keysOf = function (at) {
    const keys = String(at).replace(/^\/+/, '').replace(/\.js$/, '').split('/').filter(Boolean);
    if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop();
    return keys.slice(1);
  };
  const placedAt = function (at) {
    return keysOf(at).reduce(function (x, k) { return x == null ? undefined : x[k]; }, sp);
  };
  const placeOn = function (spirit, at, value) {
    const keys = keysOf(at);
    if (!keys.length) return;
    let o = spirit;
    for (let i = 0; i < keys.length - 1; i += 1) { if (o[keys[i]] == null) o[keys[i]] = {}; o = o[keys[i]]; }
    const last = keys[keys.length - 1];
    const was = o[last];
    if (was && typeof was === 'object' && typeof was.create !== 'function') Object.keys(was).forEach(function (k) { if (!(k in value)) value[k] = was[k]; });
    if (was === undefined || (was && typeof was === 'object' && typeof was.create !== 'function')) o[last] = value;
  };
  const runReal = function (at) {
    if (!ran[at]) {
      const vm = require('vm');
      if (!vm.isContext(opts.window)) vm.createContext(opts.window);
      const file = path.join(RUN, at);
      const box = { exports: {} };
      const start = box.exports;
      try {
        vm.runInContext('(function (module, exports) {' + fs.readFileSync(file, 'utf8') + '\n})', opts.window, { filename: file })(box, box.exports);
        const set = box.exports !== start || Object.keys(start).length > 0;
        if (set && box.exports && (typeof box.exports === 'object' || typeof box.exports === 'function')) placeOn(sp, at, box.exports);
        ran[at] = { ok: true };
      } catch (e) {
        const failed = new Error(at + ' could not be loaded: ' + ((e && e.message) || String(e)));
        failed.code = 'not-loaded';
        ran[at] = { ok: false, error: failed };
      }
    }
    return ran[at].ok ? placedAt(at) : ran[at].error;
  };
  const have = Object.assign({}, loaded || {});
  const own = sp.requireScript;
  sp.requireScript = function (p) {
    const at = String(p || '').replace(/^\/+/, '');
    if (Object.prototype.hasOwnProperty.call(have, at)) return have[at];
    if (opts.window && isReal(at) && fs.existsSync(path.join(RUN, at))) return runReal(at);
    return typeof own === 'function' ? own.apply(this, arguments) : Promise.resolve({});
  };
  return sp;
}

function runAsPage(file, context, src) {
  const vm = require('vm');
  const abs = path.isAbsolute(String(file)) ? String(file) : path.join(RUN, String(file));
  const rel = path.relative(RUN, abs).split(path.sep).join('/');
  const text = typeof src === 'string' ? src : fs.readFileSync(abs, 'utf8');
  const box = { exports: {} };
  const start = box.exports;
  const wrapped = '(function (module, exports) {' + text + '\n})';
  const fn = context ? vm.runInContext(wrapped, context, { filename: abs }) : vm.runInThisContext(wrapped, { filename: abs });
  fn(box, box.exports);
  const set = box.exports !== start || Object.keys(start).length > 0;
  const win = context ? context : (global.window || global);
  if (set && box.exports && (typeof box.exports === 'object' || typeof box.exports === 'function')) {
    win.spirit = win.spirit || {};
    const keys = rel.replace(/\.js$/, '').split('/').filter(Boolean);
    if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop();
    keys.shift();
    if (!keys.length) return box.exports;
    let o = win.spirit;
    for (let i = 0; i < keys.length - 1; i += 1) { if (o[keys[i]] == null) o[keys[i]] = {}; o = o[keys[i]]; }
    const last = keys[keys.length - 1];
    const was = o[last];
    if (was && typeof was === 'object' && typeof was.create !== 'function') Object.keys(was).forEach(function (k) { if (!(k in box.exports)) box.exports[k] = was[k]; });
    if (was === undefined || (was && typeof was === 'object' && typeof was.create !== 'function')) o[last] = box.exports;
  }
  return box.exports;
}

function standInText(answers) {
  const verbs = answers && typeof answers === 'object' ? answers : {};
  return "'use strict';\n// A STAND-IN, written by spirit/testicle/headLessChrome/script.js standIn for a test: it serves fixed answers and publishes nothing.\n" +
    "const ANSWERS = " + JSON.stringify(verbs) + ";\nconst served = {};\n" +
    "Object.keys(ANSWERS).forEach(function (v) { served[v] = { request: {}, reply: ANSWERS[v], accepts: function (a) { return a !== null && typeof a === 'object'; }, handler: function () { return ANSWERS[v]; } }; });\n" +
    "spirit.requireScript('spirit/server/app/script.js').serve(served);\n";
}
function standIn(run, appId, answers) {
  const file = path.join(run, ...SPIRIT.appParts(SPIRIT.slashedPath(String(appId))).server.split('/'));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, standInText(answers));
  return file;
}
async function standInOn(node, appId, answers, test) {
  const id = String(appId);
  const post = function (call, args) { return labCall(new URL(node.base).port, call, args); };
  const asked = function (verb) { return labCall(new URL(node.base).port, id + '.' + verb); };
  const P = SPIRIT.requireScript('spirit/testicle/planter/script.js').planter(node.run, null);
  const verbs = Object.keys(answers && typeof answers === 'object' ? answers : {});
  const rel = SPIRIT.appParts(SPIRIT.slashedPath(id)).server;
  const toggle = async function () { await post('spirit.app.active', { key: id, active: false }); await post('spirit.app.active', { key: id, active: true }); };
  P.plant(rel, standInText(answers));
  await toggle();
  const first = verbs[0];
  let undeclared = false;
  const up = !first || (await until(function () { return asked(first).then(function (r) { if (r.body && r.body.code === 'no-such-verb') { undeclared = true; return true; } return r.status === 200 && r.text === JSON.stringify(answers[first]); }); }, 30000) && !undeclared);
  let undone = false;
  const undo = async function () { if (undone) return; undone = true; P.restore(); await toggle(); if (first) await until(function () { return asked(first).then(function (r) { return r.status !== 0 && !/app-not-running/.test(r.text) && r.text !== JSON.stringify(answers[first]); }); }, 30000); };
  if (test && typeof test.after === 'function') test.after(undo);
  return { up: !!up, file: path.join(node.run, ...rel.split('/')), undo: undo };
}
function publisher(node, appId) {
  const id = String(appId);
  const send = function (app, data) {
    const args = { id: id };
    if (app !== undefined) args.app = app;
    if (data !== undefined) args.data = data;
    return labCall(new URL(node.base).port, 'spirit.publish', args).then(function (r) { return r.status === 200; });
  };
  const play = async function (steps) {
    const out = [];
    for (const s of (steps || [])) {
      if (!(await send(s.app, s.data))) { out.push(false); continue; }
      out.push(typeof s.landed === 'function' ? await until(s.landed, s.ms || WAIT) : true);
    }
    return out;
  };
  return { send: send, play: play };
}

function lifeVerdict(before, seen) {
  const broke = [];
  const parts = { node: true, browser: true, apps: true };
  const n = seen.node;
  if (!n) broke.push('the run has no node');
  else if (!n.pid || !n.alive) broke.push('the run node died');
  else if (n.pid !== before.node) broke.push('the run node was started again');
  else if (!n.answers) broke.push('the run node does not answer');
  if (broke.length) parts.node = false;
  const b = seen.browser;
  if (b && !b.alive) { parts.browser = false; broke.push('the run browser died'); }
  else if (b && !b.answers) { parts.browser = false; broke.push('the run browser does not answer'); }
  if (!seen.apps) { parts.apps = false; broke.push('the processes of the run node could not be listed'); }
  else if (before.apps && n && n.pid === before.node) {
    Object.keys(before.apps).forEach(function (k) {
      if (!seen.apps[k]) { parts.apps = false; broke.push('the app server ' + k + ' died'); }
      else if (seen.apps[k] !== before.apps[k]) { parts.apps = false; broke.push('the app server ' + k + ' was started again'); }
    });
  }
  return { node: parts.node, browser: parts.browser, apps: parts.apps, broke: broke };
}

module.exports = { lifeVerdict: lifeVerdict, labCall: labCall, standInOn: standInOn, takeNode: takeNode, providedNode: providedNode, providedRelay: providedRelay, lendRelays: lendRelays, takeRelaysBack: takeRelaysBack, providedPage: providedPage, standIn: standIn, publisher: publisher, runAsPage: runAsPage, pageSpirit: pageSpirit, sleep: sleep, until: until, freePort: freePort, appRuns: appRuns, watchRuns: watchRuns, findChrome: findChrome, scratchNode: scratchNode, scratchTree: scratchTree, startNodeOn: startNodeOn, freeTree: freeTree, scratchRelay: scratchRelay, scratchFaceRelay: scratchFaceRelay, WAIT: WAIT };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/testicle/headLessChrome/script.js') && process.argv.indexOf('--world') !== -1) {
  (async function () {
    const relayOwner = relayAuth().generateIdentity('owner');
    const relays = { face: null, plain: null };
    const bringRelays = function () {
      if (LAB.get().NESTED) return Promise.resolve();
      return Promise.all([
        scratchFaceRelay({ members: [], faceDomain: 'localhost', ownerKey: relayOwner.publicKey }).then(null, function () { return null; }),
        scratchRelay({ owner: relayOwner, debug: true, faceDomain: 'localhost' }).then(null, function () { return null; }),
      ]).then(function (got) { relays.face = got[0]; relays.plain = got[1]; });
    };
    const dropRelays = async function () {
      const was = [relays.face, relays.plain];
      relays.face = null; relays.plain = null;
      await Promise.all(was.map(function (x) { return Promise.resolve().then(function () { if (x && x.stop) return x.stop(); if (x && x.release) return x.release(); return null; }).then(null, function () { return null; }); }));
    };
    const ownRelays = function () {
      for (const k of Object.keys(relays)) {
        const x = relays[k];
        if (!x || !x.up) continue;
        try { if (relayAuth().loadOwner(x.run) !== relayOwner.publicKey) relayAuth().writeOwner(x.run, relayOwner.publicKey); } catch (e) {  }
      }
    };
    const relayInfo = function (kind) {
      const x = relays[kind];
      if (!x || !x.up) return null;
      let key = x.relayKey || '';
      if (!key) { try { key = relayAuth().loadIdentity(x.run).publicKey; } catch (e) { key = ''; } }
      return { kind: kind, base: x.base, port: x.port, run: x.run, pid: x.child && x.child.pid ? x.child.pid : 0, relayKey: key, domain: 'localhost', mails: kind === 'face', owner: { publicKey: relayOwner.publicKey, privateKey: relayOwner.privateKey } };
    };
    let secondWhy = '';
    const both = await Promise.all([scratchNode({}), findChrome() ? browserJob.ensure().then(null, function () { return null; }) : Promise.resolve(null), bringRelays(), scratchNode({}).then(null, function (e) { secondWhy = String((e && e.message) || e).slice(0, 300); return null; })]);
    const node = both[0], chrome = both[1];
    let second = both[3];
    let secondAsk = null;
    const secondUp = async function () {
      if (second && second.up && (await labCall(Number(second.port) || Number(new URL(second.base).port), 'spirit.branch')).status !== 0) return second;
      if (second && !secondAsk) { try { if (second.release) await second.release(); } catch (e) {  } second = null; }
      if (!secondAsk) secondAsk = scratchNode({}).then(function (n) { second = n; secondWhy = n && n.up ? '' : 'the second node did not come up'; return n; }, function (e) { secondWhy = String((e && e.message) || e).slice(0, 300); return null; }).then(function (n) { secondAsk = null; return n; });
      return secondAsk;
    };
    const out = { base: node && node.up ? node.base : '', run: node && node.up ? node.run : '', chromePort: chrome && chrome.port ? String(chrome.port) : '', ask: '' };
    let ended = false;
    const end = async function () {
      if (ended) return;
      ended = true;
      try { if (chrome) await browserJob.stop(); } catch (e) {  }
      await dropRelays();
      try { if (node && node.name) LAB.get().stopNode(node.name); } catch (e) {  }
      try { if (node && node.release) await node.release(); } catch (e) {  }
      try { if (second && second.release) await second.release(); } catch (e) {  }
      process.exit(0);
    };
    const KEEP = ['identity.json', 'environment.json'];
    const reset = async function () {
      if (!node || typeof node.stop !== 'function') return false;
      try { if (node.name) LAB.get().stopNode(node.name); } catch (e) {  }
      await node.stop();
      const quiet = await until(function () { return labCall(new URL(node.base).port, 'spirit.branch').then(function (r) { return r.status === 0; }); }, 10000);
      if (!quiet) return false;
      const state = path.join(node.run, 'spirit', 'state');
      const kept = KEEP.map(function (n) { try { return fs.readFileSync(path.join(state, n)); } catch (e) { return null; } });
      await LAB.get().reset(node.name, node.sha);
      try { fs.rmSync(state, { recursive: true, force: true }); } catch (e) {  }
      fs.mkdirSync(state, { recursive: true });
      KEEP.forEach(function (n, i) { if (kept[i] !== null) fs.writeFileSync(path.join(state, n), kept[i]); });
      const back = await node.start();
      if (back) await baseline();
      return back;
    };
    let heard = '';
    let resetting = Promise.resolve();
    let relaysReady = Promise.resolve();
    const PROC = SPIRIT.requireScript('spirit/app/testicle/engine/processes/script.js');
    const APP_LINE = /--app (\S+\/server\/script\.js)/;
    const LIFE_ASK_MS = 3000;
    const living = function (pid) { if (!pid) return false; try { process.kill(Number(pid), 0); return true; } catch (e) { return e.code === 'EPERM'; } };
    const within = function (p) { return Promise.race([p, new Promise(function (r) { const t = setTimeout(function () { r(false); }, LIFE_ASK_MS); if (t.unref) t.unref(); })]); };
    const nodePid = function () { try { return Number(fs.readFileSync(path.join(LAB.get().NODES, node.name + '.pid'), 'utf8').trim().split(/\s+/)[0]) || 0; } catch (e) { return 0; } };
    const appsOf = async function (pid) {
      const rows = await PROC.list();
      if (!rows) return null;
      const apps = Object.create(null);
      rows.forEach(function (r) { const m = APP_LINE.exec(r.line); if (m && r.parent === pid) apps[m[1]] = r.pid; });
      return apps;
    };
    const life = { node: node && node.up ? nodePid() : 0, browser: chrome && chrome.pid ? chrome.pid : 0, apps: null };
    const baseline = async function () {
      const pid = nodePid();
      life.node = pid;
      life.apps = pid ? await appsOf(pid) : null;
    };
    const survived = async function () {
      const pid = nodePid();
      const seen = { node: null, browser: null, apps: null };
      if (out.base) seen.node = { pid: pid, alive: living(pid), answers: !!pid && living(pid) && await within(labCall(new URL(out.base).port, 'spirit.branch').then(function (r) { return r.status === 200; })) };
      if (out.chromePort) seen.browser = { alive: !life.browser || living(life.browser), answers: await within(fetch('http://127.0.0.1:' + out.chromePort + '/json/version').then(function (r) { return r.ok; }, function () { return false; })) };
      seen.apps = pid ? await appsOf(pid) : Object.create(null);
      const said = lifeVerdict(life, seen);
      life.node = pid;
      if (seen.apps) life.apps = seen.apps;
      return said;
    };
    const REPAIR = SPIRIT.requireScript('spirit/app/testicle/engine/repair/script.js');
    const env = { SPIRIT_MOUNT_BASE: out.base, SPIRIT_MOUNT_RUN: out.run, SPIRIT_CHROME_PORT: out.chromePort };
    let holder = '';
    let up = false;
    const hand = async function (mark) {
      if (mark !== holder) ownRelays();
      if (mark === holder) return up;
      const after = holder;
      let ok = false;
      let why = '';
      try {
        ok = !!out.base && (await REPAIR.repair(env)).alive === true;
      } catch (e) { ok = false; why = String((e && e.message) || e).slice(0, 300); }
      holder = mark;
      up = ok;
      if (!up) process.stdout.write('@@BROKEN ' + JSON.stringify(Object.assign({ run: mark, after: after }, why ? { why: why } : {})) + '\n');
      return up;
    };
    const door = require('http').createServer(function (q, r) {
      if (q.url === '/node/second') { secondUp().then(function (x) { r.end(JSON.stringify(x && x.up ? { base: x.base, run: x.run, root: x.root, port: x.port, name: x.name } : { why: secondWhy || 'the second node did not come up' })); }); return; }
      const relayAsk = /^\/relay\/(info|mail|lend|back|lines)(?:\/(face|plain))?$/.exec(q.url);
      if (relayAsk && relayAsk[1] === 'lines') { relaysReady.then(function () { const x = relays[relayAsk[2] || 'face']; r.end(JSON.stringify(x && x.lines ? x.lines : [])); }); return; }
      if (q.url === '/relay/seat' && q.method === 'POST') {
        let said = '';
        q.on('data', function (d) { said += String(d); });
        q.on('end', function () { relaysReady.then(function () { let f = null; try { f = JSON.parse(said); } catch (e) { f = null; } if (!f || !relays.face || !relays.face.seat) { r.end('null'); return; } relays.face.seat(String(f.name)).then(function (m) { r.end(JSON.stringify(m || null)); }); }); });
        return;
      }
      if (relayAsk && relayAsk[1] === 'info') { relaysReady.then(function () { r.end(JSON.stringify(relayInfo(relayAsk[2] || 'face'))); }); return; }
      if (relayAsk && relayAsk[1] === 'mail') { relaysReady.then(function () { const x = relays[relayAsk[2] || 'face']; r.end(JSON.stringify(x && x.mailed ? x.mailed : [])); }); return; }
      if (relayAsk && relayAsk[1] === 'lend') { relaysReady = resetting = resetting.then(dropRelays).then(function () { r.end(JSON.stringify({ lent: true })); return true; }); return; }
      if (relayAsk && relayAsk[1] === 'back') { relaysReady = resetting = resetting.then(function () { return relays.face || relays.plain ? null : bringRelays(); }).then(function () { return true; }, function () { return true; }); r.end(JSON.stringify({ back: true })); return; }
      if (q.url === '/relay/face' && q.method === 'POST') {
        let said = '';
        q.on('data', function (d) { said += String(d); });
        q.on('end', function () { relaysReady.then(function () { let f = null; try { f = JSON.parse(said); } catch (e) { f = null; } if (f && relays.face && relays.face.setFace) relays.face.setFace(f.key, f.name, f.mail); r.end(JSON.stringify({ set: !!(f && relays.face) })); }); });
        return;
      }
      if (q.method === 'GET') {
        resetting = resetting.then(survived).then(function (a) { r.end(JSON.stringify(a)); return true; }, function (e) { r.end(JSON.stringify({ node: false, browser: false, apps: false, broke: ['the check itself failed: ' + String((e && e.message) || e).slice(0, 200)] })); return true; });
        return;
      }
      let mark = '';
      q.on('data', function (d) { mark += String(d); });
      q.on('end', function () {
        resetting = resetting.then(function () { return hand(mark); }).then(null, function () { return false; });
        resetting.then(function (ok) { r.end(JSON.stringify({ up: !!ok })); });
      });
    });
    await new Promise(function (r) { door.listen(0, '127.0.0.1', r); });
    out.ask = 'http://127.0.0.1:' + door.address().port + '/';
    process.stdout.write('@@WORLD ' + JSON.stringify(out) + '\n');
    process.stdin.on('data', function (d) {
      heard += String(d);
      let at;
      while ((at = heard.indexOf('\n')) !== -1) {
        const line = heard.slice(0, at).trim();
        heard = heard.slice(at + 1);
        if (line === 'reset') resetting = resetting.then(reset).then(function (back) { holder = ''; process.stdout.write('@@RESET ' + JSON.stringify({ up: !!back, base: node && node.base }) + '\n'); }, function (e) { process.stdout.write('@@RESET ' + JSON.stringify({ up: false, error: String(e && e.message || e) }) + '\n'); });
      }
    });
    process.stdin.on('end', end);
    process.stdin.on('close', end);
    process.on('SIGTERM', end);
    process.stdin.resume();
  }());
}
