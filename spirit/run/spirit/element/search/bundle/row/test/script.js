'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const JS = path.join(RUN, 'spirit', 'element');
const FILE = path.join(JS, 'search', 'bundle', 'row', 'script.js');

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function node(tag) {
  const heard = {};
  const n = { tag: tag, kids: [], style: {}, className: '', innerHTML: '', value: '', attrs: {},
    appendChild: function (c) { n.kids.push(c); return c; },
    setAttribute: function (k, v) { n.attrs[k] = String(v); }, getAttribute: function (k) { return k in n.attrs ? n.attrs[k] : null; },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    removeEventListener: function () {},
    dispatchEvent: function (e) { (heard[e.type] || []).slice().forEach(function (fn) { fn(e); }); return true; },
    heard: heard,
    querySelector: function (sel) {
      const all = []; (function walk(x) { x.kids.forEach(function (k) { all.push(k); walk(k); }); }(n));
      const m = /^\[data-action="([^"]+)"\]$/.exec(sel);
      if (m) return all.filter(function (k) { return k.attrs['data-action'] === m[1]; })[0] || null;
      if (sel === 'input') return all.filter(function (k) { return k.tag === 'input'; })[0] || null;
      return null;
    },
  };
  return n;
}
function cell() {
  const c = node('td');
  let html = '';
  Object.defineProperty(c, 'innerHTML', { get: function () { return html; }, set: function (v) {
    html = String(v); c.kids.length = 0;
    const b = /<button[^>]*data-action="([^"]+)"[^>]*>([^<]*)</.exec(html);
    if (b) { const k = node('button'); k.attrs['data-action'] = b[1]; k.textContent = b[2]; c.kids.push(k); }
  } });
  return c;
}

let recording = true;
let asked, required, loaded, armed, opened, DATA, V, E, A, el, cells, ed, hosts;
let answer = function () { return Promise.resolve({ owner: 'node', label: 'Read <files>' }); };
const hasA = function () { return !!(A && typeof A.row === 'function'); };
const hasRow = function () { return hasA() && !!(E.search && E.search.bundle && E.search.bundle.row && typeof E.search.bundle.row.create === 'function'); };
const cellsOf = function (r) { const out = {}; (r.cells() || []).forEach(function (c) { out[c.name] = c.html; }); return out; };
const labelText = function () { return String(hosts.label.innerHTML || '') + hosts.label.kids.filter(function (k) { return !/input|textarea/i.test(k.tag || ''); }).map(function (k) { return String(k.textContent || ''); }).join(''); };

test.run("the row runs on a bare window, with the page's data set and the bundle branch's data real", 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  asked = [];
  required = [];
  armed = [];
  opened = [];
  const bundleBranch = {};
  ['add', 'get', 'search', 'delete'].forEach(function (v) { bundleBranch[v] = function (a) { asked.push(Object.assign({ call: v }, a)); return answer(a); }; });
  const load = function (p) { return PAGE_LOAD.runAsPage(path.join(RUN, p)); };
  const STANDS = {
    'spirit/element/row/script.js': function () { return load('spirit/element/row/script.js'); },
    'spirit/element/fieldInput/script.js': function () { return load('spirit/element/fieldInput/script.js'); },
    'spirit/element/armingButton/script.js': function () { return { attach: function (b, o) { armed.push({ button: b, o: o }); return b; } }; },
    'spirit/element/search/bundle/detail/script.js': function () { return { open: function (o) { opened.push(o); return {}; } }; },
    'spirit/bundle/script.js': function () { const was = recording; recording = false; try { bundleBranch.client = load('spirit/bundle/client/script.js'); } finally { recording = was; } return bundleBranch; },
    'spirit/client/script.js': function () { return global.window.spirit.client; },
  };
  const made = {};
  global.Event = function (type, o) { this.type = type; this.bubbles = !!(o && o.bubbles); };
  global.document = { createElement: function (t) { return node(t); }, addEventListener: function () {}, removeEventListener: function () {} };
  global.window = { spirit: { escapeHtml: function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); },
    normalizeString: LOADER.normalizeString, readyPromise: Promise.resolve({ bundle: bundleBranch }), bundle: bundleBranch, element: {} } };
  global.spirit = global.window.spirit;
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
  DATA = PAGE_LOAD.runAsPage('spirit/client/script.js');
  V = { set: function (p, v) { const view = DATA.viewAt('spirit.bundle'); if (view) view.set(p, v); } };
  global.window.spirit.bundle = bundleBranch;
  global.window.spirit.requireScript = function (p) {
    if (recording) required.push(String(p));
    if (!Object.prototype.hasOwnProperty.call(STANDS, p)) return Promise.reject(new Error('no stand-in for ' + p));
    if (!Object.prototype.hasOwnProperty.call(made, p)) made[p] = STANDS[p]();
    return Promise.resolve(made[p]);
  };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  E = global.window.spirit.element || {};
  A = bundleBranch.client;
  loaded = required.slice();
  return true;
}, test.limit.quick);

test.run("it requires the shared row element through spirit.requireScript, and no arming button, because Delete is the bundle detail's", 0.2, function () {
  if (!required) return false;
  return required.indexOf('spirit/element/row/script.js') !== -1 && required.indexOf('spirit/element/armingButton/script.js') === -1 ? true : false;
}, test.limit.quick);
test.run("it requires the bundle branch's interface, spirit/bundle/script.js, which puts the bundle branch's data on the page", 0.2, function () {
  if (!loaded) return false;
  return loaded.indexOf('spirit/bundle/script.js') !== -1 && hasA() ? true : false;
}, test.limit.quick);
test.run("as it loads, it requires no client script, as only a branch's script.js requires its client", 0.2, function () {
  if (!loaded) return false;
  return !loaded.some(function (p) { return /data\.js$|\/client\/script\.js$/.test(p); }) ? true : false;
}, test.limit.quick);
test.run('it registers spirit.element.search.bundle.row.create', 0.2, function () {
  if (!hasA()) return false;
  return hasRow() ? true : false;
}, test.limit.quick);

test.run("it is a row element of kind bundle, keyed by the bundle's owner and label, a newline between", 0.2, function () {
  if (!hasRow()) return false;
  el = E.search.bundle.row.create({ owner: 'node', label: 'Read <files>' });
  return (el.kind === 'bundle' && el.key === 'node\nRead <files>' && el.row.label === 'Read <files>' && el.row.owner === 'node' && !('id' in el.row)) || false;
}, test.limit.quick);
test.run('its fields are label and owner, in that order', 0.2, function () {
  if (!el) return false;
  cells = cellsOf(el);
  return JSON.stringify(Object.keys(cells)) === '["label","owner"]' ? true : false;
}, test.limit.quick);
test.run('the owner is shown as the bundle names it and never as an input, since it never changes after the add', 0.2, function () {
  if (!hasRow()) return false;
  const owCells = cellsOf(E.search.bundle.row.create({ label: 'Agent tools', owner: 'spirit.app.agent' }));
  return /spirit\.app\.agent/.test(owCells.owner || '') && !/<input/.test(owCells.owner || '') ? true : false;
}, test.limit.quick);
test.run('the owner is drawn escaped', 0.2, function () {
  if (!hasRow()) return false;
  const oddCells = cellsOf(E.search.bundle.row.create({ label: 'x', owner: 'a<b' }));
  return /a&lt;b/.test(oddCells.owner || '') && !/a<b/.test(oddCells.owner || '') ? true : false;
}, test.limit.quick);
test.run('the label is drawn escaped', 0.2, function () {
  if (!cells) return false;
  return (/Read &lt;files>/).test(cells.label || '') && !/<files>/.test(cells.label || '') ? true : false;
}, test.limit.quick);

test.run('once mounted, its label cell holds no input, whether it was made editable or not', 0.2, async function () {
  if (!hasRow()) return false;
  ed = E.search.bundle.row.create({ owner: 'node', label: 'Read <files>' }, { editable: true });
  hosts = { label: cell(), owner: cell() };
  ed.mount(hosts);
  await settle();
  return !hosts.label.querySelector('input') && !hosts.label.kids.some(function (k) { return /input|textarea/i.test(k.tag || ''); }) ? true : false;
}, test.limit.quick);
test.run('the mounted row shows the label escaped', 0.2, function () {
  if (!ed) return false;
  return (/Read &lt;files>|Read <files>/).test(labelText()) && !/<files>/.test(String(hosts.label.innerHTML || '')) ? true : false;
}, test.limit.quick);
test.run('the mounted row never asks the node for a set', 0.2, function () {
  if (!ed) return false;
  return asked.every(function (a) { return a.op !== 'set' && a.call !== 'set'; }) ? true : false;
}, test.limit.quick);
test.run("another bundle's row changes nothing here", 0.2, async function () {
  if (!ed) return false;
  V.set('rows/node\nSomeone else', { owner: 'node', label: 'Someone else' });
  await settle();
  return ed.row.label === 'Read <files>' && ed.row.owner === 'node' ? true : false;
}, test.limit.quick);

test.run("a bundle row published lands in the bundle branch's rows by its owner and label, through the client that comes with the script.js the row requires", 0.2, function () {
  if (!hasA()) return false;
  DATA.takeJob({ id: 'spirit.bundle', data: { row: { owner: 'node', label: 'Reader' } } });
  return JSON.stringify(A.row('node\nReader')) === JSON.stringify({ owner: 'node', label: 'Reader' }) ? true : false;
}, test.limit.quick);
test.run('a row published again is kept once, under the same key', 0.2, function () {
  if (!hasA()) return false;
  DATA.takeJob({ id: 'spirit.bundle', data: { row: { owner: 'node', label: 'Reader' } } });
  return Object.keys(A.rows()).filter(function (k) { return k === 'node\nReader'; }).length === 1 && !!A.row('node\nReader') ? true : false;
}, test.limit.quick);
test.run('a row published as gone is taken out', 0.2, function () {
  if (!hasA()) return false;
  DATA.takeJob({ id: 'spirit.bundle', data: { row: { owner: 'node', label: 'Reader' }, gone: true } });
  return A.row('node\nReader') === null ? true : false;
}, test.limit.quick);
test.run('rows of the entry job, rows of another job and a row with no owner or label write nothing in the bundles', 0.2, function () {
  if (!hasA()) return false;
  const before = JSON.stringify(A.rows());
  DATA.takeJob({ id: 'spirit.bundle.entry', data: { row: { owner: 'node', label: 'x', path: 'spirit.fs' } } });
  DATA.takeJob({ id: 'spirit.contact', data: { row: { owner: 'node', label: 'y' } } });
  DATA.takeJob({ id: 'spirit.bundle', data: { row: { label: 'no owner' } } });
  DATA.takeJob({ id: 'spirit.bundle', data: { row: { owner: 'node' } } });
  return JSON.stringify(A.rows()) === before ? true : false;
}, test.limit.quick);
