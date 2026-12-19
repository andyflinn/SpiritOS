'use strict';


const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
function placedAnswer(p, w) {
  const keys = String(p).replace(/\.js$/, '').split('/');
  if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop();
  const at = keys.slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, (w || global.window).spirit);
  if (at && (typeof at === 'object' || typeof at === 'function')) return Promise.resolve(at);
  const no = Promise.reject(new Error('no stand-in for ' + p));
  no.catch(function () {});
  return no;
}

const FILE = path.join(spirit.runRoot, 'spirit/element/search/bundle/script.js');
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function element(tag) {
  const n = { tag: tag, className: '', children: [], value: '', innerHTML: '', events: [], style: {},
    appendChild: function (c) { n.children.push(c); return c; },
    addEventListener: function () {}, removeEventListener: function () {},
    dispatchEvent: function (e) { n.events.push(e); return true; } };
  return n;
}

let SRC, code, lists, required, E, made, box, root, list;

test.run('the selector runs on a bare window', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  SRC = fs.readFileSync(FILE, 'utf8');
  code = SRC.replace(/\/\/.*$/gm, '');
  lists = [];
  required = [];
  const STANDS = {
    'spirit/element/search/bundle/list/script.js': function () { return { create: function (host, o) {
      const l = { host: host, o: o, refreshed: 0, refresh: function () { l.refreshed += 1; }, destroy: function () {} };
      lists.push(l); return { list: l, refresh: l.refresh, destroy: l.destroy };
    } }; },
    'spirit/element/search/bundle/detail/script.js': function () { return { create: function () { return { destroy: function () {} }; } }; },
  };
  global.Event = function (type, o) { this.type = type; this.bubbles = !!(o && o.bubbles); };
  global.document = { createElement: element, addEventListener: function () {}, removeEventListener: function () {} };
  global.window = { spirit: { escapeHtml: function (s) { return String(s); }, readyPromise: Promise.resolve({}), element: {} } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  global.window.spirit.requireScript = function (p) {
    required.push(String(p));
    if (STANDS[p]) return Promise.resolve(STANDS[p].made = STANDS[p].made || STANDS[p]());
    return placedAnswer(p);
  };
  PAGE_LOAD.runAsPage(FILE, null, SRC);
  await settle();
  E = global.window.spirit.element || {};
  made = E.search.bundle;
  return true;
}, test.limit.quick);
test.run("it names nothing of the old shell's list search", 0.2, function () {
  if (!code) return false;
  const names = /shellCreateListSearch|listSearch\.js/.test(code);
  return !names ? true : false;
}, test.limit.quick);
test.run('it registers spirit.element.search.bundle with a create, beside the other selectors; createBundleSelector gone', 0.2, function () {
  if (!E) return false;
  return made && typeof made.create === 'function' && !('createBundleSelector' in E) ? true : false;
}, test.limit.quick);

test.run('create appends its root to its container and answers it', 0.2, async function () {
  if (!made || typeof made.create !== 'function') return false;
  box = element('div');
  root = made.create(box, { placeholder: 'choose a bundle…' });
  await settle();
  list = lists[0];
  return box.children.length === 1 && box.children[0] === root ? true : false;
}, test.limit.quick);
test.run('on a bare page it requires its list, spirit/element/search/bundle/list/script.js', 0.2, function () {
  if (!required) return false;
  return required.indexOf('spirit/element/search/bundle/list/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('it answers its root at once, of class bundle-selector, with nothing chosen: an empty value and a null row', 0.2, function () {
  if (!box) return false;
  return root && root.value === '' && root.row === null && /\bbundle-selector\b/.test(root.className) ? true : false;
}, test.limit.quick);
test.run('its list is drawn into its root, a dropdown by default, its placeholder handed on', 0.2, function () {
  if (!box) return false;
  return list && list.host === root && list.o.face === 'dropdown' && list.o.placeholder === 'choose a bundle…' ? true : false;
}, test.limit.quick);
test.run('with face pane it is the list itself, its columns handed to it and no editable', 0.2, async function () {
  if (!list) return false;
  made.create(element('div'), { face: 'pane', columns: ['label', 'edit', 'delete'], editable: true }); await settle();
  const pane = lists[1] && lists[1].o;
  return pane && pane.face === 'pane' && JSON.stringify(pane.columns) === '["label","edit","delete"]' && !pane.editable ? true : false;
}, test.limit.quick);

test.run('create given an owner hands that owner to its list', 0.2, async function () {
  if (!list) return false;
  made.create(element('div'), { owner: 'spirit.app.agent' }); await settle();
  const forAgent = lists[2] && lists[2].o;
  return forAgent && forAgent.owner === 'spirit.app.agent' ? true : false;
}, test.limit.quick);
test.run('mounted for no app server, it hands its list no owner', 0.2, function () {
  if (!list) return false;
  return !list.o.owner ? true : false;
}, test.limit.quick);

test.run("a pick sets its value to the bundle's owner and label, a newline between, and its row to the bundle", 0.2, function () {
  if (!list) return false;
  list.o.pick({ owner: 'node', label: 'Reader' }, 'node\nReader');
  return (root.value === 'node\nReader' && !!root.row && root.row.owner === 'node' && root.row.label === 'Reader' && !('id' in root.row)) || false;
}, test.limit.quick);
test.run('a pick says so with one bubbling change', 0.2, function () {
  if (!list) return false;
  const e = root.events[root.events.length - 1];
  return e && e.type === 'change' && e.bubbles === true ? true : false;
}, test.limit.quick);
test.run('a clear picks nothing, its value empty again', 0.2, function () {
  if (!list) return false;
  list.o.pick(null, '');
  return root.value === '' && root.row === null ? true : false;
}, test.limit.quick);
test.run('a pane with tabs loads its detail when it is made, and a row pressed then opens its tab at once, in the same turn', 0.2, async function () {
  if (!list) return false;
  const added = [];
  const before = required.filter(function (r) { return r === 'spirit/element/search/bundle/detail/script.js'; }).length;
  made.create(element('div'), { face: 'pane', tabs: { add: function (t) { added.push(t.name); }, close: function () {} } }); await settle();
  const loaded = required.filter(function (r) { return r === 'spirit/element/search/bundle/detail/script.js'; }).length > before;
  lists[lists.length - 1].o.pick({ owner: 'node', label: 'Reader' }, 'node\nReader');
  return (loaded && added.length === 1 && added[0] === 'bundle-node-Reader') || false;
}, test.limit.quick);
test.run('refresh asks its list again', 0.2, function () {
  if (!list) return false;
  const before = list.refreshed;
  root.refresh();
  return list.refreshed === before + 1 ? true : false;
}, test.limit.quick);
