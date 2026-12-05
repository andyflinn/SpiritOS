'use strict';

// spirit/run/spirit/app/provider/element/test/script.js
// The tests of spirit/app/provider/element/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// THE PROVIDERS APP (goal/G49.47, point 16: "a wrapper app and elements in spirit/element/").
// A scratch node holding two providers, zalpha serving the chat api with one pairing and zbeta serving none, and one
// headless Chrome: the module is mounted on the node's own page and judged by what is drawn and what it hands back.

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/app/provider/element/script.js';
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

test.run('it draws the providers as a pane, with their Add form', 0.2, async function () {
  await mount('a', {});
  const ok = await soon(function () { return page("T.shown('a', 'button').some(function (b) { return b.textContent.trim() === 'Add'; })"); });
  return (!!ok && !!(await says('a', 'zalpha')) && !!(await says('a', 'http://127.0.0.1:8882/v1'))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('a provider pressed is opened through the open it was handed', 0.2, async function () {
  await page("(function () { window.zopened = []; return true; }())");
  await page("spirit.requireScript(MODULEPATH).then(function (M) { var d = document.createElement('div'); d.id = 'o'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:600px;background:#fff;z-index:100000;display:flex;flex-direction:column'; document.body.appendChild(d); T.mounts.o = { box: d, made: M.create(d, { open: function (k) { window.zopened.push(k); return Promise.resolve({ set: function () {}, hide: function () {} }); } }) }; return true; })".replace('MODULEPATH', JSON.stringify(MODULE)));
  await says('o', 'zalpha');
  await soon(function () { return page("(function () { var c = T.shown('o', 'tr[data-key] td[data-field=label]').filter(function (x) { return x.textContent.trim() === 'zalpha'; })[0]; if (!c) return false; c.click(); return true; }())"); });
  const got = await soon(function () { return page('window.zopened.length ? window.zopened[0] : false'); });
  return (!!got && (await page('window.zopened[0]')) === 'provider/' + W.alpha) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('destroy takes what it drew away', 0.2, async function () {
  return (await page('(function () { var m = T.mounts.o; if (!m || !m.made) return false; m.made.destroy(); return m.box.innerText.trim() === ""; }())')) === true;
}, test.limit.slow, { why: 'it waits for the page to draw' });
