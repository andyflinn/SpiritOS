'use strict';

// spirit/run/spirit/api/openaiChat/server/test/script.js
// The tests of spirit/api/openaiChat/server/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// THE spirit.api.openaiChat BRANCH'S NODE WORK (goal/G49.47, box v18; its models verb, goal/G49.48).

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const http = require('http');
const { scratchNode } = S.requireScript('spirit/testicle/headLessChrome/script.js');
const W = { node: null, server: null, asked: [] };
test.after(async function () { try { if (W.server) W.server.close(); } catch (e) { /* gone */ } try { if (W.node) await W.node.release(); } catch (e) { /* gone */ } });
async function call(name, args) {
  try { const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return { status: r.status, body: await r.json() }; } catch (e) { return { status: 0, body: null }; }
}
test.run('loading it hands out verbs', 0.2, function () {
  return typeof S.requireScript('spirit/api/openaiChat/server/script.js').verbs === 'function' || false;
}, test.limit.quick);
test.run('a scratch node comes up with a pairing of a stand-in provider', 0.2, async function () {
  W.server = http.createServer(function (q, s) { q.resume(); q.on('end', function () { W.asked.push(q.url); s.writeHead(200, { 'content-type': 'application/json' }); s.end('{"at":"' + q.url + '"}'); }); });
  await new Promise(function (r) { W.server.listen(0, '127.0.0.1', r); });
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  const p = await call('spirit.provider.add', { icon: '🦙', label: 'local', url: 'http://127.0.0.1:' + W.server.address().port + '/v1' });
  const o = await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: p.body.id, icon: '💬', label: 'chat', default: true });
  return !!(o.body && o.body.id) || false;
}, test.limit.slow, { why: 'a node is started' });
test.run('models reaches the provider and answers its status, text and finished', 0.2, async function () {
  const r = await call('spirit.api.openaiChat.models', {});
  return (r.status === 200 && r.body.status === 200 && r.body.body === '{"at":"/v1/models"}' && r.body.finished === true) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('complete reaches the provider the same way', 0.2, async function () {
  const r = await call('spirit.api.openaiChat.complete', { body: { messages: [] } });
  return (r.status === 200 && r.body.body === '{"at":"/v1/chat/completions"}') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('complete with no body is refused and reaches no provider', 0.2, async function () {
  const n = W.asked.length;
  const r = await call('spirit.api.openaiChat.complete', {});
  return (r.status >= 400 && r.status < 500 && W.asked.length === n) || false;
}, test.limit.quick);
