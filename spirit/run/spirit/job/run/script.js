'use strict';
const cp = require('child_process');

function endTree(pid) {
  if (process.platform === 'win32') { try { cp.execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 30000 }); } catch (e) { } return; }
  let rows = [];
  try { rows = cp.execFileSync('ps', ['-A', '-o', 'pid=,ppid='], { encoding: 'utf8', timeout: 30000 }).split('\n').map(function (l) { return /^\s*(\d+)\s+(\d+)/.exec(l); }).filter(Boolean); } catch (e) { rows = []; }
  (function down(p) { rows.filter(function (m) { return Number(m[2]) === p; }).forEach(function (m) { down(Number(m[1])); try { process.kill(Number(m[1]), 'SIGKILL'); } catch (e) { } }); }(pid));
  try { process.kill(pid, 'SIGKILL'); } catch (e) { }
}

function run(options) {
  const o = options || {};
  const began = Date.now();
  const lines = [];
  const messages = [];
  const lineFns = [];
  const messageFns = [];
  let ended = 'exit';
  let finished = false;
  let timer = null;
  let resolveDone = null;
  const done = new Promise(function (r) { resolveDone = r; });
  const child = cp.spawn(o.command, o.args || [], { cwd: o.cwd, env: o.env || process.env, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe', 'ipc'] });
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
    parts.forEach(function (l) { const line = l.replace(/\r$/, ''); lines.push(line); lineFns.forEach(function (f) { f(line); }); });
  };
  child.stdout.on('data', function (d) { feed(d.toString('utf8')); });
  child.stderr.on('data', function (d) { feed(d.toString('utf8')); });
  child.on('message', function (m) { messages.push(m); messageFns.forEach(function (f) { f(m); }); });
  child.on('error', function () { finish(-1); });
  child.on('close', function (code) {
    if (pending) { const rest = pending; pending = ''; lines.push(rest); lineFns.forEach(function (f) { f(rest); }); }
    finish(code);
  });
  if (o.limitMs > 0) timer = setTimeout(function () { stop('limit'); }, o.limitMs);
  return {
    pid: child.pid,
    kill: function () { stop('cancelled'); },
    write: function (text) { try { child.stdin.write(text); } catch (e) { } },
    onLine: function (fn) { lines.forEach(fn); lineFns.push(fn); },
    onMessage: function (fn) { messages.forEach(fn); messageFns.push(fn); },
    send: function (message) { try { if (child.connected) child.send(message); } catch (e) { } },
    done: done
  };
}

module.exports = { run };
