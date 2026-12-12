'use strict';


const SPIRIT = require('../../script.js');
const fs = require('fs');
const net = require('net');
const path = require('path');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const PROFILES = 'spirit/test/headLessChrome';
const { spawn, execSync } = require('child_process');

const RUN = path.join(__dirname, '..', '..', '..');
const WAIT = 20000;

const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function until(fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { try { if (await fn()) return true; } catch (e) {  } await sleep(250); } return false; }
function freePort() { return new Promise(function (resolve) { const s = net.createServer(); s.listen(0, '127.0.0.1', function () { const p = s.address().port; s.close(function () { resolve(p); }); }); }); }

function runPattern(name) { return new RegExp('spirit[\\\\/]app[\\\\/]' + name + '[\\\\/](?:server|cgi)[\\\\/]script\\.js'); }
function appRuns(root, name) {
  const want = runPattern(name);
  const out = [];
  if (process.platform === 'win32') {
    let text = '';
    try { text = execSync('powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \\"Name=\'node.exe\'\\" | ForEach-Object { [string]$_.ProcessId + \' \' + $_.CommandLine }"', { encoding: 'utf8', maxBuffer: 1 << 24 }); } catch (e) { text = ''; }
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
        const r = await fetch(opts.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.job.get', args: { key: 'spirit.app.' + name } }) });
        const b = await r.json();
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
    const kid = spawn('powershell', ['-NoProfile', '-Command', loop], { stdio: ['ignore', 'pipe', 'ignore'] });
    let rest = '';
    kid.stdout.on('data', function (d) { rest += String(d); const lines = rest.split(/\r?\n/); rest = lines.pop(); lines.forEach(function (l) { const m = /^N (\d+)/.exec(l); if (m) take(Number(m[1])); }); });
    return { stop: function () { try { kid.kill(); } catch (e) {  } return finish({ most: most, seen: seen }); } };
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
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try { const p = execSync('command -v ' + name, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); if (p) return p; } catch (e) {  }
  }
  return '';
}

let LAB_MODULE = null;
const LAB = {
  get: function () {
    if (LAB_MODULE) return LAB_MODULE;
    const lab = SPIRIT.requireScript('spirit/testicle/labNodes/script.js');
    LAB.nested = lab.NESTED === true;
    LAB_MODULE = lab;
    return LAB_MODULE;
  },
  nested: false,
  handOut: function (kind) { return LAB.get().handOut(kind).then(LAB.own); },
  handOutSync: function (kind) { return LAB.own(LAB.get().handOutSync(kind)); },
  own: function (lab) {
    if (LAB.nested) syncTree(RUN, lab.run);
    return lab;
  },
};
const SYNC_SKIP = ['state', 'app-state', '.git'];
function syncTree(from, to) {
  const walk = function (dir, fn) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) { if (d.isDirectory()) { if (SYNC_SKIP.indexOf(d.name) === -1) walk(path.join(dir, d.name), fn); } else if (d.isFile()) fn(path.join(dir, d.name)); });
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
  const child = spawn(process.execPath, ['spirit/server/script.js', '--port', String(at)], { cwd: lab.run, stdio: 'ignore' });
  lab.started(child.pid);
  const base = 'http://127.0.0.1:' + at;
  const up = await until(function () {
    return fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.branch', args: {} }) }).then(function (r) { return r.status === 200; });
  }, 60000);
  const debug = up ? await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.debug', args: { debug: { on: true } } }) })
    .then(function (r) { return r.json(); }).then(function (b) { return !!(b && b.debug === true); }, function () { return false; }) : false;
  return { child: child, base: base, port: at, up: up, debug: debug };
}
function stopChild(child) { return new Promise(function (r) { if (!child || child.exitCode !== null) return r(); child.once('exit', function () { r(); }); try { child.kill(); } catch (e) { r(); } setTimeout(r, 6000); }); }

async function handed(opts) {
  const base = process.env.SPIRIT_MOUNT_BASE;
  const run = process.env.SPIRIT_MOUNT_RUN ? path.resolve(process.env.SPIRIT_MOUNT_RUN) : '';
  const post = function (call, args) {
    return fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) })
      .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; });
  };
  if (run && typeof opts.before === 'function') await opts.before(run);
  for (const name of opts.servers || []) {
    await post('spirit.app.active', { key: name, active: true });
    await until(function () { return post('spirit.verb', { branch: name, which: '' }).then(function (r) { return !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.length > 0; }); }, 30000);
  }
  const theRuns = function () { return Promise.reject(new Error('a handed node is its run\'s: ask scratchNode({ own: true }) for one to stop or restart')); };
  return { base: base, root: run ? path.dirname(path.dirname(run)) : '', run: run, child: null, up: true, debug: true, shared: true,
    startPage: function () { return Promise.resolve(true); }, stop: theRuns, restart: theRuns, release: function () { return Promise.resolve(); } };
}
async function scratchNode(o) {
  const opts = o || {};
  if (process.env.SPIRIT_MOUNT_BASE && opts.shared === true) return handed(opts);
  const lab = await LAB.handOut('node');
  const run = lab.run;
  trees.set(path.resolve(run), lab);
  (opts.servers || []).forEach(function (name) {
    const S = SPIRIT;
    const dir = path.join(run, ...S.statePath(S.slashedPath(name)).split('/'));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'node.json'), JSON.stringify({ active: true }));
  });
  if (typeof opts.before === 'function') await opts.before(run);
  const n = { root: lab.root, run: run, name: lab.name, base: '', port: opts.port || 0, child: null, up: false, debug: false };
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
function scratchTree() {
  const lab = LAB.handOutSync('node');
  trees.set(path.resolve(lab.run), lab);
  return { root: lab.root, run: lab.run, name: lab.name, release: function () { trees.delete(path.resolve(lab.run)); lab.release(); } };
}
function startNodeOn(run, port, o) {
  const lab = trees.get(path.resolve(run));
  if (!lab) throw new Error('startNodeOn: ' + run + ' is no lab node handed out by scratchTree');
  homeInTree(lab.run);
  const child = spawn(process.execPath, ['spirit/server/script.js', '--port', String(port)], Object.assign({ cwd: lab.run, stdio: 'ignore' }, (o && o.stdio) ? { stdio: o.stdio } : {}, (o && o.windowsHide) ? { windowsHide: true } : {}));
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
  const lab = await LAB.handOut('relay');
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
  const child = spawn(process.execPath, relayArgs(run, port), { cwd: run, stdio: 'ignore', env: relayEnv(port, { debug: !!opts.debug }) });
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
  const lab = await LAB.handOut('relay');
  const root = lab.root;
  const run = lab.run;
  const auth = relayAuth();
  auth.nameIdentity(run, 'relay');
  auth.writeOwner(run, opts.ownerKey || auth.generateIdentity('owner').publicKey);
  fs.mkdirSync(path.join(run, 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(run, 'spirit', 'state', 'face.json'), JSON.stringify({ domain: domain }));
  const port = await freePort();
  const start = function () { return spawn(process.execPath, relayArgs(run, port), { cwd: run, stdio: ['ignore', 'ignore', 'ignore', 'ipc'], env: relayEnv(port, { faces: names, domain: domain }) }); };
  let child = start();
  lab.started(child.pid);
  const base = 'http://127.0.0.1:' + port;
  const lines = [];
  const mailed = [];
  let ready = null;
  const hear = function (m) { if (m && m.ready) ready = m.ready; else if (m && m.mail) mailed.push(m.mail); else if (m && m.stream) lines.push(m); };
  child.on('message', hear);
  const up = await until(function () { return ready ? fetch(base + '/').then(function (r) { return r.status > 0; }) : false; }, 30000);
  return { up: up && !!ready, root: root, run: run, base: base, port: port, child: child, auth: auth, relayKey: ready && ready.relayKey, members: ready ? ready.members : {}, lines: lines, mailed: mailed, setFace: function (key, name, mail) { child.send({ setFace: [key, name, mail] }); },
    becomeOwned: async function (key) {
      await new Promise(function (resolve) { child.once('exit', resolve); child.kill(); });
      auth.writeOwner(run, key);
      ready = null;
      child = start();
      lab.started(child.pid);
      child.on('message', hear);
      return until(function () { return ready ? fetch(base + '/').then(function (r) { return r.status > 0; }) : false; }, 30000);
    },
    stop: function () { try { child.kill(); } catch (e) {  } lab.release(); } };
}

function watchChrome(kid, profile, scratch) {
  if (!kid || !kid.pid) return;
  const code = 'const [test, chrome, profile, scratch] = process.argv.slice(1); const fs = require("fs"); const alive = function (p) { try { process.kill(Number(p), 0); return true; } catch (e) { return false; } };' +
    ' const rm = function (n) { [profile, scratch].forEach(function (d) { if (d) try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} }); if ((fs.existsSync(profile) || (scratch && fs.existsSync(scratch))) && n < 20) setTimeout(function () { rm(n + 1); }, 500); };' +
    ' const t = setInterval(function () { if (!alive(chrome)) { clearInterval(t); rm(0); return; } if (alive(test)) return; clearInterval(t);' +
    ' try { process.kill(Number(chrome), "SIGTERM"); } catch (e) {}' +
    ' setTimeout(function () { try { process.kill(Number(chrome), "SIGKILL"); } catch (e) {} rm(0); }, 2000); }, 500);';
  try {
    const w = spawn(process.execPath, ['-e', code, String(process.pid), String(kid.pid), profile, scratch || ''], { stdio: 'ignore', detached: true, windowsHide: true });
    w.unref();
  } catch (e) {  }
}
let swept = false;
function sweepProfiles() {
  if (swept) return;
  swept = true;
  const code = 'const fs = require("fs"); const path = require("path"); const dir = process.argv[1]; const old = Date.now() - 3600000;' +
    ' let names = []; try { names = fs.readdirSync(dir); } catch (e) {}' +
    ' names.forEach(function (n) { if (n.indexOf("chrome-") !== 0) return; const p = path.join(dir, n);' +
    ' try { if (fs.statSync(p).mtimeMs < old) fs.rmSync(p, { recursive: true, force: true }); } catch (e) {} });';
  try {
    const w = spawn(process.execPath, ['-e', code, tempFolder.path(PROFILES)], { stdio: 'ignore', detached: true, windowsHide: true });
    w.unref();
  } catch (e) {  }
  const chromeScratch = 'const fs = require("fs"); const path = require("path"); const dir = process.argv[1]; const old = Date.now() - 3600000;' +
    ' let names = []; try { names = fs.readdirSync(dir); } catch (e) {}' +
    ' names.forEach(function (n) { if (n.indexOf("spirit-chrome-") !== 0) return;' +
    ' const p = path.join(dir, n); try { if (fs.lstatSync(p).mtimeMs < old) fs.rmSync(p, { recursive: true, force: true }); } catch (e) {} });';
  try {
    const w = spawn(process.execPath, ['-e', chromeScratch, require('os').tmpdir()], { stdio: 'ignore', detached: true, windowsHide: true });
    w.unref();
  } catch (e) {  }
  try {
    const base = path.resolve(tempFolder.path(PROFILES), '..', '..', '..', '..');
    const w = spawn(process.execPath, ['-e', '(' + endOrphans.toString() + ')(process.argv[1], process.argv[2])', base, PROFILES], { stdio: 'ignore', detached: true, windowsHide: true });
    w.unref();
  } catch (e) {  }
}
function endOrphans(base, route) {
  const fs = require('fs');
  const path = require('path');
  const cp = require('child_process');
  const marker = ('--user-data-dir=' + path.join(base, '')).toLowerCase();
  const sep = route.split('/').join(path.sep).toLowerCase() + path.sep + 'chrome-';
  let rows = [];
  try {
    if (process.platform === 'linux') {
      rows = fs.readdirSync('/proc').filter(function (d) { return /^\d+$/.test(d); }).map(function (d) {
        let args = ''; let ppid = 0; let parent = null;
        try { args = fs.readFileSync('/proc/' + d + '/cmdline', 'utf8').split('\0').join(' '); } catch (e) { return null; }
        try { ppid = Number(/^PPid:\s*(\d+)/m.exec(fs.readFileSync('/proc/' + d + '/status', 'utf8'))[1]); } catch (e) { ppid = 0; }
        try { parent = fs.readFileSync('/proc/' + ppid + '/cmdline', 'utf8').split('\0')[0]; } catch (e) { parent = null; }
        return { pid: Number(d), args: args, orphan: ppid <= 1 || parent === null || parent === '/init' || parent === '/sbin/init' };
      }).filter(Boolean);
    } else if (process.platform === 'win32') {
      const out = cp.execFileSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', '$a = @{}; Get-CimInstance Win32_Process | ForEach-Object { $a[[int]$_.ProcessId] = 1 }; Get-CimInstance Win32_Process -Filter "Name=\'chrome.exe\'" | ForEach-Object { "$($_.ProcessId) $(if ($a.ContainsKey([int]$_.ParentProcessId)) {1} else {0}) $($_.CommandLine)" }'], { encoding: 'utf8', windowsHide: true, timeout: 60000, maxBuffer: 1 << 24 });
      rows = out.split(/\r?\n/).map(function (l) { const m = /^\s*(\d+)\s+([01])\s+(.*)$/.exec(l); return m ? { pid: Number(m[1]), args: m[3], orphan: m[2] === '0' } : null; }).filter(Boolean);
    }
  } catch (e) { rows = []; }
  rows.forEach(function (r) {
    const low = r.args.toLowerCase();
    const at = low.indexOf(marker);
    if (at === -1 || low.indexOf('--type=') !== -1 || low.indexOf(sep) === -1 || !r.orphan) return;
    const profile = r.args.slice(at + '--user-data-dir='.length).split(/\s+--/)[0].replace(/^"|"$/g, '').trim();
    try { process.kill(r.pid, 'SIGKILL'); } catch (e) {  }
    if (profile.toLowerCase().indexOf(sep) !== -1) setTimeout(function () { try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {  } }, 1500);
  });
  let nodes = [];
  try { nodes = fs.readdirSync(base); } catch (e) { nodes = []; }
  const old = Date.now() - 3600000;
  const inUse = rows.map(function (r) { return r.args.toLowerCase(); }).join('\n');
  nodes.forEach(function (n) {
    const at = path.join(base, n, route.split('/').join(path.sep));
    let names = [];
    try { names = fs.readdirSync(at); } catch (e) { names = []; }
    names.forEach(function (c) {
      if (c.indexOf('chrome-') !== 0) return;
      const p = path.join(at, c);
      if (inUse.indexOf(p.toLowerCase()) !== -1) return;
      try { if (fs.statSync(p).mtimeMs < old) fs.rmSync(p, { recursive: true, force: true }); } catch (e) {  }
    });
  });
  nodes.forEach(function (n) {
    let dir = path.join(base, n, route.split('/').join(path.sep));
    while (dir.length > base.length + 1) {
      try { if (fs.readdirSync(dir).length) break; fs.rmdirSync(dir); } catch (e) { break; }
      dir = path.dirname(dir);
    }
  });
}
let ownShared = null;
async function sharedChrome(chrome) {
  const was = process.env.SPIRIT_CHROME_PORT;
  delete process.env.SPIRIT_CHROME_PORT;
  const first = await chromePage(chrome);
  if (was !== undefined) process.env.SPIRIT_CHROME_PORT = was;
  if (first.error) return first;
  ownShared = { kid: first.kid, profile: first.profile, port: first.port, chrome: chrome, close: function () { try { first.sock.close(); } catch (e) {  } try { first.kid.kill(); } catch (e) {  } } };
  return ownShared;
}
async function renewChrome() {
  const old = ownShared;
  if (!old) return '';
  old.close();
  const fresh = await sharedChrome(old.chrome);
  if (fresh.error) { delete process.env.SPIRIT_CHROME_PORT; return ''; }
  process.env.SPIRIT_CHROME_PORT = String(fresh.port);
  return String(fresh.port);
}
const OPEN_LIMIT_MS = 5000;
async function pageOf(port, again) {
  const late = new Promise(function (r) { setTimeout(function () { r(null); }, OPEN_LIMIT_MS); });
  const opened = await Promise.race([openPage(port), late]);
  if (opened && !opened.error) return opened;
  if (!again && ownShared && String(ownShared.port) === String(port)) { const p = await renewChrome(); if (p) return pageOf(p, true); }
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
  return page;
}
async function chromePage(chrome) {
  if (process.env.SPIRIT_CHROME_PORT) return pageOf(process.env.SPIRIT_CHROME_PORT);
  sweepProfiles();
  const profile = tempFolder(PROFILES + '/chrome-' + require('crypto').randomBytes(6).toString('hex'));
  const scratch = process.platform === 'win32' ? path.join(profile, 'tmp') : path.join(require('os').tmpdir(), 'spirit-chrome-' + path.basename(profile).slice('chrome-'.length));
  fs.mkdirSync(scratch, { recursive: true });
  const env = Object.assign({}, process.env, { TEMP: scratch, TMP: scratch, TMPDIR: scratch });
  const args = ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check',
    '--disable-breakpad', '--disable-crash-reporter', '--window-size=1280,800', 'about:blank'];
  const how = { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true, env: env };
  const kid = process.platform === 'linux' ? spawn(fs.existsSync('/usr/bin/prlimit') ? '/usr/bin/prlimit' : 'prlimit', ['--core=1', chrome].concat(args), how) : spawn(chrome, args, how);
  watchChrome(kid, profile, scratch);
  let err = '';
  kid.stderr.on('data', function (d) { err += String(d); });
  let ws = '';
  await until(function () { const m = /DevTools listening on (ws:\/\/\S+)/.exec(err); if (m) ws = m[1]; return !!ws; }, WAIT);
  if (!ws) return { kid: kid, profile: profile, error: 'Chrome gave no debugging address: ' + err.slice(-200) };
  const port = new URL(ws).port;
  let target = null;
  await until(function () {
    return fetch('http://127.0.0.1:' + port + '/json/list').then(function (r) { return r.json(); }).then(function (list) { target = list.filter(function (t) { return t.type === 'page'; })[0]; return !!target; });
  }, WAIT);
  if (!target) return { kid: kid, profile: profile, error: 'Chrome opened no page' };
  return Object.assign(await attach(target.webSocketDebuggerUrl), { kid: kid, profile: profile, port: port });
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
      } catch (e) { ran[at] = { ok: false, error: e }; }
    }
    const r = ran[at];
    return { then: function (f, g) {
      if (!r.ok) return typeof g === 'function' ? Promise.resolve(g(r.error)) : Promise.reject(r.error);
      const v = placedAt(at);
      return Promise.resolve(typeof f === 'function' ? f(v) : v);
    } };
  };
  const have = Object.assign({}, loaded || {});
  const own = sp.requireScript;
  sp.requireScript = function (p) {
    const at = String(p || '').replace(/^\/+/, '');
    if (Object.prototype.hasOwnProperty.call(have, at)) { const v = have[at]; return { then: function (f) { return Promise.resolve(f ? f(v) : v); } }; }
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

function standIn(run, appId, answers) {
  const file = path.join(run, ...SPIRIT.appParts(SPIRIT.slashedPath(String(appId))).server.split('/'));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const verbs = answers && typeof answers === 'object' ? answers : {};
  fs.writeFileSync(file, "'use strict';\n// A STAND-IN, written by spirit/testicle/headLessChrome/script.js standIn for a test: it serves fixed answers and publishes nothing.\n" +
    "require('../../../script.js');\nconst ANSWERS = " + JSON.stringify(verbs) + ";\nconst served = {};\n" +
    "Object.keys(ANSWERS).forEach(function (v) { served[v] = { request: {}, reply: ANSWERS[v], accepts: function (a) { return a !== null && typeof a === 'object'; }, handler: function () { return ANSWERS[v]; } }; });\n" +
    "spirit.requireScript('spirit/server/app/script.js').serve(served);\n");
  return file;
}
function publisher(node, appId) {
  const id = String(appId);
  const send = function (app, data) {
    const args = { id: id };
    if (app !== undefined) args.app = app;
    if (data !== undefined) args.data = data;
    return fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.publish', args: args }) })
      .then(function (r) { return r.status === 200; }, function () { return false; });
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

module.exports = { standIn: standIn, publisher: publisher, runAsPage: runAsPage, sharedChrome: sharedChrome, renewChrome: renewChrome, pageSpirit: pageSpirit, sleep: sleep, until: until, freePort: freePort, appRuns: appRuns, watchRuns: watchRuns, findChrome: findChrome, scratchNode: scratchNode, scratchTree: scratchTree, startNodeOn: startNodeOn, freeTree: freeTree, scratchRelay: scratchRelay, scratchFaceRelay: scratchFaceRelay, chromePage: chromePage, WAIT: WAIT };

if (require.main === module && process.argv.indexOf('--world') !== -1) {
  (async function () {
    const found = findChrome();
    const both = await Promise.all([scratchNode({}), found ? sharedChrome(found) : Promise.resolve(null)]);
    const node = both[0], chrome = both[1];
    const out = { base: node && node.up ? node.base : '', run: node && node.up ? node.run : '', chromePort: chrome && !chrome.error ? String(chrome.port) : '' };
    process.stdout.write('@@WORLD ' + JSON.stringify(out) + '\n');
    let ended = false;
    const end = async function () {
      if (ended) return;
      ended = true;
      try { if (chrome && chrome.close) chrome.close(); } catch (e) {  }
      try { if (node && node.release) await node.release(); } catch (e) {  }
      process.exit(0);
    };
    process.stdin.on('end', end);
    process.stdin.on('close', end);
    process.on('SIGTERM', end);
    process.stdin.resume();
  }());
}
