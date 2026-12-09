'use strict';


const LOADER = require('../../../script.js');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/bundle/client/script.js';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';

function world(page) {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = page ? { isBrowser: function () { return true; }, nodeFacts: { key: SENDER } } : {};
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  win.spirit.requireScript(SUBJECT);
  const D = win.spirit.client;
  const X = win.spirit.bundle && win.spirit.bundle.client;
  return { D: D, X: X, job: function (job, from) { D.takeJob(job, from || SENDER); } };
}
const job = function (data) { return { id: 'spirit.bundle', data: data }; };

let w = null;

test.run('in node, requiring spirit/bundle/script.js brings the bundle table\'s client, at spirit.bundle.client', 0.2, async function () {
  const S = globalThis.spirit;
  let threw = null;
  try { await Promise.resolve(S.requireScript('spirit/bundle/script.js')); } catch (e) { threw = e; }
  const X = S.bundle && S.bundle.client;
  return (!threw && !!X && typeof X.row === 'function') || false;
}, test.limit.quick);
test.run('run beside spirit.client, it makes its reads there', 0.2, function () {
  try { w = world(false); } catch (e) { w = null; return false; }
  return (!!w.X && typeof w.X.row === 'function' && typeof w.X.rows === 'function' && typeof w.X.watch === 'function') || false;
}, test.limit.quick);
const K = function (owner, label) { return owner + '\n' + label; };
test.run('a row of the spirit.bundle job is kept by its owner and label, as { owner, label }, nothing else of it', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { owner: 'node', label: 'friends', id: 3, extra: 'dropped' } }));
  return same(w.X.row(K('node', 'friends')), { owner: 'node', label: 'friends' }) || false;
}, test.limit.quick);
test.run('keyOf names a row by its owner, a newline and its label', 0.2, function () {
  if (!w) return false;
  return (typeof w.X.keyOf === 'function' && w.X.keyOf({ owner: 'node', label: 'friends' }) === K('node', 'friends')) || false;
}, test.limit.quick);
test.run('a row that names no owner, or no label, keeps nothing', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { label: 'no owner' } }));
  w.job(job({ row: { owner: 'node' } }));
  return same(Object.keys(w.X.rows()), [K('node', 'friends')]) || false;
}, test.limit.quick);
test.run('a row gone is let go', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { owner: 'node', label: 'gone soon' } }));
  const had = !!w.X.row(K('node', 'gone soon'));
  w.job(job({ row: { owner: 'node', label: 'gone soon' }, gone: true }));
  return (had && w.X.row(K('node', 'gone soon')) === null) || false;
}, test.limit.quick);
test.run('a job of another id keeps nothing', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'spirit.bundle.entry', data: { row: { owner: 'node', label: 'not mine' } } });
  return (w.X.row(K('node', 'not mine')) === null && same(Object.keys(w.X.rows()), [K('node', 'friends')])) || false;
}, test.limit.quick);
test.run('row of no key answers null', 0.2, function () {
  if (!w) return false;
  return (w.X.row(null) === null && w.X.row('') === null && w.X.row(K('node', 'never')) === null) || false;
}, test.limit.quick);
test.run('watch hears each change by the row\'s key, undefined once gone, and nothing once released', 0.2, function () {
  if (!w) return false;
  const heard = [];
  const off = w.X.watch(function (key, r) { heard.push([key, r ? r.label : r]); });
  w.job(job({ row: { owner: 'node', label: 'heard' } }));
  w.job(job({ row: { owner: 'node', label: 'heard' }, gone: true }));
  off();
  w.job(job({ row: { owner: 'node', label: 'not heard' } }));
  return (typeof off === 'function' && same(heard, [[K('node', 'heard'), 'heard'], [K('node', 'heard'), undefined]])) || false;
}, test.limit.quick);
test.run('branch is the rows\' whole path, spirit.bundle/ and its table, no node in it', 0.2, function () {
  if (!w) return false;
  const pre = 'spirit.bundle/';
  return (typeof w.X.branch === 'string' && w.X.branch.indexOf(pre) === 0 && w.X.branch.length > pre.length) || false;
}, test.limit.quick);
