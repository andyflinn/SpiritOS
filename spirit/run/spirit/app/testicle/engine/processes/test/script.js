'use strict';
const { spawn } = require('child_process');
const SPIRIT = require('../../../../../script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const PROCESSES = SPIRIT.requireScript('spirit/app/testicle/engine/processes/script.js');

const rowOf = function (rows, pid) { return (rows || []).filter(function (r) { return r.pid === pid; })[0] || null; };
const kids = [];
test.after(function () { kids.forEach(function (k) { k.kill(); }); PROCESSES.close(); });

test.run('the list holds this very process, with its parent and its command line, and on Windows the moment it was made', 0.8, async function () {
  const me = rowOf(await PROCESSES.list(), process.pid);
  const born = Date.now() - process.uptime() * 1000;
  return (!!me && me.parent === process.ppid && me.line.indexOf('processes') !== -1 && (process.platform !== 'win32' || Math.abs(me.made - born) < 3000)) || false;
}, test.limit.slow, { why: 'it lists every process of the machine' });

test.run('a process whose command line holds a line break is one row, and a process started since the last list is in the next', 0.6, async function () {
  const kid = spawn(process.execPath, ['-e', 'setTimeout(function () {}, 60000);\n// second line'], { stdio: 'ignore', windowsHide: true });
  kids.push(kid);
  const rows = await PROCESSES.list();
  const mine = (rows || []).filter(function (r) { return r.pid === kid.pid; });
  return (mine.length === 1 && mine[0].parent === process.pid && (process.platform !== 'win32' || /second line/.test(mine[0].line))) || false;
}, test.limit.slow, { why: 'it starts a process and lists every process of the machine' });

test.run('three lists asked at once are each answered whole', 0.6, async function () {
  const all = await Promise.all([PROCESSES.list(), PROCESSES.list(), PROCESSES.list()]);
  return all.every(function (rows) { return !!rowOf(rows, process.pid) && !!rowOf(rows, process.ppid); }) || false;
}, test.limit.slow, { why: 'it lists every process of the machine three times' });

test.run('closed, the next list is answered all the same', 0.6, async function () {
  PROCESSES.close();
  return !!rowOf(await PROCESSES.list(), process.pid);
}, test.limit.slow, { why: 'it lists every process of the machine' });

test.run('the process that asks goes on working while a list is made: no pause of its own as long as 500 ms', 0.8, async function () {
  let worst = 0, at = Date.now();
  const beat = setInterval(function () { const now = Date.now(); worst = Math.max(worst, now - at); at = now; }, 10);
  PROCESSES.close();
  const rows = await PROCESSES.list();
  clearInterval(beat);
  return (!!rowOf(rows, process.pid) && worst < 500) || false;
}, test.limit.slow, { why: 'it lists every process of the machine' });
