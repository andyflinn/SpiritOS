'use strict';

// spirit/run/spirit/api/openaiChat/test/script.js
// The tests of the chat completion api, spirit.api.openaiChat, and of no other module (spec: ./script.md; goal/G49.47). Each
// one asks a scratch node at its one door.

const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const API = 'spirit/api/openaiChat';
const BRANCH = 'spirit.api.openaiChat';
const W = { node: null, provider: '', offer: '', before: null };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) { /* gone */ } });

const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
async function call(name, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null, text: '' };
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, body: parsed(text), text: text };
  } catch (e) { return { status: 0, body: null, text: '' }; }
}
const ok = function (r) { return r.status === 200 && !!r.body && r.body.ok !== false; };
const idOf = function (r) { return ok(r) && typeof r.body.id === 'string' ? r.body.id : ''; };
// Whether the branch list names it, null when the list was not answered.
async function listed() {
  const r = await call('spirit.branch', {});
  return ok(r) && Array.isArray(r.body.branches) && r.body.branches.length > 0 ? r.body.branches.indexOf(BRANCH) !== -1 : null;
}

test.run('a scratch node comes up', 0.2, async function () {
  W.node = await scratchNode();
  W.before = await listed();
  return (!!W.node && W.node.up === true && W.before !== null) || false;
}, test.limit.slow, { why: 'a node is started' });

test.run('with a default pairing, the api is in the branch list, and without one it was not', 0.2, async function () {
  W.provider = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'local', url: 'http://127.0.0.1:8888/v1' }));
  W.offer = idOf(await call('spirit.provider.offer.add', { api: API, provider: W.provider, icon: '💬', label: 'chat', default: true, settings: { model: 'red-model', priceIn: 0, priceOut: 0 } }));
  const after = await listed();
  return (W.offer !== '' && W.before === false && after === true) || false;
}, test.limit.quick);
test.run('the branch holds the verb complete', 0.2, async function () {
  const r = await call('spirit.verb', { branch: BRANCH, which: '' });
  return (ok(r) && Array.isArray(r.body.verbs) && r.body.verbs.join(',') === 'complete') || false;
}, test.limit.quick);
test.run('once its last pairing is deleted, the api leaves the branch list', 0.2, async function () {
  const d = await call('spirit.provider.offer.delete', { id: W.offer });
  const after = await listed();
  return (W.offer !== '' && ok(d) && after === false) || false;
}, test.limit.quick);
test.run('a call to an api with no pairing is refused', 0.2, async function () {
  const r = await call(BRANCH + '.complete', { body: { messages: [{ role: 'user', content: 'hello' }] } });
  return (W.offer !== '' && !!r.body && r.status >= 400 && r.status < 500) || false;
}, test.limit.quick);
