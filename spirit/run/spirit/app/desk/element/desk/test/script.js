'use strict';
require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const ID = 'spirit.app.desk';


const W = {};
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
function stop(x) {
  if (!x || x.stopped) return;
  x.stopped = true;
  const page = x.page, node = x.node || {};
  if (page && page.kid) page.kid.kill();
  try { if (page && page.profile) fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) {  }
}
async function bootPage(x, debug) {
  const chrome = H.findChrome();
  if (!chrome) return false;
  x.node = await H.providedNode({ servers: ['spirit.app.desk'] });
  x.page = x.node.up && (!debug || x.node.debug) ? await H.providedPage(chrome) : null;
  if (!x.page || x.page.error) { x.page = x.page && x.page.error ? x.page : null; return false; }
  return true;
}
function caller(page) {
  return function (verb, args) {
    return page.evaluate("fetch('/spirit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(" + JSON.stringify({ call: verb, args: args }) + ") }).then(function (r) { return r.text(); })")
      .then(function (t) { try { return JSON.parse(t); } catch (e) { return {}; } });
  };
}
const MOUNT_DESK = "(function () { var d = document.createElement('div'); d.id = 'zzDesk'; d.style.height = '800px'; document.body.appendChild(d); return Promise.resolve(window.spirit.requireScript('spirit/app/desk/element/script.js')).then(function (E) { E.create(d, {}); return true; }); })()";

const readCode = function () { if (W.code === undefined) W.code = fs.readFileSync(FILE, 'utf8').replace(/\/\/[^\n]*/g, ''); return W.code; };
test.run('desk.js names no icon table', 0.2, function () { return !/iconIndex|\bICON\b/.test(readCode()) || false; }, test.limit.quick);
test.run('it looks no icon up by name (deskIcon is gone)', 0.2, function () { return !/deskIcon\(/.test(readCode()) || false; }, test.limit.quick);
test.run('it draws 📁 as written', 0.2, function () { return readCode().indexOf('📁') !== -1 || false; }, test.limit.quick);
test.run('it draws ❌ as written', 0.2, function () { return readCode().indexOf('❌') !== -1 || false; }, test.limit.quick);
test.run('it draws 💻 as written', 0.2, function () { return readCode().indexOf('💻') !== -1 || false; }, test.limit.quick);
test.run('it draws ⚔️ as written', 0.2, function () { return readCode().indexOf('⚔️') !== -1 || false; }, test.limit.quick);

const VOID = { input: 1, br: 1, img: 1, hr: 1, meta: 1, link: 1 };
function makeDom() {
  const doc = {};
  function el(tag) {
    const attrs = {}; const heard = {};
    const e = { tagName: String(tag || 'div').toUpperCase(), children: [], parentNode: null, style: {}, value: '', hidden: false, disabled: false, type: '', title: '', _text: '',
      get id() { return attrs.id || ''; }, set id(v) { attrs.id = String(v); },
      get className() { return attrs.class || ''; }, set className(v) { attrs.class = String(v); },
      get firstChild() { return e.children[0] || null; },
      get isConnected() { let p = e; while (p.parentNode) p = p.parentNode; return p === doc.root; },
      get textContent() { return e.children.length ? e.children.map(function (c) { return c.textContent; }).join('') : e._text; },
      set textContent(v) { e.children = []; e._text = String(v == null ? '' : v); },
      get innerHTML() { return e._html || ''; },
      set innerHTML(v) { e._html = String(v); e.children = []; e._text = ''; parseInto(e, String(v)); },
      getAttribute: function (k) { if (k === 'id') return attrs.id || null; return k in attrs ? attrs[k] : null; },
      setAttribute: function (k, v) { attrs[k] = String(v); },
      removeAttribute: function (k) { delete attrs[k]; },
      hasAttribute: function (k) { return k in attrs; },
      classList: { add: function (c) { const l = (attrs.class || '').split(/\s+/).filter(Boolean); if (l.indexOf(c) === -1) l.push(c); attrs.class = l.join(' '); },
        remove: function (c) { attrs.class = (attrs.class || '').split(/\s+/).filter(function (x) { return x && x !== c; }).join(' '); },
        contains: function (c) { return (attrs.class || '').split(/\s+/).indexOf(c) !== -1; },
        toggle: function (c, on) { if (on === undefined ? !e.classList.contains(c) : on) e.classList.add(c); else e.classList.remove(c); } },
      appendChild: function (c) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = e; e.children.push(c); return c; },
      insertBefore: function (c, ref) { if (c.parentNode) c.parentNode.removeChild(c); c.parentNode = e; const i = e.children.indexOf(ref); if (i === -1) e.children.push(c); else e.children.splice(i, 0, c); return c; },
      removeChild: function (c) { const i = e.children.indexOf(c); if (i !== -1) e.children.splice(i, 1); c.parentNode = null; return c; },
      replaceChild: function (n, o) { const i = e.children.indexOf(o); if (n.parentNode) n.parentNode.removeChild(n); n.parentNode = e; if (i !== -1) e.children[i] = n; o.parentNode = null; return o; },
      remove: function () { if (e.parentNode) e.parentNode.removeChild(e); },
      addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
      removeEventListener: function (t, fn) { heard[t] = (heard[t] || []).filter(function (f) { return f !== fn; }); },
      dispatch: function (t, ev) { (heard[t] || []).slice().forEach(function (fn) { fn(ev); }); },
      closest: function (sel) { let p = e; while (p && p.tagName) { if (matches(p, sel)) return p; p = p.parentNode; } return null; },
      matches: function (sel) { return matches(e, sel); },
      querySelectorAll: function (sel) { const out = []; (function walk(n) { n.children.forEach(function (c) { if (matches(c, sel)) out.push(c); walk(c); }); }(e)); return out; },
      querySelector: function (sel) { return e.querySelectorAll(sel)[0] || null; },
      focus: function () {}, blur: function () {}, scrollIntoView: function () {}, getBoundingClientRect: function () { return { top: 0, left: 0, width: 0, height: 0 }; },
      attrs: attrs,
    };
    return e;
  }
  function one(n, sel) {
    sel = sel.trim();
    const m = /^([a-z]*)((?:#[\w-]+|\.[\w-]+|\[[\w-]+(?:="[^"]*")?\])*)$/i.exec(sel);
    if (!m) return false;
    if (m[1] && n.tagName !== m[1].toUpperCase()) return false;
    const parts = m[2].match(/#[\w-]+|\.[\w-]+|\[[\w-]+(?:="[^"]*")?\]/g) || [];
    return parts.every(function (p) {
      if (p[0] === '#') return n.getAttribute('id') === p.slice(1);
      if (p[0] === '.') return n.classList.contains(p.slice(1));
      const a = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(p);
      return a[2] === undefined ? n.hasAttribute(a[1]) : n.getAttribute(a[1]) === a[2];
    });
  }
  function matches(n, sel) { return String(sel).split(',').some(function (s) { return one(n, s); }); }
  function unesc(s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, '\'').replace(/&amp;/g, '&'); }
  function parseInto(root, html) {
    const stack = [root];
    const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g; let m;
    let raw = null;
    while ((m = re.exec(html))) {
      const top = stack[stack.length - 1];
      if (raw) { if (m[1] === '/' && m[2] && m[2].toLowerCase() === raw) { stack.pop(); raw = null; } continue; }
      if (m[5] !== undefined) { if (m[5].trim() || top.children.length === 0) { const t = el('#text'); t._text = unesc(m[5]); t.tagName = '#TEXT'; top.children.push(t); t.parentNode = top; } continue; }
      if (!m[2]) continue;
      const tag = m[2].toLowerCase();
      if (m[1] === '/') { for (let i = stack.length - 1; i > 0; i--) { if (stack[i].tagName === tag.toUpperCase()) { stack.length = i; break; } } continue; }
      const n = el(tag);
      const ar = /([\w-]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g; let a;
      while ((a = ar.exec(m[3]))) n.attrs[a[1]] = unesc(a[3] !== undefined ? a[3] : a[4] !== undefined ? a[4] : a[5] !== undefined ? a[5] : '');
      if ('hidden' in n.attrs) n.hidden = true;
      if ('disabled' in n.attrs) n.disabled = true;
      if (n.attrs.type) n.type = n.attrs.type;
      if (n.attrs.title) n.title = n.attrs.title;
      if (n.attrs.value) n.value = n.attrs.value;
      n.parentNode = top; top.children.push(n);
      if (!VOID[tag] && !m[4]) { stack.push(n); if (tag === 'style' || tag === 'script') raw = tag; }
    }
  }
  doc.root = el('html');
  doc.body = doc.root.appendChild(el('body'));
  doc.head = doc.root.appendChild(el('head'));
  doc.documentElement = doc.root;
  doc.readyState = 'complete';
  doc.createElement = function (t) { return el(t); };
  doc.createTextNode = function (t) { const n = el('#text'); n._text = String(t); return n; };
  doc.getElementById = function (id) { return doc.root.querySelector('#' + id); };
  doc.querySelector = function (s) { return doc.root.querySelector(s); };
  doc.querySelectorAll = function (s) { return doc.root.querySelectorAll(s); };
  doc.addEventListener = function () {};
  doc.removeEventListener = function () {};
  doc.click = function (t) {
    const ev = { type: 'click', target: t, preventDefault: function () {}, stopPropagation: function () {} };
    let p = t; while (p) { if (p.dispatch) p.dispatch('click', ev); p = p.parentNode; }
  };
  return doc;
}

function armingStub(document, made) {
  var loaded = null;
  function attach(b, o) {
    o = o || {};
    made.push({ button: b, opts: o });
    var label = o.label != null ? String(o.label) : b.textContent;
    if (o.label != null) b.textContent = label;
    var on = false;
    var armedLabel = o.armedLabel || label + '? Press again';
    function disarm() { if (!on) return; on = false; b.removeAttribute('data-armed'); b.textContent = label; if (loaded === b) loaded = null; }
    b.disarm = disarm; b.armed = function () { return on; };
    b.addEventListener('click', function () {
      if (!on) {
        if (loaded && loaded !== b) loaded.disarm();
        on = true; loaded = b; b.setAttribute('data-armed', 'yes'); b.textContent = armedLabel;
        return;
      }
      disarm();
      if (typeof o.run === 'function') o.run();
    });
    return b;
  }
  function create(o) { var b = document.createElement('button'); b.type = 'button'; if (o && o.title) b.title = o.title; if (o && o.className) b.className = o.className; return attach(b, o); }
  return { attach: attach, create: create };
}

const vm = require('vm');
const raw = fs.readFileSync(FILE, 'utf8');

const PAGE_NODE_KEY = 'Pg+e/NoDe0123456789abcdefghijklmnopqrstuvw=';
function deskWorld(goal, items) {
  const document = makeDom();
  const made = [];
  const asked = [];
  const required = [];
  const label = function (r) { return { key: r.id, label: JSON.stringify(r) }; };
  const api = { escapeHtml: function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); },
    setScreenTitle: function () {}, closeDialog: function () {}, callDialog: function () {}, onPublished: function () {}, onFiles: function () {},
    ui: { elements: {} }, armUntilElsewhere: function () {},
    verb: function (name, args) {
      asked.push({ name: name, args: args });
      if (name === ID + '.items.search') return Promise.resolve({ status: 200, body: { items: [goal].concat(items).map(label) } });
      return Promise.resolve({ status: 200, body: { ok: true, chat: [], items: [], rules: [] } });
    } };
  const win = { document: document, setTimeout: setTimeout, clearTimeout: clearTimeout, setInterval: function () { return 0; }, clearInterval: function () {},
    Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Date: Date, Math: Math, RegExp: RegExp, Error: Error,
    console: { log: function () {}, error: function () {}, warn: function () {} }, localStorage: { getItem: function () { return null; }, setItem: function () {} },
    location: { hash: '' }, addEventListener: function () {} };
  win.window = win;
  const REAL = { 'spirit/client/script.js': 'spirit/client/script.js', 'spirit/app/desk/script.js': 'spirit/app/desk/client/script.js' };
  const ran = {};
  let listOpts = null;
  const STOOD = { spirit: { app: {}, element: nestSearch({ armingButton: armingStub(document, made),
    'search': { create: function (host, o) { listOpts = o; return { refresh: function () {}, destroy: function () {}, redraw: function () {}, value: '' }; } } }) } };
  win.spirit = { escapeHtml: api.escapeHtml,
    requireScript: function (p) {
      const rel = String(p).replace(/^\/+/, '');
      required.push(rel);
      const run = Object.prototype.hasOwnProperty.call(REAL, rel) ? REAL[rel] : '';
      if (run && !ran[run]) { ran[run] = true; ran[run] = PAGE_LOAD.runAsPage(path.join(RUN, run), win); }
      if (rel === 'spirit/client/script.js') return Promise.resolve(ran[run]);
      const b = /^spirit\/(app\/)?([^/]+)\/api\.js$/.exec(String(rel)) || /^spirit\/(app\/)([^/]+)\/script\.js$/.exec(String(rel));
      const bn = b ? (b[1] ? SPIRIT.dottedPath('spirit/app/' + b[2]) : b[2]) : '';
      const fresh = /\/script\.js$/.test(String(rel));
      if (b) return Promise.resolve(new Proxy({}, { get: function (t2, rest) { const reads = run && ran[run] !== true ? ran[run] : null; if (rest === 'data') return fresh ? undefined : reads; if (rest === 'client') return fresh ? reads : undefined; return rest === 'then' ? undefined : function (args) { return api.verb(bn + '.' + String(rest), args); }; } }));
      const keys = rel.replace(/\.js$/, '').split('/'); if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop();
      const at = keys.reduce(function (o, k) { return o == null ? undefined : o[k]; }, STOOD);
      return Promise.resolve(at && (typeof at === 'object' || typeof at === 'function') ? at : {});
    },
    readyPromise: Promise.resolve({}),
    callOutcome: function (p) { return p; } };
  SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit);
  vm.createContext(win);
  win.spirit.requireScript('spirit/client/script.js');
  const STORE = ran['spirit/client/script.js'];
  win.spirit.nodeFacts = { key: PAGE_NODE_KEY };
  STOOD.spirit.element.row = PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'element', 'row', 'script.js'), win);
  STOOD.spirit.app.desk = { element: { appHeader: PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'app', 'desk', 'element', 'appHeader', 'script.js'), win) } };
  const page = PAGE_LOAD.runAsPage(FILE, win, raw);
  const w = { document: document, made: made, asked: asked, required: required, api: api, win: win, stood: STOOD };
  w.mount = async function () {
    page.create(document.body.appendChild(document.createElement('div')), {});
    await settle();
    const K = ran['spirit/app/desk/client/script.js'] !== true ? ran['spirit/app/desk/client/script.js'] : null;
    if (K && typeof K.published === 'function') { [goal].concat(items).forEach(function (r) { K.published({ verb: 'goal.whole', item: r, change: 1 }); }); K.published({ change: 1, current: goal.id }); await settle(); }
    if (listOpts) {
      const host = document.getElementById('desk-list');
      [goal].concat(items).forEach(function (r) {
        const el = listOpts.element(Object.assign({ key: r.id }, r), r.id);
        const tr = host.appendChild(document.createElement('tr'));
        tr.setAttribute('data-key', r.id);
        const hosts = {};
        el.fields.forEach(function (f) { hosts[f] = tr.appendChild(document.createElement('td')); });
        el.mount(hosts);
      });
    }
    await settle();
  };
  w.presses = function () { return asked.filter(function (a) { return a.name.indexOf(ID + '.press.') === 0; }); };
  return w;
}
async function settle() { for (let i = 0; i < 30; i++) await new Promise(function (r) { setImmediate(r); }); }

const isPress = function (a, what, id) { return a.name === ID + '.press.' + what.replace(/-/g, '.') && JSON.stringify(a.args) === JSON.stringify({ id: id }); };

async function twoPress(w, find, armedSays, wantPress) {
  const before = w.presses().length;
  const b = find();
  if (!b) return { good: false };
  const byElement = w.made.some(function (m) { return m.button === b && m.opts && !('api' in m.opts); });
  w.document.click(b); await settle();
  const b1 = find();
  const armedText = b1 ? b1.textContent : '';
  const firstAsked = w.presses().length - before;
  w.document.click(b1 || b); await settle();
  const sent = w.presses().slice(before);
  const good = byElement && armedSays(armedText) && firstAsked === 0 && sent.length === 1 && isPress(sent[0], wantPress.what, wantPress.id);
  return { good: good };
}

test.run('it requires spirit/element/armingButton/script.js through spirit.requireScript', 0.2, async function () {
  const w0 = deskWorld({ id: 'goal/G9', title: 'A goal', goal: '', status: 'open', buttons: [], design: false }, []);
  await w0.mount();
  return w0.required.indexOf('spirit/element/armingButton/script.js') !== -1 || false;
}, test.limit.quick);
test.run('nothing hand-rolled is left: no data-armed, no armUntilElsewhere, no armed flag of its own', 0.2, function () {
  const plain = raw.replace(/\/\/[^\n]*/g, '');
  const left = ['data-armed', 'armUntilElsewhere', 'deskArmed', 'deskArmOrFire', 'deskDisarm', "classList.add('armed')"].filter(function (s) { return plain.indexOf(s) !== -1; });
  return !left.length || false;
}, test.limit.quick);

const goal = { id: 'goal/G9', title: 'A goal', goal: '', status: 'open', buttons: ['go-all'], design: true };
const item = { id: 'goal/G9.1', title: 'An item', goal: 'goal/G9', status: 'open', buttons: ['done'] };
test.run('End design mode is an arming button: the first press says "End design mode: sure?", the second sends end-design', 0.2, async function () {
  const w = W.w = deskWorld(goal, [item]);
  await w.mount();
  const p = await twoPress(w, function () { return w.document.getElementById('desk-end-design'); }, function (t) { return t === 'End design mode: sure?'; }, { id: 'goal/G9', what: 'end-design' });
  return p.good || false;
}, test.limit.quick);
test.run('Go all is an arming button: the first press says "Go all: sure?", the second sends go-all', 0.2, async function () {
  const w = W.w;
  const p = await twoPress(w, function () { return w.document.getElementById('desk-go-all'); }, function (t) { return t === 'Go all: sure?'; }, { id: 'goal/G9', what: 'go-all' });
  return p.good || false;
}, test.limit.quick);
test.run('Done, in an item\'s row, is a plain press: no warning mark, no arming, one press sends done', 0.2, async function () {
  const w = W.w;
  const before = w.presses().length;
  const b = w.document.querySelector('[data-press="done"]');
  if (!b) return false;
  const plain = b.textContent === 'Done (1)' || b.textContent === 'Done';
  const armed = b.hasAttribute('data-arming');
  w.document.click(b); await settle();
  const sent = w.presses().slice(before);
  return (plain && !armed && sent.length === 1 && isPress(sent[0], 'done', 'goal/G9.1')) || false;
}, test.limit.quick);
test.run('the page draws no Verifier tab and loads nothing of a verifier', 0.2, function () {
  const w = W.w;
  const loaded = w.required.filter(function (r) { return /verif|RunStatus/i.test(r); });
  return (!w.document.querySelector('[data-tab="verifier"]') && !w.document.querySelector('[data-pane="verifier"]') && !loaded.length) || false;
}, test.limit.quick);
test.run('Start design mode is an arming button: the first press says "Start design mode: sure?", the second sends start-design', 0.2, async function () {
  const ws = deskWorld(Object.assign({}, goal, { design: false }), []);
  await ws.mount();
  const p = await twoPress(ws, function () { return ws.document.getElementById('desk-start-design'); }, function (t) { return t === 'Start design mode: sure?'; }, { id: 'goal/G9', what: 'start-design' });
  return p.good || false;
}, test.limit.quick);

const armedNotClose = function (t) { return !!t && t !== 'Close'; };
test.run('a goal\'s Close, with nothing under it open, is an arming button: the first press arms it, the second sends close', 0.2, async function () {
  const wc = deskWorld({ id: 'goal/G8', title: 'Done goal', goal: '', status: 'open', buttons: ['close'], design: false }, []);
  await wc.mount();
  const p = await twoPress(wc, function () { return wc.document.querySelector('[data-press="close"]'); }, armedNotClose, { id: 'goal/G8', what: 'close' });
  return p.good || false;
}, test.limit.quick);
test.run('a done item\'s Close, in its row, is an arming button: the first press arms it, the second sends close', 0.2, async function () {
  const wi = deskWorld({ id: 'goal/G8', title: 'A goal', goal: '', status: 'open', buttons: [], design: false },
    [{ id: 'goal/G8.1', title: 'A done item', goal: 'goal/G8', status: 'done', buttons: ['close'] }]);
  await wi.mount();
  const p = await twoPress(wi, function () { return wi.document.querySelector('[data-key="goal/G8.1"] [data-press="close"]') || wi.document.querySelector('[data-press="close"]'); }, armedNotClose, { id: 'goal/G8.1', what: 'close' });
  return p.good || false;
}, test.limit.quick);

const noInline = function (id) {
  const b = W.wd.document.getElementById(id);
  const style = b ? String(b.getAttribute('style') || '') : '';
  return (!!b && !/background/i.test(style)) || false;
};
const paintedClass = function (id, want) {
  const b = W.wd.document.getElementById(id);
  const classes = b ? String(b.className || '').split(/\s+/).filter(Boolean) : [];
  const painted = classes.filter(function (c) {
    const re = new RegExp('[^{}]*\\.' + c.replace(/[-]/g, '\\-') + '[^{}]*:not\\(\\[data-armed\\]\\)[^{}]*\\{[^}]*background', 'i');
    return re.test(W.css);
  });
  return painted.indexOf(want) !== -1 || false;
};
test.run('End design mode has no inline background, which would beat the armed red', 0.2, async function () {
  W.css = fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'shell.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  W.wd = deskWorld(Object.assign({}, goal, { design: true }), []);
  await W.wd.mount();
  return noInline('desk-end-design');
}, test.limit.quick);
test.run('End design mode takes its colour from the class desk-design-end, which shell.css paints only while the button is unarmed', 0.2, function () {
  if (!W.wd) return false;
  return paintedClass('desk-end-design', 'desk-design-end');
}, test.limit.quick);
test.run('Start design mode has no inline background, which would beat the armed red', 0.2, function () {
  if (!W.wd) return false;
  return noInline('desk-start-design');
}, test.limit.quick);
test.run('Start design mode takes its colour from the class desk-design-start, which shell.css paints only while the button is unarmed', 0.2, function () {
  if (!W.wd) return false;
  return paintedClass('desk-start-design', 'desk-design-start');
}, test.limit.quick);
test.run('the page draws no Team chat, no Team tab and no Apps tab', 0.2, async function () {
  const wt = deskWorld(goal, []);
  await wt.mount();
  const d = wt.document;
  return (!d.getElementById('desk-team') && !d.querySelector('[data-tab="apps"]') && !d.querySelector('[data-tab="team"]')) || false;
}, test.limit.quick);

const F1 = W.f1 = {};
const read1 = async function (js) { try { return JSON.parse(await F1.page.evaluate(js)); } catch (e) { return {}; } };
const noF1 = function () { return !F1.o; };
test.run('the List draws its filter buttons', 0.2, async function () {
  if (!(await bootPage(F1, true))) return false;
  const page = F1.page;
  await page.send('Page.navigate', { url: F1.node.base + '/spirit/app/desk/element/desk/test/desk-opened.html' });
  await H.until(function () { return page.evaluate('typeof window.opened === "function" && !!window.spirit').then(Boolean); }, H.WAIT);
  const o = await read1('window.opened()');
  if (o.found === true) F1.o = o;
  return o.found === true || false;
}, test.limit.slow, { why: 'it starts a scratch node and opens a page in Chrome' });
test.run('[Current Goal Only] is the only filter on by default', 0.2, function () { if (noF1()) return false; const o = F1.o; return (o.current === true && o.goals === false && o.closed === false) || false; }, test.limit.quick);
test.run('the first search asks for the current goal alone', 0.2, function () { if (noF1()) return false; const o = F1.o; return (!!o.args && o.args.currentGoalOnly === true && o.args.goalsOnly === false && o.args.includeClosed === false) || false; }, test.limit.quick);
test.run('the page shows the current goal and its item when it opens', 0.2, function () { if (noF1()) return false; const o = F1.o; return (o.currentGoal === true && o.openItem === true) || false; }, test.limit.quick);
test.run('pressing [Goals Only] turns [Current Goal Only] off', 0.2, async function () {
  if (noF1()) return false;
  const g = F1.g = await read1('window.press("goalsOnly")');
  return (g.goals === true && g.current === false) || false;
}, test.limit.slow, { why: 'it presses a filter and waits 800 ms' });
test.run('with [Goals Only] on, the search asks for every goal', 0.2, function () { const g = F1.g; if (!g) return false; return (!!g.args && g.args.goalsOnly === true && g.args.currentGoalOnly === false) || false; }, test.limit.quick);
test.run('with [Goals Only] on, the List shows the goals and no item', 0.2, function () { const g = F1.g; if (!g) return false; return (g.currentGoal === true && g.olderGoal === true && g.olderItem === false && g.openItem === false) || false; }, test.limit.quick);
test.run('pressing [Current Goal Only] turns [Goals Only] off', 0.2, async function () {
  if (noF1()) return false;
  const c = F1.c = await read1('window.press("current")');
  return (c.current === true && c.goals === false) || false;
}, test.limit.slow, { why: 'it presses a filter and waits 800 ms' });
test.run('with [Current Goal Only] on, the List shows the current goal alone', 0.2, function () { const c = F1.c; if (!c) return false; return (c.openItem === true && c.olderGoal === false && c.olderItem === false) || false; }, test.limit.quick);
test.run('pressing [Current Goal Only] again turns both filters off', 0.2, async function () {
  if (noF1()) return false;
  const off = F1.off = await read1('window.press("current")');
  return (off.current === false && off.goals === false) || false;
}, test.limit.slow, { why: 'it presses a filter and waits 800 ms' });
test.run('with both filters off, the List shows every goal\'s items', 0.2, function () {
  stop(F1);
  const off = F1.off;
  if (!off) return false;
  return (!!off.args && off.args.currentGoalOnly === false && off.args.goalsOnly === false && off.openItem === true && off.olderItem === true) || false;
}, test.limit.quick);

const F2 = W.f2 = {};
const noF2 = function () { return !F2.ready; };
const open2 = function (title) { return F2.page.evaluate("(function () { var all = Array.prototype.slice.call(document.querySelectorAll('#zzDesk *')).filter(function (x) { return x.textContent.indexOf(" + JSON.stringify(title) + ") !== -1 && !x.closest('.app-container'); }); if (!all.length) return false; all[all.length - 1].click(); return true; })()"); };
const SPY2 = "(function () { if (window.__zzAsked) return true; window.__zzAsked = []; var f = window.fetch; window.fetch = function (u, o) { try { var j = JSON.parse(String((o && o.body) || '')); if (j && j.call) window.__zzAsked.push({ call: String(j.call), id: String((j.args && j.args.id) || '') }); } catch (e) {} return f.apply(this, arguments); }; return true; })()";
const asked2 = function () { return F2.page.evaluate('JSON.stringify(window.__zzAsked || [])').then(JSON.parse); };
const itemGets2 = function (id, from) { return asked2().then(function (a) { return a.slice(from || 0).filter(function (x) { return /item\.get$/.test(x.call) && x.id === id; }).length; }); };
const shown2 = function () { return F2.page.evaluate("(function () { var all = Array.prototype.slice.call(document.querySelectorAll('#zzDesk .app-container')); var b = all.filter(function (x) { return x.style.display !== 'none'; }).pop(); var body = b && b.querySelector('#dd-body'); return JSON.stringify({ layers: all.length, drawn: !!body && body.children.length > 0, text: b ? b.textContent : '' }); })()").then(JSON.parse); };
test.run('a goal and two items are put on the scratch desk', 0.2, async function () {
  if (!(await bootPage(F2, false))) return false;
  const page = F2.page;
  await page.send('Page.navigate', { url: F2.node.base + '/' });
  await H.until(function () { return page.evaluate('!!(window.spirit && window.spirit.requireScript)').then(Boolean); }, H.WAIT);
  const call = caller(page);
  await call('spirit.app.active', { key: ID, active: true });
  await H.until(function () { return call(ID + '.items.search', { text: '', currentGoalOnly: false, goalsOnly: false, includeClosed: false }).then(function (r) { return r.ok !== false; }); }, 40000);
  const g = await call(ID + '.goal.add', { title: 'Opening goal' });
  await call(ID + '.press.make.current', { id: g.id });
  F2.one = await call(ID + '.item.add', { goal: g.id, title: 'First opened item' });
  F2.two = await call(ID + '.item.add', { goal: g.id, title: 'Second opened item' });
  F2.ready = !!g.id && !!F2.one.id && !!F2.two.id;
  return F2.ready || false;
}, test.limit.long, { why: 'it starts a scratch node, opens Chrome, sets a goal' });
test.run('the first item\'s row is in the List', 0.2, async function () {
  if (noF2()) return false;
  const page = F2.page;
  await page.evaluate(MOUNT_DESK);
  await page.evaluate(SPY2);
  await H.until(function () { return page.evaluate("document.getElementById('zzDesk').textContent.indexOf('Second opened item') !== -1"); }, H.WAIT);
  return (await open2('First opened item')) || false;
}, test.limit.quick);
test.run('the first item opens with its details', 0.2, async function () {
  if (noF2()) return false;
  await H.until(function () { return shown2().then(function (s) { return s.drawn; }); }, H.WAIT);
  const first = await shown2();
  return (first.drawn && first.text.indexOf(F2.one.id) !== -1) || false;
}, test.limit.quick);
test.run('the second item\'s row is in the List', 0.2, async function () {
  if (noF2()) return false;
  await F2.page.evaluate("(function () { var b = Array.prototype.slice.call(document.querySelectorAll('#zzDesk .app-container')).filter(function (x) { return x.style.display !== 'none'; }).pop(); b.querySelector('.app-container-close').click(); return true; })()");
  return (await open2('Second opened item')) || false;
}, test.limit.slow, { why: 'it closes a box and opens an item in Chrome' });
test.run('after it was closed, the second item opens with its own details, not its title bar alone', 0.2, async function () {
  if (noF2()) return false;
  await H.until(function () { return shown2().then(function (s) { return s.drawn && s.text.indexOf(F2.two.id) !== -1; }); }, H.WAIT);
  const second = F2.second = await shown2();
  return (second.drawn && second.text.indexOf(F2.two.id) !== -1) || false;
}, test.limit.quick);
test.run('each item opens in its own details layer', 0.4, function () {
  const second = F2.second;
  if (!second) return false;
  return second.layers === 2 || false;
}, test.limit.quick);
test.run('an item the List shows opens without asking the server for item.get, its facts taken from the cache', 0.4, async function () {
  if (noF2()) return false;
  return (await itemGets2(F2.two.id, 0)) === 0 || false;
}, test.limit.quick);
test.run('the first item, opened again, is shown as it was left, in its own layer, with nothing asked', 0.4, async function () {
  if (noF2()) return false;
  await F2.page.evaluate("(function () { var b = Array.prototype.slice.call(document.querySelectorAll('#zzDesk .app-container')).filter(function (x) { return x.style.display !== 'none'; }).pop(); if (b) b.querySelector('.app-container-close').click(); return true; })()");
  const from = (await asked2()).length;
  if (!(await open2('First opened item'))) return false;
  await H.until(function () { return shown2().then(function (s) { return s.drawn && s.text.indexOf(F2.one.id) !== -1; }); }, H.WAIT);
  const again = await shown2();
  const newAsks = (await asked2()).slice(from).filter(function (x) { return /\.(item\.get|item\.box|item\.chat|item\.checks)$/.test(x.call) && x.id === F2.one.id; }).length;
  stop(F2);
  return (again.drawn && again.text.indexOf(F2.one.id) !== -1 && again.layers === 2 && newAsks === 0) || false;
}, test.limit.slow, { why: 'it closes a box and reopens an item in Chrome' });

const F3 = W.f3 = {};
const noF3 = function () { return !F3.ready; };
const CLOSES = "Array.prototype.filter.call(document.querySelectorAll('#zzDesk [data-press=\"close\"]'), function (b) { return b.getClientRects().length && !b.closest('.app-container'); })";
const state3 = async function () { const r = await F3.call(ID + '.item.get', { id: F3.it.id }); let i = r.item; if (typeof i === 'string') { try { i = JSON.parse(i); } catch (e) { i = null; } } return i || {}; };
test.run('a goal and its item, pressed done, are put on the scratch desk', 0.2, async function () {
  if (!(await bootPage(F3, false))) return false;
  const page = F3.page;
  await page.send('Page.navigate', { url: F3.node.base + '/' });
  await H.until(function () { return page.evaluate('!!(window.spirit && window.spirit.requireScript)').then(Boolean); }, H.WAIT);
  const call = F3.call = caller(page);
  await call('spirit.app.active', { key: ID, active: true });
  await H.until(function () { return call(ID + '.items.search', { text: '', currentGoalOnly: false, goalsOnly: false, includeClosed: false }).then(function (r) { return r.ok !== false; }); }, 40000);
  const g = await call(ID + '.goal.add', { title: 'Closing goal' });
  await call(ID + '.press.make.current', { id: g.id });
  const it = F3.it = await call(ID + '.item.add', { goal: g.id, title: 'An item to close' });
  await call(ID + '.press.done', { id: it.id });
  const before = await state3();
  F3.ready = !!g.id && !!it.id && before.status === 'done';
  return F3.ready || false;
}, test.limit.long, { why: 'it starts a scratch node, opens Chrome, sets a goal' });
test.run('the List draws the done item\'s Close', 0.2, async function () {
  if (noF3()) return false;
  const page = F3.page;
  await page.evaluate(MOUNT_DESK);
  const drawn = await H.until(function () { return page.evaluate(CLOSES + '.length > 0'); }, H.WAIT);
  if (drawn) F3.drawn = true;
  return drawn || false;
}, test.limit.quick);
test.run('after each Close in the List is pressed once, the item is still done and nothing is closed', 0.2, async function () {
  if (!F3.drawn) return false;
  const page = F3.page;
  const n = F3.n = await page.evaluate(CLOSES + '.length');
  for (let i = 0; i < n; i++) await page.evaluate('(function () { var b = ' + CLOSES + '[' + i + ']; if (b) b.click(); return !!b; })()');
  await H.until(function () { return page.evaluate(CLOSES + '.length > 0 && ' + CLOSES + '.every(function (b) { return b.hasAttribute("data-armed"); })'); }, H.WAIT);
  const after = await state3();
  return after.status === 'done' || false;
}, test.limit.slow, { why: 'it presses each Close and waits until each stands armed' });
test.run('each Close in the List then stands armed, waiting for the second press', 0.2, async function () {
  if (!F3.drawn) return false;
  const armed = JSON.parse(await F3.page.evaluate('JSON.stringify(' + CLOSES + '.map(function (b) { return b.hasAttribute("data-armed"); }))'));
  stop(F3);
  return (armed.length === F3.n && armed.every(Boolean)) || false;
}, test.limit.quick);

const isFill = function (n) { return (' ' + String(n.className || '') + ' ').indexOf(' fill ') !== -1; };
const notFill = function (host) { const out = []; for (let n = host; n && n !== W.mountBox; n = n.parentNode) { if (!isFill(n)) out.push(n); } return out; };
const fillOf = function (verb) {
  const made = W.panes.filter(function (x) { return x.o.verb === verb; })[0];
  if (!made) return false;
  const gaps = notFill(made.host);
  return (isFill(made.host) && !gaps.length) || false;
};
test.run('the List stands in a fill box, and every box up to the app is fill too', 0.2, async function () {
  const wf = deskWorld(goal, [item]);
  const panes = W.panes = [];
  const realCreate = wf.stood.spirit.element.search.create;
  wf.stood.spirit.element.search.create = function (host, o) { if (!o || o.face !== 'dropdown') panes.push({ host: host, o: o || {} }); return realCreate(host, o); };
  await wf.mount();
  W.mountBox = wf.document.body.children[wf.document.body.children.length - 1];
  W.deskDoc = wf.document;
  const rulesTab = wf.document.querySelector('[data-tab="rules"]');
  if (rulesTab) { wf.document.click(rulesTab); await settle(); }
  return fillOf('items.search');
}, test.limit.quick);
test.run('the rule panel element, spirit/app/desk/element/ruleDetails/, is gone', 0.2, function () {
  return !fs.existsSync(path.join(RUN, 'spirit', 'app', 'desk', 'element', 'ruleDetails')) || false;
}, test.limit.quick);
test.run('Desk draws no Rules tab and mounts no rules list', 0.2, function () {
  if (!W.panes || !W.deskDoc) return false;
  return (!W.deskDoc.querySelector('[data-tab="rules"]') && !W.panes.some(function (x) { return x.o.verb === 'rules.search'; })) || false;
}, test.limit.quick);

function codeOf(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1').replace(/<!--[\s\S]*?-->/g, ''); } catch (e) { return ''; } }
test.run('the desk page draws no Apps tab, no plugin tab and no team chat', 0.2, function () {
  const page = codeOf(path.join(RUN, 'spirit', 'app', 'desk', 'element', 'desk', 'script.js'));
  return (!!page && !/goal\/G0['"]/.test(page) && !/data-tab="apps"/.test(page) && !/plugin/i.test(page)) || false;
}, test.limit.quick);

test.after(function () { stop(F1); stop(F2); stop(F3); });

function nestSearch(o) { Object.keys(o).forEach(function (k) { if (k !== 'search' && k.indexOf('search.') !== 0) return; var v = o[k]; delete o[k]; var ks = k.split('.'); var at = o; ks.slice(0, -1).forEach(function (p) { at = at[p] = at[p] || {}; }); var last = ks[ks.length - 1]; at[last] = Object.assign(at[last] || {}, v); }); return o; }
