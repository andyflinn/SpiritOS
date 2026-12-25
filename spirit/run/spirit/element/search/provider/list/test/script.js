'use strict';


const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until, labCall } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/element/search/provider/list/script.js';
const API = 'spirit/api/openaichat';
const W = { node: null, chrome: null, alpha: '', beta: '', pair: '', boxes: 0 };
test.after(async function () {
  try { if (W.chrome && W.chrome.kid) W.chrome.kid.kill(); } catch (e) {  }
  try { if (W.node) await W.node.release(); } catch (e) {  }
});
async function call(name, args) {
  const r = await labCall(W.node && W.node.port, name, args);
  return r.status === 200 ? r.body : null;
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

test.run('a scratch node comes up with two providers and a pairing, and Chrome on its page', 0.2, async function () {
  W.node = await providedNode();
  if (!W.node || !W.node.up) return false;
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

test.run('as a dropdown it offers the providers', 0.2, async function () {
  await mount('a', { face: 'dropdown' });
  await open('a');
  return (!!(await says('a', 'zalpha')) && !!(await says('a', 'zbeta'))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('a pick is told to pick, with the provider\u2019s row and key', 0.2, async function () {
  await press('a', 'zbeta');
  await soon(function () { return page('T.mounts.a.picked.length > 0'); });
  const got = await page('T.mounts.a.picked');
  return (!!got && got.length === 1 && got[0][0] === 'zbeta' && got[0][1] === W.beta) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('with ofApi, only the providers serving that api are offered', 0.2, async function () {
  await mount('b', { face: 'dropdown', ofApi: API });
  await open('b');
  const there = await soon(async function () { return (await text('b')).indexOf('zalpha') !== -1 && !!(await page("(function () { var l = T.mounts.b.box.querySelectorAll('[data-idle]'); return l.length > 0 && Array.prototype.every.call(l, function (x) { return x.getAttribute('data-idle') === 'yes'; }); })()")); });
  const leaked = (await text('b')).indexOf('zbeta') !== -1;
  return (!!there && !leaked) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('where no provider serves the api it says there are no providers', 0.2, async function () {
  await mount('c', { face: 'dropdown', ofApi: 'spirit/api/none' });
  await open('c');
  const none = await says('c', '(no providers)');
  return (!!none && (await text('c')).indexOf('zalpha') === -1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('in a pane it shows each provider\u2019s label and url, under a form with Add', 0.2, async function () {
  await mount('d', { face: 'pane' });
  const ok = await soon(function () { return page("T.shown('d', 'button').some(function (b) { return b.textContent.trim() === 'Add'; })"); });
  return (!!ok && !!(await says('d', 'zalpha')) && !!(await says('d', 'http://127.0.0.1:8882/v1'))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('an add the node refuses says why', 0.2, async function () {
  const was = await text('d');
  await press('d', 'Add');
  const said = await soon(async function () { return /required|icon|label|url/i.test(String(await page("T.shown('d', '.job-manifest-note').map(function (x) { return x.textContent; }).join(' ')"))); });
  return (was.length > 0 && !!said) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('destroy empties its container', 0.2, async function () {
  return (await page('(function () { var m = T.mounts.d; if (!m || !m.made) return false; m.made.destroy(); return m.box.innerHTML === ""; }())')) === true;
}, test.limit.slow, { why: 'it waits for the page to draw' });
