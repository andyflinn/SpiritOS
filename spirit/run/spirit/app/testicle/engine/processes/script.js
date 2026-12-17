'use strict';
require('../../../../script.js');
const { spawn, execFile } = require('child_process');
const { randomUUID } = require('crypto');

const LIMIT_MS = 30000;
const ask = function (end) { return 'foreach ($p in ([wmisearcher]"select ProcessId,ParentProcessId,CreationDate,CommandLine from Win32_Process").Get()) { [Console]::WriteLine("" + $p["ProcessId"] + " " + $p["ParentProcessId"] + " " + $(if ($p["CreationDate"]) { ([DateTimeOffset][Management.ManagementDateTimeConverter]::ToDateTime($p["CreationDate"])).ToUnixTimeMilliseconds() } else { 0 }) + " " + ("" + $p["CommandLine"]).Replace("`r", " ").Replace("`n", " ")) }; [Console]::WriteLine("' + end + '")\n'; };

function rowsOf(text) {
  return text.split(/\r?\n/).map(function (l) {
    const m = /^(\d+) (\d+) (\d+) ?(.*)$/.exec(l);
    return m ? { pid: Number(m[1]), parent: Number(m[2]), made: Number(m[3]), line: m[4] } : null;
  }).filter(Boolean);
}

let shell = null;
let last = Promise.resolve();

function opened() {
  if (shell) return shell;
  const kid = spawn('powershell', ['-NoProfile', '-NonInteractive', '-Command', '-'], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
  const s = { kid: kid, heard: '', end: '', answer: null };
  const over = function () { if (shell === s) shell = null; if (s.answer) s.answer(null); };
  kid.stdout.setEncoding('utf8');
  kid.stdout.on('data', function (d) {
    s.heard += d;
    const at = s.end ? s.heard.indexOf('\n' + s.end) : -1;
    if (at === -1 || !s.answer) return;
    const text = s.heard.slice(0, at);
    s.heard = '';
    s.answer(rowsOf(text));
  });
  kid.stdin.on('error', over);
  kid.on('error', over);
  kid.on('exit', over);
  shell = s;
  return s;
}
function askShell() {
  return new Promise(function (resolve) {
    const s = opened();
    const late = setTimeout(function () { if (shell === s) shell = null; s.kid.kill(); s.answer(null); }, LIMIT_MS);
    s.answer = function (rows) { s.answer = null; clearTimeout(late); resolve(rows); };
    s.heard = '';
    s.end = 'end-' + randomUUID();
    s.kid.stdin.write(ask(s.end));
  });
}
function askPs() {
  return new Promise(function (resolve) {
    execFile('ps', ['-A', '-o', 'pid=,ppid=,args='], { timeout: LIMIT_MS, maxBuffer: 1 << 24 }, function (err, out) {
      if (err) { resolve(null); return; }
      resolve(String(out).split('\n').map(function (l) { const m = /^\s*(\d+)\s+(\d+)\s?(.*)$/.exec(l); return m ? { pid: Number(m[1]), parent: Number(m[2]), made: 0, line: m[3] } : null; }).filter(Boolean));
    });
  });
}
function list() {
  const mine = last.then(process.platform === 'win32' ? askShell : askPs).then(null, function () { return null; });
  last = mine;
  return mine;
}
function close() {
  const s = shell;
  if (!s) return;
  shell = null;
  try { s.kid.stdin.end(); } catch (e) { s.kid.kill(); }
}

module.exports = { list: list, close: close };
