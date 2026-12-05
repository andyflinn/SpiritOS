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
  store().providers.add({ id: 'P1', icon: 'a', label: 'a', url: 'http://127.0.0.1:' + W.server.address().port + '/v1/', plugin: '', secrets: JSON.stringify({ key: KEY }), unusable: 0 });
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
