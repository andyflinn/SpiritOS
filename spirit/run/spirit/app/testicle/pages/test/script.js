'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const http = require('http');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/pages/script.js';
const PAGE = 'spirit/app/testicle/pages/mount.html';
const LAB = 'spirit/app/testicle/lab/script.js';
const HEAD = 'spirit/testicle/headLessChrome/script.js';
const FILES = 'spirit/fs/fileSystem/script.js';

let P = null;
try { P = LOADER.requireScript(SUBJECT); } catch (e) { P = null; }
let M = null;
try { M = LOADER.requireScript(LAB); } catch (e) { M = null; }
let H = null;
try { H = LOADER.requireScript(HEAD); } catch (e) { H = null; }
const MODULE = 'spirit/element/panel/script';
const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
const drain = async function () { if (!M) return; for (const s of M.slots()) if (s.state === 'held') await M.give({ id: s.id }); };
const get = function (url) {
  return new Promise(function (resolve) {
    http.get(url, function (res) {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', function (d) { body += d; });
      res.on('end', function () { resolve({ status: res.statusCode, type: String(res.headers['content-type'] || ''), body: body }); });
    }).on('error', function () { resolve({ status: 0, type: '', body: '' }); });
  });
};
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } };

test.run('spirit/app/testicle/pages/script.js exists and loads, handing out url and nothing of the old route', 0.2, function () {
  return (!!P && typeof P.url === 'function' && Object.keys(P).length === 1) || false;
}, test.limit.quick);
test.run('url gives the address of the mount page on a node\'s own port, the module in its query', 0.6, function () {
  if (!P) return false;
  return (P.url(45500, MODULE) === 'http://127.0.0.1:45500/' + PAGE + '?module=' + MODULE) || false;
}, test.limit.quick);
test.run('url refuses, answering null, a module that climbs, is encoded, has a part outside letters, digits, underscore, dot and dash, is not under spirit/, or is empty or not a string, and a port that is not a positive whole number', 0.8, function () {
  if (!P) return false;
  const bad = ['spirit/../x/script', 'spirit/%2e%2e/script', 'spirit/a b/script', 'spirit/a?b/script', 'spirit//x', '/spirit/x/script', 'other/x/script', 'spirit', '', null, 7];
  const ports = [0, -1, 1.5, '45500', null];
  return (bad.every(function (m) { return P.url(45500, m) === null; }) && ports.every(function (p) { return P.url(p, MODULE) === null; })) || false;
}, test.limit.quick);
test.run('the mount page is a plain file in testicle\'s pages folder, and the node serves it: its fileServable is true', 0.6, function () {
  if (!fs.existsSync(path.join(RUN, PAGE))) return false;
  const files = LOADER.requireScript(FILES);
  return files.fileServable(PAGE) === true;
}, test.limit.quick);
test.run('the mount page holds a mount-box, the spirit script and the shell style, reads its module from its query, and names no module of its own', 0.6, function () {
  const c = read(PAGE);
  return (/id="mount-box"/.test(c) && /\/spirit\/script\.js/.test(c) && /\/spirit\/shell\/shell\.css/.test(c) && /location\.search|URLSearchParams/.test(c) && !/spirit\/element\//.test(c) && !/DEBUG/.test(c)) || false;
}, test.limit.quick);
test.run('the mount page accepts only a spirit path of letters, digits, dot, dash, underscore and slash: it holds the test of it', 0.6, function () {
  const c = read(PAGE);
  return (/\^spirit\\\/|\^spirit\//.test(c) && /requireScript/.test(c) && /startPage/.test(c)) || false;
}, test.limit.quick);
test.run('the route /DEBUG/ is gone: the folder spirit/DEBUG does not exist, and the core server names no DEBUG script', 0.6, function () {
  return (!fs.existsSync(path.join(RUN, 'spirit', 'DEBUG')) && !/spirit\/DEBUG|debugFirst/.test(read('spirit/server/script.js'))) || false;
}, test.limit.quick);
test.run('the module names neither spirit/DEBUG nor the /DEBUG/ route, and holds no handle, forward or hook of its own', 0.4, function () {
  const c = read(SUBJECT);
  return (c.length > 0 && !/spirit\/DEBUG|\/DEBUG\/|handle|forward|http\.request|createServer/.test(c)) || false;
}, test.limit.quick);
test.run('a held lab node serves the mount page itself, as 200 text/html, and answers /DEBUG/ with nothing', 0.9, async function () {
  if (!M || !P) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: process.pid });
    const page = await get(P.url(s.port, MODULE));
    const old = await get('http://127.0.0.1:' + s.port + '/DEBUG/' + MODULE.replace(/\/script$/, '') + '/headlessbrowser.html');
    return (page.status === 200 && /^text\/html/.test(page.type) && /mount-box/.test(page.body) && old.status !== 200) || false;
  } finally { await drain(); }
}, test.limit.slow, { why: 'a real node takes seconds to start' });

const opened = async function (wants) {
  if (!M || !P || !H) return false;
  const chrome = H.findChrome();
  if (!chrome) return false;
  try {
    const s = await M.hand({ files: {} }, { pid: process.pid });
    for (const w of wants) {
      const page = await H.providedPage(chrome);
      if (page.error) return false;
      try {
        await page.send('Page.navigate', { url: P.url(s.port, w[0]) || ('http://127.0.0.1:' + s.port + '/' + PAGE + '?module=' + w[0]) });
        const state = function () { return page.evaluate('(function () { var b = document.getElementById("mount-box"); return b && b.report ? b.report.state : ""; }())'); };
        await H.until(async function () { const v = await state(); return v === 'mounted' || v === 'failed'; }, 30000);
        if ((await state()) !== w[1]) return false;
      } finally { try { page.sock.close(); } catch (e) { } try { page.kid.kill(); } catch (e) { } }
    }
    return true;
  } finally { await drain(); }
};
test.run('a page opened on a held lab node mounts the module of its query: the box reports mounted', 0.9, function () {
  return opened([[MODULE, 'mounted']]);
}, test.limit.slow, { why: 'it starts a real node and a Chrome page' });
test.run('a page opened with a module that has no file reports failed, and so does one that climbs out of spirit/', 0.9, async function () {
  return opened([['spirit/element/zzNoSuchElement/script', 'failed'], ['spirit/../server/script', 'failed']]);
}, test.limit.slow, { why: 'it starts a real node and two Chrome pages' });
const reported = async function (files, module) {
  if (!M || !P || !H) return null;
  const chrome = H.findChrome();
  if (!chrome) return null;
  try {
    const s = await M.hand({ files: files }, { pid: process.pid });
    const page = await H.providedPage(chrome);
    if (page.error) return null;
    try {
      await page.send('Page.navigate', { url: P.url(s.port, module) });
      const look = function () { return page.evaluate('(function () { var b = document.getElementById("mount-box"); var r = b && b.report; return JSON.stringify(r ? { state: r.state, required: r.required, exposed: r.exposed, loadErrors: r.loadErrors, error: r.error } : null); }())').then(function (t) { return JSON.parse(t); }); };
      await H.until(async function () { const v = await look(); return !!v && v.state !== 'loading'; }, 30000);
      return await look();
    } finally { try { page.sock.close(); } catch (e) { } try { page.kid.kill(); } catch (e) { } }
  } finally { await drain(); }
};
test.run('the report of a mounted element says it was required and names what the script hands out, create among them, with no load error', 0.9, async function () {
  const r = await reported({}, MODULE);
  return (!!r && r.state === 'mounted' && r.required === true && Array.isArray(r.exposed) && r.exposed.indexOf('create') !== -1 && Array.isArray(r.loadErrors) && r.loadErrors.length === 0) || false;
}, test.limit.slow, { why: 'it starts a real node and a Chrome page' });
test.run('the report of a script that is no element says it was required and names what it hands out, though the mount failed', 0.9, async function () {
  const r = await reported({ 'spirit/run/spirit/zzNoElement/script.js': "'use strict';\nmodule.exports = { zzOne: 1, zzTwo: 2 };\n" }, 'spirit/zzNoElement/script');
  return (!!r && r.state === 'failed' && r.required === true && JSON.stringify(r.exposed) === JSON.stringify(['zzOne', 'zzTwo'])) || false;
}, test.limit.slow, { why: 'it starts a real node and a Chrome page' });
test.run('the report of a script that throws while it loads holds that error among its load errors, and hands nothing out', 0.9, async function () {
  const r = await reported({ 'spirit/run/spirit/zzThrows/script.js': "'use strict';\nthrow new Error('zz load fails');\n" }, 'spirit/zzThrows/script');
  return (!!r && Array.isArray(r.loadErrors) && r.loadErrors.some(function (m) { return /zz load fails/.test(m); }) && JSON.stringify(r.exposed) === '[]') || false;
}, test.limit.slow, { why: 'it starts a real node and a Chrome page' });
