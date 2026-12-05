'use strict';

// spirit/run/spirit/app/provider/test/script.js
// The tests of the Providers app, spirit.app.provider, as its owner uses it (spec: ./script.md; goal/G49.47, the UI as posted
// in its chat, Q3, with the faults found there mended). A scratch node and one headless Chrome: the app's element is mounted
// on the node's own page and judged by what is drawn and what the node then holds. What each element is built of is not
// judged here.

const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const KEY = 'sk-ui-red-0123456789abcdef';
const NEW_KEY = 'sk-ui-new-9876543210fedcba';
const W = { node: null, chrome: null, provider: '', offer: '' };
test.after(async function () {
  try { if (W.chrome && W.chrome.kid) W.chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (W.node) await W.node.release(); } catch (e) { /* gone */ }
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
// In the page: what is on screen now, and the controls in it. `shown` leaves out what a closed or covered layer hides.
const HELPERS = "window.T = { root: function () { return document.getElementById('uit'); }," +
  " shown: function (sel) { return Array.prototype.filter.call(T.root().querySelectorAll(sel), function (e) { return e.getClientRects().length > 0; }); }," +
  " text: function () { return T.root().innerText; }," +
  " valued: function (v) { return T.shown('input').filter(function (i) { return i.value === v; })[0] || null; }," +
  " button: function (t) { return T.shown('button').filter(function (b) { return b.textContent.trim() === t; }); }," +
  " type: function (i, v) { i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); } }; true";

test.run('a scratch node comes up with a provider and a pairing, and Chrome on its page', 0.2, async function () {
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  const p = await call('spirit.provider.add', { icon: '🦙', label: 'seeded', url: 'http://127.0.0.1:8888/v1', secrets: { key: KEY } });
  W.provider = (p && p.id) || '';
  const o = await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: W.provider, icon: '💬', label: 'seedchat', default: true });
  W.offer = (o && o.id) || '';
  W.chrome = await chromePage(findChrome());
  if (!W.chrome || W.chrome.error) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  await until(function () { return page('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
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
    const p = await page("(function () { var k = T.shown('input[type=password]')[0]; return k ? [k.value, k.placeholder, T.root().innerHTML.indexOf('" + KEY + "')] : null; })()");
    return !!p && p[0] === '' && /^set/.test(p[1]) && p[2] === -1;
  })) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('going through the key field without typing keeps the key', 0.2, async function () {
  const there = await page("(function () { var k = T.shown('input[type=password]')[0]; if (!k) return false; k.focus(); k.dispatchEvent(new Event('change', { bubbles: true })); k.blur(); return true; })()");
  await sleep(500);
  return (there === true && (await secrets()) === 'key') || false;
}, test.limit.quick);
test.run('removing the key takes two presses', 0.2, async function () {
  const first = await page("(function () { var b = T.button('Remove key')[0]; if (!b) return false; b.click(); return true; })()");
  await sleep(500);
  const after = await secrets();
  await page("(function () { var b = T.shown('button[data-armed]')[0]; if (b) b.click(); })()");
  const gone = await soon(async function () { return (await secrets()) === ''; });
  return (first === true && after === 'key' && gone) || false;
}, test.limit.slow, { why: 'it waits for the node to hold it' });
test.run('a key typed is saved, and the field is emptied', 0.2, async function () {
  const typed = await page("(function () { var k = T.shown('input[type=password]')[0]; if (!k) return false; T.type(k, '" + NEW_KEY + "'); return true; })()");
  const saved = await soon(async function () { return (await secrets()) === 'key'; });
  const left = await page("(T.shown('input[type=password]')[0] || {}).value");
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
  await sleep(300);
  await page("(function () { var b = T.shown('button[data-armed]')[0]; if (b) b.click(); })()");
  const said = await soon(async function () { const t = await page('T.text()'); return /pairing/i.test(String(t).split('Delete this provider')[1] || ''); });
  return (pressed === true && said && !!(await row())) || false;
}, test.limit.slow, { why: 'it waits for the node to answer' });
// NO MODEL AND NO COST ON ANY SCREEN (goal/G49.47; Andy: "throw out model and cost shit from the provider/api system"). Judged
// only once the detail and its pairing are drawn: what is not drawn proves nothing.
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
