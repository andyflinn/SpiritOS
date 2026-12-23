'use strict';
const LOADER = spirit;
const fs = require('fs');
const http = require('http');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/job/headlessbrowser/script.js';
const APP = path.resolve(spirit.runRoot, 'spirit/app/testicle/job/headlessbrowser');
const WHY = { why: 'it opens pages in the provided browser' };
const HANDED = process.env.SPIRIT_CHROME_PORT || '';

let B = null;
const until = LOADER.requireScript('spirit/testicle/headLessChrome/script.js').until;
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
  await until(async function () { return (await evaluate(page, 'document.readyState')) === 'complete'; }, 5000);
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
test.run('with a Chrome handed in SPIRIT_CHROME_PORT, ensure answers that port and starts no browser of its own, and stop leaves the handed one up', 0.9, async function () {
  if (!B || !HANDED) return false;
  const b = await B.ensure();
  await B.stop();
  return (String(b.port) === HANDED && b.pid === 0 && await answers(HANDED)) || false;
}, test.limit.quick);
