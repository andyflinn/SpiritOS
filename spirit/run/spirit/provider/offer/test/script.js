'use strict';

// spirit/run/spirit/provider/offer/test/script.js
// The tests of the pairing table branch, spirit.provider.offer, and of no other module (spec: ./script.md; goal/G49.47). Each
// one asks a scratch node at its one door. The names are the item's box's, "FIELD AND ARGUMENT NAMES".

const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const API = 'spirit/api/openaiChat';
const W = { node: null, one: '', two: '', first: '', second: '' };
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
const ask = function (verb, args) { return call('spirit.provider.offer.' + verb, args); };
const ok = function (r) { return r.status === 200 && !!r.body && r.body.ok !== false; };
const refused = function (r) { return !!r.body && r.status >= 400 && r.status < 500 && !/^no-such-(verb|branch)$/.test(String(r.body.code || '')); };
const idOf = function (r) { return ok(r) && typeof r.body.id === 'string' ? r.body.id : ''; };
const row = async function (id) { const r = await ask('get', { id: id }); return ok(r) ? r.body : null; };
const full = function (provider, more) { return Object.assign({ api: API, provider: provider, icon: '💬', label: 'chat', settings: { model: 'red-model', priceIn: 2, priceOut: 10 } }, more || {}); };

test.run('a scratch node comes up, with two provider rows', 0.2, async function () {
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  W.one = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'one', url: 'http://127.0.0.1:8888/v1' }));
  W.two = idOf(await call('spirit.provider.add', { icon: '☁', label: 'two', url: 'http://127.0.0.1:9999/v1' }));
  return (W.one !== '' && W.two !== '') || false;
}, test.limit.slow, { why: 'a node is started' });

test.run('add pairing an api with a provider row answers the new row\'s id', 0.2, async function () {
  W.first = idOf(await ask('add', full(W.one, { default: true })));
  return W.first !== '' || false;
}, test.limit.quick);
test.run('get answers the pairing\'s api, provider, icon, label and default', 0.2, async function () {
  const g = await row(W.first);
  return (!!W.first && !!g && g.api === API && g.provider === W.one && g.icon === '💬' && g.label === 'chat' && g.default === true) || false;
}, test.limit.quick);
test.run('get answers the pairing\'s settings: model, priceIn and priceOut', 0.2, async function () {
  const g = await row(W.first);
  const s = g && g.settings;
  return (!!s && s.model === 'red-model' && s.priceIn === 2 && s.priceOut === 10) || false;
}, test.limit.quick);
test.run('a new pairing has spent nothing', 0.2, async function () {
  const g = await row(W.first);
  return (!!g && g.spent === 0) || false;
}, test.limit.quick);
test.run('the same api and provider may stand in two rows, each with its own id', 0.2, async function () {
  W.second = idOf(await ask('add', full(W.one, { label: 'other model', settings: { model: 'red-model-2', priceIn: 0, priceOut: 0 } })));
  return (W.second !== '' && W.second !== W.first) || false;
}, test.limit.quick);
test.run('an api has one default row: setting default on another takes it from the first', 0.2, async function () {
  const r = await ask('set', { id: W.second, default: true });
  const a = await row(W.first);
  const b = await row(W.second);
  return (ok(r) && r.body.id === W.second && !!a && !!b && a.default === false && b.default === true) || false;
}, test.limit.quick);
test.run('add naming a provider row that is not there is refused', 0.2, async function () {
  return (!!W.first && refused(await ask('add', full(W.first)))) || false;
}, test.limit.quick);
test.run('add with a setting of the wrong type is refused', 0.2, async function () {
  return (!!W.first && refused(await ask('add', full(W.one, { settings: { model: 'red-model', priceIn: 'dear', priceOut: 10 } })))) || false;
}, test.limit.quick);
test.run('add naming spent is refused: the node writes it', 0.2, async function () {
  return (!!W.first && refused(await ask('add', full(W.one, { spent: 5 })))) || false;
}, test.limit.quick);
test.run('add naming spentSince is refused: the node writes it', 0.2, async function () {
  return (!!W.first && refused(await ask('add', full(W.one, { spentSince: '2020-01-01T00:00:00.000Z' })))) || false;
}, test.limit.quick);
test.run('set naming spent is refused: the node writes it', 0.2, async function () {
  return (!!W.first && refused(await ask('set', { id: W.first, spent: 5 }))) || false;
}, test.limit.quick);
test.run('set naming spentSince is refused: the node writes it', 0.2, async function () {
  return (!!W.first && refused(await ask('set', { id: W.first, spentSince: '2020-01-01T00:00:00.000Z' }))) || false;
}, test.limit.quick);

test.run('search answers items and more, narrowed by api', 0.2, async function () {
  const yes = await ask('search', { text: '', api: API });
  const no = await ask('search', { text: '', api: 'spirit/api/none' });
  return (ok(yes) && ok(no) && typeof yes.body.more === 'boolean' && Array.isArray(yes.body.items) && yes.body.items.length === 2 && Array.isArray(no.body.items) && no.body.items.length === 0) || false;
}, test.limit.quick);
test.run('search is narrowed by provider', 0.2, async function () {
  const yes = await ask('search', { text: '', provider: W.one });
  const no = await ask('search', { text: '', provider: W.two });
  return (ok(yes) && ok(no) && yes.body.items.length === 2 && no.body.items.length === 0) || false;
}, test.limit.quick);

test.run('deleting a provider row that pairing rows name is refused, and the row stays', 0.2, async function () {
  const r = await call('spirit.provider.delete', { id: W.one });
  const g = await call('spirit.provider.get', { id: W.one });
  return (!!W.first && refused(r) && ok(g)) || false;
}, test.limit.quick);
test.run('delete answers the id, and the pairing is gone', 0.2, async function () {
  const r = await ask('delete', { id: W.first });
  const s = await ask('search', { text: '' });
  return (!!W.first && ok(r) && r.body.id === W.first && ok(s) && s.text.indexOf(W.first) === -1 && s.text.indexOf(W.second) !== -1) || false;
}, test.limit.quick);
test.run('once no pairing names it, the provider row is deleted', 0.2, async function () {
  await ask('delete', { id: W.second });
  const r = await call('spirit.provider.delete', { id: W.one });
  return (!!W.second && ok(r)) || false;
}, test.limit.quick);
