'use strict';

// spirit/run/spirit/fs/client/test/script.js
// The tests of spirit/fs/client/script.js, and of no other module (spec: ./script.md). Its own test, owed since the rule "every
// production script has its own test" (goal/G47.1, box v72).
// What a client knows of a node's files (goal/G41.28): the tree the spirit.fs job streams (goal/G30.18), and the icon set.
// It runs as it does: in a window of its own beside the real spirit.client (spirit/client/script.js), which it writes into, the
// stream's events handed in as spirit.client hands them (takeJob, takeRename), each from the node that served it. In node
// it comes with the branch's api.js (spirit.requireScript('spirit/fs/script.js')), the one script that requires it. The reads alone are read, never a branch.

const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/fs/client/script.js';
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
// Two nodes' public keys, base64 with a + and a / in them, as a node's key is.
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';

// The store at its place since goal/G49.23, spirit.client (no spirit.required).
// A window of its own: the real spirit.client, then the file, as a page loads them. Each translator the file adds is kept,
// so an event spirit.client hands no suite (a job gone) can be handed as spirit.client hands it.
function world() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  const D = win.spirit.client;
  const translators = [];
  const add = D.addTranslator;
  D.addTranslator = function (t) { translators.push(t); return add(t); };
  win.spirit.requireScript(SUBJECT);
  // goal/G49.23: the store hands no branch out by name; the reads stand at the client's path, spirit.fs.client, and its rows
  // are the store's under the branch spirit.fs.
  const X = win.spirit.fs && win.spirit.fs.client;
  return { win: win, D: D, X: X, translators: translators,
    job: function (job, from) { D.takeJob(job, from || SENDER); } };
}

// What the tests make, each in order, read by the tests after it.
let w = null;

test.run('in node, requiring spirit/fs/script.js brings its client, which stands at spirit.fs.client', 0.2, async function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const S = globalThis.spirit;
  let threw = null;
  try { await Promise.resolve(S.requireScript('spirit/fs/script.js')); } catch (e) { threw = e; }
  // goal/G49.23: a client stands at its path, spirit.fs.client; the store hands no branch out by name.
  const X = S.fs && S.fs.client;
  return (!threw && !!X && typeof X === 'object') || false;
}, test.limit.quick);
test.run('run beside spirit.client, it makes its branch there', 0.2, function () {
  try { w = world(); } catch (e) { w = null; return false; }
  return (!!w.X && typeof w.X === 'object') || false;
}, test.limit.quick);

const cmd = function (c) { return { id: 'spirit.fs', data: { command: c } }; };
const W = { quiet: [] };

// goal/G30.18: a connecting page is handed the tree as create commands, then treeComplete
test.run('a tree is handed over, a folder and two files in it, with a watcher listening', 0.2, function () {
  if (!w) return false;
  W.ready0 = w.X.ready();
  W.off = w.X.watch(function (p, r) { W.quiet.push([p, r ? r.kind : r]); });
  w.job(cmd({ op: 'createDirectory', path: 'media' }));
  w.job(cmd({ op: 'createFile', path: 'media/a.txt', size: 3, modified: 100, core: true }));
  w.job(cmd({ op: 'createFile', path: 'media/b.txt', size: 4, modified: 200, core: 'yes' }));
  W.before = W.quiet.slice();
  w.job({ id: 'spirit.fs', data: { treeComplete: true } });
  return true;
}, test.limit.quick);
test.run('the tree fills quietly, and its watchers hear one word at the end', 0.2, function () {
  if (!w) return false;
  return (W.before.length === 0 && same(W.quiet, [['', undefined]])) || false;
}, test.limit.quick);
test.run('ready is true once the whole tree has come, never before', 0.2, function () {
  if (!w) return false;
  return (W.ready0 === false && w.X.ready() === true) || false;
}, test.limit.quick);
// goal/G49.1: every row also carries the app flag, false on a file (Andy's box: "Files are always app:false"); the api flag went with
// the old branch shape (goal/G49.38).
test.run('a folder is kept as a folder, a file as a file with its size and modified time', 0.2, function () {
  if (!w) return false;
  return (w.X.file('media').kind === 'folder' && same(w.X.file('media/a.txt'), { kind: 'file', size: 3, modified: 100, core: true, branch: false, app: false, live: false })) || false;
}, test.limit.quick);
// goal/G30.21: core, the node's word that the file is core, painted yellow by its row
test.run('core is true only where the node says true', 0.2, function () {
  if (!w) return false;
  return (w.X.file('media/b.txt').core === false && w.X.file('media').core === false) || false;
}, test.limit.quick);
test.run('after the tree each change is told by its path', 0.2, function () {
  if (!w) return false;
  W.quiet.length = 0;
  w.job(cmd({ op: 'createFile', path: 'c.txt', size: 1, modified: 300 }));
  return same(W.quiet, [['c.txt', 'file']]) || false;
}, test.limit.quick);
test.run('a file changed keeps its kind', 0.2, function () {
  if (!w) return false;
  w.job(cmd({ op: 'changeFile', path: 'media', size: 0, modified: 400 }));
  return w.X.file('media').kind === 'folder' || false;
}, test.limit.quick);
test.run('a watch of a path hears that one file alone, and nothing once released', 0.2, function () {
  if (!w) return false;
  const heard = [];
  const off = w.X.watch('c.txt', function (r) { heard.push(r ? r.size : r); });
  w.job(cmd({ op: 'changeFile', path: 'c.txt', size: 2, modified: 500 }));
  w.job(cmd({ op: 'changeFile', path: 'media/a.txt', size: 9, modified: 500 }));
  off();
  w.job(cmd({ op: 'changeFile', path: 'c.txt', size: 3, modified: 600 }));
  return same(heard, [2]) || false;
}, test.limit.quick);
test.run('a file deleted goes', 0.2, function () {
  if (!w) return false;
  w.job(cmd({ op: 'deleteFile', path: 'c.txt' }));
  return w.X.file('c.txt') === null || false;
}, test.limit.quick);
test.run('a folder deleted goes with everything under it, and nothing beside it', 0.2, function () {
  if (!w) return false;
  w.job(cmd({ op: 'createFile', path: 'media2/x.txt', size: 1, modified: 1 }));
  w.job(cmd({ op: 'deleteDirectory', path: 'media' }));
  return (same(Object.keys(w.X.files()), ['media2/x.txt'])) || false;
}, test.limit.quick);
test.run('a command without a path, or a job of another id, keeps nothing', 0.2, function () {
  if (!w) return false;
  w.job(cmd({ op: 'createFile' }));
  w.job({ id: 'spirit.job', data: { command: { op: 'createFile', path: 'y.txt' } } });
  return (same(Object.keys(w.X.files()), ['media2/x.txt']) && w.X.file('') === null) || false;
}, test.limit.quick);
// NO NODE IN A PATH (goal/G49.39, box v12: "no per-peer level in memory"; Andy: "WE FUCKING ABANDONED IN-MEMORY PER-PEER CACHING."):
// a table's whole path is the branch's path, then the table.
test.run('branch is the tree\'s whole path, spirit.fs/ and its table, no node in it', 0.2, function () {
  if (!w) return false;
  const pre = 'spirit.fs/';
  return (typeof w.X.branch === 'string' && w.X.branch.indexOf(pre) === 0 && w.X.branch.length > pre.length) || false;
}, test.limit.quick);

// the icon set (goal/G41.28): a set read again replaces it whole
test.run('icons.keep keeps each glyph with its keywords', 0.2, function () {
  if (!w) return false;
  w.X.icons.keep({ star: ['favourite', 'own'], bin: 'not a list' });
  return (same(w.X.icons.row('star'), { glyph: 'star', keywords: ['favourite', 'own'] }) && same(w.X.icons.row('bin'), { glyph: 'bin', keywords: [] })) || false;
}, test.limit.quick);
test.run('a set kept again replaces it whole', 0.2, function () {
  if (!w) return false;
  const heard = [];
  const off = w.X.icons.watch('bin', function (r) { heard.push(r); });
  w.X.icons.keep({ star: ['sky'] });
  off();
  return (w.X.icons.row('bin') === null && same(w.X.icons.row('star').keywords, ['sky']) && same(heard, [undefined])) || false;
}, test.limit.quick);
test.run("icons.branch is the set's whole path, spirit.fs/ and its table, apart from the tree's", 0.2, function () {
  if (!w) return false;
  return (typeof w.X.icons.branch === 'string' && w.X.icons.branch.indexOf('spirit.fs/') === 0 && w.X.icons.branch !== w.X.branch && w.X.icons.row('') === null) || false;
}, test.limit.quick);
