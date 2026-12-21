'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const LOADER = spirit;
const fs = require('fs');
const http = require('http');
const net = require('net');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/job/headlessbrowser/script.js';
const APP = path.resolve(spirit.runRoot, 'spirit/app/testicle/job/headlessbrowser');
const WHY = { why: 'it starts and ends a real browser' };
const RUN = spirit.runRoot;
delete process.env.SPIRIT_CHROME_PORT;

let B = null;
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const alive = function (pid) { try { process.kill(pid, 0); return true; } catch (e) { return false; } };
const listening = function (port) {
  return new Promise(function (resolve) {
    const s = net.connect({ port: Number(port), host: '127.0.0.1' });
    s.once('connect', function () { s.destroy(); resolve(true); });
    s.once('error', function () { resolve(false); });
  });
};
const answers = function (port) { return fetch('http://127.0.0.1:' + port + '/json/version').then(function (r) { return r.status === 200; }, function () { return false; }); };
const serve = function () {
  return new Promise(function (resolve) {
    const s = http.createServer(function (q, r) { r.setHeader('content-type', 'text/html'); r.end('<html><body>ok</body></html>'); });
    s.listen(0, '127.0.0.1', function () { resolve(s); });
  });
};
const evaluate = async function (page, expression) { const r = await page.send('Runtime.evaluate', { expression: expression, returnByValue: true }); return r && r.result ? r.result.value : undefined; };
const open = async function (url) {
  const page = await B.newPage();
  await page.send('Page.navigate', { url: url });
  for (let i = 0; i < 100 && (await evaluate(page, 'document.readyState')) !== 'complete'; i++) await sleep(50);
  return page;
};

test.run('spirit/app/testicle/job/headlessbrowser/script.js exists and loads, handing out ensure, newPage, isUp and stop', 0.2, function () {
  try { B = LOADER.requireScript(SUBJECT); } catch (e) { B = null; }
  return (!!B && ['ensure', 'newPage', 'isUp', 'stop'].every(function (k) { return typeof B[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('the job is intrinsic and internal: its manifest says intrinsic, and it serves no node verb', 0.4, function () {
  let m = null; try { m = JSON.parse(fs.readFileSync(path.join(APP, 'manifest.json'), 'utf8')); } catch (e) { return false; }
  const verbFiles = fs.readdirSync(APP).filter(function (f) { return /\.json$/.test(f) && f !== 'manifest.json'; });
  return (m.intrinsic === true && !verbFiles.length && !!B && !('verbs' in B)) || false;
}, test.limit.quick);
test.run('no browser is started until the first page is asked for: isUp is false after loading the job', 0.4, function () {
  if (!B) return false;
  return B.isUp() === false || false;
}, test.limit.quick);
test.run('ensure starts the one browser lazily and answers its debugging port and pid; the port answers the DevTools version', 0.8, async function () {
  if (!B) return false;
  try {
    const b = await B.ensure();
    return (B.isUp() === true && Number(b.port) > 0 && alive(b.pid) && await answers(b.port)) || false;
  } finally { await B.stop(); }
}, test.limit.slow, WHY);
test.run('ensure asked twice at once, and again later, answers the one browser: the same port, one process', 0.8, async function () {
  if (!B) return false;
  try {
    const both = await Promise.all([B.ensure(), B.ensure()]);
    const later = await B.ensure();
    return (both[0].port === both[1].port && both[0].pid === both[1].pid && later.port === both[0].port && later.pid === both[0].pid) || false;
  } finally { await B.stop(); }
}, test.limit.slow, WHY);
test.run('newPage answers a fresh page of that browser that takes a DevTools command', 0.8, async function () {
  if (!B) return false;
  try {
    const page = await B.newPage();
    const two = await evaluate(page, '1 + 1');
    await page.close();
    return two === 2 || false;
  } finally { await B.stop(); }
}, test.limit.slow, WHY);
test.run('each page is a context of its own: what one page stores for an origin, another page of the same origin does not see', 0.9, async function () {
  if (!B) return false;
  const s = await serve();
  try {
    const url = 'http://127.0.0.1:' + s.address().port + '/';
    const a = await open(url);
    await evaluate(a, "localStorage.setItem('k', 'one'); document.cookie = 'c=1'; 'set'");
    const b = await open(url);
    const seen = await evaluate(b, "String(localStorage.getItem('k')) + '|' + document.cookie");
    const same = await evaluate(a, "String(localStorage.getItem('k'))");
    await a.close(); await b.close();
    return (seen === 'null|' && same === 'one') || false;
  } finally { s.close(); await B.stop(); }
}, test.limit.slow, WHY);
test.run('close of a page ends its context: the browser stays up with the other pages', 0.8, async function () {
  if (!B) return false;
  try {
    const a = await B.newPage();
    const b = await B.newPage();
    await a.close();
    const still = await evaluate(b, '2 + 2');
    return (still === 4 && B.isUp() === true) || false;
  } finally { await B.stop(); }
}, test.limit.slow, WHY);
test.run('a page left for another lets go of its stream: eight pages in a row each get theirs, and only the last one stays open', 0.9, async function () {
  if (!B) return false;
  const until = LOADER.requireScript('spirit/testicle/headLessChrome/script.js').until;
  const held = new Set();
  const asked = [];
  const s = http.createServer(function (q, r) {
    if (q.url.indexOf('/stream') !== 0) { r.setHeader('content-type', 'text/html'); r.end('<html><body><script>fetch("/stream" + location.search, { method: "POST" });</script></body></html>'); return; }
    asked.push(q.url);
    held.add(r);
    r.on('close', function () { held.delete(r); });
    r.write('event: snapshot\n\n');
  });
  await new Promise(function (r) { s.listen(0, '127.0.0.1', r); });
  try {
    const page = await B.newPage();
    for (let i = 0; i < 8; i++) {
      await page.send('Page.navigate', { url: 'http://127.0.0.1:' + s.address().port + '/?n=' + i });
      if (!(await until(function () { return asked.indexOf('/stream?n=' + i) !== -1 && held.size === 1; }, 1500))) return false;
    }
    return true;
  } finally { await B.stop(); s.closeAllConnections(); s.close(); }
}, test.limit.slow, WHY);
test.run('after the browser dies, the next ensure starts a new one on a new port', 0.9, async function () {
  if (!B) return false;
  try {
    const first = await B.ensure();
    process.kill(first.pid, 'SIGKILL');
    for (let i = 0; i < 60 && alive(first.pid); i++) await sleep(50);
    for (let i = 0; i < 60 && B.isUp() !== false; i++) await sleep(50);
    const down = B.isUp() === false;
    const second = await B.ensure();
    return (down && second.pid !== first.pid && await answers(second.port)) || false;
  } finally { await B.stop(); }
}, test.limit.slow, WHY);
test.run('stop ends the browser and its processes: the port no longer answers and isUp is false', 0.8, async function () {
  if (!B) return false;
  const b = await B.ensure();
  await B.stop();
  for (let i = 0; i < 60 && (alive(b.pid) || await listening(b.port)); i++) await sleep(50);
  return (B.isUp() === false && !alive(b.pid) && !(await listening(b.port))) || false;
}, test.limit.slow, WHY);
test.run('with a Chrome handed in SPIRIT_CHROME_PORT, ensure answers that port and starts no browser of its own, and stop leaves the handed one up', 0.9, async function () {
  if (!B) return false;
  const { spawn, execFileSync } = require('child_process');
  const holder = spawn(process.execPath, ['-e', 'const B = require(' + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ').requireScript(' + JSON.stringify(SUBJECT) + '); B.ensure().then(function (b) { console.log("port " + b.port); }); process.stdin.on("data", function () { B.stop().then(function () { process.exit(0); }); });'], { cwd: RUN, stdio: ['pipe', 'pipe', 'ignore'] });
  let out = '';
  holder.stdout.on('data', function (d) { out += String(d); });
  const chromesOf = function (pid) { try { return jobRun.output({ command: 'pgrep', args: ['-P', String(pid), '-f', '--headless'] }).trim().split('\n').filter(Boolean); } catch (e) { return []; } };
  try {
    for (let i = 0; i < 600 && !/port \d+/.test(out); i++) await sleep(50);
    const handed = (/port (\d+)/.exec(out) || [])[1];
    if (!handed) return false;
    process.env.SPIRIT_CHROME_PORT = handed;
    const b = await B.ensure();
    const own = chromesOf(process.pid);
    await B.stop();
    return (String(b.port) === handed && own.length === 0 && await answers(handed)) || false;
  } finally {
    delete process.env.SPIRIT_CHROME_PORT;
    await B.stop();
    try { holder.stdin.write('stop\n'); } catch (e) { }
    for (let i = 0; i < 200 && holder.exitCode === null; i++) await sleep(50);
    if (holder.exitCode === null) holder.kill('SIGKILL');
  }
}, test.limit.slow, WHY);
