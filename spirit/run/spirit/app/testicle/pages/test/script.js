'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const http = require('http');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/pages/script.js';

let P = null;
const MODULE = 'spirit/element/workBench/script';
const req = function (method, url, extra) { return Object.assign({ method: method, url: url, headers: {}, remoteAddress: '127.0.0.1', body: '' }, extra || {}); };
const slots = function (port) {
  return [
    { id: 'lab1', state: 'held', holder: '1', port: port, folder: '/tmp/lab1', since: 5 },
    { id: 'lab2', state: 'free', holder: '', port: port, folder: '/tmp/lab2', since: 0 }
  ];
};
const fakeLab = function () {
  return new Promise(function (resolve) {
    const seen = [];
    const s = http.createServer(function (q, r) {
      let b = ''; q.on('data', function (d) { b += d; });
      q.on('end', function () { seen.push({ method: q.method, url: q.url, body: b }); r.statusCode = 201; r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ echoed: b })); });
    });
    s.listen(0, '127.0.0.1', function () { resolve({ server: s, port: s.address().port, seen: seen }); });
  });
};

test.run('spirit/app/testicle/pages/script.js exists and loads, handing out address, mountPage and handle', 0.2, function () {
  try { P = LOADER.requireScript(SUBJECT); } catch (e) { P = null; }
  return (!!P && ['address', 'mountPage', 'handle'].every(function (k) { return typeof P[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('address reads /page/<module>/mount.html as that module, and refuses a path that climbs, is encoded, or has a part outside letters, digits, underscore, dot and dash', 0.6, function () {
  if (!P) return false;
  const a = P.address('/page/' + MODULE + '/mount.html');
  return (!!a && a.module === MODULE && P.address('/page/spirit/../x/mount.html') === null && P.address('/page/spirit/%2e%2e/x/mount.html') === null &&
    P.address('/page/spirit/a b/mount.html') === null && P.address('/page/mount.html') === null && P.address('/DEBUG/' + MODULE + '/headLessBrowser.html') === null && P.address('/spirit/script.js') === null) || false;
}, test.limit.quick);
test.run('mountPage is the bare page of a module: a mount-box, the spirit script, the shell style, and the module file mounted once, as the old /DEBUG/ page was', 0.6, function () {
  if (!P) return false;
  const h = P.mountPage(MODULE);
  return (typeof h === 'string' && /^<!doctype html>/i.test(h) && h.indexOf('id="mount-box"') !== -1 && h.indexOf('<script src="/spirit/script.js">') !== -1 && h.indexOf('/spirit/shell/shell.css') !== -1 &&
    h.split(JSON.stringify(MODULE + '.js')).length === 2 && h.indexOf('spirit.startPage()') !== -1 && h.indexOf('.create(box)') !== -1) || false;
}, test.limit.quick);
test.run('handle answers the mount page of a module as 200 text/html, and a page address with no module file as 404', 0.6, async function () {
  if (!P) return false;
  const ok = await P.handle(req('GET', '/page/' + MODULE + '/mount.html'), []);
  const none = await P.handle(req('GET', '/page/spirit/element/zzNowhere/mount.html'), []);
  return (ok.status === 200 && /^text\/html/.test(ok.type) && ok.body.indexOf('id="mount-box"') !== -1 && none.status === 404) || false;
}, test.limit.quick);
test.run('handle forwards /lab/<slot>/spirit to the held slot\'s node: method, path and body as sent, status and body as answered', 0.8, async function () {
  if (!P) return false;
  const lab = await fakeLab();
  try {
    const r = await P.handle(req('POST', '/lab/lab1/spirit', { body: '{"call":"spirit.branch","args":{}}' }), slots(lab.port));
    return (r.status === 201 && JSON.parse(r.body).echoed === '{"call":"spirit.branch","args":{}}' && lab.seen.length === 1 && lab.seen[0].method === 'POST' && lab.seen[0].url === '/spirit') || false;
  } finally { lab.server.close(); }
}, test.limit.quick);
test.run('handle forwards nothing to a slot that is free, or not in the lab, and answers 404', 0.8, async function () {
  if (!P) return false;
  const lab = await fakeLab();
  try {
    const free = await P.handle(req('POST', '/lab/lab2/spirit', { body: '{}' }), slots(lab.port));
    const none = await P.handle(req('POST', '/lab/lab9/spirit', { body: '{}' }), slots(lab.port));
    return (free.status === 404 && none.status === 404 && lab.seen.length === 0) || false;
  } finally { lab.server.close(); }
}, test.limit.quick);
test.run('handle answers only this machine: a request from another address, or carrying a forwarded header, is refused 403 and forwards nothing', 0.9, async function () {
  if (!P) return false;
  const lab = await fakeLab();
  try {
    const far = await P.handle(req('POST', '/lab/lab1/spirit', { remoteAddress: '203.0.113.9', body: '{}' }), slots(lab.port));
    const fwd = await P.handle(req('POST', '/lab/lab1/spirit', { headers: { 'x-forwarded-for': '203.0.113.9' }, body: '{}' }), slots(lab.port));
    const page = await P.handle(req('GET', '/page/' + MODULE + '/mount.html', { remoteAddress: '203.0.113.9' }), []);
    return (far.status === 403 && fwd.status === 403 && page.status === 403 && lab.seen.length === 0) || false;
  } finally { lab.server.close(); }
}, test.limit.quick);
test.run('an address that is neither a page nor a lab call is not handle\'s: it answers null, so the server goes on as for any other address', 0.6, async function () {
  if (!P) return false;
  return ((await P.handle(req('GET', '/spirit/script.js'), [])) === null && (await P.handle(req('GET', '/lab/lab1'), [])) === null) || false;
}, test.limit.quick);
test.run('the module names neither spirit/DEBUG nor the /DEBUG/ route', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/spirit\/DEBUG|\/DEBUG\//.test(c)) || false;
}, test.limit.quick);
