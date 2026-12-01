'use strict';

// spirit/run/spirit/bundle/entry/client/test/script.js
// The tests of spirit/bundle/entry/client/script.js, and of no other module (spec: ./script.md). Its own test, owed since the rule
// "every production script has its own test" (goal/G47.1, box v72).
// What a client knows of what a node's bundles hold (goal/G49.39, box v12: "spirit.bundle.entry (Andy: \"wsl wins\"): add/get/delete
// {owner, label, path}"): the rows of node.db's entry table, from the node's job spirit.bundle.entry, each changed row, gone when
// deleted; no number (Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and profoundly IDIOTIC").
// It runs as it does: in a window of its own beside the real spirit.client (spirit/client/script.js), the stream's events handed
// in as spirit.client hands them (takeJob). In node it comes with its branch's script (spirit/bundle/entry/script.js).

// spirit.js, the loader, first and alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../../script.js');
const vm = require('vm');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/bundle/entry/client/script.js';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';

// A window of its own: the real spirit.client, then the file, as a page loads them.
function world() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  win.spirit.requireScript(SUBJECT);
  const D = win.spirit.client;
  // goal/G49.23: the reads stand at the client's path, spirit.bundle.entry.client.
  const X = win.spirit.bundle && win.spirit.bundle.entry && win.spirit.bundle.entry.client;
  return { D: D, X: X, job: function (job) { D.takeJob(job, SENDER); } };
}
const job = function (data) { return { id: 'spirit.bundle.entry', data: data }; };
const K = function (owner, label, p) { return owner + '\n' + label + '\n' + p; };

let w = null;

test.run('in node, requiring spirit/bundle/entry/script.js brings the entry table\'s client, at spirit.bundle.entry.client', 0.2, async function () {
  const S = globalThis.spirit;
  let threw = null;
  try { await Promise.resolve(S.requireScript('spirit/bundle/entry/script.js')); } catch (e) { threw = e; }
  const X = S.bundle && S.bundle.entry && S.bundle.entry.client;
  return (!threw && !!X && typeof X.row === 'function') || false;
}, test.limit.quick);
test.run('run beside spirit.client, it makes its reads there: row, rows, watch, keyOf', 0.2, function () {
  try { w = world(); } catch (e) { w = null; return false; }
  return (!!w.X && ['row', 'rows', 'watch', 'keyOf'].every(function (f) { return typeof w.X[f] === 'function'; })) || false;
}, test.limit.quick);
test.run('a row of the spirit.bundle.entry job is kept by owner, label and path, as { owner, label, path }, nothing else of it', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { owner: 'node', label: 'friends', path: 'spirit.fs.read', id: 7, extra: 'dropped' } }));
  return same(w.X.row(K('node', 'friends', 'spirit.fs.read')), { owner: 'node', label: 'friends', path: 'spirit.fs.read' }) || false;
}, test.limit.quick);
test.run('keyOf names a row by its owner, its label and its path, each after a newline', 0.2, function () {
  if (!w) return false;
  return (w.X.keyOf({ owner: 'node', label: 'friends', path: 'spirit.fs' }) === K('node', 'friends', 'spirit.fs')) || false;
}, test.limit.quick);
test.run('two paths of one bundle are two rows', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { owner: 'node', label: 'friends', path: 'spirit.contact' } }));
  return same(Object.keys(w.X.rows()).sort(), [K('node', 'friends', 'spirit.contact'), K('node', 'friends', 'spirit.fs.read')]) || false;
}, test.limit.quick);
test.run('a row that names no owner, no label or no path keeps nothing', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { label: 'x', path: 'spirit.fs' } }));
  w.job(job({ row: { owner: 'node', path: 'spirit.fs' } }));
  w.job(job({ row: { owner: 'node', label: 'x' } }));
  return Object.keys(w.X.rows()).length === 2 || false;
}, test.limit.quick);
test.run('a row gone is let go', 0.2, function () {
  if (!w) return false;
  w.job(job({ row: { owner: 'node', label: 'friends', path: 'spirit.job' } }));
  const had = !!w.X.row(K('node', 'friends', 'spirit.job'));
  w.job(job({ row: { owner: 'node', label: 'friends', path: 'spirit.job' }, gone: true }));
  return (had && w.X.row(K('node', 'friends', 'spirit.job')) === null) || false;
}, test.limit.quick);
test.run('a job of another id keeps nothing', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'spirit.bundle', data: { row: { owner: 'node', label: 'friends', path: 'spirit.net' } } });
  return (w.X.row(K('node', 'friends', 'spirit.net')) === null && Object.keys(w.X.rows()).length === 2) || false;
}, test.limit.quick);
test.run('row of no key answers null', 0.2, function () {
  if (!w) return false;
  return (w.X.row(null) === null && w.X.row('') === null && w.X.row(K('node', 'never', 'spirit.fs')) === null) || false;
}, test.limit.quick);
test.run('watch hears each change by the row\'s key, undefined once gone, and nothing once released', 0.2, function () {
  if (!w) return false;
  const heard = [];
  const off = w.X.watch(function (key, r) { heard.push([key, r ? r.path : r]); });
  w.job(job({ row: { owner: 'node', label: 'h', path: 'spirit.peer' } }));
  w.job(job({ row: { owner: 'node', label: 'h', path: 'spirit.peer' }, gone: true }));
  off();
  w.job(job({ row: { owner: 'node', label: 'h', path: 'spirit.grant' } }));
  return (typeof off === 'function' && same(heard, [[K('node', 'h', 'spirit.peer'), 'spirit.peer'], [K('node', 'h', 'spirit.peer'), undefined]])) || false;
}, test.limit.quick);
// NO NODE IN A PATH (goal/G49.39, box v12; Andy: "WE FUCKING ABANDONED IN-MEMORY PER-PEER CACHING."): the table's whole path is the
// branch's path, then the table.
test.run('branch is the rows\' whole path, spirit.bundle.entry/ and its table, no node in it', 0.2, function () {
  if (!w) return false;
  const pre = 'spirit.bundle.entry/';
  return (typeof w.X.branch === 'string' && w.X.branch.indexOf(pre) === 0 && w.X.branch.length > pre.length && w.X.branch.indexOf(SENDER) === -1) || false;
}, test.limit.quick);
