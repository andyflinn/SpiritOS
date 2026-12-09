'use strict';


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function node(tag) {
  const heard = {};
  const n = { tag: tag, kids: [], style: {}, hidden: false, className: '', value: '', textContent: '', attrs: {},
    appendChild: function (c) { n.kids.push(c); return c; },
    setAttribute: function (k, v) { n.attrs[k] = String(v); }, getAttribute: function (k) { return k in n.attrs ? n.attrs[k] : null; },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    removeEventListener: function () {}, heard: heard,
    dispatchEvent: function (e) { (heard[e.type] || []).slice().forEach(function (fn) { fn(e); }); return true; } };
  let html = '';
  Object.defineProperty(n, 'innerHTML', { get: function () { return html; }, set: function (v) { html = String(v); n.kids.length = 0; } });
  return n;
}
function all(root) { const out = []; (function walk(x) { (x.kids || []).forEach(function (k) { out.push(k); walk(k); }); }(root)); return out; }
function text(root) { return all(root).map(function (k) { return String(k.textContent || ''); }).join(' '); }
function holds(root, cls) { return all(root).some(function (k) { return new RegExp('\\b' + cls + '\\b').test(k.className || ''); }); }

let recording = true;
let STORE, SRC, asked, required, loaded, sels, forms, answer, bundle, STANDS, watches, arrive, E, box, made, input, add, rf,
  sel, r0, w0;
test.run('the bundle editor names no api-branch selector and no description: a bundle is a label, and its branches are the branch editor\'s', 0.2, function () {
  SRC = fs.readFileSync(FILE, 'utf8').replace(/\/\/.*$/gm, '');
  return (!/apiBranchSelector|createApiBranchSelector|description/.test(SRC)) ? true : false;
}, test.limit.quick);
test.run('the bundle editor requires the field input and the bundle selector through spirit.requireScript', 0.2, async function () {
  asked = [];
  required = [];
  sels = [];
  forms = [];
  answer = function () { return Promise.resolve({ owner: 'node', label: 'Reader' }); };
  bundle = { add: function (a) { asked.push({ verb: 'add', args: a }); return answer(a); } };
  const answered = {};
  STANDS = {
    'spirit/element/rowForm/script.js': function () { return { create: function (c, o) {
      const f = { container: c, opts: o || {}, root: node('div'), span: node('span'), button: node('button') };
      f.button.textContent = String((o && o.button) || ''); f.root.appendChild(f.span); f.root.appendChild(f.button); c.appendChild(f.root); forms.push(f);
      f.button.addEventListener('click', function () { if (typeof f.opts.press === 'function') f.pressed = f.opts.press(); });
      return f;
    } }; },
    'spirit/element/fieldInput/script.js': function () { return PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'element', 'fieldInput', 'script.js')); },
    'spirit/element/search/bundle/script.js': function () { return { create: function (c, o) { const s = node('bundles'); s.o = o || {}; s.container = c; s.refreshed = 0; s.destroyed = 0; s.refresh = function () { s.refreshed += 1; }; s.destroy = function () { s.destroyed += 1; }; sels.push(s); c.appendChild(s); return s; } }; },
  };
  global.Event = function (type, o) { this.type = type; this.bubbles = !!(o && o.bubbles); };
  global.document = { createElement: function (t) { return node(t); }, createTextNode: function (t) { const n = node('#text'); n.textContent = String(t); return n; } };
  global.window = { spirit: { escapeHtml: function (s) { return String(s).replace(/</g, '&lt;'); }, normalizeString: LOADER.normalizeString,
    readyPromise: Promise.resolve({}), element: {} } };
  global.spirit = global.window.spirit;
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
  STORE = PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'client', 'script.js'));
  global.window.spirit.bundle = bundle;
  watches = { made: 0, released: 0 };
  let bundleData = false;
  const bringClient = function () {
    if (bundleData) return;
    bundleData = true;
    recording = false;
    try { bundle.client = PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'bundle', 'client', 'script.js')); } finally { recording = true; }
    const count = function () {
      const T = bundle.client;
      if (T && typeof T.watch === 'function' && !T.counted) {
        const own = T.watch; T.counted = true;
        T.watch = function (fn) { watches.made += 1; const stop = own(fn); return function () { watches.released += 1; return stop(); }; };
      }
    };
    count(); Promise.resolve().then(count);
  };
  arrive = function (label) { STORE.takeJob({ id: 'spirit.bundle', data: { row: { owner: 'node', label: label } } }); };
  global.window.spirit.requireScript = function (p) { if (recording) required.push(String(p)); if (p === 'spirit/client/script.js') return Promise.resolve(STORE); if (p === 'spirit/bundle/script.js') bringClient(); if (p === 'spirit/bundle/script.js') return Promise.resolve(bundle); if (STANDS[p]) { if (!(p in answered)) answered[p] = STANDS[p](); return Promise.resolve(answered[p]); } if (/^spirit\/type\/.+\/script\.js$/.test(p)) return Promise.resolve(LOADER.requireScript(p)); return Promise.resolve({}); };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  loaded = required.slice();
  E = global.window.spirit.element || {};
  return (['spirit/element/fieldInput/script.js', 'spirit/element/search/bundle/script.js'].every(function (p) { return required.indexOf(p) !== -1; })) ? true : false;
}, test.limit.quick);
test.run('the bundle editor requires spirit/bundle/script.js and no data.js or client script, and the bundles it adds stand on the page', 0.2, function () {
  if (!loaded) return false;
  return (loaded.indexOf('spirit/bundle/script.js') !== -1 && !loaded.some(function (p) { return /data\.js$|\/client\/script\.js$/.test(p); }) && !!bundle.client && typeof bundle.client.watch === 'function') ? true : false;
}, test.limit.quick);
test.run('the bundle editor registers spirit.element.bundleEditor.create', 0.2, function () {
  return (E.bundleEditor && typeof E.bundleEditor.create === 'function') ? true : false;
}, test.limit.quick);
test.run('the bundle editor draws a label input and an Add button', 0.2, async function () {
  box = node('box');
  made = E.bundleEditor.create(box, {});
  await settle();
  input = all(box).filter(function (k) { return k.tag === 'input'; })[0];
  add = all(box).filter(function (k) { return k.tag === 'button' && /^\s*Add\s*$/.test(k.textContent || ''); })[0];
  return (!!input && !!add) ? true : false;
}, test.limit.quick);
test.run('the bundle editor loads the rowForm itself', 0.2, function () {
  return (required.indexOf('spirit/element/rowForm/script.js') !== -1) ? true : false;
}, test.limit.quick);
test.run('the add form is one rowForm in the editor\'s box, with ➕ as its icon and Add as its button', 0.2, function () {
  rf = forms[0];
  return (forms.length === 1 && rf.opts.icon === '➕' && rf.opts.button === 'Add' && all(box).indexOf(rf.root) !== -1) ? true : false;
}, test.limit.quick);
test.run('the rowForm\'s span holds the label input, and nothing else', 0.2, function () {
  return (!!rf && rf.span.kids.length === 1 && rf.span.kids[0] === input) ? true : false;
}, test.limit.quick);
test.run('the Add is the rowForm\'s button, and the only Add', 0.2, function () {
  return (!!rf && add === rf.button && all(box).filter(function (k) { return k.tag === 'button' && /^\s*Add\s*$/.test(k.textContent || ''); }).length === 1) ? true : false;
}, test.limit.quick);
test.run('the word "new" at the start of the form is gone, with ➕ in its place', 0.2, function () {
  return (!/\bnew\b/.test(text(box))) ? true : false;
}, test.limit.quick);
test.run('the input is a fieldInput, held to the label\'s rule', 0.2, function () {
  return (!!input.heard.beforeinput) ? true : false;
}, test.limit.quick);
test.run('once drawn, the bundle editor asks the node nothing', 0.2, function () {
  return (asked.length === 0) ? true : false;
}, test.limit.quick);
test.run('Add refuses an empty label, or one the label\'s rule refuses, and asks nothing', 0.2, async function () {
  add.dispatchEvent({ type: 'click' });
  input.value = '   ';
  add.dispatchEvent({ type: 'click' });
  input.value = 'x'.repeat(70);
  add.dispatchEvent({ type: 'click' });
  await settle();
  return (asked.length === 0) ? true : false;
}, test.limit.quick);
test.run('the bundle editor puts a bundleSelector pane in its own bounded box, columns label and owner, its labels shown, never edited', 0.2, function () {
  sel = sels[0];
  return (!!sel && all(box).indexOf(sel.container) !== -1 && !!sel.container.style && sel.container.style.overflow === 'hidden' && all(box).indexOf(sel) !== -1 && sel.o.face === 'pane' && JSON.stringify(sel.o.columns) === '["label","owner"]' && !sel.o.editable) ? true : false;
}, test.limit.quick);
test.run('the bundleSelector sits in a box that fills the space left, by shell.css fill', 0.2, function () {
  return (!!sel && (/\bfill\b/.test(sel.className || '') || holds(box, 'fill'))) ? true : false;
}, test.limit.quick);
test.run('a valid label asks spirit.bundle.add to add it, as the rule writes it, with no owner: a user makes node-owned bundles alone', 0.2, async function () {
  input.value = '  Reader ';
  r0 = sel.refreshed;
  add.dispatchEvent({ type: 'click' });
  await settle();
  return (asked.length === 1 && asked[0].verb === 'add' && asked[0].args.label === 'Reader' && Object.keys(asked[0].args).length === 1) ? true : false;
}, test.limit.quick);
test.run('once answered, but before the bundle is in the bundle branch\'s cache, the label stays and nothing is said added', 0.2, function () {
  return (input.value === '  Reader ' && !/\badded\b/.test(text(box))) ? true : false;
}, test.limit.quick);
test.run('another bundle arriving leaves the label as it is', 0.2, async function () {
  arrive('Somebody else');
  await settle();
  return (input.value === '  Reader ') ? true : false;
}, test.limit.quick);
test.run('once the bundle it asked for is in the bundle branch\'s client, the input is empty and the add is said', 0.2, async function () {
  arrive('Reader');
  await settle();
  return (input.value === '' && /\badded\b/.test(text(box))) ? true : false;
}, test.limit.quick);
test.run('the bundle editor asks its pane to search nothing again: the pane is a view of that branch', 0.2, function () {
  return (sel.refreshed === r0) ? true : false;
}, test.limit.quick);
test.run('a refused add is said in the panel, in the node\'s words, and the label stays to be mended', 0.2, async function () {
  answer = function () { return Promise.reject(Object.assign(new Error('label refused'), { refusal: 'bad-request' })); };
  input.value = 'Writer';
  add.dispatchEvent({ type: 'click' });
  const p = rf && rf.pressed;
  pressedSaid = null;
  if (p && typeof p.then === 'function') p.then(function () { pressedSaid = text(box); });
  await settle();
  return (/label refused|bad-request/.test(text(box)) && input.value === 'Writer') ? true : false;
}, test.limit.quick);
let pressedSaid = null;
test.run('its Add is handed to the rowForm as press, and the press settles only once the node has answered', 0.2, function () {
  return (!!rf && typeof rf.opts.press === 'function' && /label refused|bad-request/.test(String(pressedSaid))) ? true : false;
}, test.limit.quick);
test.run('create answers an object with destroy', 0.2, function () {
  return (made && typeof made.destroy === 'function') ? true : false;
}, test.limit.quick);
test.run('destroy empties its box', 0.2, function () {
  w0 = watches.released;
  made.destroy();
  return (box.kids.length === 0) ? true : false;
}, test.limit.quick);
test.run('destroy lets its watch on the bundle branch\'s client go', 0.2, function () {
  return (watches.released === w0 + 1) ? true : false;
}, test.limit.quick);
test.run('destroy lets its bundle pane go', 0.2, function () {
  return (sel.destroyed === 1) ? true : false;
}, test.limit.quick);
