'use strict';


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/element/changeMyLabel/script.js';
const FILE = path.join(RUN, SUBJECT);

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function node(tag) {
  const heard = {}; let html = '';
  const n = { tag: tag || '', nodes: [], kids: [], value: '', className: '', textContent: '', hidden: false, style: {}, disabled: false,
    get innerHTML() { return html; },
    set innerHTML(v) {
      html = String(v); n.nodes = [];
      const re = /<([a-z]+)\b([^>]*)>/gi; let m;
      while ((m = re.exec(html))) n.nodes.push(node(m[0]));
    },
    attrs: {},
    getAttribute: function (k) { if (k in n.attrs) return n.attrs[k]; const m = new RegExp('\\s' + k + '="([^"]*)"').exec(n.tag); return m ? m[1] : null; },
    setAttribute: function (k, v) { n.attrs[k] = String(v); },
    querySelector: function (sel) {
      const a = /^\[([\w-]+)="([^"]*)"\]$/.exec(sel);
      return a ? under(n).filter(function (c) { return c.getAttribute(a[1]) === a[2]; })[0] || null : null;
    },
    appendChild: function (c) { n.kids.push(c); c.parentNode = n; return c; },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    click: function () { n.fire('click'); },
    fire: function (t, e) { (heard[t] || []).slice().forEach(function (fn) { fn(e || {}); }); },
  };
  return n;
}
function under(n) { const out = []; (function walk(x) { x.nodes.concat(x.kids).forEach(function (c) { out.push(c); walk(c); }); }(n)); return out; }

function world(answer) {
  const w = { calls: [], attached: [], required: [], saved: [], forms: [], nodeApi: {} };
  const win = {
    spirit: {
      zzRowForm: { create: function (c, o) {
        const f = { container: c, opts: o || {}, root: node('<div>'), span: node('<span>'), button: node('<button>') };
        f.button.textContent = String((o && o.button) || ''); f.root.appendChild(f.span); f.root.appendChild(f.button);
        f.button.addEventListener('click', function () { if (typeof f.opts.press === 'function') f.pressed = f.opts.press(); });
        if (c && typeof c.appendChild === 'function') c.appendChild(f.root);
        w.forms.push(f); return f;
      } },
      requireScript: function (p) {
        w.required.push(String(p));
        const b = (/^(spirit\/(?:app\/)?[^/]+)\/api\.js$/.exec(String(p)) || [])[1];
        const f = b ? path.join(RUN, b, 'data.js') : '';
        if (f && fs.existsSync(f)) pageRequire(b + '/data.js');
        if (p === 'spirit/script.js') return Promise.resolve(w.nodeApi);
        if (Object.prototype.hasOwnProperty.call(w.stands, String(p))) return Promise.resolve(w.stands[String(p)]);
        return Promise.reject(new Error('no stand-in for ' + p));
      } },
    document: { createElement: function (t) { return node('<' + t + '>'); }, createTextNode: function (t) { const x = node('#text'); x.textContent = String(t); return x; } },
    setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String,
    TextEncoder: TextEncoder, console: { log: function () {}, error: function () {} },
  };
  win.window = win;
  Object.defineProperty(w.nodeApi, 'client', { get: function () { return (win.spirit || {}).client; } });
  const recorder = win.spirit.requireScript;
  const REAL = [SUBJECT, 'spirit/type/string/label/script.js', 'spirit/client/script.js'];
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: function (p) { return REAL.indexOf(p) !== -1 || /^spirit\/(?:app\/)?[^/]+\/data\.js$/.test(p); } });
  const pageRequire = win.spirit.requireScript;
  win.spirit.requireScript = function (p) { return REAL.indexOf(String(p)) !== -1 ? pageRequire(p) : recorder(p); };
  w.stands = {
    'spirit/element/rowForm/script.js': win.spirit.zzRowForm,
    'spirit/element/fieldInput/script.js': { attach: function (input, rule) { w.attached.push({ input: input, rule: rule }); return input; } },
  };
  delete win.spirit.zzRowForm;
  vm.createContext(win);
  win.spirit.requireScript('spirit/type/string/label/script.js');
  win.spirit.requireScript('spirit/client/script.js');
  win.spirit.nodeFacts = { key: 'KEY+LABEL/NODE==' };
  if (fs.existsSync(FILE)) pageRequire(SUBJECT);
  win.spirit.escapeHtml = function (s) { return String(s).replace(/</g, '&lt;'); };
  win.spirit.callOutcome = function (c) { return Promise.resolve(c).then(function (body) { return { status: 200, body: body }; }, function (e) { return { status: (e && e.status) || 0, body: (e && e.body) || null }; }); };
  w.nodeApi['set.name'] = function (args) {
    w.calls.push({ name: 'spirit.set.name', args: args });
    const a = answer('spirit.set.name', args);
    return a && a.status === 200 ? Promise.resolve(a.body) : Promise.reject({ status: (a && a.status) || 0, body: a && a.body });
  };
  win.spirit.readyPromise = Promise.resolve(win.spirit);
  w.E = win.spirit.element || {}; w.win = win;
  return w;
}
const stored = function (name, args) { return { status: 200, body: { ok: true, name: String(args.name).trim() } }; };

let w, host, el, input, rf, save, said, inSpan, spanText, nameBefore, c, N, r, h2, i2, s2;
test.run('spirit/element/changeMyLabel/script.js exists', 0.2, function () {
  return (fs.existsSync(FILE)) ? true : false;
}, test.limit.quick);
test.run('it adds changeMyLabel.create to window.spirit.element', 0.2, function () {
  w = world(stored);
  return (!!w.E.changeMyLabel && typeof w.E.changeMyLabel.create === 'function') ? true : false;
}, test.limit.quick);
test.run('it loads fieldInput itself', 0.2, function () {
  return (w.required.indexOf('spirit/element/fieldInput/script.js') !== -1) ? true : false;
}, test.limit.quick);
test.run('its input is marked data-field="label"', 0.2, async function () {
  host = node('host');
  el = w.E.changeMyLabel.create(host);
  await settle();
  input = host.querySelector('[data-field="label"]');
  rf = w.forms[0];
  save = rf ? rf.button : host.querySelector('[data-label="save"]');
  said = host.querySelector('[data-label="said"]');
  return (!!input) ? true : false;
}, test.limit.quick);
test.run('it loads the rowForm itself', 0.2, function () {
  return (w.required.indexOf('spirit/element/rowForm/script.js') !== -1) ? true : false;
}, test.limit.quick);
test.run('its form is one rowForm in its host, its icon ✏️ and its button Save', 0.2, function () {
  return (w.forms.length === 1 && rf.opts.icon === '✏️' && rf.opts.button === 'Save' && under(host).indexOf(rf.root) !== -1) ? true : false;
}, test.limit.quick);
test.run('its span says Name, then holds the name input, and nothing else', 0.2, function () {
  inSpan = rf ? under(rf.span) : [];
  spanText = rf ? (String(rf.span.innerHTML).replace(/<[^>]*>/g, ' ') + ' ' + inSpan.map(function (k) { return k.textContent || ''; }).join(' ')).replace(/\s+/g, ' ').trim() : '';
  nameBefore = rf ? (rf.span.innerHTML.indexOf('Name') !== -1 && rf.span.innerHTML.indexOf('Name') < rf.span.innerHTML.indexOf('data-field="label"')) ||
    (rf.span.kids.findIndex(function (k) { return /\bName\b/.test(k.textContent || ''); }) !== -1 && rf.span.kids.findIndex(function (k) { return /\bName\b/.test(k.textContent || ''); }) < rf.span.kids.findIndex(function (k) { return k === input || under(k).indexOf(input) !== -1; })) : false;
  return (!!rf && inSpan.indexOf(input) !== -1 && spanText === 'Name' && nameBefore && !inSpan.some(function (k) { return /^<button|^<select/.test(k.tag) || (/^<input/.test(k.tag) && k !== input); })) ? true : false;
}, test.limit.quick);
test.run('its Save is the rowForm\'s button, and it draws no Save of its own', 0.2, function () {
  return (!!rf && !host.querySelector('[data-label="save"]') && !/<button/.test(host.innerHTML)) ? true : false;
}, test.limit.quick);
test.run('its message stands below the bubble, not in it', 0.2, function () {
  return (!!rf && !!said && under(rf.root).indexOf(said) === -1) ? true : false;
}, test.limit.quick);
test.run('it has its Save and its message, and outside the form nothing but its message', 0.2, function () {
  const outside = under(host).filter(function (k) { return under(rf.root).indexOf(k) === -1 && k !== rf.root && /^<div/.test(k.tag) && k.getAttribute && k.getAttribute('data-label'); });
  return (!!save && !!said && outside.every(function (k) { return k.getAttribute('data-label') === 'said' || k.getAttribute('data-label') === 'form'; })) ? true : false;
}, test.limit.quick);
test.run('the input is held at its byte limit by fieldInput, the label type', 0.2, function () {
  return (w.attached.some(function (a) { return a.input === input && a.rule === 'spirit/type/string/label/script.js'; })) ? true : false;
}, test.limit.quick);
test.run('set puts the stored name in the field', 0.2, function () {
  el.set('Andy');
  return (input.value === 'Andy') ? true : false;
}, test.limit.quick);
test.run('an empty name never reaches the wire, and the field says why', 0.2, async function () {
  input.value = '   ';
  input.fire('input');
  save.fire('click');
  await settle();
  return (w.calls.length === 0 && said.textContent.length > 0) ? true : false;
}, test.limit.quick);
test.run('Save asks spirit.setName with the field as typed', 0.2, async function () {
  input.value = '  Bob  ';
  input.fire('input');
  save.fire('click');
  await settle();
  c = w.calls[0];
  return (c && c.name === 'spirit.set.name' && c.args.name === '  Bob  ') ? true : false;
}, test.limit.quick);
test.run('the field then shows the name the node stored', 0.2, function () {
  return (input.value === 'Bob') ? true : false;
}, test.limit.quick);
test.run('after Save it says saved', 0.2, function () {
  return (/saved/.test(said.textContent)) ? true : false;
}, test.limit.quick);
test.run('it requires spirit/script.js and no data.js, and the name the node stored is kept in the spirit branch\'s card', 0.2, function () {
  N = w.nodeApi.client;
  return (w.required.indexOf('spirit/script.js') !== -1 && !w.required.some(function (p) { return /data\.js$/.test(p); }) && !!N && !!N.card.get() && N.card.get().name === 'Bob') ? true : false;
}, test.limit.quick);
test.run('a name changed in the card, from elsewhere, redraws the field', 0.2, async function () {
  N.card.keep({ name: 'Eve' });
  await settle();
  return (input.value === 'Eve') ? true : false;
}, test.limit.quick);
test.run('Enter saves as Save does', 0.2, async function () {
  input.value = 'Carl';
  input.fire('keydown', { key: 'Enter', preventDefault: function () {} });
  await settle();
  return (w.calls.length === 2 && w.calls[1].args.name === 'Carl') ? true : false;
}, test.limit.quick);
test.run('its Save is handed to the rowForm as press, and the press settles only once the node has answered', 0.2, async function () {
  if (!rf || typeof rf.opts.press !== 'function') return false;
  input.value = 'Dora';
  save.fire('click');
  const p = rf.pressed;
  let at = null;
  if (p && typeof p.then === 'function') p.then(function () { at = said.textContent; });
  await settle();
  const asked = w.calls.length;
  return (asked === 3 && at === 'saved') ? true : false;
}, test.limit.quick);
test.run('the node\'s refusal is said beside the field', 0.2, async function () {
  r = world(function () { return { status: 200, body: { ok: false, error: 'name reserved' } }; });
  await settle();
  h2 = node('host');
  r.E.changeMyLabel.create(h2);
  await settle();
  i2 = h2.querySelector('[data-field="label"]');
  s2 = r.forms[0] ? r.forms[0].button : h2.querySelector('[data-label="save"]');
  i2.value = 'Dana';
  i2.fire('input');
  s2.fire('click');
  await settle();
  return (/name reserved/.test(h2.querySelector('[data-label="said"]').textContent) && i2.value === 'Dana') ? true : false;
}, test.limit.quick);
