'use strict';
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../../../../script.js');

// spirit/run/spirit/element/search/bundle/entry/list/test/script.js
// The tests of spirit/element/search/bundle/entry/list/script.js, and of no other module (spec: ./script.md; goal/G41.14, the branch
// list; goal/G49.39, box v12: a bundle's entries, known by bundle and one path, no number). The browser file runs in node on a BARE
// window (rule/26): nothing is on the page until the list requires it. Then the search element is a recorder in its place, so this
// tests the list and not the search under it; the row element and the branch picker are stand-ins that keep what they were handed.
// The entry branch is the spirit object's, each search recorded; its client, spirit/bundle/entry/client/script.js, is the real one,
// on the page's real data set.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'bundle', 'entry', 'list', 'script.js');
const ROW_EL = 'spirit/element/search/bundle/entry/row/script.js';
const PICKER = 'spirit/element/search/branch/script.js';

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function node(tag) {
  const heard = {};
  const n = { tag: tag, kids: [], style: {}, hidden: false, className: '', value: '',
    appendChild: function (c) { n.kids.push(c); return c; },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    removeEventListener: function () {},
    dispatchEvent: function (e) { (heard[e.type] || []).slice().forEach(function (fn) { fn(e); }); return true; } };
  let html = '';
  Object.defineProperty(n, 'innerHTML', { get: function () { return html; }, set: function (v) { html = String(v); n.kids.length = 0; } });
  return n;
}
function within(root, x) { if (root === x) return true; return (root.kids || []).some(function (k) { return within(k, x); }); }

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let asked, required, loaded, lists, pickers, E, host, made, l, o, picker, sel, entryClient, got;
const BUNDLE = { owner: 'node', label: 'Readers' };
const ITEM = { owner: 'node', label: 'Readers', path: 'spirit.fs.read' };
const listEl = function () { return E && E.search && E.search.bundle && E.search.bundle.entry && E.search.bundle.entry.list; };
const listed = function () { return !!(listEl() && typeof listEl().create === 'function'); };

test.run("the entry list runs on a bare window, with the page's data set real", 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  asked = [];
  required = [];
  lists = [];
  pickers = [];
  // The entry branch's search, one verb (goal/G49.39): each ask recorded.
  const entryBranch = { search: function (a) { asked.push(a); return Promise.resolve({ items: [{ key: 'node\nReaders\nspirit.fs.read', label: JSON.stringify(ITEM) }], more: false }); } };
  const STANDS = {};
  STANDS['spirit/element/search/script.js'] = function () { return { create: function (h, op) {
    const x = { host: h, o: op, refreshes: 0, destroyed: false, refresh: function () { x.refreshes += 1; }, redraw: function () {}, destroy: function () { x.destroyed = true; } };
    lists.push(x); return x;
  } }; };
  STANDS[ROW_EL] = function () { return { create: function (row) { return { kind: 'entry', row: row }; } }; };
  // The branch picker: the shell's element shape (goal/G41.19), a value that is the chosen branch's path, '' for every branch.
  STANDS[PICKER] = function () { return { create: function (c, op) { const p = node('picker'); p.o = op || {}; p.container = c; p.value = ''; p.destroyed = false; p.destroy = function () { p.destroyed = true; }; pickers.push(p); c.appendChild(p); return p; } }; };
  global.Event = function (type, op) { this.type = type; this.bubbles = !!(op && op.bubbles); };
  global.document = { createElement: function (t) { return node(t); } };
  global.window = { spirit: { escapeHtml: function (s) { return String(s); }, readyPromise: Promise.resolve({}), element: {} } };
  PAGE_LOAD.pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  // The page's one data set (spirit/client/script.js), run as the page's loader runs it (goal/G49.23).
  const DATA = PAGE_LOAD.runAsPage('spirit/client/script.js');
  // The entry branch's store stands on its client at its place, spirit.bundle.entry.client (goal/G49.39, box v12).
  global.window.spirit.bundle = { entry: entryBranch };
  let recording = true;
  const made0 = {};
  entryClient = function () { return entryBranch.client; };
  global.window.spirit.requireScript = function (p) {
    if (recording) required.push(String(p));
    // The entry branch's script.js brings its client, as the real one does; what the client asks as it runs is the branch's.
    if (p === 'spirit/bundle/entry/script.js') {
      if (!entryBranch.client) { recording = false; try { entryBranch.client = PAGE_LOAD.runAsPage('spirit/bundle/entry/client/script.js'); } finally { recording = true; } }
      return Promise.resolve(entryBranch);
    }
    if (p === 'spirit/client/script.js') return Promise.resolve(DATA);
    if (!STANDS[p]) { const no = Promise.reject(new Error('no stand-in for ' + p)); no.catch(function () {}); return no; }
    if (!made0[p]) made0[p] = STANDS[p]();
    return Promise.resolve(made0[p]);
  };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  E = global.window.spirit.element || {};
  loaded = required.slice();
  return true;
}, test.limit.quick);

// it loads what it uses itself (rule/26)
test.run('it requires the search element, its row element and the branch picker through spirit.requireScript', 0.2, function () {
  if (!required) return false;
  return ['spirit/element/search/script.js', ROW_EL, PICKER].every(function (p) { return required.indexOf(p) !== -1; }) ? true : false;
}, test.limit.quick);
test.run("it requires the entry branch's interface, spirit/bundle/entry/script.js, and no client script of its own", 0.2, function () {
  if (!loaded) return false;
  return loaded.indexOf('spirit/bundle/entry/script.js') !== -1 && !loaded.some(function (p) { return /\/client\/script\.js$/.test(p); }) ? true : false;
}, test.limit.quick);
test.run('it registers spirit.element.search.bundle.entry.list.create', 0.2, function () {
  return listed() ? true : false;
}, test.limit.quick);

// one bundle's entries, searched at spirit.bundle.entry.search
test.run('it draws one probabilitySearch inside the host it is given', 0.2, async function () {
  if (!listed()) return false;
  host = node('host');
  made = listEl().create(host, { bundle: BUNDLE, face: 'pane', columns: ['path', 'delete'] });
  await settle();
  l = lists[0];
  if (l) o = l.o;
  return !!l && within(host, l.host) ? true : false;
}, test.limit.quick);
test.run('it fills as soon as it is drawn', 0.2, function () {
  if (!l) return false;
  return l.refreshes >= 1 ? true : false;
}, test.limit.quick);
// goal/G41.14: a view of the node's entries, kept current by the node's stream; goal/G49.23: a handle on them, not their path.
test.run("it is a view of the entry branch's rows as its client keeps them", 0.2, function () {
  if (!l) return false;
  const C = entryClient ? entryClient() : null;
  return !!C && typeof C.branch === 'string' && C.branch !== '' && !!o.data && o.data.path === C.branch && typeof o.data.rows === 'function' ? true : false;
}, test.limit.quick);
test.run("its search asks spirit.bundle.entry.search for the bundle's entries, its owner and label, with the trimmed text and no number", 0.2, async function () {
  if (!l) return false;
  got = await o.search(o.args(' rea ', {}));
  const a = asked[0] || {};
  return (o.branch === 'spirit/bundle/entry/script.js' && o.verb === 'search' && asked.length === 1 && a.text === 'rea' && a.owner === 'node' && a.label === 'Readers' &&
    !Object.keys(a).some(function (k) { return typeof a[k] === 'number'; })) || false;
}, test.limit.quick);
test.run('the search answers as a reply carrying its items and whether there are more', 0.2, function () {
  if (!l) return false;
  return got && got.status === 200 && got.body && got.body.items.length === 1 && got.body.more === false ? true : false;
}, test.limit.quick);
test.run("the columns option names the row's fields the list shows, in order", 0.2, function () {
  if (!l) return false;
  return JSON.stringify((o.columns || []).map(function (c) { return c.field; })) === '["path","delete"]' ? true : false;
}, test.limit.quick);
test.run('each row is an entry row of that entry', 0.2, function () {
  if (!l) return false;
  const el = o.element(ITEM, 'node\nReaders\nspirit.fs.read');
  return el && el.kind === 'entry' && el.row.path === 'spirit.fs.read' ? true : false;
}, test.limit.quick);
test.run('it hands its search no matched function of its own, so the whole row is matched', 0.2, function () {
  if (!l) return false;
  return typeof o.matched !== 'function' ? true : false;
}, test.limit.quick);
// A picked entry is shown by the spirit path it holds (Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely
// and profoundly IDIOTIC").
test.run('a picked entry is shown as its path, never a number', 0.2, function () {
  if (!l) return false;
  return typeof o.name === 'function' && o.name(ITEM, 'node\nReaders\nspirit.fs.read') === 'spirit.fs.read' ? true : false;
}, test.limit.quick);
test.run("its bundle filter keeps the bundle's own entries and no other bundle's", 0.2, function () {
  if (!l) return false;
  const f = (o.filters || []).filter(function (x) { return x.name === 'bundle'; })[0];
  return (!!f && f.test(ITEM) === 1 && f.test({ owner: 'node', label: 'Writers', path: 'spirit.fs.read' }) === 0 && f.test({ owner: 'spirit.app.desk', label: 'Readers', path: 'spirit.fs.read' }) === 0) || false;
}, test.limit.quick);

// its filter: the branch picker, in the search's 🪣 row (goal/G41.26; goal/G49.39: the file selector listing branch folders)
test.run('it makes one branch picker and hands it to the search, for its 🪣 row', 0.2, function () {
  if (!l) return false;
  picker = pickers[0];
  sel = Array.isArray(l.o.selectors) ? l.o.selectors : [];
  return !!picker && pickers.length === 1 && sel.length === 1 && sel[0].element === picker && sel[0].name === 'branch' && typeof sel[0].test === 'function' ? true : false;
}, test.limit.quick);
test.run('the list draws no filter row of its own above itself', 0.2, function () {
  if (!picker) return false;
  return !host.kids.some(function (k) { return k !== l.host && !within(k, l.host) && (k === picker.container || within(k, picker)); }) ? true : false;
}, test.limit.quick);
test.run('the picker narrows to the chosen branch and the paths below it, and passes every row when none is chosen', 0.2, function () {
  if (!picker) return false;
  picker.value = 'spirit.fs';
  const narrowed = sel[0].test({ path: 'spirit.fs' }) === 1 && sel[0].test({ path: 'spirit.fs.read' }) === 1 && sel[0].test({ path: 'spirit.fsx' }) === 0 && sel[0].test({ path: 'spirit.desk' }) === 0;
  picker.value = '';
  return (narrowed && sel[0].test({ path: 'spirit.desk' }) === 1) || false;
}, test.limit.quick);
test.run('with nothing chosen, the search names no path', 0.2, async function () {
  if (!picker) return false;
  asked.length = 0;
  await o.search(o.args('', {}));
  return asked[0] && !('path' in asked[0]) ? true : false;
}, test.limit.quick);
test.run('a branch chosen searches again, narrowed by its path', 0.2, async function () {
  if (!picker) return false;
  const r0 = l.refreshes;
  picker.value = 'spirit.fs'; picker.dispatchEvent(new Event('change', { bubbles: true }));
  await settle();
  asked.length = 0;
  await o.search(o.args('', {}));
  return l.refreshes > r0 && asked[0] && asked[0].path === 'spirit.fs' ? true : false;
}, test.limit.quick);

// refresh and destroy are the search element's
test.run("refresh and destroy reach the search element and the picker, and the handle's list is that element", 0.2, function () {
  if (!l) return false;
  const r2 = l.refreshes;
  made.refresh(); made.destroy();
  return l.refreshes === r2 + 1 && l.destroyed === true && picker.destroyed === true && made.list === l ? true : false;
}, test.limit.quick);
test.run('destroy leaves its host empty', 0.2, function () {
  if (!l) return false;
  return host.kids.length === 0 ? true : false;
}, test.limit.quick);
