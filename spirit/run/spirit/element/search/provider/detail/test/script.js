'use strict';

// spirit/run/spirit/element/search/provider/detail/test/script.js
// The tests of spirit/element/search/provider/detail/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// ONE PROVIDER, EDITED (goal/G49.47; the box, point 12: a secret is never shown).
const mountOne = function (n, id) { return page('(function () { var d = document.createElement("div"); d.id = ' + JSON.stringify(n) + '; d.setAttribute("data-t", ""); Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (x) { x.style.display = "none"; }); d.style.cssText = "position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;overflow:auto"; document.body.appendChild(d); var m = T.mounts[' + JSON.stringify(n) + '] = { box: d, titles: [], closed: 0 }; return spirit.requireScript(' + JSON.stringify(MODULE) + ').then(function (M) { m.made = M.create(d, { id: ' + JSON.stringify(id) + ', title: function (t) { m.titles.push(t); }, close: function () { m.closed += 1; } }); return true; }); }())'); };
const inputs = function (n) { return page('T.shown(' + JSON.stringify(n) + ', "input").map(function (i) { return [i.type, i.value, i.placeholder, i.getAttribute("data-secret")]; })'); };
const type = function (n, was, now) { return page('(function () { var i = T.shown(' + JSON.stringify(n) + ', "input").filter(function (x) { return ' + (was === null ? 'x.getAttribute("data-secret") === "key"' : 'x.value === ' + JSON.stringify(was)) + '; })[0]; if (!i) return false; i.focus(); i.value = ' + JSON.stringify(now) + '; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); i.blur(); return true; }())'); };
const arm = async function (n, words) { const first = await press(n, words); await sleep(300); await page('(function () { var b = T.shown(' + JSON.stringify(n) + ', "button[data-armed]")[0]; if (b) b.click(); })()'); return first; };
const held = function (id) { return call('spirit.provider.get', { id: id }); };
// A scratch node holding two providers, zalpha serving the chat api with one pairing and zbeta serving none, and one
// headless Chrome: the module is mounted on the node's own page and judged by what is drawn and what it hands back.

const S = require('../../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/element/search/provider/detail/script.js';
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

test.run('it shows the row\u2019s label and url, and tells title its icon and label', 0.2, async function () {
  await mountOne('a', W.alpha);
  const ok = await soon(async function () { const i = await inputs('a'); return !!i && i.some(function (x) { return x[1] === 'zalpha'; }) && i.some(function (x) { return x[1] === 'http://127.0.0.1:8881/v1'; }); });
  const t = await page('T.mounts.a.titles.slice(-1)[0]');
  return (!!ok && !!t && t.label === 'zalpha' && t.icon === '\u{1F170}') || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('a label left with another text is saved', 0.2, async function () {
  await type('a', 'zalpha', 'zalpha2');
  return (!!(await soon(async function () { return ((await held(W.alpha)) || {}).label === 'zalpha2'; }))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
// goal/G49.54 (Andy: "kind of shabby that i don't get a plugin:dropdown (plugin picker)"): the plugin is picked from a dropdown, none first,
// then each folder of spirit/provider/plugin by name, and picking saves the row's plugin.
const picker = "var s = T.shown('a', 'select').filter(function (x) { return Array.prototype.some.call(x.options, function (o) { return o.value === 'anthropic'; }); })[0];";
test.run('the plugin is a dropdown, none first and then anthropic, and no text line stands for it', 0.2, async function () {
  const ok = await soon(function () { return page('(function () { ' + picker + ' var plain = T.shown("a", "input").some(function (i) { return i.getAttribute("data-secret") !== "key" && i.type === "text" && /plugin/i.test((i.parentElement || {}).innerText || ""); }); return !!s && s.options.length === 2 && s.options[0].value === "" && s.options[1].value === "anthropic" && s.value === "" && !plain; }())'); });
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('picking anthropic saves the row\'s plugin, and picking none takes it away', 0.2, async function () {
  const pick = function (v) { return page('(function () { ' + picker + ' if (!s) return false; s.value = ' + JSON.stringify(v) + '; s.dispatchEvent(new Event("input", { bubbles: true })); s.dispatchEvent(new Event("change", { bubbles: true })); return true; }())'); };
  await pick('anthropic');
  const set = await soon(async function () { return ((await held(W.alpha)) || {}).plugin === 'anthropic'; });
  const shown = await page('(function () { ' + picker + ' return !!s && s.value === "anthropic"; }())');
  await pick('');
  const gone = await soon(async function () { return ((await held(W.alpha)) || {}).plugin === ''; });
  return (!!set && shown === true && !!gone) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
// goal/G49.49, box point 14: "The browser must not store or fill our API keys (Andy). A provider detail's Key field is no password
// field: a plain text field shown as dots by style, with autocomplete off. It starts empty".
test.run('the key field is no password field: plain text shown as dots, autocomplete off, empty', 0.2, async function () {
  const plain = 'var all = T.shown("a", "input"); var i = all.filter(function (x) { return x.getAttribute("data-secret") === "key"; })[0]; return !!i && i.type === "text" && getComputedStyle(i).webkitTextSecurity === "disc" && i.getAttribute("autocomplete") === "off" && i.value === "" && !all.some(function (x) { return x.type === "password"; });';
  return (!!(await soon(function () { return page('(function () { ' + plain + ' }())'); }))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('the key says not set, and a key typed is saved, the field emptied and saying set', 0.2, async function () {
  const before = ((await inputs('a')) || []).filter(function (x) { return x[3] === 'key'; })[0];
  await type('a', null, 'zsecretkey123');
  const saved = await soon(async function () { return (((await held(W.alpha)) || {}).secretsSet || []).join() === 'key'; });
  const after = await soon(async function () { const k = ((await inputs('a')) || []).filter(function (x) { return x[3] === 'key'; })[0]; return !!k && k[1] === '' && /^set/.test(k[2]); });
  const html = await page('T.mounts.a.box.innerHTML');
  return (!!before && before[2] === 'not set' && !!saved && !!after && String(html).indexOf('zsecretkey123') === -1) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('removing the key takes two presses', 0.2, async function () {
  await press('a', 'Remove key');
  await sleep(500);
  const still = (((await held(W.alpha)) || {}).secretsSet || []).join();
  await page("(function () { var b = T.shown('a', 'button[data-armed]')[0]; if (b) b.click(); })()");
  const gone = await soon(async function () { return (((await held(W.alpha)) || {}).secretsSet || ['x']).length === 0; });
  return (still === 'key' && !!gone) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
// goal/G49.49, box point 13: "A provider row has refuseMultipleRequests, yes or no, no by default, a tick in its detail."
const tick = function (n) { return page('(function () { var t = T.shown(' + JSON.stringify(n) + ', "input[type=checkbox]")[0]; return t ? t.checked : null; }())'); };
const click = function (n) { return page('(function () { var t = T.shown(' + JSON.stringify(n) + ', "input[type=checkbox]")[0]; if (!t) return false; t.click(); return true; }())'); };
const refuses = async function () { return ((await held(W.alpha)) || {}).refuseMultipleRequests; };
test.run('it has a tick, off by default, that saves refuseMultipleRequests on and off', 0.2, async function () {
  if ((await tick('a')) !== false || (await refuses()) !== false) return false;
  await click('a');
  const on = await soon(async function () { return (await refuses()) === true && (await tick('a')) === true; });
  if (!on) return false;
  await click('a');
  return (!!(await soon(async function () { return (await refuses()) === false && (await tick('a')) === false; }))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('a delete the node refuses says why', 0.2, async function () {
  await arm('a', 'Delete');
  const said = await says('a', 'a pairing row names this provider');
  return (!!said && !!(await held(W.alpha))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('a provider deleted calls close', 0.2, async function () {
  await mountOne('b', W.beta);
  await soon(async function () { return ((await inputs('b')) || []).some(function (x) { return x[1] === 'zbeta'; }); });
  await arm('b', 'Delete');
  return (!!(await soon(function () { return page('T.mounts.b.closed > 0'); }))) || false;
}, test.limit.slow, { why: 'it waits for the page to draw' });
test.run('destroy empties its host', 0.2, async function () {
  return (await page('(function () { var m = T.mounts.a; if (!m || !m.made) return false; m.made.destroy(); return m.box.innerHTML === ""; }())')) === true;
}, test.limit.slow, { why: 'it waits for the page to draw' });
