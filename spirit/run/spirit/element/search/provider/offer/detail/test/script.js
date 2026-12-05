'use strict';

// spirit/run/spirit/element/search/provider/offer/detail/test/script.js
// The tests of spirit/element/search/provider/offer/detail/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// ONE PAIRING, EDITED (goal/G49.47: icon and label, each saved when it is left; the api shown only). A scratch node and one
// headless Chrome.

const S = require('../../../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/element/search/provider/offer/detail/script.js';
const API = 'spirit/api/openaiChat';
const W = { node: null, chrome: null, id: '', other: '', pair: '', second: '' };
test.after(async function () {
  try { if (W.chrome && W.chrome.kid) W.chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (W.node) await W.node.release(); } catch (e) { /* gone */ }
});
async function call(name, args) {
  try { const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return r.status === 200 ? await r.json() : null; } catch (e) { return null; }
}
const page = function (x) { return W.chrome && W.chrome.evaluate ? W.chrome.evaluate(x) : Promise.resolve(undefined); };
const soon = async function (x) { return !!(await until(function () { return page(x); }, 6000)); };
const idOf = function (r) { return (r && r.id) || ''; };
async function up() {
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  W.chrome = await chromePage(findChrome());
  if (!W.chrome || W.chrome.error) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  await until(function () { return page('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  await page('window.spirit.readyPromise.then(function () { return true; })');
  return true;
}
const SLOW = { why: 'it waits for the page' };
const LABEL = "(Array.prototype.filter.call(zbox.querySelectorAll('input'), function (i) { return i.getAttribute('maxlength') && i.type === 'text' && i.value.charAt(0) === 'z'; })[0])";
test.run("a scratch node comes up with a pairing, and Chrome on its page", 0.2, async function () {
  if (!(await up())) return false;
  W.id = idOf(await call('spirit.provider.add', { icon: '🅰', label: 'zalpha', url: 'http://127.0.0.1:8881/v1' }));
  W.pair = idOf(await call('spirit.provider.offer.add', { api: API, provider: W.id, icon: '💬', label: 'zfirst' }));
  return W.pair !== '' || false;
}, test.limit.slow, SLOW);
test.run("create shows the label to edit and the api, and tells title the icon and label", 0.2, async function () {
  await page("spirit.requireScript(" + JSON.stringify(MODULE) + ").then(function (M) { var d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:600px;background:#fff;z-index:99999'; document.body.appendChild(d); window.zbox = d; window.ztitles = []; window.zclosed = 0; window.zmade = M.create(d, { id: " + JSON.stringify(W.pair) + ", title: function (t) { ztitles.push(t.icon + t.label); }, close: function () { zclosed += 1; } }); return true; })");
  return soon("!!window.zbox && !!" + LABEL + " && " + LABEL + ".value === 'zfirst' && zbox.textContent.indexOf(" + JSON.stringify(API) + ") !== -1 && ztitles.indexOf('💬zfirst') !== -1");
}, test.limit.slow, SLOW);
test.run("no input holds the api: it is shown only", 0.2, async function () {
  return (await page("(function () { var all = Array.prototype.slice.call(zbox.querySelectorAll('input')); return all.length > 0 && !all.some(function (i) { return i.value === " + JSON.stringify(API) + "; }); }())")) === true;
}, test.limit.slow, SLOW);
test.run("a label changed and left is saved", 0.2, async function () {
  await page("(function () { var i = " + LABEL + "; i.focus(); i.value = 'zchanged'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true; }())");
  return !!(await until(async function () { const r = await call('spirit.provider.offer.get', { id: W.pair }); return !!r && r.label === 'zchanged'; }, 6000));
}, test.limit.slow, SLOW);
test.run("the pairing deleted on the node calls close", 0.2, async function () {
  const before = await page('zclosed');
  await call('spirit.provider.offer.delete', { id: W.pair });
  return (before === 0 && (await soon('zclosed > 0'))) || false;
}, test.limit.slow, SLOW);
test.run("destroy empties the host", 0.2, async function () {
  return (await page('(function () { zmade.destroy(); return zbox.innerHTML === ""; }())')) === true;
}, test.limit.slow, SLOW);
