'use strict';
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../../../script.js');

// spirit/run/spirit/element/search/bundle/detail/test/script.js
// The tests of spirit/element/search/bundle/detail/script.js, one bundle's entries edited (goal/G41.32, G41.14), and of no other
// module (spec: ./script.md). Since goal/G49.39 (box v12: "a bundle is known by owner and label", "an entry is known by bundle and
// one path", "branch picker = file selector filtered to branch folders + verb dropdown") no number names a bundle or an entry. The
// browser file runs in node on a BARE window (rule/26): nothing is on the page until the detail requires it. The branch picker, the
// entry search, the rowForm and the arming button are stand-ins that keep what they were handed; each is tested in its own folder.
// The bundle and entry branches are the spirit object's, each call recorded.

const fs = require('fs');
const path = require('path');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const PICKER = 'spirit/element/search/branch/script.js';
const ENTRY_SEARCH = 'spirit/element/search/bundle/entry/script.js';

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function node(tag) {
  const heard = {};
  const n = { tag: tag, kids: [], style: {}, hidden: false, className: '', value: '', textContent: '', attrs: {},
    appendChild: function (c) { n.kids.push(c); return c; },
    setAttribute: function (k, v) { n.attrs[k] = String(v); }, getAttribute: function (k) { return k in n.attrs ? n.attrs[k] : null; },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    removeEventListener: function () {},
    dispatchEvent: function (e) { (heard[e.type] || []).slice().forEach(function (fn) { fn(e); }); return true; } };
  let html = '';
  Object.defineProperty(n, 'innerHTML', { get: function () { return html; }, set: function (v) { html = String(v); n.kids.length = 0; } });
  return n;
}
function all(root) { const out = []; (function walk(x) { (x.kids || []).forEach(function (k) { out.push(k); walk(k); }); }(root)); return out; }
function text(root) { return all(root).map(function (k) { return String(k.textContent || ''); }).join(' '); }

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let asked, required, pickers, entryLists, forms, armed, bundleWatches, entryWatches, E, box, list, picker, add, rf, dr, del, made, pressedSaid;
let closed = 0;
let answer = function () { return Promise.resolve({ ok: true }); };
const D = function () { return (E && E.search && E.search.bundle && E.search.bundle.detail) || null; };
const hasD = function () { return !!(D() && typeof D().create === 'function'); };

test.run('the detail runs on a bare window, with stand-ins for its parts', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  asked = []; required = []; pickers = []; entryLists = []; forms = []; armed = []; bundleWatches = []; entryWatches = [];
  // One verb per operation (goal/G49.21, G49.39); each call recorded with its branch and its verb as call.
  const entryBranch = { add: function (a) { asked.push(Object.assign({ branch: 'entry', call: 'add' }, a)); return answer(a); } };
  const bundleBranch = { delete: function (a) { asked.push(Object.assign({ branch: 'bundle', call: 'delete' }, a)); return Promise.resolve({ ok: true }); } };
  bundleBranch.client = { watch: function (fn) { bundleWatches.push(fn); return function () {}; } };
  entryBranch.client = { watch: function (fn) { entryWatches.push(fn); return function () {}; } };
  const STANDS = {
    // The one-row form (goal/G41.27): { root, span, button }, its root appended to its container, a press calling press.
    'spirit/element/rowForm/script.js': function () { return { create: function (c, o) {
      const f = { container: c, opts: o || {}, root: node('div'), span: node('span'), button: node('button') };
      f.button.textContent = String((o && o.button) || ''); f.root.appendChild(f.span); f.root.appendChild(f.button); c.appendChild(f.root); forms.push(f);
      f.button.addEventListener('click', function () { if (typeof f.opts.press === 'function') f.pressed = f.opts.press(); });
      return f;
    } }; },
    'spirit/element/armingButton/script.js': function () { return { attach: function (b, o) { armed.push({ button: b, o: o }); return b; } }; },
    'spirit/bundle/script.js': function () { return bundleBranch; },
    'spirit/bundle/entry/script.js': function () { return entryBranch; },
  };
  // The branch picker: the shell's element shape (goal/G41.19), its value the path a bundle entry takes.
  STANDS[PICKER] = function () { return { create: function (c, o) { const p = node('picker'); p.o = o || {}; p.container = c; p.value = ''; p.destroyed = false; p.destroy = function () { p.destroyed = true; }; pickers.push(p); c.appendChild(p); return p; } }; };
  STANDS[ENTRY_SEARCH] = function () { return { create: function (c, o) { const l = node('entries'); l.o = o || {}; l.container = c; l.refreshed = 0; l.destroyed = false; l.refresh = function () { l.refreshed += 1; }; l.destroy = function () { l.destroyed = true; }; entryLists.push(l); c.appendChild(l); return l; } }; };
  global.Event = function (type, o) { this.type = type; this.bubbles = !!(o && o.bubbles); };
  global.document = { createElement: function (t) { return node(t); } };
  global.window = { spirit: { escapeHtml: function (s) { return String(s).replace(/</g, '&lt;'); }, readyPromise: Promise.resolve({}), element: {} } };
  global.spirit = global.window.spirit;
  PAGE_LOAD.pageSpirit(global.window.spirit);
  const made0 = {};
  global.window.spirit.requireScript = function (p) {
    required.push(String(p));
    if (!Object.prototype.hasOwnProperty.call(STANDS, p)) return Promise.reject(new Error('no stand-in for ' + p));
    if (!Object.prototype.hasOwnProperty.call(made0, p)) made0[p] = STANDS[p]();
    return Promise.resolve(made0[p]);
  };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  E = global.window.spirit.element || {};
  return true;
}, test.limit.quick);

// it loads what it uses itself (rule/26)
test.run('it requires the branch picker, the entry search, the rowForm and the arming button through spirit.requireScript', 0.2, function () {
  if (!required) return false;
  return [PICKER, ENTRY_SEARCH, 'spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js'].every(function (p) { return required.indexOf(p) !== -1; }) ? true : false;
}, test.limit.quick);
test.run('it registers spirit.element.search.bundle.detail.create, and no page of its own', 0.2, function () {
  return hasD() && D().open === undefined ? true : false;
}, test.limit.quick);

// always on one bundle, known by its owner and label (goal/G49.39, box v12)
test.run("its list is the entry search made in the box as a pane on that bundle, owner and label, with the columns path and delete", 0.2, async function () {
  if (!hasD()) return false;
  box = node('box');
  D().create(box, { owner: 'node', label: 'Reader', gone: function () { closed += 1; } });
  await settle();
  list = entryLists[0];
  return (!!list && list.container === box && !!list.o.bundle && list.o.bundle.owner === 'node' && list.o.bundle.label === 'Reader' &&
    list.o.face === 'pane' && JSON.stringify(list.o.columns) === '["path","delete"]') || false;
}, test.limit.quick);

// the add form, a rowForm: ➕ [the branch picker] [Add] (goal/G41.27; goal/G49.39: the branch picker in place of the api picker)
test.run('its add form is one rowForm in the box, its icon ➕ and its button Add', 0.2, function () {
  if (!box) return false;
  rf = forms[0];
  return forms.filter(function (f) { return f.opts.icon === '➕'; }).length === 1 && !!rf && rf.opts.icon === '➕' && rf.opts.button === 'Add' && all(box).indexOf(rf.root) !== -1 ? true : false;
}, test.limit.quick);
test.run('its span holds the one branch picker, which says choose a branch…', 0.2, function () {
  if (!rf) return false;
  picker = pickers[0];
  return pickers.length === 1 && !!picker && rf.span.kids.length === 1 && rf.span.kids[0] === picker && picker.o.placeholder === 'choose a branch…' ? true : false;
}, test.limit.quick);
test.run("its Add is the rowForm's button, and it is the only Add", 0.2, function () {
  if (!rf) return false;
  add = all(box).filter(function (k) { return k.tag === 'button' && /^\s*Add\s*$/.test(k.textContent || ''); });
  const only = add.length === 1 && add[0] === rf.button;
  add = add[0];
  return only || false;
}, test.limit.quick);
test.run('Add with no branch chosen asks nothing, and says to choose a branch first', 0.2, async function () {
  if (!add) return false;
  add.dispatchEvent({ type: 'click' });
  await settle();
  return asked.length === 0 && /choose a branch first/.test(text(box)) ? true : false;
}, test.limit.quick);
let r0;
test.run('Add with a branch chosen asks spirit.bundle.entry.add for the bundle, owner and label, and the path, and nothing else', 0.2, async function () {
  if (!add || !picker) return false;
  picker.value = 'spirit.app.desk';
  r0 = list.refreshed;
  add.dispatchEvent({ type: 'click' });
  await settle();
  const a = asked[0] || {};
  return (asked.length === 1 && a.branch === 'entry' && a.call === 'add' && a.owner === 'node' && a.label === 'Reader' && a.path === 'spirit.app.desk' &&
    JSON.stringify(Object.keys(a).sort()) === '["branch","call","label","owner","path"]') || false;
}, test.limit.quick);
test.run('an answered add makes the list search again', 0.2, function () {
  if (!list) return false;
  return list.refreshed > r0 ? true : false;
}, test.limit.quick);
// What it adds, it follows on the stream (goal/G41.28): the entry asked for is said added once its row is there.
test.run('the added entry heard on the stream, its owner, label and path its key, is said added', 0.2, function () {
  if (!entryWatches.length) return false;
  entryWatches.forEach(function (fn) { fn('node\nReader\nspirit.app.desk', { owner: 'node', label: 'Reader', path: 'spirit.app.desk' }); });
  return /\badded\b/.test(text(box)) ? true : false;
}, test.limit.quick);
test.run('a branch and a verb chosen are sent as one path, the branch, a dot and the verb', 0.2, async function () {
  if (!add || !picker) return false;
  picker.value = 'spirit.app.desk.read';
  answer = function () { return Promise.reject(Object.assign(new Error('already in this bundle'), { refusal: 'already-in-bundle' })); };
  pressedSaid = null;
  add.dispatchEvent({ type: 'click' });
  const p = rf && rf.pressed;
  if (p && typeof p.then === 'function') p.then(function () { pressedSaid = text(box); });
  await settle();
  return asked.length === 2 && asked[1].path === 'spirit.app.desk.read' ? true : false;
}, test.limit.quick);
test.run("a refused add is said in the box, in the node's words", 0.2, function () {
  return /already in this bundle|already-in-bundle/.test(text(box)) ? true : false;
}, test.limit.quick);
// goal/G47.1, Q20, Andy: "mark the button busy from press until the mounter's answer comes".
test.run('its Add is handed to the rowForm as press, and the press settles only once the node has answered', 0.2, function () {
  return (!!rf && typeof rf.opts.press === 'function' && /already in this bundle|already-in-bundle/.test(String(pressedSaid))) ? true : false;
}, test.limit.quick);

// goal/G41.32: its Delete row at the bottom, and hearing its deletion
test.run('a second rowForm below the list holds ❌, the words Delete Reader bundle and entries, and a Delete button', 0.2, function () {
  if (!box) return false;
  dr = forms[1];
  return (!!dr && dr.opts.icon === '❌' && dr.opts.button === 'Delete' && dr.span.textContent === 'Delete Reader bundle and entries' && box.kids.indexOf(dr.root) > box.kids.indexOf(list)) || false;
}, test.limit.quick);
test.run('its Delete is an armingButton', 0.2, function () {
  if (!dr) return false;
  del = armed.filter(function (a) { return a.button === dr.button; })[0];
  return !!del && typeof del.o.run === 'function' ? true : false;
}, test.limit.quick);
test.run('the second press on Delete asks spirit.bundle.delete for the bundle by its owner and label, and nothing else', 0.2, async function () {
  if (!del) return false;
  await del.o.run(); await settle();
  const d = asked.filter(function (a) { return a.branch === 'bundle' && a.call === 'delete'; });
  return (d.length === 1 && d[0].owner === 'node' && d[0].label === 'Reader' && JSON.stringify(Object.keys(d[0]).sort()) === '["branch","call","label","owner"]') || false;
}, test.limit.quick);
test.run("the detail waits to hear the deletion, so the delete's answer closes nothing", 0.2, function () {
  return closed === 0 ? true : false;
}, test.limit.quick);
test.run('another bundle being deleted changes nothing, nor one of the same label under another owner', 0.2, function () {
  bundleWatches.forEach(function (fn) { fn('node\nWriter', undefined); fn('spirit.app.desk\nReader', undefined); });
  return closed === 0 ? true : false;
}, test.limit.quick);
test.run("its own bundle's row heard again is not taken as its deletion", 0.2, function () {
  bundleWatches.forEach(function (fn) { fn('node\nReader', { owner: 'node', label: 'Reader' }); });
  return closed === 0 ? true : false;
}, test.limit.quick);
test.run('once it hears its bundle deleted, it says gone for the tab to close', 0.2, function () {
  bundleWatches.forEach(function (fn) { fn('node\nReader', undefined); });
  return closed === 1 ? true : false;
}, test.limit.quick);

// goal/G41.32: a bundle not the node's is shown only
test.run("a bundle that is not the node's gets no form, and its entries are listed by path with no Delete", 0.2, async function () {
  if (!hasD()) return false;
  const ro = node('box');
  const formsBefore = forms.length;
  D().create(ro, { owner: 'spirit.app.agent', label: 'Theirs' });
  await settle();
  const rs = entryLists[entryLists.length - 1];
  return (forms.length === formsBefore && !!rs && rs.container === ro && rs.o.bundle.owner === 'spirit.app.agent' && JSON.stringify(rs.o.columns) === '["path"]') || false;
}, test.limit.quick);

// the shell's element shape: create(container, options) (goal/G41.19, box v23: "every element gets a container and appends itself")
test.run('create, given a container and a bundle, draws the detail into that container and answers a destroy', 0.2, async function () {
  if (!hasD()) return false;
  const host = node('host');
  made = D().create(host, { owner: 'node', label: 'Third' });
  await settle();
  const last = entryLists[entryLists.length - 1];
  made.host = host;
  return (!!last && last.o.bundle.label === 'Third' && all(host).indexOf(last) !== -1 && all(host).indexOf(pickers[pickers.length - 1]) !== -1 && typeof made.destroy === 'function') || false;
}, test.limit.quick);
test.run('destroy lets the picker and the list go and leaves its container empty', 0.2, function () {
  if (!made) return false;
  const last = entryLists[entryLists.length - 1];
  const p = pickers[pickers.length - 1];
  made.destroy();
  return last.destroyed === true && p.destroyed === true && made.host.kids.length === 0 ? true : false;
}, test.limit.quick);
