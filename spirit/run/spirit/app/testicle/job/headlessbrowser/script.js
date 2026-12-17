'use strict';
const spirit = require('../../../../script.js');
const fs = require('fs');
const crypto = require('crypto');

const JOB = spirit.requireScript('spirit/job/run/script.js');
const tempFolder = spirit.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/app/testicle/job/headlessbrowser/profile';
const UP_MS = 60000;
const CALL_MS = 30000;

let browser = null;
let starting = null;

function chromePath() { return spirit.requireScript('spirit/testicle/headLessChrome/script.js').findChrome(); }

function socketOf(url) {
  return new Promise(function (resolve, reject) {
    const sock = new WebSocket(url);
    let next = 0;
    const waiting = Object.create(null);
    sock.addEventListener('message', function (m) {
      let r = null;
      try { r = JSON.parse(String(m.data)); } catch (e) { return; }
      const w = r && waiting[r.id];
      if (!w) return;
      delete waiting[r.id];
      clearTimeout(w.timer);
      if (r.error) w.reject(new Error(String(r.error.message || 'DevTools error'))); else w.resolve(r.result);
    });
    sock.addEventListener('close', function () { Object.keys(waiting).forEach(function (id) { const w = waiting[id]; delete waiting[id]; clearTimeout(w.timer); w.reject(new Error('the browser closed the connection')); }); });
    sock.addEventListener('error', function () { reject(new Error('no DevTools connection to ' + url)); });
    sock.addEventListener('open', function () {
      resolve({
        send: function (method, params) {
          return new Promise(function (res, rej) {
            next += 1;
            const id = next;
            waiting[id] = { resolve: res, reject: rej, timer: setTimeout(function () { delete waiting[id]; rej(new Error(method + ' did not answer')); }, CALL_MS) };
            sock.send(JSON.stringify({ id: id, method: method, params: params || {} }));
          });
        },
        close: function () { try { sock.close(); } catch (e) { } },
      });
    });
  });
}

async function start() {
  const chrome = chromePath();
  if (!chrome) throw new Error('no Chrome on this machine');
  const profile = tempFolder.path(ROUTE + '/chrome-' + crypto.randomBytes(6).toString('hex'));
  fs.mkdirSync(profile, { recursive: true });
  const h = JOB.run({ job: 'spirit.app.testicle.job.headlessbrowser', command: chrome, args: ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--disable-features=BackForwardCache', '--disable-breakpad', '--disable-crash-reporter', '--window-size=1280,800', 'about:blank'], watch: { remove: [profile] } });
  const b = { handle: h, profile: profile, ws: '', port: 0, pid: h.pid, control: null, dead: false };
  h.done.then(function () { b.dead = true; if (browser === b) browser = null; });
  h.onLine(function (l) { const m = /DevTools listening on (ws:\/\/\S+)/.exec(l); if (m && !b.ws) b.ws = m[1]; });
  const until = Date.now() + UP_MS;
  while (!b.ws && !b.dead && Date.now() < until) await new Promise(function (r) { setTimeout(r, 50); });
  if (!b.ws) { h.kill(); await h.done; fs.rmSync(profile, { recursive: true, force: true }); throw new Error('Chrome gave no debugging address'); }
  b.port = Number(new URL(b.ws).port);
  b.control = await socketOf(b.ws);
  browser = b;
  return b;
}

async function borrow(port) {
  const version = await fetch('http://127.0.0.1:' + port + '/json/version').then(function (r) { return r.json(); });
  if (!version || !version.webSocketDebuggerUrl) throw new Error('the handed Chrome on port ' + port + ' answered no version');
  const b = { handle: null, profile: '', ws: version.webSocketDebuggerUrl, port: Number(port), pid: 0, control: null, dead: false, borrowed: true };
  b.control = await socketOf(b.ws);
  browser = b;
  return b;
}

async function ensure() {
  if (browser && !browser.dead) return { port: browser.port, pid: browser.pid };
  const handed = process.env.SPIRIT_CHROME_PORT;
  if (!starting) starting = (handed ? borrow(handed) : start()).finally(function () { starting = null; });
  const b = await starting;
  return { port: b.port, pid: b.pid };
}

async function newPage() {
  await ensure();
  const b = browser;
  const ctx = (await b.control.send('Target.createBrowserContext')).browserContextId;
  const target = (await b.control.send('Target.createTarget', { url: 'about:blank', browserContextId: ctx })).targetId;
  const page = await socketOf('ws://127.0.0.1:' + b.port + '/devtools/page/' + target);
  await page.send('Page.enable');
  await page.send('Runtime.enable');
  return {
    send: page.send,
    close: async function () {
      page.close();
      try { await b.control.send('Target.disposeBrowserContext', { browserContextId: ctx }); } catch (e) { }
    },
  };
}

function isUp() { return !!browser && !browser.dead; }

async function stop() {
  const b = browser || (starting ? await starting.catch(function () { return null; }) : null);
  browser = null;
  if (!b) return;
  try { b.control.close(); } catch (e) { }
  if (b.borrowed) return;
  b.handle.kill();
  await b.handle.done;
  fs.rmSync(b.profile, { recursive: true, force: true });
}

module.exports = { ensure, newPage, isUp, stop, ROUTE };
