'use strict';

// spirit/run/spirit/element/search/provider/offer/row/test/script.js
// The tests of spirit/element/search/provider/offer/row/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// ONE PAIRING, AS A ROW ELEMENT (goal/G49.47). A scratch node and one headless Chrome.

const S = require('../../../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/element/search/provider/offer/row/script.js';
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
// In the page: the row element made from the row as the node serves it, mounted into a node of its own for each field.
const mountRow = function (row, extra) { return page('spirit.requireScript(' + JSON.stringify(MODULE) + ').then(function (M) { return new Promise(function (r) { setTimeout(r, 500); }).then(function () { var d = document.createElement("div"); d.style.cssText = "position:fixed;top:0;left:0;width:900px;height:200px;background:#fff;z-index:99999"; document.body.appendChild(d); window.zsaid = []; var el = M.create(' + JSON.stringify(row) + ', { say: function (e) { window.zsaid.push(String(e && (e.message || e.refusal) || e)); } }); var h = {}; el.fields.forEach(function (f) { h[f] = document.createElement("span"); h[f].setAttribute("data-f", f); d.appendChild(h[f]); }); el.mount(h); window.zel = el; window.zhosts = h; window.zbox = d; return true; }); })'); };
const cell = function (f) { return 'String((window.zhosts && window.zhosts.' + f + ' || {}).textContent)'; };
test.run("a scratch node comes up with two pairings, and Chrome on its page", 0.2, async function () {
  if (!(await up())) return false;
  W.id = idOf(await call('spirit.provider.add', { icon: '🅰', label: 'zalpha', url: 'http://127.0.0.1:8881/v1' }));
  W.pair = idOf(await call('spirit.provider.offer.add', { api: API, provider: W.id, icon: '💬', label: 'zfirst' }));
  W.second = idOf(await call('spirit.provider.offer.add', { api: API, provider: W.id, icon: '💬', label: 'zsecond' }));
  return (W.pair !== '' && W.second !== '') || false;
}, test.limit.slow, SLOW);
test.run("create paints label and api, and a Make default button on a row that is not the default", 0.2, async function () {
  await mountRow(await call('spirit.provider.offer.get', { id: W.second }));
  return soon("!!window.zel && zel.kind === 'offer' && " + cell('label') + " === 'zsecond' && " + cell('api') + " === " + JSON.stringify(API) + " && " + cell('default') + " === 'Make default'");
}, test.limit.slow, SLOW);
test.run("Make default moves the default to it, and the row repaints", 0.2, async function () {
  await page("zel.act('default', {}).then(function () { return true; })");
  const moved = await soon(cell('default') + " === '✅ default'");
  const held = await call('spirit.provider.offer.get', { id: W.second });
  return (moved && !!held && held['default'] === true) || false;
}, test.limit.slow, SLOW);
test.run("a refused Delete is told to say", 0.2, async function () {
  await page("zel.act('delete', {}).then(function () { return true; })");
  const said = await soon('window.zsaid.length === 1');
  return (said && !!(await call('spirit.provider.offer.get', { id: W.second }))) || false;
}, test.limit.slow, SLOW);
test.run("Delete arms: one press removes nothing, the second removes the pairing", 0.2, async function () {
  await page('zel.destroy(); zbox.remove(); true');
  await mountRow(await call('spirit.provider.offer.get', { id: W.pair }));
  const first = await soon("(function () { var b = window.zhosts && zhosts['delete'].querySelector('button'); if (!b) return false; b.click(); return true; }())");
  await sleep(500);
  const kept = !!(await call('spirit.provider.offer.get', { id: W.pair }));
  await page("(function () { var b = zhosts['delete'].querySelector('button[data-armed]'); if (b) b.click(); })()");
  const gone = !!(await until(async function () { return !(await call('spirit.provider.offer.get', { id: W.pair })); }, 6000));
  return (first && kept && gone) || false;
}, test.limit.slow, SLOW);
