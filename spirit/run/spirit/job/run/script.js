'use strict';
const cp = require('child_process');
const fs = require('fs');
const path = require('path');

function endTree(pid) {
  if (process.platform === 'win32') { try { cp.execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 30000 }); } catch (e) { } return; }
  let rows = [];
  try { rows = cp.execFileSync('ps', ['-A', '-o', 'pid=,ppid='], { encoding: 'utf8', timeout: 30000 }).split('\n').map(function (l) { return /^\s*(\d+)\s+(\d+)/.exec(l); }).filter(Boolean); } catch (e) { rows = []; }
  (function down(p) { rows.filter(function (m) { return Number(m[2]) === p; }).forEach(function (m) { down(Number(m[1])); try { process.kill(Number(m[1]), 'SIGKILL'); } catch (e) { } }); }(pid));
  try { process.kill(pid, 'SIGKILL'); } catch (e) { }
}

function guard(parent, child, remove) {
  const code = 'const cp = require("child_process"); const fs = require("fs"); const parent = Number(process.argv[1]); const child = Number(process.argv[2]); const remove = JSON.parse(process.argv[3]);' +
    'const alive = function (p) { try { process.kill(p, 0); return true; } catch (e) { return e.code === "EPERM"; } };' +
    'const endTree = ' + endTree.toString() + ';' +
    'const clean = function (n) { remove.forEach(function (d) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} }); if (n < 20 && remove.some(function (d) { return fs.existsSync(d); })) setTimeout(function () { clean(n + 1); }, 500); };' +
    'const t = setInterval(function () { if (!alive(child)) { clearInterval(t); clean(0); return; } if (alive(parent)) return; clearInterval(t); endTree(child); if (remove.length) setTimeout(function () { clean(0); }, 500); }, 500);';
  try { const g = cp.spawn(process.execPath, ['-e', code, String(parent), String(child), JSON.stringify(remove || [])], { stdio: 'ignore', detached: true, windowsHide: true }); g.unref(); return g.pid || 0; } catch (e) { return 0; }
}

const EXIT_FLUSH_MS = 300;

function note(env, pid, o) {
  const dir = env && env.SPIRIT_RUN_PIDS;
  if (!dir || !pid) return;
  try { fs.writeFileSync(path.join(dir, String(pid)), JSON.stringify([String(o.command)].concat((o.args || []).map(String)))); } catch (e) { }
}

function run(options) {
  const o = options || {};
  const began = Date.now();
  const lineFns = [];
  const messageFns = [];
  let ended = 'exit';
  let finished = false;
  let timer = null;
  let resolveDone = null;
  const done = new Promise(function (r) { resolveDone = r; });
  const child = cp.spawn(o.command, o.args || [], { cwd: o.cwd, env: o.env || process.env, windowsHide: true, detached: !!o.detached, stdio: o.detached ? 'ignore' : ['pipe', 'pipe', 'pipe', 'ipc'] });
  if (o.detached) child.unref();
  note(o.env || process.env, child.pid, o);
  const guardPid = o.watch && child.pid ? guard(process.pid, child.pid, o.watch.remove) : 0;
  const guardDone = guardPid && !(o.watch.remove && o.watch.remove.length) ? function () { try { process.kill(guardPid); } catch (e) { } } : function () {};
  const finish = function (code) {
    if (finished) return;
    finished = true;
    if (timer) clearTimeout(timer);
    resolveDone({ exitCode: typeof code === 'number' ? code : -1, ended: ended, ms: Date.now() - began });
  };
  const stop = function (why) {
    if (finished || ended !== 'exit') return;
    ended = why;
    if (child.pid) endTree(child.pid);
  };
  let pending = '';
  const feed = function (text) {
    pending += text;
    const parts = pending.split('\n');
    pending = parts.pop();
    parts.forEach(function (l) { const line = l.replace(/\r$/, ''); lineFns.forEach(function (f) { f(line); }); });
  };
  const outFns = [];
  const errFns = [];
  if (child.stdout) { child.stdout.setEncoding('utf8'); child.stdout.on('data', function (d) { outFns.forEach(function (f) { f(d); }); feed(d); }); }
  if (child.stderr) { child.stderr.setEncoding('utf8'); child.stderr.on('data', function (d) { errFns.forEach(function (f) { f(d); }); feed(d); }); }
  child.on('message', function (m) { messageFns.forEach(function (f) { f(m); }); });
  child.on('error', function () { finish(-1); });
  const rest = function () { if (pending) { const r = pending; pending = ''; lineFns.forEach(function (f) { f(r); }); } };
  child.on('close', function (code) {
    rest();
    finish(code);
  });
  child.on('exit', function (code) {
    guardDone();
    setTimeout(function () { rest(); finish(code); }, EXIT_FLUSH_MS);
  });
  if (o.limitMs > 0) timer = setTimeout(function () { stop('limit'); }, o.limitMs);
  return {
    pid: child.pid,
    kill: function () { stop('cancelled'); },
    write: function (text) { try { child.stdin.write(text); } catch (e) { } },
    closeInput: function () { try { child.stdin.end(); } catch (e) { } },
    onLine: function (fn) { lineFns.push(fn); },
    onStdout: function (fn) { outFns.push(fn); },
    onStderr: function (fn) { errFns.push(fn); },
    onMessage: function (fn) { messageFns.push(fn); },
    send: function (message) { try { if (child.connected) child.send(message); } catch (e) { } },
    done: done
  };
}

const SYNC_MAX_BUFFER = 64 * 1024 * 1024;

function runSync(options) {
  const o = options || {};
  const encoding = o.encoding || 'utf8';
  const began = Date.now();
  let r = null;
  try {
    r = cp.spawnSync(o.command, o.args || [], { cwd: o.cwd, env: o.env || process.env, input: o.input, timeout: o.limitMs > 0 ? o.limitMs : undefined, killSignal: 'SIGKILL', maxBuffer: SYNC_MAX_BUFFER, windowsHide: true, encoding: encoding });
  } catch (e) {
    r = { error: e, status: null };
  }
  note(o.env || process.env, r.pid, o);
  const empty = encoding === 'buffer' ? Buffer.alloc(0) : '';
  const limited = !!(r.error && r.error.code === 'ETIMEDOUT');
  return { exitCode: typeof r.status === 'number' ? r.status : -1, pid: r.pid || 0, stdout: r.stdout == null ? empty : r.stdout, stderr: r.stderr == null ? empty : r.stderr, ended: limited ? 'limit' : 'exit', ms: Date.now() - began };
}

function runAsync(options) {
  const o = options || {};
  const encoding = o.encoding || 'utf8';
  const began = Date.now();
  return new Promise(function (resolve) {
    const out = [], err = [];
    let size = 0, ended = 'exit', timer = null, finished = false;
    const finish = function (code) {
      if (finished) return;
      finished = true;
      if (timer) clearTimeout(timer);
      const take = function (parts) { const b = Buffer.concat(parts); return encoding === 'buffer' ? b : b.toString(encoding); };
      resolve({ exitCode: ended === 'exit' && typeof code === 'number' ? code : -1, stdout: take(out), stderr: take(err), ended: ended, ms: Date.now() - began });
    };
    let child = null;
    try { child = cp.spawn(o.command, o.args || [], { cwd: o.cwd, env: o.env || process.env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] }); } catch (e) { finish(-1); return; }
    note(o.env || process.env, child.pid, o);
    const keep = function (parts) { return function (d) { size += d.length; if (size <= SYNC_MAX_BUFFER) parts.push(d); else if (ended === 'exit') { ended = 'limit'; if (child.pid) endTree(child.pid); } }; };
    child.stdout.on('data', keep(out));
    child.stderr.on('data', keep(err));
    child.on('error', function () { finish(-1); });
    child.on('close', function (code) { finish(code); });
    child.stdin.on('error', function () { });
    if (o.input !== undefined) child.stdin.end(o.input); else child.stdin.end();
    if (o.limitMs > 0) timer = setTimeout(function () { ended = 'limit'; if (child.pid) endTree(child.pid); }, o.limitMs);
  });
}

function output(options) {
  const d = runSync(options);
  if (d.exitCode === 0 && d.ended === 'exit') return d.stdout;
  const o = options || {};
  const e = new Error(String(o.command) + ' ' + (o.args || []).join(' ') + ' failed: ' + (d.ended === 'limit' ? 'past its limit' : 'exit code ' + d.exitCode) + (d.stderr.length ? ': ' + String(d.stderr).trim() : ''));
  e.exitCode = d.exitCode;
  e.stdout = d.stdout;
  e.stderr = d.stderr;
  throw e;
}

module.exports = { run, runSync, runAsync, output, endTree };
