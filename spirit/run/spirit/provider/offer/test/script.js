'use strict';


const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const API = 'spirit/api/openaichat';
const W = { node: null, one: '', two: '', first: '', second: '' };
test.after(async function () {
  try { if (W.two) await call('spirit.provider.delete', { id: W.two }); } catch (e) {  }
  try { if (W.node) await W.node.release(); } catch (e) {  }
});

async function call(name, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null, text: '' };
  return labCall(W.node.port, name, args);
}
const ask = function (verb, args) { return call('spirit.provider.offer.' + verb, args); };
const ok = function (r) { return r.status === 200 && !!r.body && r.body.ok !== false; };
const refused = function (r) { return !!r.body && r.status >= 400 && r.status < 500 && !/^no-such-(verb|branch)$/.test(String(r.body.code || '')); };
const idOf = function (r) { return ok(r) && typeof r.body.id === 'string' ? r.body.id : ''; };
const row = async function (id) { const r = await ask('get', { id: id }); return ok(r) ? r.body : null; };
async function cleared() {
  for (let i = 0; i < 50; i++) {
    const o = await ask('search', { text: '' });
    const p = await call('spirit.provider.search', { text: '' });
    const offers = (ok(o) && Array.isArray(o.body.items) && o.body.items) || [];
    const providers = (ok(p) && Array.isArray(p.body.items) && p.body.items) || [];
    if (!ok(o) || !ok(p)) return false;
    if (!offers.length && !providers.length) return true;
    for (const x of offers) await ask('delete', { id: x.key });
    for (const x of providers) await call('spirit.provider.delete', { id: x.key });
  }
  return false;
}
const full = function (provider, more) { return Object.assign({ api: API, provider: provider, icon: '💬', label: 'chat' }, more || {}); };

test.run('a scratch node comes up, with two provider rows', 0.2, async function () {
  W.node = await providedNode();
  if (!W.node || !W.node.up) return false;
  if (!(await cleared())) return false;
  W.one = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'one', url: 'http://127.0.0.1:8888/v1' }));
  W.two = idOf(await call('spirit.provider.add', { icon: '☁', label: 'two', url: 'http://127.0.0.1:9999/v1' }));
  return (W.one !== '' && W.two !== '') || false;
}, { why: 'a node is started' });

test.run('add pairing an api with a provider row answers the new row\'s id', 0.2, async function () {
  W.first = idOf(await ask('add', full(W.one, { default: true })));
  return W.first !== '' || false;
});
test.run('get answers the pairing\'s api, provider, icon, label and default', 0.2, async function () {
  const g = await row(W.first);
  return (!!W.first && !!g && g.api === API && g.provider === W.one && g.icon === '💬' && g.label === 'chat' && g.default === true) || false;
});
test.run('a pairing holds no spent and no spentSince', 0.2, async function () {
  const g = await row(W.first);
  return (!!g && !('spent' in g) && !('spentSince' in g)) || false;
});
test.run('the same api and provider may stand in two rows, each with its own id', 0.2, async function () {
  W.second = idOf(await ask('add', full(W.one, { label: 'other' })));
  return (W.second !== '' && W.second !== W.first) || false;
});
test.run('an api has one default row: setting default on another takes it from the first', 0.2, async function () {
  const r = await ask('set', { id: W.second, default: true });
  const a = await row(W.first);
  const b = await row(W.second);
  return (ok(r) && r.body.id === W.second && !!a && !!b && a.default === false && b.default === true) || false;
});
test.run('add naming a provider row that is not there is refused', 0.2, async function () {
  return (!!W.first && refused(await ask('add', full(W.first)))) || false;
});
test.run('a pairing of openaichat takes no model and no price', 0.2, async function () {
  const r = await ask('add', full(W.one, { label: 'sent a model', settings: { model: 'red-model', priceIn: 2, priceOut: 10 } }));
  if (refused(r)) return !!W.first || false;
  const id = idOf(r);
  const g = id ? await row(id) : null;
  if (id) await ask('delete', { id: id });
  const s = (g && g.settings) || {};
  return (!!g && !('model' in s) && !('priceIn' in s) && !('priceOut' in s)) || false;
});

test.run('search answers items and more, narrowed by api', 0.2, async function () {
  const yes = await ask('search', { text: '', api: API });
  const no = await ask('search', { text: '', api: 'spirit/api/none' });
  return (ok(yes) && ok(no) && typeof yes.body.more === 'boolean' && Array.isArray(yes.body.items) && yes.body.items.length === 2 && Array.isArray(no.body.items) && no.body.items.length === 0) || false;
});
test.run('search is narrowed by provider', 0.2, async function () {
  const yes = await ask('search', { text: '', provider: W.one });
  const no = await ask('search', { text: '', provider: W.two });
  return (ok(yes) && ok(no) && yes.body.items.length === 2 && no.body.items.length === 0) || false;
});

test.run('deleting a provider row that pairing rows name is refused, and the row stays', 0.2, async function () {
  const r = await call('spirit.provider.delete', { id: W.one });
  const g = await call('spirit.provider.get', { id: W.one });
  return (!!W.first && refused(r) && ok(g)) || false;
});
test.run('delete answers the id, and the pairing is gone', 0.2, async function () {
  const r = await ask('delete', { id: W.first });
  const s = await ask('search', { text: '' });
  return (!!W.first && ok(r) && r.body.id === W.first && ok(s) && s.text.indexOf(W.first) === -1 && s.text.indexOf(W.second) !== -1) || false;
});
test.run('once no pairing names it, the provider row is deleted', 0.2, async function () {
  await ask('delete', { id: W.second });
  const r = await call('spirit.provider.delete', { id: W.one });
  return (!!W.second && ok(r)) || false;
});
