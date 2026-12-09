'use strict';


const LOADER = require('../../../script.js');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/grant/client/script.js';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';
const U1 = 'MCowBQYDK2VwAyEAgrantClientTest1AAAAAAAAAAAAAAAAAAAAAAAAA=';
const U2 = 'MCowBQYDK2VwAyEAgrantClientTest2AAAAAAAAAAAAAAAAAAAAAAAAA=';

function world(page) {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = page ? { isBrowser: function () { return true; }, nodeFacts: { key: SENDER } } : {};
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  win.spirit.requireScript(SUBJECT);
  const D = win.spirit.client;
  const X = win.spirit.grant && win.spirit.grant.client;
  return { D: D, X: X, job: function (job, from) { D.takeJob(job, from || SENDER); } };
}
const job = function (data) { return { id: 'spirit.grant', data: data }; };

let w = null;

test.run('in node, requiring spirit/grant/script.js brings the grant table\'s client, at spirit.grant.client', 0.2, async function () {
  const S = globalThis.spirit;
  let threw = null;
  try { await Promise.resolve(S.requireScript('spirit/grant/script.js')); } catch (e) { threw = e; }
  const X = S.grant && S.grant.client;
  return (!threw && !!X && typeof X.row === 'function') || false;
}, test.limit.quick);
test.run('run beside spirit.client, it makes its reads there', 0.2, function () {
  try { w = world(false); } catch (e) { w = null; return false; }
  return (!!w.X && typeof w.X.row === 'function' && typeof w.X.rows === 'function' && typeof w.X.watch === 'function' && typeof w.X.grantKey === 'function') || false;
}, test.limit.quick);
test.run('grantKey is the key, a newline, and the path', 0.2, function () {
  if (!w) return false;
  return (w.X.grantKey(U1, 'spirit.desk') === U1 + '\nspirit.desk' && w.X.grantKey(7, 8) === '7\n8') || false;
}, test.limit.quick);
test.run('a grant given is kept whole, by its key and path', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { key: U1, path: 'spirit.desk', bundle: 3, by: 'node' } }));
  return same(w.X.row(w.X.grantKey(U1, 'spirit.desk')), { key: U1, path: 'spirit.desk', bundle: 3, by: 'node' }) || false;
}, test.limit.quick);
test.run('the same key on another path is another grant', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { key: U1, path: 'spirit.fs' } }));
  return (!!w.X.row(w.X.grantKey(U1, 'spirit.fs')) && w.X.row(w.X.grantKey(U1, 'spirit.desk')).bundle === 3) || false;
}, test.limit.quick);
test.run('a grant given again replaces the one kept', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { key: U1, path: 'spirit.desk', bundle: 4 } }));
  return same(w.X.row(w.X.grantKey(U1, 'spirit.desk')), { key: U1, path: 'spirit.desk', bundle: 4 }) || false;
}, test.limit.quick);
test.run('a grant taken back is let go', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { key: U2, path: 'spirit.job' } }));
  const had = !!w.X.row(w.X.grantKey(U2, 'spirit.job'));
  w.job(job({ row: { key: U2, path: 'spirit.job' }, gone: true }));
  return (had && w.X.row(w.X.grantKey(U2, 'spirit.job')) === null) || false;
}, test.limit.quick);
test.run('a row with no key or no path, or a job of another id, keeps nothing', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { path: 'spirit.app' } }));
  w.job(job({ row: { key: U2 } }));
  w.job({ id: 'spirit.bundle', data: { row: { key: U2, path: 'spirit.app' } } });
  return same(Object.keys(w.X.rows()).sort(), [w.X.grantKey(U1, 'spirit.desk'), w.X.grantKey(U1, 'spirit.fs')].sort()) || false;
}, test.limit.quick);
test.run('row of no id answers null', 0.2, function () {
  if (!w) return false;
  return (w.X.row(null) === null && w.X.row('') === null && w.X.row(w.X.grantKey(U2, 'nowhere')) === null) || false;
}, test.limit.quick);
test.run('watch hears each change by the grant\'s id, undefined once gone, and nothing once released', 0.2, function () {
  if (!w) return false;
  const heard = [];
  const off = w.X.watch(function (id, r) { heard.push([id, r ? r.path : r]); });
  w.job(job({ row: { key: U2, path: 'spirit.app' } }));
  w.job(job({ row: { key: U2, path: 'spirit.app' }, gone: true }));
  off();
  w.job(job({ row: { key: U2, path: 'spirit.icon' } }));
  const id = w.X.grantKey(U2, 'spirit.app');
  return (typeof off === 'function' && same(heard, [[id, 'spirit.app'], [id, undefined]])) || false;
}, test.limit.quick);
test.run('branch is the grants\' whole path, spirit.grant/ and its table, no node in it', 0.2, function () {
  if (!w) return false;
  const pre = 'spirit.grant/';
  return (typeof w.X.branch === 'string' && w.X.branch.indexOf(pre) === 0 && w.X.branch.length > pre.length) || false;
}, test.limit.quick);
