'use strict';
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../../../script.js');

// spirit/run/spirit/element/search/bundle/entry/test/script.js
// The tests of spirit/element/search/bundle/entry/script.js, and of no other module (spec: ./script.md; goal/G41.14, the branch
// selector; goal/G49.39, box v12: a bundle's entries, known by bundle and path, no number). The browser file runs in node on a BARE
// window (rule/26): no element is on the page until the selector requires it. Its list, ./list/script.js, is a stand-in that keeps
// what it was handed; it is tested in its own folder.

const fs = require('fs');
const path = require('path');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const LIST = 'spirit/element/search/bundle/entry/list/script.js';

const FILE = path.join(__dirname, '..', 'script.js');
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function element(tag) {
  const n = { tag: tag, className: '', children: [], value: '', innerHTML: '', events: [], style: {},
    appendChild: function (c) { n.children.push(c); return c; },
    addEventListener: function () {}, removeEventListener: function () {},
    dispatchEvent: function (e) { n.events.push(e); return true; } };
  return n;
}

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let lists, required, E, made, box, root, list;
const BUNDLE = { owner: 'node', label: 'Readers' };

test.run('the entry selector runs on a bare window', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  lists = [];
  required = [];
  // ITS STAND-IN IS requireScript's ANSWER, made once (goal/G49.9, box v5): the list keeps what it was handed.
  const STANDS = {};
  STANDS[LIST] = function () { return { create: function (host, o) {
    const l = { host: host, o: o, refreshed: 0, destroyed: false, refresh: function () { l.refreshed += 1; }, destroy: function () { l.destroyed = true; } };
    lists.push(l); return { list: l, refresh: l.refresh, destroy: l.destroy };
  } }; };
  global.Event = function (type, o) { this.type = type; this.bubbles = !!(o && o.bubbles); };
  global.document = { createElement: element, addEventListener: function () {}, removeEventListener: function () {} };
  global.window = { spirit: { escapeHtml: function (s) { return String(s); }, readyPromise: Promise.resolve({}), element: {} } };
  PAGE_LOAD.pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  global.window.spirit.requireScript = function (p) {
    required.push(String(p));
    if (STANDS[p]) return Promise.resolve(STANDS[p].made = STANDS[p].made || STANDS[p]());
    const no = Promise.reject(new Error('no stand-in for ' + p)); no.catch(function () {}); return no;
  };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  E = global.window.spirit.element || {};
  made = E.search && E.search.bundle && E.search.bundle.entry;
  return true;
}, test.limit.quick);
test.run('it registers spirit.element.search.bundle.entry with a create', 0.2, function () {
  return !!made && typeof made.create === 'function' ? true : false;
}, test.limit.quick);

// a thin selector over its own list (rule/26; the contactSelector's pattern; goal/G41.19, box v23: "every element gets a container
// and appends itself")
test.run('create appends its root to the container it is given and answers that root', 0.2, async function () {
  if (!made || typeof made.create !== 'function') return false;
  box = element('div');
  root = made.create(box, { bundle: BUNDLE, placeholder: 'choose an entry…' });
  await settle();
  list = lists[0];
  return box.children.length === 1 && box.children[0] === root ? true : false;
}, test.limit.quick);
test.run('on a bare page it requires its list, spirit/element/search/bundle/entry/list/script.js', 0.2, function () {
  if (!required) return false;
  return required.indexOf(LIST) !== -1 ? true : false;
}, test.limit.quick);
test.run('it answers its root at once, of class entry-selector, with nothing chosen, an empty value and no row', 0.2, function () {
  if (!root) return false;
  return root.value === '' && root.row === null && /\bentry-selector\b/.test(root.className) ? true : false;
}, test.limit.quick);
test.run('its list is drawn into its root, a dropdown by default, with its bundle, owner and label, and its placeholder handed on', 0.2, function () {
  if (!list) return false;
  return (list.host === root && list.o.face === 'dropdown' && list.o.placeholder === 'choose an entry…' &&
    !!list.o.bundle && list.o.bundle.owner === 'node' && list.o.bundle.label === 'Readers') || false;
}, test.limit.quick);
test.run('as a pane the selector is the list itself, and columns are handed to it', 0.2, async function () {
  if (!list) return false;
  made.create(element('div'), { bundle: BUNDLE, face: 'pane', columns: ['path', 'delete'] }); await settle();
  const pane = lists[1] && lists[1].o;
  return pane && pane.face === 'pane' && JSON.stringify(pane.columns) === '["path","delete"]' ? true : false;
}, test.limit.quick);

// a pick: an entry is known by its bundle and one path, no number (goal/G49.39, box v12)
test.run("a pick sets the selector's value to the entry's owner, label and path, newlines between, and its row to the entry", 0.2, function () {
  if (!list) return false;
  list.o.pick({ owner: 'node', label: 'Readers', path: 'spirit.fs.read' }, 'node\nReaders\nspirit.fs.read');
  return (root.value === 'node\nReaders\nspirit.fs.read' && !!root.row && root.row.path === 'spirit.fs.read' && root.row.owner === 'node' && !('id' in root.row)) || false;
}, test.limit.quick);
test.run('a pick is said with one bubbling change', 0.2, function () {
  if (!list) return false;
  const e = root.events[root.events.length - 1];
  return e && e.type === 'change' && e.bubbles === true ? true : false;
}, test.limit.quick);
test.run('a clear picks nothing, and the value is empty again', 0.2, function () {
  if (!list) return false;
  list.o.pick(null, '');
  return root.value === '' && root.row === null ? true : false;
}, test.limit.quick);
test.run('a refresh asks the list again', 0.2, function () {
  if (!list) return false;
  const before = list.refreshed;
  root.refresh();
  return list.refreshed === before + 1 ? true : false;
}, test.limit.quick);
test.run('destroy lets its list go and leaves its container empty', 0.2, function () {
  if (!list) return false;
  box.removeChild = function (c) { box.children = box.children.filter(function (k) { return k !== c; }); };
  root.parentNode = box;
  root.destroy();
  return list.destroyed === true && box.children.length === 0 ? true : false;
}, test.limit.quick);
