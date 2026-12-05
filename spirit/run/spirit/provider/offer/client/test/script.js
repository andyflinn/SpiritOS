'use strict';

// spirit/run/spirit/provider/offer/client/test/script.js
// The tests of spirit/provider/offer/client/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// A CLIENT'S ROWS (goal/G49.47). A scratch node and one headless Chrome: the page holds the branch, the node changes its rows.

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = S.requireScript('spirit/testicle/headLessChrome/script.js');

const MODULE = 'spirit/provider/offer/script.js';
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
test.run("a scratch node comes up, and its page holds the branch's client", 0.2, async function () {
  if (!(await up())) return false;
  await page("spirit.requireScript(" + JSON.stringify(MODULE) + ").then(function () { return true; })");
  return soon("!!(window.spirit.provider.offer.client && typeof window.spirit.provider.offer.client.row === 'function' && typeof window.spirit.provider.offer.client.rows === 'function' && typeof window.spirit.provider.offer.client.watch === 'function')");
}, test.limit.slow, SLOW);
test.run("branch is the path its rows stand at", 0.2, async function () {
  const b = await page("window.spirit.provider.offer.client.branch");
  return (typeof b === 'string' && /rows$/.test(b)) || false;
}, test.limit.slow, SLOW);
test.run("a row the node adds reaches row and rows", 0.2, async function () {
  await page("(function () { window.zseen = []; window.spirit.provider.offer.client.watch(function (k, v) { window.zseen.push([k, v ? v.label : null]); }); return true; }())");
  W.id = await (async function () { const p = idOf(await call('spirit.provider.add', { icon: 'a', label: 'zhost', url: 'http://127.0.0.1:8881/v1', secrets: { key: 'zsecretvalue' } })); return idOf(await call('spirit.provider.offer.add', { api: API, provider: p, icon: 'a', label: 'zone' })); }());
  if (!W.id) return false;
  return soon("(function () { var r = window.spirit.provider.offer.client.row(" + JSON.stringify(W.id) + "); return !!r && r.label === 'zone' && JSON.stringify(window.spirit.provider.offer.client.rows()).indexOf(" + JSON.stringify(W.id) + ") !== -1; }())");
}, test.limit.slow, SLOW);
test.run("a row holds no secret", 0.2, async function () {
  const r = await page("JSON.stringify(window.spirit.provider.offer.client.row(" + JSON.stringify(W.id) + "))");
  return (typeof r === 'string' && r.indexOf('zone') !== -1 && r.indexOf('zsecretvalue') === -1) || false;
}, test.limit.slow, SLOW);
test.run("watch is told a changed row with its id", 0.2, async function () {
  await call('spirit.provider.offer.set', { id: W.id, label: 'ztwo' });
  return soon("window.zseen.some(function (s) { return s[0] === " + JSON.stringify(W.id) + " && s[1] === 'ztwo'; })");
}, test.limit.slow, SLOW);
test.run("a row deleted on the node is gone from it", 0.2, async function () {
  const there = await page("!!window.spirit.provider.offer.client.row(" + JSON.stringify(W.id) + ")");
  await call('spirit.provider.offer.delete', { id: W.id });
  return (there === true && (await soon("!window.spirit.provider.offer.client.row(" + JSON.stringify(W.id) + ")"))) || false;
}, test.limit.slow, SLOW);
