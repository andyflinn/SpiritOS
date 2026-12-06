'use strict';

// spirit/run/spirit/element/search/provider/test/script.js
// The tests of spirit/element/search/provider/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// THE PROVIDER SEARCH (goal/G49.47; goal/G49.48: "finish the fucking provider search with appropriate filters").
// A scratch node holding two providers, zalpha serving the chat api with one pairing and zbeta serving none, and one
// headless Chrome: the module is mounted on the node's own page and judged by what is drawn and what it hands back.

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/element/search/provider/script.js';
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

test.run('create puts its root in the container and answers it, a closed dropdown with nothing picked', 0.2, async function () {
  await mount('a', { placeholder: 'zpick' });
  const ok = await soon(function () { return page("(function () { var m = T.mounts.a; return !!m.made && m.made.parentNode === m.box && /face-dropdown/.test(m.made.className) && m.made.value === '' && m.made.row === null; }())"); });
  return (!!ok && !!(await says('a', 'zpick')) && (await text('a')).indexOf('zalpha') === -1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('opened, it offers the providers', 0.2, async function () {
  await open('a');
  return (!!(await says('a', 'zalpha')) && !!(await says('a', 'zbeta'))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('a pick sets value to the provider\u2019s id and row to its row, with one change', 0.2, async function () {
  await press('a', 'zalpha');
  await sleep(500);
  const got = await page('[T.mounts.a.made.value, (T.mounts.a.made.row || {}).label, T.mounts.a.changes]');
  return (!!got && got[0] === W.alpha && got[1] === 'zalpha' && got[2] === 1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('with ofApi, only the providers serving that api are offered', 0.2, async function () {
  await mount('b', { ofApi: API });
  await open('b');
  const there = await says('b', 'zalpha');
  await sleep(500);
  return (!!there && (await text('b')).indexOf('zbeta') === -1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('the pane face is the providers\u2019 list with its Add form', 0.2, async function () {
  await mount('c', { face: 'pane' });
  const ok = await soon(function () { return page("/face-pane/.test(T.mounts.c.made.className) && T.shown('c', 'button').some(function (b) { return b.textContent.trim() === 'Add'; })"); });
  return (!!ok && !!(await says('c', 'zbeta'))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
// THE MARK (goal/G49.54; Andy: "the search.provider:pane should also show the mark"): the element depends on nothing of agent, so its mounter hands it
// one function, mark(row), the words of a mark for a provider row, shown in a column of its own; with none given it shows no mark.
const mountMarked = function (n, o, source) { return page('T.mount(' + JSON.stringify(n) + ', Object.assign(' + JSON.stringify(o || {}) + ', { mark: ' + source + ' }))'); };
const rowHas = function (n, name, words) { return page("(function () { var e = Array.from(T.mounts." + n + ".box.querySelectorAll('*')).filter(function (x) { return String(x.textContent).trim() === " + JSON.stringify(name) + " && !Array.from(x.children).some(function (k) { return String(k.textContent).trim() === " + JSON.stringify(name) + "; }); })[0]; var row = e ? (e.closest('tr') || e.parentElement) : null; return row ? row.innerText.indexOf(" + JSON.stringify(words) + ") !== -1 : null; }())"); };
test.run('the pane, given a mark function, shows its words in the row of the provider it names and in no other', 0.2, async function () {
  await mountMarked('m', { face: 'pane' }, "function (row) { return row && row.label === 'zalpha' ? '🟢' : ''; }");
  await says('m', 'zbeta');
  return (await rHasSoon('m', 'zalpha', '🟢') === true && await rowHas('m', 'zbeta', '🟢') === false) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
const rHasSoon = async function (n, name, words) { await soon(async function () { return (await rowHas(n, name, words)) === true; }); return rowHas(n, name, words); };
test.run('the pane, given no mark function, shows no mark in any row', 0.2, async function () {
  await mount('n', { face: 'pane' });
  await says('n', 'zbeta');
  return (await rowHas('n', 'zalpha', '🟢') === false && await rowHas('n', 'zbeta', '🟢') === false) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('destroy takes it out of its container', 0.2, async function () {
  return (await page('(function () { var m = T.mounts.a; if (!m || !m.made) return false; m.made.destroy(); return m.box.children.length === 0; }())')) === true;
}, test.limit.slow, { why: 'it waits for the page to draw' });
