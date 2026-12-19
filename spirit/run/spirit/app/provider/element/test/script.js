'use strict';


const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/app/provider/element/script.js';
const API = 'spirit/api/openaichat';
const W = { node: null, chrome: null, alpha: '', beta: '', pair: '', boxes: 0 };
const askNode = async function (node, name, args) {
  try { const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return r.status === 200 ? await r.json() : null; } catch (e) { return null; }
};
const defaultOf = async function (node, api) {
  const r = await askNode(node, 'spirit.provider.offer.search', { text: '', api: api });
  const rows = ((r && r.items) || []).map(function (i) { try { return Object.assign({ id: i.key }, JSON.parse(i.label)); } catch (e) { return null; } });
  const d = rows.filter(function (x) { return x && x.default; })[0];
  return d ? d.id : '';
};
const putBack = async function (node, oldDefault, offers, providers) {
  if (!node || !node.up) return;
  if (oldDefault) await askNode(node, 'spirit.provider.offer.set', { id: oldDefault, default: true });
  for (const id of offers) if (id) await askNode(node, 'spirit.provider.offer.delete', { id: id });
  for (const id of providers) if (id) await askNode(node, 'spirit.provider.delete', { id: id });
};
test.after(async function () {
  try { if (W.chrome && W.chrome.kid) W.chrome.kid.kill(); } catch (e) {  }
  await putBack(W.node, W.oldDefault, [W.pair], [W.alpha, W.beta]);
});
async function call(name, args) {
  try { const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return r.status === 200 ? await r.json() : null; } catch (e) { return null; }
}
const page = function (x) { return W.chrome && W.chrome.evaluate ? W.chrome.evaluate(x) : Promise.resolve(undefined); };
const soon = function (fn) { return until(fn, 6000); };
const HELPERS = "window.T = { mounts: {}, " +
  "mount: function (n, o) { var d = document.createElement('div'); d.id = n; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:600px;background:#fff;z-index:99999;display:flex;flex-direction:column;overflow:auto'; Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (x) { x.style.display = 'none'; }); d.setAttribute('data-t', ''); document.body.appendChild(d); var m = { box: d, changes: 0, picked: [] }; T.mounts[n] = m; d.addEventListener('change', function (e) { if (e.target === m.made) m.changes += 1; }); var opts = Object.assign({}, o, { pick: function (row, key) { m.picked.push([row && row.label, key]); } }); return Promise.resolve(spirit.requireScript('" + MODULE + "')).then(function (M) { m.made = M.create(d, opts); return true; }); }," +
  " text: function (n) { return T.mounts[n].box.innerText; }," +
  " open: function (n) { var b = T.mounts[n].box.querySelector('button[id$=field]'); if (!b) return false; b.click(); return true; }," +
  " fields: function (n) { return T.mounts[n].box.querySelectorAll('button[id$=field]').length; }," +
  " press: function (n, words) { var all = Array.prototype.filter.call(T.mounts[n].box.querySelectorAll('*'), function (e) { return e.getClientRects().length > 0 && String(e.textContent).trim() === words && !Array.prototype.some.call(e.children, function (k) { return String(k.textContent).trim() === words; }); }); if (!all.length) return false; all[all.length - 1].click(); return true; }," +
  " shown: function (n, sel) { return Array.prototype.filter.call(T.mounts[n].box.querySelectorAll(sel), function (e) { return e.getClientRects().length > 0; }); } }; true";
const mount = function (n, o) { return page('T.mount(' + JSON.stringify(n) + ', ' + JSON.stringify(o || {}) + ')'); };
const text = async function (n) { return String(await page('T.mounts.' + n + ' ? T.text(' + JSON.stringify(n) + ') : ""')); };
const says = function (n, words) { return soon(async function () { return (await text(n)).indexOf(words) !== -1; }); };
const open = function (n) { return soon(function () { return page('!!T.mounts.' + n + ' && T.open(' + JSON.stringify(n) + ')'); }); };
const press = function (n, words) { return soon(function () { return page('T.press(' + JSON.stringify(n) + ', ' + JSON.stringify(words) + ')'); }); };

test.run('the provided node is handed two providers and a pairing, and Chrome on its page', 0.2, async function () {
  W.node = await providedNode();
  if (!W.node || !W.node.up) return false;
  W.oldDefault = await defaultOf(W.node, API);
  W.alpha = ((await call('spirit.provider.add', { icon: '🅰', label: 'zalpha', url: 'http://127.0.0.1:8881/v1' })) || {}).id || '';
  W.beta = ((await call('spirit.provider.add', { icon: '🅱', label: 'zbeta', url: 'http://127.0.0.1:8882/v1' })) || {}).id || '';
  W.pair = ((await call('spirit.provider.offer.add', { api: API, provider: W.alpha, icon: '💬', label: 'zpairone', default: true })) || {}).id || '';
  W.chrome = await providedPage(findChrome());
  if (!W.chrome || W.chrome.error) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  await until(function () { return page('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  await page('window.spirit.readyPromise.then(function () { return true; })');
  await page(HELPERS);
  return (W.alpha !== '' && W.beta !== '' && W.pair !== '') || false;
}, test.limit.slow, { why: 'a node and a browser are started' });

test.run('it draws the providers as a pane, with their Add form', 0.2, async function () {
  await mount('a', {});
  const ok = await soon(function () { return page("T.shown('a', 'button').some(function (b) { return b.textContent.trim() === 'Add'; })"); });
  return (!!ok && !!(await says('a', 'zalpha')) && !!(await says('a', 'http://127.0.0.1:8882/v1'))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('a provider pressed is opened through the open it was handed', 0.2, async function () {
  await page("(function () { window.zopened = []; return true; }())");
  await page("Promise.resolve(spirit.requireScript(MODULEPATH)).then(function (M) { var d = document.createElement('div'); d.id = 'o'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:600px;background:#fff;z-index:100000;display:flex;flex-direction:column'; document.body.appendChild(d); T.mounts.o = { box: d, made: M.create(d, { open: function (k) { window.zopened.push(k); return Promise.resolve({ set: function () {}, hide: function () {} }); } }) }; return true; })".replace('MODULEPATH', JSON.stringify(MODULE)));
  await says('o', 'zalpha');
  await soon(function () { return page("(function () { var c = T.shown('o', 'tr[data-key] td[data-field=label]').filter(function (x) { return x.textContent.trim() === 'zalpha'; })[0]; if (!c) return false; c.click(); return true; }())"); });
  const got = await soon(function () { return page('window.zopened.length ? window.zopened[0] : false'); });
  return (!!got && (await page('window.zopened[0]')) === 'provider/' + W.alpha) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('destroy takes what it drew away', 0.2, async function () {
  return (await page('(function () { var m = T.mounts.o; if (!m || !m.made) return false; m.made.destroy(); return m.box.innerText.trim() === ""; }())')) === true;
}, test.limit.slow, { why: 'it waits for the page to draw' });

{
const KEY = 'sk-ui-red-0123456789abcdef';
const NEW_KEY = 'sk-ui-new-9876543210fedcba';
const W = { node: null, chrome: null, provider: '', offer: '' };
test.after(async function () {
  try { if (W.chrome && W.chrome.kid) W.chrome.kid.kill(); } catch (e) {  }
  await putBack(W.node, W.oldDefault, [W.offer], [W.provider]);
});

async function call(name, args) {
  if (!W.node || !W.node.up) return null;
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    return r.status === 200 ? await r.json() : null;
  } catch (e) { return null; }
}
const row = function () { return call('spirit.provider.get', { id: W.provider }); };
const secrets = async function () { const r = await row(); return r && Array.isArray(r.secretsSet) ? r.secretsSet.join(',') : null; };
const page = function (expr) { return W.chrome && W.chrome.evaluate ? W.chrome.evaluate(expr) : Promise.resolve(undefined); };
const soon = function (fn) { return until(fn, 4000); };
const HELPERS = "window.T = { root: function () { return document.getElementById('uit'); }," +
  " shown: function (sel) { return Array.prototype.filter.call(T.root().querySelectorAll(sel), function (e) { return e.getClientRects().length > 0; }); }," +
  " text: function () { return T.root().innerText; }," +
  " valued: function (v) { return T.shown('input').filter(function (i) { return i.value === v; })[0] || null; }," +
  " button: function (t) { return T.shown('button').filter(function (b) { return b.textContent.trim() === t; }); }," +
  " type: function (i, v) { i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); } }; true";

test.run('the provided node is handed a provider and a pairing, and Chrome on its page', 0.2, async function () {
  W.node = await providedNode();
  if (!W.node || !W.node.up) return false;
  W.oldDefault = await defaultOf(W.node, 'spirit/api/openaichat');
  const p = await call('spirit.provider.add', { icon: '🦙', label: 'seeded', url: 'http://127.0.0.1:8888/v1', secrets: { key: KEY } });
  W.provider = (p && p.id) || '';
  const o = await call('spirit.provider.offer.add', { api: 'spirit/api/openaichat', provider: W.provider, icon: '💬', label: 'seedchat', default: true });
  W.offer = (o && o.id) || '';
  W.chrome = await providedPage(findChrome());
  if (!W.chrome || W.chrome.error) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  await until(function () { return page('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  const made = await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/provider/element/script.js'); }).then(function (A) {" +
    " var d = document.createElement('div'); d.id = 'uit'; d.style.cssText = 'position:fixed;top:0;left:0;width:1200px;height:760px;background:#fff;z-index:99999;overflow:auto;display:flex;flex-direction:column';" +
    " document.body.appendChild(d); A.create(d, {}); return true; }, function () { return false; })");
  await page(HELPERS);
  return (W.provider !== '' && W.offer !== '' && made === true) || false;
}, test.limit.slow, { why: 'a node and a browser are started' });

test.run('the list shows the provider\'s label and url', 0.2, async function () {
  return (await soon(async function () { const t = await page('T.text()'); return !!t && t.indexOf('seeded') !== -1 && t.indexOf('http://127.0.0.1:8888/v1') !== -1; })) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('the add row picks its icon with the icon picker', 0.2, async function () {
  return (await soon(function () { return page("T.shown('.icon-selector').length === 1"); })) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('pressing a row opens its detail, with the label and url to edit', 0.2, async function () {
  await page("T.shown('tr[data-key] td[data-field=label]')[0].click()");
  return (await soon(function () { return page("!!T.valued('seeded') && !!T.valued('http://127.0.0.1:8888/v1')"); })) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('the detail picks the icon with the icon picker', 0.2, async function () {
  return (await soon(function () { return page("T.shown('.icon-selector').length > 0"); })) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('the detail shows that the key is set, and never the key', 0.2, async function () {
  return (await soon(async function () {
    const p = await page("(function () { var k = T.shown('input[data-secret=key]')[0]; return k ? [k.value, k.placeholder, T.root().innerHTML.indexOf('" + KEY + "')] : null; })()");
    return !!p && p[0] === '' && /^set/.test(p[1]) && p[2] === -1;
  })) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('going through the key field without typing keeps the key', 0.2, async function () {
  const there = await page("(function () { var k = T.shown('input[data-secret=key]')[0]; if (!k) return false; k.focus(); k.dispatchEvent(new Event('change', { bubbles: true })); k.blur(); return true; })()");
  return (there === true && (await secrets()) === 'key') || false;
}, test.limit.quick);
test.run('removing the key takes two presses', 0.2, async function () {
  const first = await page("(function () { var b = T.button('Remove key')[0]; if (!b) return false; b.click(); return true; })()");
  await soon(function () { return page("T.shown('button[data-armed]').length > 0"); });
  const after = await secrets();
  await page("(function () { var b = T.shown('button[data-armed]')[0]; if (b) b.click(); })()");
  const gone = await soon(async function () { return (await secrets()) === ''; });
  return (first === true && after === 'key' && gone) || false;
}, test.limit.slow, { why: 'it waits for the node to hold it' });
test.run('a key typed is saved, and the field is emptied', 0.2, async function () {
  const typed = await page("(function () { var k = T.shown('input[data-secret=key]')[0]; if (!k) return false; T.type(k, '" + NEW_KEY + "'); return true; })()");
  const saved = await soon(async function () { return (await secrets()) === 'key'; });
  const left = await page("(T.shown('input[data-secret=key]')[0] || {}).value");
  return (typed === true && saved && left === '') || false;
}, test.limit.slow, { why: 'it waits for the node to hold it' });
test.run('a label changed and left is saved', 0.2, async function () {
  await page("(function () { var i = T.valued('seeded'); if (i) T.type(i, 'renamed'); })()");
  return (await soon(async function () { const r = await row(); return !!r && r.label === 'renamed'; })) || false;
}, test.limit.slow, { why: 'it waits for the node to hold it' });
test.run('the detail lists the provider\'s pairing', 0.2, async function () {
  return (await soon(async function () { const t = await page('T.text()'); return !!t && t.indexOf('seedchat') !== -1; })) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('deleting a provider a pairing names takes two presses, is refused, and says so', 0.2, async function () {
  const pressed = await page("(function () { var b = T.button('Delete').pop(); if (!b) return false; b.scrollIntoView(); b.click(); return true; })()");
  await soon(function () { return page("T.shown('button[data-armed]').length > 0"); });
  await page("(function () { var b = T.shown('button[data-armed]')[0]; if (b) b.click(); })()");
  const said = await soon(async function () { const t = await page('T.text()'); return /pairing/i.test(String(t).split('Delete this provider')[1] || ''); });
  return (pressed === true && said && !!(await row())) || false;
}, test.limit.slow, { why: 'it waits for the node to answer' });
const SAYS = "(function () { return [T.text()].concat(T.shown('input').map(function (i) { return i.placeholder; })).join(' '); })()";
const GONE = /model|price|spent|since/i;
test.run('the provider\'s detail and its pairing rows show no model and no cost', 0.2, async function () {
  const t = await page(SAYS);
  return (typeof t === 'string' && t.indexOf('seedchat') !== -1 && !GONE.test(t)) || false;
}, test.limit.quick);
test.run('a pairing opens with its label to edit, and no model and no cost', 0.2, async function () {
  await page("(function () { var c = T.shown('td[data-field=label]').filter(function (e) { return e.textContent.trim() === 'seedchat'; })[0]; if (c) { c.scrollIntoView(); c.click(); } })()");
  const open = await soon(function () { return page("!!T.valued('seedchat')"); });
  const t = await page(SAYS);
  return (open && typeof t === 'string' && !GONE.test(t)) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('a pairing\'s label changed and left is saved', 0.2, async function () {
  const typed = await page("(function () { var i = T.valued('seedchat'); if (!i) return false; T.type(i, 'rechat'); return true; })()");
  const saved = await soon(async function () { const o = await call('spirit.provider.offer.get', { id: W.offer }); return !!o && o.label === 'rechat'; });
  return (typed === true && saved) || false;
}, test.limit.slow, { why: 'it waits for the node to hold it' });
}
