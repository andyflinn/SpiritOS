'use strict';

// spirit/run/spirit/element/search/branch/list/test/script.js
// The tests of spirit/element/search/branch/list/script.js, the branch list, the app-server selector of search/api.js until
// goal/G43.32, and of no other module (spec: ./script.md; goal/G41.5). The browser file runs in node on a window of their own: probabilitySearch is a
// stub that keeps every list it was asked to make; on this node its branches are the fs cache's folders marked branch, the fs branch's
// client's files handle (Andy, goal/G49.41: "there's only ONE tree, and that's the fs-cache"), stood in here.

const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SERVER_FILE = path.join(__dirname, '..', 'script.js');
const SERVER_SRC = fs.readFileSync(SERVER_FILE, 'utf8');

function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function node(tag) {
  const heard = {};
  const n = { tag: tag, kids: [], style: {}, hidden: false, className: '', innerHTML: '',
    appendChild: function (c) { n.kids.push(c); return c; },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    dispatchEvent: function (e) { (heard[e.type] || []).slice().forEach(function (fn) { fn(e); }); return true; },
  };
  return n;
}

const TREE = { fs: { search: {}, loadFile: {}, DEBUG: {} }, jobs: { list: {} }, broken: { ok: false } };
// ANOTHER PARTY'S ANSWER NAMES ITS BRANCHES (Andy: "WHY WOULD the fs branch on a peer have a different fucking name than the fs branch on the
// local node????"; cw: the list, for this node or a peer, is the fs cache's branches narrowed to the ones that node's answer names): a party
// that serves spirit.fs alone: its answer to an empty api ask, the branch names (Q9, f21f30bab).
const OTHER = ['spirit.fs'];
// THE FS CACHE'S ROWS AS THE FS CLIENT HOLDS THEM (cw, of his build: a row keyed by its path, kind folder, branch true for a branch): two
// branch folders, a plain folder and a file, which the list leaves out. spirit.fs a node branch, not live; spirit.app.desk an app switched on
// (app, live); spirit.app.zzOff an app folder not switched on, which the list leaves out (cw's build: apps not switched on in their state).
const FILE_ROWS = [
  { key: 'spirit/fs', path: 'spirit/fs', kind: 'folder', branch: true, live: false }, { key: 'spirit/app/desk', path: 'spirit/app/desk', kind: 'folder', branch: true, app: true, live: true },
  { key: 'spirit/app/zzOff', path: 'spirit/app/zzOff', kind: 'folder', branch: true, app: true, live: false },
  { key: 'spirit/fs/server', path: 'spirit/fs/server', kind: 'folder' }, { key: 'spirit/relay', path: 'spirit/relay', kind: 'folder' }, { key: 'spirit/fs/script.js', path: 'spirit/fs/script.js', kind: 'file', branch: true }];
const FILES = { path: 'spirit.fs/files', rows: function () { return FILE_ROWS.map(function (r) { return Object.assign({}, r); }); },
  whole: function () { const o = {}; FILE_ROWS.forEach(function (r) { o[r.key] = Object.assign({}, r); }); return o; }, seat: function () {}, watch: function () { return function () {}; }, ready: function () { return true; } };

function world() {
  const w = { lists: [], required: [] };
  const E = nestSearch({
    'search': { create: function (host, opts) { const l = { host: host, opts: opts, redrawn: 0, value: '', row: null,
      redraw: function () { l.redrawn += 1; }, refresh: function () {}, destroy: function () {} }; w.lists.push(l); return l; } },
    shellCreateListSearch: function (host, opts) { w.old = true; return { redraw: function () {}, refresh: function () {} }; },
  });
  const win = {
    // goal/G49.23: an element stands on the spirit object at its path (spirit.element.<...>), its parts there too.
    spirit: { element: E, escapeHtml: function (s) { return String(s); },
      // What readyPromise answers is the spirit instance itself (goal/G49.6), whose apiTree reads the node's tree.
      readyPromise: Promise.resolve({ apiTree: function () { w.treeAsked = (w.treeAsked || 0) + 1; return Promise.resolve(TREE); } }),
      // A branch's api.js, as a page's: its real companion data.js run on this window, attaching itself to the data set, as
      // the real api.js requires it (goal/G47.1).
      requireScript: function (p) {
        w.required.push(String(p));
        const m = /^spirit\/(.+)\/api\.js$/.exec(String(p));
        const companion = m ? 'spirit/' + m[1] + '/data.js' : '';
        // By its path, through the page stand-in, which runs it in this window once (goal/G49.6).
        if (companion && fs.existsSync(path.join(RUN, companion))) win.spirit.requireScript(companion);
        // ITS STAND-INS ARE requireScript's ANSWERS (goal/G49.9, box v5: "a test hands its stand-ins as requireScript's answers";
        // Andy: "spirit.requireScript must allways return either an object or a function... or fail/throw"): the search element
        // stand-in for spirit/element/search/script.js, an object for every other part it asks (its row, its detail, node's api).
        // goal/G49.23, box v22 Part 1: a branch's api.js answers the branch, its data.js's reads on it as data, read at each use, as the
        // loader's branch carries them.
        // goal/G49.23, box v22 Part 2: the spirit branch, spirit/script.js, answers the branch with its client (the store,
        // spirit.client) on it as client, read at each use, as the loader's branch carries it; the api tree is its client's.
        if (p === 'spirit/fs/script.js') return Promise.resolve({ client: { handle: function (name) { return name === 'files' ? FILES : null; } } });
        if (p === 'spirit/script.js') { const b = {}; Object.defineProperty(b, 'client', { get: function () { return win.spirit.client; } }); return Promise.resolve(b); }
        if (m) { const b = {}; Object.defineProperty(b, 'data', { get: function () { const at = m[1].split('/').reduce(function (o, k) { return o == null ? undefined : o[k]; }, win.spirit); return at ? at.data : undefined; } }); return Promise.resolve(b); }
        return Promise.resolve(p === 'spirit/element/search/script.js' ? E.search : {});
      } },
    document: { createElement: function (t) { return node(t); } },
    Event: function (type) { this.type = type; },
    setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object,
    console: { log: function () {}, error: function () {} },
  };
  win.window = win;
  // The page's spirit.requireScript, as spirit.js hands it (spirit/testicle/headLessChrome/script.js pageSpirit).
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: function (p) { return p === 'spirit/client/script.js' || /^spirit\/.+\/data\.js$/.test(p); } });
  vm.createContext(win);
  // The page's one data set, which spirit.js brings before any element runs (goal/G41.28: the api tree is kept there).
  win.spirit.requireScript('spirit/client/script.js');
  pageData = win.spirit.client;
  // THE PAGE KNOWS ITS NODE (goal/G41.28): spirit.startPage asks spirit.card, keeps the key and hands it to the data set.
  win.spirit.nodeFacts = { key: 'nOdE+key/one==' };
  // What the list asks from here on is its own, every ask seen, a path the page's loader answers itself too.
  w.asked = [];
  const pageAsk = win.spirit.requireScript;
  win.spirit.requireScript = function (p) { w.asked.push(String(p)); return pageAsk.apply(this, arguments); };
  PAGE_LOAD.runAsPage(SERVER_FILE, win, SERVER_SRC);
  w.E = win.spirit.element;
  return w;
}
// What a list offers, as the search element would draw it: the rows of its spirit.client branch (goal/G41.28), or for
// another party's tree, kept out of the node's, the rows it is handed; narrowed by its filters; each by its name.
let pageData = null;
const names = function (l) {
  // goal/G49.23: a list's branch is a handle; its rows are read through it.
  const rows = l.opts.data ? (typeof l.opts.data.rows === 'function' ? l.opts.data.rows() : []) : (typeof l.opts.rows === 'function' ? l.opts.rows() : []);
  // Narrowed as the search element narrows them (its filters, and its owner's visible), each by the name the list gives it.
  return rows.filter(function (r) { return (l.opts.filters || []).every(function (f) { return typeof f.test !== 'function' || f.test(r, undefined) > 0; }); })
    .filter(function (r) { return typeof l.opts.visible !== 'function' || l.opts.visible(r); })
    .map(function (r) { return typeof l.opts.name === 'function' ? l.opts.name(r) : (r.name != null ? r.name : r.key); }).sort();
};

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let w, made, box, servers, sl;
const changes = [];

// built on probabilitySearch, nothing of the old shell's list search (goal/G40.8)
test.run('list.js names no shellCreateListSearch', 0.2, function () {
  return !/shellCreateListSearch/.test(SERVER_SRC) || false;
}, test.limit.quick);
test.run('it loads probabilitySearch itself', 0.2, function () {
  w = world();
  return w.required.indexOf('spirit/element/search/script.js') !== -1 ? true : false;
}, test.limit.quick);

// the server half: a probabilitySearch dropdown of the node's branches
test.run('it places itself at spirit.element.search.branch.list, with a create, and createAppServerSelector no more', 0.2, function () {
  if (!w) return false;
  made = w.E.search.branch.list;
  return made && typeof made.create === 'function' && !('createAppServerSelector' in w.E) ? true : false;
}, test.limit.quick);
// Box v23: "every element gets a container and appends itself".
test.run('create appends the control to the container it is given and answers it', 0.2, function () {
  if (!made || typeof made.create !== 'function') return false;
  box = node('div');
  servers = made.create(box, { all: 'all servers' });
  return box.kids.length === 1 && box.kids[0] === servers ? true : false;
}, test.limit.quick);
test.run('it draws one probabilitySearch dropdown', 0.2, async function () {
  if (!servers) return false;
  servers.addEventListener('change', function () { changes.push(servers.value); });
  await settle();
  sl = w.lists[0];
  return !w.old && !!sl && sl.opts.face === 'dropdown' ? true : false;
}, test.limit.quick);
test.run('its None reads what the app names', 0.2, function () {
  if (!sl) return false;
  return sl.opts.all === 'all servers' ? true : false;
}, test.limit.quick);
test.run("its rows are the fs cache's branch folders, each by its dotted path, sorted", 0.2, function () {
  if (!sl) return false;
  return short(names(sl)) === short(['spirit.app.desk', 'spirit.fs']) ? true : false;
}, test.limit.quick);
test.run('an app folder not switched on is not listed; a node branch is, live or not', 0.2, function () {
  if (!sl) return false;
  const n = names(sl);
  return (n.indexOf('spirit.app.zzOff') === -1 && n.indexOf('spirit.fs') !== -1 && n.indexOf('spirit.app.desk') !== -1) || false;
}, test.limit.quick);
test.run('a pick sets its value to the branch\'s dotted path and fires change', 0.2, function () {
  if (!sl) return false;
  sl.opts.pick({ key: 'spirit/fs', path: 'spirit/fs', kind: 'folder', branch: true }, 'spirit/fs');
  return servers.value === 'spirit.fs' && changes[changes.length - 1] === 'spirit.fs' ? true : false;
}, test.limit.quick);
test.run('picking None clears its value', 0.2, function () {
  if (!sl) return false;
  sl.opts.pick(null, '');
  return servers.value === '' ? true : false;
}, test.limit.quick);
// A PARTY'S OWN BRANCH THIS NODE DOES NOT MARK (cw's 01f9525a5; Andy, of his introSpector pointed at the relay: "does NOT list the relay
// branch"): a node's fs cache marks spirit/relay no branch, as it serves none; a party whose answer names spirit.relay has it listed.
test.run("pointed at a party whose answer names spirit.relay, the list shows spirit.relay, though this node does not mark its folder a branch", 0.4, async function () {
  if (!servers || !w) return false;
  if (names(sl).indexOf('spirit.relay') !== -1) return false;
  await servers.load(function () { return Promise.resolve(['spirit.relay', 'spirit.fs']); }, 'zzrelay'); await settle();
  const now = w.lists[w.lists.length - 1];
  return names(now).indexOf('spirit.relay') !== -1 || false;
}, test.limit.quick);
// introSpector's deferral, the box: "the only exception is introspector, deferred for network-scope design reasons."
test.run("load lists the fs cache's branches another party's answer names, by the same dotted paths as here", 0.2, async function () {
  if (!sl) return false;
  await servers.load(function () { return Promise.resolve(OTHER); }); await settle();
  // The list is made again for the party's source (its rows, not the node's branch); the newest one is the one drawn.
  const now = w.lists[w.lists.length - 1];
  return short(names(now)) === short(['spirit.fs']) ? true : false;
}, test.limit.quick);

// THE ELEMENT NAMES SINCE goal/G43.18: a stand-in keyed by its place, 'search.contact' and so on, nested where the page has it.
function nestSearch(o) { Object.keys(o).forEach(function (k) { if (k !== 'search' && k.indexOf('search.') !== 0) return; var v = o[k]; delete o[k]; var ks = k.split('.'); var at = o; ks.slice(0, -1).forEach(function (p) { at = at[p] = at[p] || {}; }); var last = ks[ks.length - 1]; at[last] = Object.assign(at[last] || {}, v); }); return o; }
// ONE TREE, THE FS CACHE (goal/G49.41; Andy: "there's only ONE tree, and that's the fs-cache"; cw: the fs-cache rule is for the lists that
// pick from this node's own branches): on this node the branch list never asks the node for its api tree, and never loads the api tree
// index of the old fuckingGarbage folder. Judged on everything the world above did with it.
test.run('on this node the branch list never asks the node for its api tree (spirit.apiTree)', 0.4, function () {
  if (!w) return false;
  return !w.treeAsked || false;
}, test.limit.quick);
