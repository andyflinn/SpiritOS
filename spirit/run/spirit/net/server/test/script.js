'use strict';


const LOADER = require('../../../script.js');
const http = require('http');
const os = require('os');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = 'spirit/net/server/script.js';
const BRANCH = 'spirit/net/script.js';
const NAME = 'spirit.net';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
const HAND = new Proxy({}, { get: function (t, k) { return k === 'LIST' || k === 'JOB' ? { shape: true } : function () { return function () {}; }; } });
let M = null;
try { M = LOADER.requireScript(SUBJECT); } catch (e) { M = null; }
function handed(relay) {
  const S = globalThis.spirit;
  const was = S.IS_RELAY;
  try { S.IS_RELAY = relay; return M.verbs(HAND); } catch (e) { return null; } finally { S.IS_RELAY = was; }
}
async function ask(call, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null };
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: parsed(await r.text()) };
  } catch (e) { return { status: 0, body: null }; }
}
const thisMachine = function (r) { return !!r && r.status === 403 && !!r.body && r.body.code === 'this-machine'; };

const W = { declared: [], node: null, target: null, port: 0, reached: 0 };
test.after(async function () {
  try { if (W.node) await W.node.release(); } catch (e) {  }
  try { if (W.target) W.target.close(); } catch (e) {  }
});

test.run('spirit.requireScript of its path hands back verbs, and nothing else', 0.2, function () {
  return (!!M && typeof M.verbs === 'function' && same(Object.keys(M), ['verbs'])) || false;
}, test.limit.quick);
test.run('on a node it hands an answer for each verb spirit/net/script.js declares, and for no other', 0.2, async function () {
  let branch = null;
  try { branch = await Promise.resolve(LOADER.requireScript(BRANCH)); } catch (e) { branch = null; }
  W.declared = Object.keys((branch && branch.verbs) || {}).sort();
  const got = handed(false);
  return (!!got && W.declared.length > 0 && same(Object.keys(got).sort(), W.declared)) || false;
}, test.limit.quick);
test.run('each answer it hands holds its handler, a function, and no request or reply of its own: those are its <verb>.json\'s', 0.2, function () {
  const got = handed(false) || {};
  const verbs = Object.keys(got);
  return (verbs.length > 0 && verbs.every(function (v) { return !!got[v] && typeof got[v].handler === 'function' && !('request' in got[v]) && !('reply' in got[v]); })) || false;
}, test.limit.quick);
test.run('on a relay it hands the same answers as on a node', 0.2, function () {
  const got = handed(true);
  const node = Object.keys(handed(false) || {}).sort();
  return (!!got && node.length > 0 && same(Object.keys(got).sort(), node)) || false;
}, test.limit.quick);

test.run('a scratch node comes up, and a server of the test\'s own on this machine', 0.2, async function () {
  W.node = await providedNode();
  W.target = http.createServer(function (q, s) { W.reached += 1; s.end('reached'); });
  await new Promise(function (r) { W.target.listen(0, '0.0.0.0', r); });
  W.port = W.target.address().port;
  return (!!W.node && W.node.up && W.port > 0) || false;
}, test.limit.long, { why: 'it starts a scratch node and a server' });
test.run('fetch of a loopback address is refused 403 this-machine, and nothing is sent', 0.8, async function () {
  const before = W.reached;
  const r = await ask(NAME + '.fetch', { url: 'http://127.0.0.1:' + W.port + '/' });
  return (thisMachine(r) && W.reached === before) || false;
}, test.limit.quick);
test.run('fetch of localhost is refused 403 this-machine, and nothing is sent', 0.8, async function () {
  const before = W.reached;
  const r = await ask(NAME + '.fetch', { url: 'http://localhost:' + W.port + '/' });
  return (thisMachine(r) && W.reached === before) || false;
}, test.limit.quick);
test.run('fetch of 0.0.0.0 and of :: is refused 403 this-machine, and nothing is sent', 0.8, async function () {
  const before = W.reached;
  const a = await ask(NAME + '.fetch', { url: 'http://0.0.0.0:' + W.port + '/' });
  const b = await ask(NAME + '.fetch', { url: 'http://[::]:' + W.port + '/' });
  return (thisMachine(a) && thisMachine(b) && W.reached === before) || false;
}, test.limit.quick);
test.run('fetch of one of this machine\'s own interface addresses is refused 403 this-machine, and nothing is sent', 0.8, async function () {
  const own = [];
  Object.values(os.networkInterfaces()).forEach(function (list) { (list || []).forEach(function (a) { if (require('net').isIPv4(a.address) && !a.internal) own.push(a.address); }); });
  if (!own.length) return false;
  const before = W.reached;
  const r = await ask(NAME + '.fetch', { url: 'http://' + own[0] + ':' + W.port + '/' });
  return (thisMachine(r) && W.reached === before) || false;
}, test.limit.quick);
test.run('fetch with no url is refused 400', 0.2, async function () {
  const r = await ask(NAME + '.fetch', {});
  return (r.status === 400 && !!r.body && !!r.body.error) || false;
}, test.limit.quick);
test.run('fetch of a url that is neither http nor https is refused 400', 0.2, async function () {
  const r = await ask(NAME + '.fetch', { url: 'ftp://zz.example/' });
  return (r.status === 400 && !!r.body && !!r.body.error) || false;
}, test.limit.quick);
