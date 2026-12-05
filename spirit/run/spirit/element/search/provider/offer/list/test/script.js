'use strict';

// spirit/run/spirit/element/search/provider/offer/list/test/script.js
// The tests of spirit/element/search/provider/offer/list/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// THE PAIRING LIST (goal/G49.47; goal/G49.48, box v13 point 12: two filters, api path and provider, each hidden when its screen sets it).
// A scratch node holding two providers, zalpha serving the chat api with one pairing and zbeta serving none, and one
// headless Chrome: the module is mounted on the node's own page and judged by what is drawn and what it hands back.

const S = require('../../../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/element/search/provider/offer/list/script.js';
const API = 'spirit/api/openaiChat';
const W = { node: null, chrome: null, alpha: '', beta: '', pair: '', boxes: 0 };
test.after(async function () {
  try { if (W.chrome && W.chrome.kid) W.chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (W.node) await W.node.release(); } catch (e) { /* gone */ }
});
async function call(name, args) {
  try { const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return r.status === 200 ? await r.json() : null; } catch (e) { return null; }
}
const page = function (x) { return W.chrome && W.chrome.evaluate ? W.chrome.evaluate(x) : Promise.resolve(undefined); };
const soon = function (fn) { return until(fn, 6000); };
// In the page: a box for each mount, what a box shows, its dropdown opened, and the innermost thing in it saying words, pressed.
const HELPERS = "window.T = { mounts: {}, " +
  "mount: function (n, o) { var d = document.createElement('div'); d.id = n; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:600px;background:#fff;z-index:99999;display:flex;flex-direction:column;overflow:auto'; Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (x) { x.style.display = 'none'; }); d.setAttribute('data-t', ''); document.body.appendChild(d); var m = { box: d, changes: 0, picked: [] }; T.mounts[n] = m; d.addEventListener('change', function (e) { if (e.target === m.made) m.changes += 1; }); var opts = Object.assign({}, o, { pick: function (row, key) { m.picked.push([row && row.label, key]); } }); return spirit.requireScript('" + MODULE + "').then(function (M) { m.made = M.create(d, opts); return true; }); }," +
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

test.run('a scratch node comes up with two providers and a pairing, and Chrome on its page', 0.2, async function () {
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  W.alpha = ((await call('spirit.provider.add', { icon: '🅰', label: 'zalpha', url: 'http://127.0.0.1:8881/v1' })) || {}).id || '';
  W.beta = ((await call('spirit.provider.add', { icon: '🅱', label: 'zbeta', url: 'http://127.0.0.1:8882/v1' })) || {}).id || '';
  W.pair = ((await call('spirit.provider.offer.add', { api: API, provider: W.alpha, icon: '💬', label: 'zpairone', default: true })) || {}).id || '';
  W.chrome = await chromePage(findChrome());
  if (!W.chrome || W.chrome.error) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  await until(function () { return page('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  await page('window.spirit.readyPromise.then(function () { return true; })');
  await page(HELPERS);
  return (W.alpha !== '' && W.beta !== '' && W.pair !== '') || false;
}, test.limit.slow, { why: 'a node and a browser are started' });

test.run('as a dropdown it offers the pairings, and a pick is told to pick', 0.2, async function () {
  await mount('a', { face: 'dropdown' });
  await open('a');
  const there = await says('a', 'zpairone');
  await press('a', 'zpairone');
  await sleep(300);
  const got = await page('T.mounts.a.picked');
  return (!!there && !!got && got.length === 1 && got[0][0] === 'zpairone' && got[0][1] === W.pair) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('with neither filter set, the user has a dropdown of apis and one of providers', 0.2, async function () {
  await mount('b', { face: 'dropdown' });
  await open('b');
  await says('b', 'zpairone');
  return (!!(await says('b', 'all apis')) && !!(await says('b', 'all providers'))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('with both filters set, the user sees neither', 0.2, async function () {
  await mount('c', { face: 'dropdown', ofApi: API, provider: W.alpha });
  await open('c');
  const there = await says('c', 'zpairone');
  await sleep(500);
  const t = await text('c');
  return (!!there && t.indexOf('all apis') === -1 && t.indexOf('all providers') === -1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('with the api set, the user still has the providers', 0.2, async function () {
  await mount('d', { face: 'dropdown', ofApi: API });
  await open('d');
  const there = await says('d', 'all providers');
  await sleep(500);
  return (!!there && (await text('d')).indexOf('all apis') === -1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('the mounter\u2019s provider narrows what is offered', 0.2, async function () {
  await mount('e', { face: 'dropdown', provider: W.beta });
  await open('e');
  const none = await says('e', '(no pairings)');
  return (!!none && (await text('e')).indexOf('zpairone') === -1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('in a pane of no one provider there is no Add', 0.2, async function () {
  await mount('f', { face: 'pane', ofApi: API });
  const there = await says('f', 'zpairone');
  await sleep(500);
  return (!!there && (await page("T.shown('f', 'button').some(function (b) { return b.textContent.trim() === 'Add'; })")) === false) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('in a pane of one provider an add the node refuses says why', 0.2, async function () {
  await mount('g', { face: 'pane', provider: W.alpha });
  await says('g', 'zpairone');
  await press('g', 'Add');
  const said = await soon(async function () { return /required|icon|label/i.test(String(await page("T.shown('g', '.job-manifest-note').map(function (x) { return x.textContent; }).join(' ')"))); });
  return !!said || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('destroy empties its container', 0.2, async function () {
  return (await page('(function () { var m = T.mounts.g; if (!m || !m.made) return false; m.made.destroy(); return m.box.innerHTML === ""; }())')) === true;
}, test.limit.slow, { why: 'it waits for the page to draw' });
// goal/G49.48, box v13 point 12: the user's own filters narrow, nothing picked being all.
test.run('a provider picked in the user\'s dropdown leaves only that provider\'s pairings', 0.2, async function () {
  await mount('h', { face: 'dropdown' });
  await open('h');
  const had = await says('h', 'zpairone');
  const opened = await soon(function () { return page("(function () { var b = T.shown('h', 'button').filter(function (x) { return /all providers/.test(x.textContent); })[0]; if (!b) return false; b.click(); return true; }())"); });
  const picked = await press('h', 'zbeta');
  const none = await says('h', '(no pairings)');
  return (!!had && !!opened && !!picked && !!none && (await text('h')).indexOf('zpairone') === -1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
