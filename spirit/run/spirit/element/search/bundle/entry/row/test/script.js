'use strict';
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../../../../script.js');

// spirit/run/spirit/element/search/bundle/entry/row/test/script.js
// The tests of spirit/element/search/bundle/entry/row/script.js, and of no other module (spec: ./script.md; goal/G41.14, the branch
// row; goal/G49.39, box v12: a bundle's entry, known by its bundle and one path, no number). The browser file runs in node on a
// BARE window (rule/26): nothing is on the page until the row requires it. The shared row element is put there real; the arming
// button is a stand-in that records what it was handed. The entry branch is the spirit object's, each call recorded. The page's
// data set is real, and so is the entry branch's client (spirit/bundle/entry/client/script.js), brought by the branch's script.js
// as the element requires it, the page's node known as spirit.startPage makes it known.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'bundle', 'entry', 'row', 'script.js');

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

// A cell as the list hands one to mount: its html set by the paint, a button in it found as a page would find it.
function cell() {
  const c = { kids: [], html: '' };
  Object.defineProperty(c, 'innerHTML', { get: function () { return c.html; }, set: function (v) {
    c.html = String(v); c.kids.length = 0;
    const b = /<button[^>]*data-action="([^"]+)"[^>]*>([^<]*)</.exec(c.html);
    if (b) c.kids.push({ tag: 'button', action: b[1], textContent: b[2], getAttribute: function (k) { return k === 'data-action' ? b[1] : null; } });
  } });
  c.querySelector = function (sel) { const m = /^\[data-action="([^"]+)"\]$/.exec(sel); return m ? c.kids.filter(function (k) { return k.action === m[1]; })[0] || null : null; };
  return c;
}

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let recording = true;
let asked, required, loaded, armed, DATA, V, E, A, el, cells, del, live;
const ROW = { owner: 'node', label: 'Readers', path: 'spirit.fs.read' };
const KEY = 'node\nReaders\nspirit.fs.read';
const hasA = function () { return !!(A && typeof A.row === 'function'); };
const rowEl = function () { return E && E.search && E.search.bundle && E.search.bundle.entry && E.search.bundle.entry.row; };
const hasRow = function () { return hasA() && !!(rowEl() && typeof rowEl().create === 'function'); };

test.run("the entry row runs on a bare window, with the page's data set and the entry branch's client real", 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  asked = [];
  required = [];
  armed = [];
  // The entry branch's verbs, one per operation (goal/G49.39): add, get, search, delete, each call recorded with its verb as call.
  const entryBranch = {};
  ['add', 'get', 'search', 'delete'].forEach(function (v) { entryBranch[v] = function (a) { asked.push(Object.assign({ call: v }, a)); return Promise.resolve({ ok: true }); }; });
  const STANDS = {
    'spirit/element/row/script.js': function () { return PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'element', 'row', 'script.js')); },
    'spirit/element/armingButton/script.js': function () { return { attach: function (b, o) { armed.push({ button: b, o: o }); return b; } }; },
  };
  const made = {};
  global.document = { createElement: function () { return {}; } };
  global.window = { spirit: { escapeHtml: function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }, readyPromise: Promise.resolve({}), element: {} } };
  PAGE_LOAD.pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  // The page's one data set (spirit/client/script.js): the stream's entry rows land there (goal/G49.23: run as the page runs it).
  DATA = PAGE_LOAD.runAsPage('spirit/client/script.js');
  // THE PAGE KNOWS ITS NODE (goal/G41.28): spirit.startPage asks node.card, keeps the key and hands it to the data set.
  const NODE_KEY = 'nOdE+key/one==';
  global.window.spirit.nodeFacts = { key: NODE_KEY };
  DATA.homeNode(NODE_KEY);
  // The entry branch's rows are filed by its client at rows/<owner, newline, label, newline, path>.
  V = DATA.viewAt(null, 'spirit.bundle.entry');
  global.window.spirit.requireScript = function (p) {
    if (recording) required.push(String(p));
    // The entry branch's script.js brings its client, as the real one does; what the client asks as it runs is the branch's.
    if (p === 'spirit/bundle/entry/script.js' && !entryBranch.client) {
      const was = recording; recording = false;
      try { entryBranch.client = PAGE_LOAD.runAsPage('spirit/bundle/entry/client/script.js'); } finally { recording = was; }
      return Promise.resolve(entryBranch);
    }
    if (p === 'spirit/bundle/entry/script.js') return Promise.resolve(entryBranch);
    if (p === 'spirit/client/script.js') return Promise.resolve(DATA);
    if (!Object.prototype.hasOwnProperty.call(STANDS, p)) return Promise.reject(new Error('no stand-in for ' + p));
    if (!Object.prototype.hasOwnProperty.call(made, p)) made[p] = STANDS[p]();
    return Promise.resolve(made[p]);
  };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  E = global.window.spirit.element || {};
  A = entryBranch.client;
  // What the file required as it ran, kept apart from what the runner asks of the page later.
  loaded = required.slice();
  return true;
}, test.limit.quick);

// it loads what it uses itself (rule/26)
test.run('it requires the shared row element and the arming button through spirit.requireScript', 0.2, function () {
  if (!required) return false;
  return ['spirit/element/row/script.js', 'spirit/element/armingButton/script.js'].every(function (p) { return required.indexOf(p) !== -1; }) ? true : false;
}, test.limit.quick);
test.run("it requires the entry branch's interface, spirit/bundle/entry/script.js, and no client script, and the entry rows it brings are on the page", 0.2, function () {
  if (!loaded) return false;
  return loaded.indexOf('spirit/bundle/entry/script.js') !== -1 && !loaded.some(function (p) { return /\/client\/script\.js$/.test(p); }) && hasA() ? true : false;
}, test.limit.quick);
test.run('it registers spirit.element.search.bundle.entry.row.create', 0.2, function () {
  return hasRow() ? true : false;
}, test.limit.quick);

// an entry row: its path and Delete, keyed by its bundle and path, no number (goal/G49.39, box v12)
test.run("it is a row element of kind entry, keyed by its bundle's owner and label and its path, newlines between, and no number in its row", 0.2, function () {
  if (!hasRow()) return false;
  el = rowEl().create({ owner: 'node', label: 'Readers', path: 'spirit.fs<x>' });
  return (el.kind === 'entry' && el.key === 'node\nReaders\nspirit.fs<x>' && el.row.path === 'spirit.fs<x>' && el.row.owner === 'node' && el.row.label === 'Readers' && !('id' in el.row)) || false;
}, test.limit.quick);
test.run('its fields are path and delete, in that order', 0.2, function () {
  if (!el) return false;
  cells = {}; (el.cells() || []).forEach(function (c) { cells[c.name] = c.html; });
  return JSON.stringify(Object.keys(cells)) === '["path","delete"]' ? true : false;
}, test.limit.quick);
test.run('its path is drawn escaped', 0.2, function () {
  if (!cells) return false;
  return cells.path === 'spirit.fs&lt;x>' ? true : false;
}, test.limit.quick);
test.run('delete is a button naming its action', 0.2, function () {
  if (!cells) return false;
  return /data-action="delete"/.test(cells.delete || '') ? true : false;
}, test.limit.quick);

// Delete asks are-you-sure
test.run('once mounted, its Delete is an arming button, and nothing is asked yet', 0.2, async function () {
  if (!hasRow()) return false;
  live = rowEl().create(ROW);
  live.mount({ path: cell(), delete: cell() });
  await settle();
  del = armed.filter(function (a) { return a.button && a.button.action === 'delete'; })[0];
  return !!del && typeof del.o.run === 'function' && asked.length === 0 ? true : false;
}, test.limit.quick);
test.run('the second press of Delete asks spirit.bundle.entry.delete for the entry by its owner, label and path, and nothing else', 0.2, async function () {
  if (!del) return false;
  await del.o.run(); await settle();
  const a = asked[0] || {};
  return (asked.length === 1 && a.call === 'delete' && a.owner === 'node' && a.label === 'Readers' && a.path === 'spirit.fs.read' &&
    JSON.stringify(Object.keys(a).sort()) === '["call","label","owner","path"]') || false;
}, test.limit.quick);

// the type's own element takes the node's entry rows from the stream (goal/G41.14; goal/G49.39: its own job, spirit.bundle.entry)
// A row's bundle and path are its key and never change, so a published row is either that entry or another one.
test.run("another entry's row reaching the page changes nothing here", 0.2, async function () {
  if (!live) return false;
  V.set('rows/node\nReaders\nspirit.desk', { owner: 'node', label: 'Readers', path: 'spirit.desk' });
  await settle();
  return live.row.path === 'spirit.fs.read' ? true : false;
}, test.limit.quick);
test.run("an entry row published lands in the entry branch's rows by its owner, label and path, through the client its script.js brings", 0.2, function () {
  if (!hasA()) return false;
  DATA.takeJob({ id: 'spirit.bundle.entry', data: { row: ROW } });
  return JSON.stringify(A.row(KEY)) === JSON.stringify(ROW) ? true : false;
}, test.limit.quick);
test.run('a row published again is kept once, under the same key', 0.2, function () {
  if (!hasA()) return false;
  DATA.takeJob({ id: 'spirit.bundle.entry', data: { row: ROW } });
  return Object.keys(A.rows()).filter(function (k) { return k === KEY; }).length === 1 ? true : false;
}, test.limit.quick);
test.run('a row published gone is taken out', 0.2, function () {
  if (!hasA()) return false;
  DATA.takeJob({ id: 'spirit.bundle.entry', data: { row: ROW, gone: true } });
  return A.row(KEY) === null ? true : false;
}, test.limit.quick);
test.run("the bundle job's rows, another job's rows and a row missing its owner, label or path write nothing in the entries", 0.2, function () {
  if (!hasA()) return false;
  const before = JSON.stringify(A.rows());
  DATA.takeJob({ id: 'spirit.bundle', data: { row: { owner: 'node', label: 'x' } } });
  DATA.takeJob({ id: 'spirit.contact', data: { row: ROW } });
  DATA.takeJob({ id: 'spirit.bundle.entry', data: { row: { owner: 'node', label: 'x' } } });
  DATA.takeJob({ id: 'spirit.bundle.entry', data: { row: { owner: 'node', path: 'spirit.fs' } } });
  DATA.takeJob({ id: 'spirit.bundle.entry', data: { row: { label: 'x', path: 'spirit.fs' } } });
  return JSON.stringify(A.rows()) === before ? true : false;
}, test.limit.quick);
