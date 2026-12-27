'use strict';


const LOADER = spirit;
const http = require('http');
const path = require('path');
const { EventEmitter } = require('events');
const RUN = spirit.runRoot;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { createEvents } = LOADER.requireScript('spirit/eventEngine/script.js');

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function until(fn, ms) { for (let i = 0; i < ms / 20; i++) { if (fn()) return true; await sleep(20); } return !!fn(); }

const BEAT_MS = 100;
const timers = new Set();
const realSet = global.setInterval;
const realClear = global.clearInterval;
global.setInterval = function () { const t = realSet.apply(this, arguments); timers.add(t); return t; };
global.clearInterval = function (t) { timers.delete(t); return realClear.call(this, t); };

function source() {
  const subs = new Set();
  return { subs: subs, subscribe: function (fn) { subs.add(fn); return function () { subs.delete(fn); }; } };
}
function world() {
  const jobs = { events: new EventEmitter(), listJobs: function () { return []; }, fsTreeCommands: function () { return []; } };
  const relayEvents = source(); const renames = source(); const taken = source(); const witnessed = source();
  const arrivals = { subscribe: taken.subscribe, witness: witnessed.subscribe };
  const pageStreams = new Set();
  const events = createEvents({ beatMs: BEAT_MS, jobs: jobs, relayEvents: relayEvents, arrivals: arrivals, renames: renames, pageStreams: pageStreams,
    readJsonBody: function () { return Promise.resolve({}); }, bodyRefused: function () {} });
  const server = http.createServer(function (req, res) {
    req.resume();
    req.on('end', function () { setTimeout(function () { events.handleSubscribe(req, res); }, 10); });
  });
  const held = function () {
    return { timers: timers.size, jobUpdated: jobs.events.listenerCount('job-updated'), jobDeleted: jobs.events.listenerCount('job-deleted'),
      relay: relayEvents.subs.size, renames: renames.subs.size, packets: taken.subs.size + witnessed.subs.size, pageStreams: pageStreams.size };
  };
  return { jobs: jobs, server: server, held: held };
}
function open(port, headers) {
  return new Promise(function (resolve, reject) {
    const heard = [];
    const req = http.request({ port: port, host: '127.0.0.1', method: 'POST', path: '/', headers: headers || {} }, function (res) {
      res.on('data', function (c) { heard.push(String(c)); });
      res.on('error', function () {  });
      resolve({ heard: heard, req: req, res: res });
    });
    req.on('error', reject);
    req.end(JSON.stringify({ call: 'spirit.subscribe', args: {} }));
  }).then(function (s) { s.req.on('error', function () {}); return s; });
}
const nothingHeld = { timers: 0, jobUpdated: 0, jobDeleted: 0, relay: 0, renames: 0, packets: 0, pageStreams: 0 };
const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

const W = {};
test.after(function () {
  if (W.w) { W.w.server.closeAllConnections(); W.w.server.close(); }
  global.setInterval = realSet;
  global.clearInterval = realClear;
});

test.run('a server with spirit.subscribe on it listens', 0.2, async function () {
  const w = world();
  await new Promise(function (r) { w.server.listen(0, '127.0.0.1', r); });
  W.w = w;
  W.port = w.server.address().port;
  return !!W.port || false;
});

test.run('a quiet stream hears a beat each beat interval, the engine set to 100 ms: each of four beats comes 0.9 to 1.1 intervals after the write before it', 0.8, async function () {
  if (!W.port) return false;
  const times = [];
  const s = await new Promise(function (resolve, reject) {
    const req = http.request({ port: W.port, host: '127.0.0.1', method: 'POST', path: '/' }, function (res) {
      res.on('data', function (c) { times.push({ at: Date.now(), beat: String(c) === ':\n\n' }); });
      res.on('error', function () {  });
      resolve({ req: req, res: res });
    });
    req.on('error', reject);
    req.end(JSON.stringify({ call: 'spirit.subscribe', args: {} }));
  });
  s.req.on('error', function () {});
  await until(function () { return times.filter(function (x) { return x.beat; }).length >= 5; }, BEAT_MS * 8);
  s.req.destroy();
  const gaps = [];
  for (let i = 1; i < times.length; i++) if (times[i].beat) gaps.push(times[i].at - times[i - 1].at);
  return (gaps.length >= 4 && gaps.every(function (g) { return g >= BEAT_MS * 0.9 && g <= BEAT_MS * 1.1; })) || false;
}, { why: 'it listens to the stream for four beats' });
test.run('with one stream open, there is one heartbeat and one listener on the jobs', 0.2, async function () {
  if (!W.port) return false;
  const w = W.w;
  W.live = await open(W.port);
  await until(function () { return w.held().timers === 1; }, 2000);
  const openHeld = w.held();
  return openHeld.timers === 1 && openHeld.jobUpdated === 1 && openHeld.pageStreams === 1 ? true
    : false;
});
test.run('the open stream hears a job change', 0.2, async function () {
  if (!W.live) return false;
  W.w.jobs.events.emit('job-updated', { id: 'one' });
  const heardIt = await until(function () { return W.live.heard.join('').indexOf('"id":"one"') !== -1; }, 2000);
  return heardIt || false;
});

test.run('once its client closes the stream, no heartbeat is left, and no listener on any source', 0.2, async function () {
  if (!W.live) return false;
  W.live.req.destroy();
  const gone = await until(function () { return same(W.w.held(), nothingHeld); }, 3000);
  return gone || false;
});

test.run('a server\'s stream, while open, witnesses the packets', 0.2, async function () {
  if (!W.port) return false;
  W.reader = await open(W.port, { 'x-spirit-reader': 'server' });
  await until(function () { return W.w.held().packets === 1; }, 2000);
  return W.w.held().packets === 1 || false;
});
test.run('once a server\'s stream is closed, nothing is left', 0.2, async function () {
  if (!W.reader) return false;
  W.reader.res.destroy();
  const readerGone = await until(function () { return same(W.w.held(), nothingHeld); }, 3000);
  return readerGone || false;
});

test.run('after twenty streams are opened and closed, no heartbeat and no listener is left', 0.2, async function () {
  if (!W.port) return false;
  for (let i = 0; i < 20; i++) { const s = await open(W.port, { 'x-spirit-reader': 'server' }); s.req.destroy(); }
  const flat = await until(function () { return same(W.w.held(), nothingHeld); }, 5000);
  return flat || false;
});

test.run('when one of two streams closes, the other keeps its heartbeat and goes on hearing', 0.2, async function () {
  if (!W.port) return false;
  const w = W.w;
  const a = await open(W.port); const b = await open(W.port);
  await until(function () { return w.held().timers === 2; }, 2000);
  a.req.destroy();
  await until(function () { return w.held().timers === 1; }, 3000);
  w.jobs.events.emit('job-updated', { id: 'two' });
  const bHeard = await until(function () { return b.heard.join('').indexOf('"id":"two"') !== -1; }, 2000);
  const held = w.held();
  b.req.destroy();
  return held.timers === 1 && bHeard ? true : false;
});

