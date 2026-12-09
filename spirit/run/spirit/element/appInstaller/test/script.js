'use strict';


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/element/appInstaller/script.js';
const FILE = path.join(RUN, SUBJECT);

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 10; i++) await tick(); };

function host() {
  let html = '';
  const h = { button: null,
    get innerHTML() { return html; },
    set innerHTML(v) {
      html = String(v);
      const m = /<button\b([^>]*)>([\s\S]*?)<\/button>/i.exec(html);
      if (!m) { h.button = null; return; }
      const heard = [];
      h.button = { attrs: m[1], text: m[2].replace(/<[^>]+>/g, '').trim(), addEventListener: function (t, fn) { if (t === 'click') heard.push(fn); },
        click: function () { const e = { stopped: false, stopPropagation: function () { e.stopped = true; }, preventDefault: function () {} }; heard.forEach(function (fn) { fn(e); }); return e; } };
    },
    querySelector: function (sel) { return /^button/.test(sel) ? h.button : null; },
    get text() { return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); },
  };
  return h;
}
const onOf = function (h) { return !!h.button && /data-on="true"/.test(h.button.attrs); };

function world(rows) {
  const w = { rows: rows, asked: [], watchers: {}, released: 0, required: [], fsAsked: 0 };
  const fsApi = {
    getAnnotations: function () { w.fsAsked += 1; return Promise.resolve({}); },
    annotate: function () { w.fsAsked += 1; return Promise.resolve({ ok: true }); },
  };
  const STORE = { app: { data: {
    rows: function () { return w.rows; },
    watch: function (key, fn) { (w.watchers[key] = w.watchers[key] || []).push(fn); return function () { w.released += 1; w.watchers[key] = w.watchers[key].filter(function (x) { return x !== fn; }); }; },
  } } };
  const BRANCHES = { 'spirit/fs/script.js': fsApi,
    'spirit/app/script.js': { activeApp: function (a) { w.asked.push(JSON.parse(JSON.stringify(a))); return Promise.resolve({ ok: true }); }, client: STORE.app.data } };
  const win = { spirit: {
    readyPromise: Promise.resolve({}),
    requireScript: function (p) { w.required.push(String(p)); return Promise.resolve(BRANCHES[String(p)] || true); },
    escapeHtml: function (s) { return String(s); },
    dottedPath: LOADER.dottedPath, slashedPath: LOADER.slashedPath,
  }, setTimeout: setTimeout, Promise: Promise, JSON: JSON, console: { log: function () {}, error: function () {} } };
  win.window = win;
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: [SUBJECT] });
  win.spirit.requireScript(SUBJECT);
  w.E = win.spirit.element || {};
  w.put = function (key, row) { w.rows[key] = row; (w.watchers[key] || []).slice().forEach(function (fn) { fn(row); }); };
  return w;
}

let w0, PATH, w, h, inst, e1, wi, hi, ws, hs, hx;
test.run('it registers spirit.element.appInstaller.create', 0.2, function () {
  w0 = world({});
  return (w0.E.appInstaller && typeof w0.E.appInstaller.create === 'function') ? true : false;
}, test.limit.quick);
test.run('it requires the app branch\'s interface, spirit/app/script.js, and no data script', 0.2, async function () {
  PATH = 'spirit/app/zz';
  w = world({ 'spirit.app.zz': { key: 'spirit.app.zz', active: false } });
  h = host();
  inst = w.E.appInstaller.create(h, { path: PATH });
  await settle();
  return (w.required.indexOf('spirit/app/script.js') !== -1 && !w.required.some(function (p) { return /data\.js$/.test(p); })) ? true : false;
}, test.limit.quick);
test.run('with its app\'s row inactive, the button says Activate and is off', 0.2, function () {
  return (h.button && h.button.text === 'Activate' && !onOf(h)) ? true : false;
}, test.limit.quick);
test.run('a press asks the node through spirit.app.activeApp to make the app with its key active', 0.2, async function () {
  e1 = h.button.click();
  await settle();
  return (w.asked.length === 1 && w.asked[0].key === 'spirit.app.zz' && w.asked[0].active === true) ? true : false;
}, test.limit.quick);
test.run('the click stays its own and does not reach the row around it', 0.2, function () {
  return (e1.stopped) ? true : false;
}, test.limit.quick);
test.run('until the stream says so it stays off, because it draws the cache, not the click', 0.2, function () {
  return (!onOf(h) && h.button.text === 'Activate') ? true : false;
}, test.limit.quick);
test.run('with its app\'s row active in the cache, the button says Deactivate and is on', 0.2, async function () {
  w.put('spirit.app.zz', { key: 'spirit.app.zz', active: true });
  await settle();
  return (onOf(h) && h.button.text === 'Deactivate') ? true : false;
}, test.limit.quick);
test.run('pressed again, it asks for the app to be made inactive', 0.2, async function () {
  h.button.click();
  await settle();
  return (w.asked.length === 2 && w.asked[1].active === false) ? true : false;
}, test.limit.quick);
test.run('with its app\'s row inactive again, the button says Activate and is off again', 0.2, async function () {
  w.put('spirit.app.zz', { key: 'spirit.app.zz', active: false });
  await settle();
  return (!onOf(h) && h.button.text === 'Activate') ? true : false;
}, test.limit.quick);
test.run('it reads and writes no face part', 0.2, function () {
  return (w.fsAsked === 0) ? true : false;
}, test.limit.quick);
test.run('destroy ends its watch', 0.2, function () {
  inst.destroy();
  return (w.released === 1) ? true : false;
}, test.limit.quick);
test.run('nothing is drawn after destroy', 0.2, async function () {
  w.put('spirit.app.zz', { key: 'spirit.app.zz', active: true });
  await settle();
  return (!onOf(h)) ? true : false;
}, test.limit.quick);
test.run('an app whose row says intrinsic gets no button and no note', 0.2, async function () {
  wi = world({ 'spirit.app.core': { key: 'spirit.app.core', active: true, intrinsic: true } });
  hi = host();
  wi.E.appInstaller.create(hi, { path: 'spirit/app/core' });
  await settle();
  return (!hi.button && hi.innerHTML === '') ? true : false;
}, test.limit.quick);
test.run('a shell app\'s script gets nothing, and no face part is read', 0.2, async function () {
  ws = world({});
  hs = host();
  ws.E.appInstaller.create(hs, { path: 'shell/icons/icons.js' });
  await settle();
  return (!hs.button && hs.innerHTML === '' && ws.fsAsked === 0) ? true : false;
}, test.limit.quick);
test.run('another script of an app folder gets nothing', 0.2, async function () {
  hx = host();
  ws.E.appInstaller.create(hx, { path: 'spirit/app/zz/other.js' });
  await settle();
  return (!hx.button && hx.innerHTML === '') ? true : false;
}, test.limit.quick);
