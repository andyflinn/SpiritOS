'use strict';
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../../script.js');

// spirit/run/spirit/element/search/branch/test/script.js
// The tests of spirit/element/search/branch/script.js, the branch picker, and of no other module (spec: ./script.md; goal/G49.39,
// box v12: "branch picker = file selector filtered to branch folders + verb dropdown"; Andy: "a file selection filtered to "branch"
// folders selects a branch, and a verb-dropdown then optionally can limit the grant to a verb"). The browser file runs in node on a
// BARE window (rule/26): nothing is on the page until the picker requires it. Its two halves, the file selector and the verb
// dropdown, are stand-ins that keep what they were handed; each is tested in its own folder.

const fs = require('fs');
const path = require('path');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const FILES = 'spirit/element/search/file/script.js';
const VERBS = 'spirit/element/search/api/verb/script.js';

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function element(tag) {
  const heard = {};
  const n = { tag: tag, className: '', children: [], value: '', style: {}, events: [], parentNode: null,
    appendChild: function (c) { n.children.push(c); c.parentNode = n; return c; },
    removeChild: function (c) { n.children = n.children.filter(function (k) { return k !== c; }); c.parentNode = null; },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    removeEventListener: function () {},
    dispatchEvent: function (e) { n.events.push(e); (heard[e.type] || []).slice().forEach(function (fn) { fn(e); }); return true; } };
  return n;
}

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let required, selectors, verbHalves, kept, E, made, box, root, files, verbs;
// How often the picker asked the node for its whole api tree (spirit.apiTree).
let treeAsked = 0;
const TREE = { 'spirit.app.desk': { read: {}, write: {} }, 'spirit.fs': { list: {} } };
const changes = function () { return root.events.filter(function (e) { return e.type === 'change'; }).length; };

test.run('the branch picker runs on a bare window', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  required = [];
  selectors = [];
  verbHalves = [];
  kept = [];
  const STANDS = {};
  STANDS[FILES] = function () { return { create: function (c, o) { const s = { container: c, o: o, destroyed: false, destroy: function () { s.destroyed = true; } }; selectors.push(s); return s; } }; };
  STANDS[VERBS] = function () { return { create: function (c, o) { const v = element('verbs'); v.o = o; v.shown = []; v.destroyed = false;
    v.show = function (tree, branch) { v.shown.push({ tree: tree, branch: branch }); }; v.destroy = function () { v.destroyed = true; }; verbHalves.push(v); c.appendChild(v); return v; } }; };
  STANDS['spirit/fuckingGarbage/apiTreeIndex/script.js'] = function () { return {}; };
  // A branch's own script, its verbs as a loaded branch script hands them out (spirit/grant/script.js: verbs search, get, add, delete).
  STANDS['spirit/app/desk/script.js'] = function () { return { verbs: { read: {}, write: {} } }; };
  STANDS['spirit/script.js'] = function () { return { client: { keepTree: function (tree, index) { kept.push({ tree: tree, index: index }); } } }; };
  const made0 = {};
  global.Event = function (type, o) { this.type = type; this.bubbles = !!(o && o.bubbles); this.stopPropagation = function () { this.stopped = true; }; };
  global.document = { createElement: element };
  global.window = { spirit: { readyPromise: Promise.resolve({}), element: {}, dottedPath: LOADER.dottedPath, apiTree: function () { treeAsked += 1; return Promise.resolve(TREE); } } };
  PAGE_LOAD.pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  global.window.spirit.requireScript = function (p) {
    required.push(String(p));
    if (!STANDS[p]) { const no = Promise.reject(new Error('no stand-in for ' + p)); no.catch(function () {}); return no; }
    if (!made0[p]) made0[p] = STANDS[p]();
    return Promise.resolve(made0[p]);
  };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  E = global.window.spirit.element || {};
  made = E.search && E.search.branch;
  return true;
}, test.limit.quick);
test.run('it requires its two halves, the file selector and the verb dropdown, through spirit.requireScript', 0.2, function () {
  if (!required) return false;
  return [FILES, VERBS].every(function (p) { return required.indexOf(p) !== -1; }) ? true : false;
}, test.limit.quick);
test.run('it registers spirit.element.search.branch with a create', 0.2, function () {
  return !!made && typeof made.create === 'function' ? true : false;
}, test.limit.quick);
test.run('create appends its root to its container and answers it, nothing chosen: branch, verb and value empty', 0.2, async function () {
  if (!made) return false;
  box = element('div');
  root = made.create(box, { placeholder: 'choose a branch…', all: 'every branch' });
  await settle();
  files = selectors[0];
  verbs = verbHalves[0];
  return (box.children.length === 1 && box.children[0] === root && root.branch === '' && root.verb === '' && root.value === '' && /\bbranch-picker\b/.test(root.className)) || false;
}, test.limit.quick);
test.run('its branch half is the file selector as a dropdown, its placeholder and all handed on', 0.2, function () {
  if (!files) return false;
  return files.o.face === 'dropdown' && files.o.placeholder === 'choose a branch…' && files.o.all === 'every branch' ? true : false;
}, test.limit.quick);
// Andy: "a file selection filtered to "branch" folders selects a branch".
test.run('the file selector lists branch folders alone: a folder the tree marks a branch, never a plain folder or a file', 0.2, function () {
  if (!files || typeof files.o.folder !== 'function') return false;
  const f = files.o.folder;
  return (f({ kind: 'folder', branch: true, path: 'spirit/fs' }) === true && f({ kind: 'folder', path: 'spirit/fs/server' }) === false &&
    f({ kind: 'file', branch: true, path: 'spirit/fs/script.js' }) === false && f(null) === false) || false;
}, test.limit.quick);
// A branch is named by its spirit path, never by a number (Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely
// and profoundly IDIOTIC").
test.run('a branch folder is shown by its spirit path', 0.2, function () {
  if (!files || typeof files.o.name !== 'function') return false;
  return files.o.name({ path: 'spirit/app/desk' }) === 'spirit.app.desk' ? true : false;
}, test.limit.quick);
test.run('picking a branch folder makes its spirit path the branch and the value, no verb, with one bubbling change', 0.2, function () {
  if (!files) return false;
  const before = changes();
  files.o.pick({ kind: 'folder', branch: true, path: 'spirit/app/desk' });
  const e = root.events[root.events.length - 1];
  return (root.branch === 'spirit.app.desk' && root.verb === '' && root.value === 'spirit.app.desk' && changes() === before + 1 && e.bubbles === true) || false;
}, test.limit.quick);
test.run('the verb half is shown the chosen branch', 0.2, async function () {
  if (!verbs) return false;
  await settle();
  const last = verbs.shown[verbs.shown.length - 1] || {};
  return last.branch === 'spirit.app.desk' || false;
}, test.limit.quick);
// A VIEW OF THE FS CACHE, NOTHING ASKED OF THE NODE (goal/G49.41; Andy: "the branch picker is supposed to be a motherfucking view of the
// fs-cache...."): its branches are the cache's folders marked branch, and a chosen branch's verbs come from what the cache holds; it never
// asks the node for its whole api tree, and never loads the api tree index of spirit/fuckingGarbage/.
test.run('picking a branch, the branch picker never asks the node for its whole api tree', 0.2, function () {
  if (!verbs) return false;
  return treeAsked === 0 || false;
}, test.limit.quick);
// Andy: "what are you loading???? <branch>/script.js ?????? and there's no verbs there? are you kidding me??": a loaded branch script
// hands its verbs out.
test.run("picking a branch, the branch picker loads that branch's own script.js for its verbs", 0.2, function () {
  if (!required || !verbs) return false;
  return required.indexOf('spirit/app/desk/script.js') !== -1 || false;
}, test.limit.quick);
test.run('the branch picker never loads spirit/fuckingGarbage/apiTreeIndex/script.js', 0.2, function () {
  if (!required || !verbs) return false;
  return required.indexOf('spirit/fuckingGarbage/apiTreeIndex/script.js') === -1 || false;
}, test.limit.quick);
test.run('a verb chosen limits the value to the branch, a dot and the verb, with one change of its own', 0.2, function () {
  if (!verbs) return false;
  const before = changes();
  verbs.value = 'read';
  verbs.dispatchEvent(new Event('change', { bubbles: true }));
  return root.verb === 'read' && root.value === 'spirit.app.desk.read' && changes() === before + 1 ? true : false;
}, test.limit.quick);
test.run('All Verbs chosen again leaves the branch alone as the value', 0.2, function () {
  if (!verbs) return false;
  verbs.value = '';
  verbs.dispatchEvent(new Event('change', { bubbles: true }));
  return root.verb === '' && root.value === 'spirit.app.desk' ? true : false;
}, test.limit.quick);
test.run('another branch picked drops the verb chosen for the last one', 0.2, function () {
  if (!files || !verbs) return false;
  verbs.value = 'write';
  verbs.dispatchEvent(new Event('change', { bubbles: true }));
  files.o.pick({ kind: 'folder', branch: true, path: 'spirit/fs' });
  return root.branch === 'spirit.fs' && root.verb === '' && root.value === 'spirit.fs' ? true : false;
}, test.limit.quick);
test.run('the same branch picked again says nothing', 0.2, function () {
  if (!files) return false;
  const before = changes();
  files.o.pick({ kind: 'folder', branch: true, path: 'spirit/fs' });
  return changes() === before ? true : false;
}, test.limit.quick);
test.run('a cleared pick leaves nothing chosen', 0.2, function () {
  if (!files) return false;
  files.o.pick(null);
  return root.branch === '' && root.verb === '' && root.value === '' ? true : false;
}, test.limit.quick);
test.run('destroy takes its root out of its container and lets both halves go', 0.2, async function () {
  if (!files || !verbs) return false;
  root.destroy();
  await settle();
  return box.children.length === 0 && files.destroyed === true && verbs.destroyed === true ? true : false;
}, test.limit.quick);
