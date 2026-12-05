'use strict';

// spirit/run/spirit/provider/proxy/test/script.js
// The tests of spirit/provider/proxy/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// THE PROXY (goal/G49.47, box v18, points 10 to 13 and 20; its wait, goal/G49.48 box point 6).

const S = require('../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const fs = require('fs');
const http = require('http');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
const nodeStore = S.requireScript('spirit/nodeStore/script.js');
const P = S.requireScript('spirit/provider/proxy/script.js');
const API = 'spirit/api/openaiChat';
const KEY = 'sk-proxy-red-0123456789';
const W = { root: '', sent: [], proxy: null, server: null, asked: [], status: 200, n: 0 };
test.after(function () { try { if (W.server) W.server.close(); } catch (e) { /* gone */ } try { fs.rmSync(W.root, { recursive: true, force: true }); } catch (e) { /* a door still closing */ } });
const of = function (id) { return W.sent.filter(function (m) { return m.id === id; }); };
const answer = function (id) { try { return JSON.parse(of(id).filter(function (m) { return m.piece !== undefined; }).map(function (m) { return m.piece; }).join('')); } catch (e) { return null; } };
async function take(verb, args) { const id = ++W.n; await W.proxy.take({ id: id, api: API, verb: verb, args: args || {} }); return id; }
const store = function () { return nodeStore.open(W.root); };

test.run('over a run root with no pairing, a call is refused api-inactive and goes nowhere', 0.2, async function () {
  W.root = tempFolder('spirit/provider/proxy/test/root');
  W.server = http.createServer(function (q, s) {
    let raw = '';
    q.on('data', function (d) { raw += d; });
    q.on('end', function () { W.asked.push({ url: q.url, method: q.method, key: q.headers.authorization, body: raw }); s.writeHead(W.status, { 'content-type': 'application/json' }); s.end('{"said":"a \\"quoted\\" ünï"}'); });
  });
  await new Promise(function (r) { W.server.listen(0, '127.0.0.1', r); });
  W.proxy = P.proxy(W.root, function (m) { W.sent.push(m); });
  const id = await take('models');
  const r = of(id)[0];
  return (!!r && !!r.refused && r.refused.code === 'api-inactive' && W.asked.length === 0) || false;
}, test.limit.quick);
test.run('a call goes to the provider row\'s url under the api\'s path, with the row\'s key', 0.2, async function () {
  store().providers.add({ id: 'P1', icon: 'a', label: 'a', url: 'http://127.0.0.1:' + W.server.address().port + '/v1/', plugin: '', secrets: JSON.stringify({ key: KEY }), unusable: 0, refuseMultipleRequests: 0 });
  store().offers.add({ id: 'O1', api: API, provider: 'P1', icon: 'a', label: 'a', default: 1, settings: '{}' });
  W.first = await take('complete', { body: { model: 'zm' } });
  const a = W.asked[0];
  return (!!a && a.url === '/v1/chat/completions' && a.method === 'POST' && a.key === 'Bearer ' + KEY && a.body === '{"model":"zm"}') || false;
}, test.limit.quick);
test.run('its pieces make the status, the provider\'s text as it came, and finished', 0.2, function () {
  const a = answer(W.first);
  return (!!a && a.status === 200 && a.body === '{"said":"a \\"quoted\\" ünï"}' && a.finished === true) || false;
}, test.limit.quick);
test.run('then done names the pairing and the provider', 0.2, function () {
  const d = of(W.first).filter(function (m) { return m.done; })[0];
  return (!!d && d.offer === 'O1' && d.provider === 'P1') || false;
}, test.limit.quick);
test.run('after the call it says what it holds in memory', 0.2, function () {
  const last = W.sent[W.sent.length - 1];
  return (!!last && last.memory > 0) || false;
}, test.limit.quick);
test.run('a failed answer comes back with its status and marks the provider unusable', 0.2, async function () {
  W.status = 500;
  const id = await take('models', { offer: 'O1' });
  const a = answer(id);
  return (!!a && a.status === 500 && !!store().providers.get('P1').unusable) || false;
}, test.limit.quick);
test.run('a good answer clears the mark', 0.2, async function () {
  W.status = 200;
  await take('models', { offer: 'O1' });
  return (!store().providers.get('P1').unusable) || false;
}, test.limit.quick);
test.run('a pairing that is not the api\'s is refused no-such-offer', 0.2, async function () {
  const n = W.asked.length;
  const id = await take('models', { offer: 'nothere' });
  const r = of(id)[0];
  return (!!r && !!r.refused && r.refused.code === 'no-such-offer' && W.asked.length === n) || false;
}, test.limit.quick);
test.run('a provider not reached is refused provider-unreachable and marked unusable', 0.2, async function () {
  await new Promise(function (r) { W.server.close(r); W.server.closeAllConnections(); });
  const id = await take('models', { offer: 'O1' });
  const r = of(id)[0];
  return (!!r && !!r.refused && r.refused.code === 'provider-unreachable' && !!store().providers.get('P1').unusable) || false;
}, test.limit.quick);
test.run('no message to the node carries the key', 0.2, function () {
  return (W.sent.length > 5 && JSON.stringify(W.sent).indexOf(KEY) === -1) || false;
}, test.limit.quick);

// ── ONE REQUEST AT A TIME (goal/G49.49, box point 13; Andy: "should it have a 1-request-in-flight-only mark and call back with an
// error if that mark/flag is set for a provider and one job is already running?") ──
// A second stand-in: it holds every request for work until the test lets it go, and answers a GET at once.
const H = { server: null, held: [], seen: 0 };
test.after(function () { try { if (H.server) { H.server.close(); H.server.closeAllConnections(); } } catch (e) { /* gone */ } });
const pause = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function waitFor(fn) { for (let i = 0; i < 100; i += 1) { if (fn()) return true; await pause(10); } return false; }
const letGo = function () { H.held.splice(0).forEach(function (s) { s.writeHead(200, { 'content-type': 'application/json' }); s.end('{}'); }); };
const busy = function (id) { return of(id).some(function (m) { return !!m.refused && m.refused.code === 'provider-busy'; }); };
const landed = function (id) { const a = answer(id); return !!a && a.status === 200 && a.finished === true; };
// A request for work sent, not waited for: { id, ended }.
function work(offer) { const id = ++W.n; return { id: id, ended: W.proxy.take({ id: id, api: API, verb: 'complete', args: { offer: offer, body: { model: 'zm' } } }) }; }
// The first held at the provider, then a second sent: both, once the second is answered or has reached the provider too.
async function two(offer, other) {
  const n = H.seen;
  const a = work(offer);
  await waitFor(function () { return H.seen === n + 1; });
  const b = work(other || offer);
  await waitFor(function () { return of(b.id).length > 0 || H.seen === n + 2; });
  return { a: a, b: b, reached: H.seen - n };
}
async function done(t) { letGo(); await Promise.all([t.a.ended, t.b.ended]); }

test.run('at a ticked provider a second request is refused provider-busy and never sent; at an unticked one both land', 0.2, async function () {
  H.server = http.createServer(function (q, s) {
    q.on('data', function () {});
    q.on('end', function () { if (q.method === 'GET') { s.writeHead(200); s.end('{}'); return; } H.seen += 1; H.held.push(s); });
  });
  await new Promise(function (r) { H.server.listen(0, '127.0.0.1', r); });
  const url = 'http://127.0.0.1:' + H.server.address().port + '/v1';
  [['PT', 1], ['PU', 0]].forEach(function (p) { store().providers.add({ id: p[0], icon: 'a', label: p[0], url: url, plugin: '', secrets: '{}', unusable: 0, refuseMultipleRequests: p[1] }); });
  [['OT', 'PT'], ['OT2', 'PT'], ['OU', 'PU']].forEach(function (o) { store().offers.add({ id: o[0], api: API, provider: o[1], icon: 'a', label: o[0], default: 0, settings: '{}' }); });
  const t = await two('OT');
  const refused = busy(t.b.id) && t.reached === 1;
  await done(t);
  const u = await two('OU');
  const both = u.reached === 2;
  await done(u);
  return (refused && landed(t.a.id) && both && landed(u.a.id) && landed(u.b.id)) || false;
}, test.limit.slow, { why: 'it waits on a stand-in provider' });
test.run('the second is refused through another pairing of the same provider too', 0.2, async function () {
  const t = await two('OT', 'OT2');
  const refused = busy(t.b.id) && t.reached === 1;
  await done(t);
  return refused || false;
}, test.limit.slow, { why: 'it waits on a stand-in provider' });
test.run('a model list passes while a request for work is there, and a second request for work does not', 0.2, async function () {
  const n = H.seen;
  const a = work('OT');
  await waitFor(function () { return H.seen === n + 1; });
  const list = await take('models', { offer: 'OT' });
  const passed = landed(list);
  const b = work('OT');
  await waitFor(function () { return of(b.id).length > 0 || H.seen === n + 2; });
  const refused = busy(b.id);
  await done({ a: a, b: b });
  return (passed && refused) || false;
}, test.limit.slow, { why: 'it waits on a stand-in provider' });
test.run('no queue: the refused one is not sent once the first has ended, and the next one lands', 0.2, async function () {
  const t = await two('OT');
  const refused = busy(t.b.id);
  await done(t);
  const n = H.seen;
  await pause(200);
  const quiet = H.seen === n && H.held.length === 0;
  const c = work('OT');
  const reached = await waitFor(function () { return H.seen === n + 1; });
  letGo();
  await c.ended;
  return (refused && quiet && reached && landed(c.id)) || false;
}, test.limit.slow, { why: 'it waits on a stand-in provider' });
test.run('a request the provider drops unanswered leaves it free for the next', 0.2, async function () {
  const n = H.seen;
  const a = work('OT');
  await waitFor(function () { return H.seen === n + 1; });
  H.held.splice(0).forEach(function (s) { s.destroy(); });
  await a.ended;
  const t = await two('OT');
  const taken = t.reached === 1 && !busy(t.a.id) && busy(t.b.id);
  await done(t);
  return (taken && landed(t.a.id)) || false;
}, test.limit.slow, { why: 'it waits on a stand-in provider' });
