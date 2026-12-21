'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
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
  const kid = jobRun.run({ command: 'powershell', args: ['-NoProfile', '-NonInteractive', '-Command', '-'] });
  const s = { kid: kid, heard: '', end: '', answer: null };
  const over = function () { if (shell === s) shell = null; if (s.answer) s.answer(null); };
  kid.onLine(function (l) {
    if (!s.end || l.trim() !== s.end || !s.answer) { s.heard += l + '\n'; return; }
    const text = s.heard;
    s.heard = '';
    s.answer(rowsOf(text));
  });
  kid.done.then(over);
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
    s.kid.write(ask(s.end));
  });
}
function askPs() {
  const said = jobRun.runSync({ command: 'ps', args: ['-A', '-o', 'pid=,ppid=,args='], limitMs: LIMIT_MS });
  if (said.exitCode !== 0) return Promise.resolve(null);
  return Promise.resolve(said.stdout.split('\n').map(function (l) { const m = /^\s*(\d+)\s+(\d+)\s?(.*)$/.exec(l); return m ? { pid: Number(m[1]), parent: Number(m[2]), made: 0, line: m[3] } : null; }).filter(Boolean));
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
  s.kid.closeInput();
}

module.exports = { list: list, close: close };
