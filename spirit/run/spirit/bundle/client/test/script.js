'use strict';

// spirit/run/spirit/bundle/client/test/script.js
// The tests of spirit/bundle/client/script.js, and of no other module (spec: ./script.md). Its own test, owed since the rule
// "every production script has its own test" (goal/G47.1, box v72).
// What a client knows of a node's bundles (goal/G49.21, box v24): the rows of node.db's bundle table, from the node's job
// spirit.bundle, each changed row, gone when deleted.
// It runs as it does: in a window of its own beside the real spirit.client (spirit/client/script.js), which it writes into, the
// stream's events handed in as spirit.client hands them (takeJob), each from the node that served it. In node it comes with
// its branch's script (spirit.requireScript('spirit/bundle/script.js')), the one script that requires it. The reads alone are read.

// spirit.js, the loader, first and alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../script.js');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/bundle/client/script.js';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
// Two nodes' public keys, base64 with a + and a / in them, as a node's key is.
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';

// A window of its own: the real spirit.client, then the file, as a page loads them. page true: spirit.isBrowser() true and
// the page's node known (spirit.nodeFacts.key), so a row another node served is filed under that node.
function world(page) {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = page ? { isBrowser: function () { return true; }, nodeFacts: { key: SENDER } } : {};
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  win.spirit.requireScript(SUBJECT);
  const D = win.spirit.client;
  // goal/G49.23: the reads stand at the client's path, spirit.bundle.client; its rows are the store's under the branch spirit.bundle.
  const X = win.spirit.bundle && win.spirit.bundle.client;
  return { D: D, X: X, job: function (job, from) { D.takeJob(job, from || SENDER); } };
}
const job = function (data) { return { id: 'spirit.bundle', data: data }; };

// What the tests make, each in order, read by the tests after it.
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
// A BUNDLE IS KNOWN BY ITS OWNER AND LABEL, NO NUMBER (goal/G49.39, box v12: "a bundle is known by its owner and its label"; Andy: "ANY
// REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly IDIOTIC"): a row is kept under keyOf, owner, a newline
// and the label, as { owner, label }, and nothing else of what the job carried.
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
// NO NODE IN A PATH (goal/G49.39, box v12: "no per-peer level in memory"; Andy: "WE FUCKING ABANDONED IN-MEMORY PER-PEER CACHING."):
// a table's whole path is the branch's path, then the table.
test.run('branch is the rows\' whole path, spirit.bundle/ and its table, no node in it', 0.2, function () {
  if (!w) return false;
  const pre = 'spirit.bundle/';
  return (typeof w.X.branch === 'string' && w.X.branch.indexOf(pre) === 0 && w.X.branch.length > pre.length) || false;
}, test.limit.quick);
