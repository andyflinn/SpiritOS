'use strict';
const LOADER = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/element/search/grant/grantsPanel/script.js';
const FILE = path.join(RUN, SUBJECT);
const SRC = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

const byId = {};
function node(tag) {
  const heard = {}; let html = '';
  const n = { tag: tag || '', nodes: [], value: '', className: '', textContent: '', hidden: false, style: {}, kids: [],
    get innerHTML() { return html; },
    set innerHTML(v) {
      html = String(v); n.nodes = [];
      const re = /<([a-z]+)\b([^>]*)>/gi; let m;
      while ((m = re.exec(html))) {
        const c = node(m[0]);
        c.className = (/class="([^"]*)"/.exec(m[2]) || [])[1] || '';
        const id = /\sid="([^"]*)"/.exec(m[2]); if (id) byId[id[1]] = c;
        n.nodes.push(c);
      }
    },
    getAttribute: function (k) { const m = new RegExp('\\s' + k + '="([^"]*)"').exec(n.tag); return m ? m[1] : null; },
    querySelector: function (sel) { return n.querySelectorAll(sel)[0] || null; },
    querySelectorAll: function (sel) {
      const all = n.nodes.concat(n.kids);
      const id = /^#([\w-]+)$/.exec(sel);
      if (id) return all.filter(function (c) { return c.getAttribute('id') === id[1]; });
      const a = /^\[([\w-]+)="([^"]*)"\]$/.exec(sel);
      if (a) return all.filter(function (c) { return c.getAttribute(a[1]) === a[2]; });
      return [];
    },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    dispatchEvent: function (e) { (heard[e.type] || []).slice().forEach(function (fn) { fn(e); }); return true; },
    fire: function (t, e) { (heard[t] || []).slice().forEach(function (fn) { fn(e); }); },
    appendChild: function (c) { n.kids.push(c); return c; },
    contains: function () { return true; },
    isConnected: true,
  };
  return n;
}
const TREE = { fs: { search: {}, loadFile: {} }, jobs: { list: {} } };
function config(w) {
  return {
    ids: { table: 'spirit.app.agent.job', key: 'id', label: 'label' },
    grants: { branch: 'agent.grant', key: 'job_id', label: 'job',
      search: function (text) {
        w.calls.push({ name: 'grants.search', args: text });
        const words = String(text || '').split(/[^\w]+/).filter(Boolean);
        const score = function (r) { const s = r.job_id + ' ' + r.path + ' ' + r.job; return words.filter(function (x) { return s.indexOf(x) !== -1; }).length; };
        const ranked = w.grantRows.map(function (r, i) { return { r: r, i: i, s: score(r) }; }).sort(function (a, b) { return b.s - a.s || a.i - b.i; });
        const all = ranked.map(function (x) { return { key: x.r.job_id + '\n' + x.r.path, label: JSON.stringify(x.r) }; });
        const items = w.searchCap ? all.slice(0, w.searchCap) : all;
        return Promise.resolve({ items: items, more: items.length < all.length });
      },
      grant: function (id, p) { w.calls.push({ name: 'grants.grant', args: { id: id, path: p } }); return Promise.resolve(w.grantAnswer ? w.grantAnswer(id, p) : { ok: true }); },
      revoke: function (id, p) {
        w.calls.push({ name: 'grants.revoke', args: { id: id, path: p } });
        w.grantRows = w.grantRows.filter(function (r) { return !(r.job_id === id && r.path === p); });
        return Promise.resolve({ ok: true });
      },
      watch: function (fn) { w.grantWatchers.push(fn); return function () { w.grantWatchers = w.grantWatchers.filter(function (x) { return x !== fn; }); }; } },
  };
}

function bound(w, name, verbs) {
  const f = {};
  const call = function (verb, fn) { return function (args) {
    w.calls.push({ name: name + '.' + verb, args: args });
    const a = fn(args || {});
    return Promise.resolve(a).then(function (r) { if (r && r.status >= 200 && r.status < 300) return r.body; throw { status: r && r.status, body: r && r.body }; });
  }; };
  Object.keys(verbs).forEach(function (v) { f[v] = call(v, verbs[v]); });
  return f;
}

function world() {
  const w = { required: [], calls: [], bundles: [], ids: [], pickers: [], grantLists: [], grantAnswer: null, entriesOf: {}, treeAsked: 0, tree: null, busy: [], arming: [], grantRows: [], rowForms: [], grantWatchers: [], warnings: {}, confirms: [], confirmAnswer: true, ran: {} };
  const E = nestSearch({
    'search.bundle': { create: function (c, opts) { const b = node('bundle'); b.container = c; b.opts = opts; b.value = ''; b.row = null; w.bundles.push(b); c.appendChild(b); return b; } },
    'search.contact': { create: function (c, opts) { const x = node('contact'); x.container = c; x.opts = opts || {}; x.value = ''; x.row = null; w.ids.push(x); c.appendChild(x); return x; } },
    'search.branch': { create: function (c, opts) { const f = node('picker'); f.container = c; f.opts = opts; f.branch = ''; f.verb = ''; f.value = ''; w.pickers.push(f); c.appendChild(f); return f; } },
    busyButton: { attach: function (button, opts) {
      const a = { button: button, opts: opts || {}, answers: [] };
      w.busy.push(a);
      button.addEventListener('click', function () { if (typeof a.opts.run === 'function') a.answers.push(a.opts.run()); });
      return button;
    } },
    rowForm: { create: function (c, opts) {
      const f = { container: c, opts: opts || {}, root: node('<div>'), span: node('<span>'), button: node('<button>') };
      f.root.appendChild(f.span); f.root.appendChild(f.button); c.appendChild(f.root); w.rowForms.push(f);
      f.answers = [];
      f.button.addEventListener('click', function () { if (typeof f.opts.press === 'function') f.answers.push(f.opts.press()); });
      return f;
    } },
    armingButton: { attach: function (button, opts) {
      const a = { button: button, opts: opts || {}, armed: false, answers: [] };
      w.arming.push(a);
      button.addEventListener('click', function () {
        if (!a.armed) { a.armed = true; return; }
        a.armed = false;
        if (typeof a.opts.run === 'function') a.answers.push(a.opts.run());
      });
      return button;
    } },
    'search.grant': { create: function (host, opts) { const l = { host: host, opts: opts || {}, redrawn: 0, list: { redraw: function () { l.redrawn += 1; } } }; w.grantLists.push(l); return l; } },
  });
  const entryTable = bound(w, 'spirit.bundle.entry', {
    search: function (args) {
      const k = String((args && args.owner) || '') + '\n' + String((args && args.label) || '');
      return { status: 200, body: { items: (w.entriesOf[k] || []).map(function (p) { return { key: k + '\n' + p, label: JSON.stringify({ owner: args.owner, label: args.label, path: p }) }; }), more: false } };
    },
  });
  const grantTable = bound(w, 'spirit.grant', {
    search: function () { return { status: 200, body: { ok: true, items: [{ key: 'K1\nfs.search', label: JSON.stringify({ name: 'Bob', key: 'K1', path: 'fs.search' }) }, { key: 'K2\njobs.list', label: 'not json' }], more: true } }; },
    add: function (args) { return args.path === 'fs.search' ? { status: 409, body: { ok: false, code: 'already-granted', error: 'already granted' } } : { status: 200, body: { ok: true } }; },
    delete: function () { return { status: 200, body: { ok: true } }; },
  });
  const branches = { fs: bound(w, 'fs', { search: function () { return { status: 200, body: {} }; } }) };
  const servers = { jobs: bound(w, 'jobs', { list: function () { return { status: 200, body: {} }; } }) };
  const FILES = { 'spirit/element/search/bundle/script.js': function () { return E.search.bundle; }, 'spirit/element/search/contact/script.js': function () { return E.search.contact; },
    'spirit/element/search/branch/script.js': function () { return E.search.branch; }, 'spirit/element/search/grant/script.js': function () { return E.search.grant; },
    'spirit/element/busyButton/script.js': function () { return E.busyButton; }, 'spirit/element/rowForm/script.js': function () { return E.rowForm; },
    'spirit/element/armingButton/script.js': function () { return E.armingButton; } };
  const companionOf = function (p) {
    const m = /^spirit\/(.+)\/api\.js$/.exec(String(p));
    const n = /^spirit\/(.+)\/script\.js$/.exec(String(p));
    const companion = m ? 'spirit/' + m[1] + '/data.js' : n ? 'spirit/' + n[1] + '/client/script.js' : '';
    if (companion && !w.ran[companion] && fs.existsSync(path.join(RUN, companion))) { w.ran[companion] = true; pageRequire(companion); }
  };
  Object.defineProperty(grantTable, 'client', { get: function () { return (win.spirit.grant || {}).client; } });
  Object.defineProperty(entryTable, 'client', { get: function () { return ((win.spirit.bundle || {}).entry || {}).client; } });
  const appApi = function (name) { return 'spirit/app/' + String(name || '') + '/api.js'; };
  const win = {
    spirit: {
      requireScript: function (p) {
        w.required.push(String(p));
        const server = Object.keys(servers).filter(function (k) { return appApi(k) === p; })[0];
        if (server) return Promise.resolve(servers[server]);
        if (p === 'spirit/fs/script.js') return Promise.resolve(branches.fs);
        if (p === 'spirit/grant/script.js') { companionOf(p); return Promise.resolve(grantTable); }
        if (p === 'spirit/bundle/entry/script.js') { companionOf(p); return Promise.resolve(entryTable); }
        companionOf(p);
        return Promise.resolve(FILES[p] ? FILES[p]() : {});
      },
     
      apiTree: function () { w.treeAsked += 1; return Promise.resolve(w.tree || TREE); },
      callOutcome: function (c) { return Promise.resolve(c).then(function (body) { return { status: 200, body: body }; }, function (e) { return { status: (e && e.status) || 0, body: (e && e.body) || null }; }); },
      escapeHtml: function (s) { return String(s).replace(/</g, '&lt;'); } },
    document: { createElement: function (t) { return node('<' + t + '>'); }, getElementById: function (id) { return byId[id] || null; } },
    Event: function (type) { this.type = type; },
    setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String, Number: Number,
    console: { log: function () {}, error: function () {} },
    confirm: function (t) { w.confirms.push(String(t)); return w.confirmAnswer; },
  };
  win.window = win;
  win.spirit.readyPromise = Promise.resolve(win.spirit);
  const recorder = win.spirit.requireScript;
  const REAL = [SUBJECT, 'spirit/client/script.js'];
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: function (p) { return REAL.indexOf(p) !== -1 || /^spirit\/.+\/data\.js$/.test(p) || /^spirit\/.+\/client\/script\.js$/.test(p); } });
  const pageRequire = win.spirit.requireScript;
  win.spirit.requireScript = function (p) { return REAL.indexOf(String(p)) !== -1 ? pageRequire(p) : recorder(p); };
  vm.createContext(win);
  win.spirit.requireScript('spirit/client/script.js');
  if (SRC) pageRequire(SUBJECT);
  w.win = win;
  return w;
}

function nestSearch(o) { Object.keys(o).forEach(function (k) { if (k !== 'search' && k.indexOf('search.') !== 0) return; var v = o[k]; delete o[k]; var ks = k.split('.'); var at = o; ks.slice(0, -1).forEach(function (p) { at = at[p] = at[p] || {}; }); var last = ks[ks.length - 1]; at[last] = Object.assign(at[last] || {}, v); }); return o; }

let w, E, GP, code, unset, box, cfg, rf, inSpan, filterId, filterPicker, formId, gl, sels, D, dep, grantBtn, press, at0, gb, gbusy, gReq, gSettled, g, A, found;
const pass = function (r) { return sels.every(function (f) { return typeof f.test !== 'function' || f.test(r) > 0; }); };
const NIGHT = { job_id: 'J1', path: 'fs.search', job: 'Night' };
const DAY = { job_id: 'J2', path: 'gone.verb', job: 'Day' };
const said = function () { return box.innerHTML.replace(/<[^>]*>/g, ' '); };

test.run('the grants panel runs on a bare window', 0.2, async function () {
  if (!SRC) return false;
  code = SRC.replace(/\/\/.*$/gm, '');
  w = world();
  await settle();
  E = (w.win.spirit.element || {});
  GP = ((E.search || {}).grant || {}).grantsPanel;
  return true;
}, test.limit.quick);

test.run('it requires spirit/element/search/contact/script.js', 0.2, function () {
  if (!w) return false;
  return w.required.indexOf('spirit/element/search/contact/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('it requires spirit/element/search/bundle/script.js', 0.2, function () {
  if (!w) return false;
  return w.required.indexOf('spirit/element/search/bundle/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('it requires the branch picker, spirit/element/search/branch/script.js', 0.2, function () {
  if (!w) return false;
  return w.required.indexOf('spirit/element/search/branch/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('it requires spirit/element/search/grant/script.js', 0.2, function () {
  if (!w) return false;
  return w.required.indexOf('spirit/element/search/grant/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('it requires no data script', 0.2, function () {
  if (!w) return false;
  return !w.required.some(function (p) { return /data\.js$/.test(p); }) ? true : false;
}, test.limit.quick);
test.run('the panel names no grants or ID table: no grant table verb, not nodeGrants, no agent verb, no loopback location, no branch', 0.2, function () {
  if (!code) return false;
  const end = code.indexOf('module.exports');
  const made = end > code.indexOf('function create(') ? code.slice(code.indexOf('function create('), end) : '';
  return made.length > 0 && !/auth\.(grant|revoke|search)\b|spirit\.grant\b|'spirit\/grant\/script\.js'|nodeGrants|data\.auth|data\.grant\b|agent\.|loopback:\/\/|contact\.search|job_id|'grants'|"grants"/.test(made) ? true : false;
}, test.limit.quick);
test.run('it asks its verbs through the spirit object, with no api.verb and no api.escapeHtml', 0.2, function () {
  if (!code) return false;
  return !/\.verb\s*\(|\bapi\.(verb|escapeHtml)\b/.test(code) ? true : false;
}, test.limit.quick);
test.run("it requires the grant branch's interface, spirit/grant/script.js, and the entry branch's, spirit/bundle/entry/script.js, and not the job branch's or spirit/branch/script.js", 0.2, function () {
  if (!w) return false;
  return (w.required.indexOf('spirit/grant/script.js') !== -1 && w.required.indexOf('spirit/bundle/entry/script.js') !== -1 &&
    w.required.indexOf('spirit/job/script.js') === -1 && w.required.indexOf('spirit/branch/script.js') === -1) || false;
}, test.limit.quick);
test.run('it registers spirit.element.search.grant.grantsPanel.create', 0.2, function () {
  if (!w) return false;
  return GP && typeof GP.create === 'function' ? true : false;
}, test.limit.quick);
test.run('made without its ID table or its grants table, it throws nothing', 0.2, async function () {
  if (!GP || typeof GP.create !== 'function') return false;
  unset = [];
  [[{}, /ID table/], [{ ids: config(w).ids }, /grants table/], [{ grants: config(w).grants }, /ID table/]].forEach(function (c) {
    const host = node('x'); let threw = false; let made = null;
    try { made = GP.create(host, Object.assign({}, c[0])); } catch (e) { threw = (e && e.message) !== null; }
    const said = host.kids.map(function (k) { return String(k.textContent || ''); }).join(' ');
    unset.push({ threw: threw, fits: host.kids.length === 1 && /^not configured: /.test(said) && c[1].test(said) && /\bjob-manifest-note\b/.test(host.kids[0].className),
      empties: !!made && typeof made.destroy === 'function' && (made.destroy(), host.innerHTML === '') });
  });
  await settle();
  return unset.every(function (u) { return u.threw === false; }) ? true : false;
}, test.limit.quick);
test.run('it says, in one note, "not configured: " and the table it lacks, and draws nothing else', 0.2, function () {
  if (!unset) return false;
  return unset.every(function (u) { return u.fits; }) && w.grantLists.length === 0 && w.bundles.length === 0 && w.ids.length === 0 && w.pickers.length === 0 ? true
    : false;
}, test.limit.quick);
test.run('the unconfigured panel\'s destroy empties the host', 0.2, function () {
  if (!unset) return false;
  return unset.every(function (u) { return u.empties; }) ? true : false;
}, test.limit.quick);

test.run('it makes one bundle selector, three ID selectors (form, filter, delete row) and two api selectors (filter, delete row)', 0.2, async function () {
  if (!GP || typeof GP.create !== 'function') return false;
  box = node('panel');
  cfg = config(w);
  GP.create(box, Object.assign({}, cfg));
  await settle();
  rf = w.rowForms.filter(function (f) { return f.opts.icon === '➕'; })[0];
  inSpan = function (el) { if (!rf) return -1; return rf.span.kids.findIndex(function (k) { return k === el || k === el.container || (k.kids || []).indexOf(el) !== -1; }); };
  const inAForm = function (el) { return w.rowForms.some(function (f) { return f.span.kids.some(function (k) { return k === el || k === el.container || (k.kids || []).indexOf(el) !== -1; }); }); };
  filterId = w.ids.filter(function (c) { return !!c.opts.all && !inAForm(c); })[0];
  filterPicker = w.pickers.filter(function (f) { return !inAForm(f); })[0];
  formId = w.ids.filter(function (c) { return c !== filterId && inSpan(c) !== -1; })[0];
  return w.bundles.length === 1 && w.ids.length === 3 && w.pickers.length === 2 ? true : false;
}, test.limit.quick);
test.run('each selector is made with a container of its own, by its create with that container and options', 0.2, function () {
  if (!box) return false;
  const parts = w.bundles.concat(w.ids, w.pickers);
  return parts.every(function (x) { return x.container && x.container.kids.indexOf(x) !== -1; }) ? true : false;
}, test.limit.quick);
test.run('both ID selectors search the ID table it was handed: its location, key and label fields', 0.2, function () {
  if (!box) return false;
  return w.ids.every(function (c) { return c.opts.table === cfg.ids.table && c.opts.key === cfg.ids.key && c.opts.label === cfg.ids.label; }) ? true : false;
}, test.limit.quick);
test.run('it loads the rowForm itself', 0.2, function () {
  if (!w) return false;
  return w.required.indexOf('spirit/element/rowForm/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('its grant form is one rowForm, its icon ➕ and its button Grant', 0.2, function () {
  if (!box) return false;
  return w.rowForms.filter(function (f) { return f.opts.icon === '➕'; }).length === 1 && !!rf && rf.opts.button === 'Grant' ? true : false;
}, test.limit.quick);
test.run('its span holds the ID selector, then the bundle selector, and nothing else', 0.2, function () {
  if (!box) return false;
  return !!formId && inSpan(formId) !== -1 && inSpan(formId) < inSpan(w.bundles[0]) && rf.span.kids.length === 2 ? true
    : false;
}, test.limit.quick);
test.run('the word "grant" at its start is gone, ➕ in its place, and it draws no Grant button of its own', 0.2, function () {
  if (!box) return false;
  const text = box.innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  return !/\bgrant\b/i.test(text) && !/<button[^>]*>\s*Grant\s*<\/button>/.test(box.innerHTML) ? true : false;
}, test.limit.quick);
test.run('the rowForm\'s button is the Grant, the grant its press', 0.2, function () {
  if (!box) return false;
  return !!rf && typeof rf.opts.press === 'function' ? true : false;
}, test.limit.quick);

test.run('it draws no filter line of its own, and no deprecated button', 0.2, function () {
  if (!box) return false;
  const html = box.innerHTML;
  return filterId && filterPicker && !/data-grants="filters"/.test(html) && !/data-grants="deprecated"/.test(html) ? true : false;
}, test.limit.quick);
test.run('one grant list, handed the grants table it was given, in a fill box', 0.2, function () {
  if (!box) return false;
  gl = w.grantLists[0];
  if (gl) sels = Array.isArray(gl.opts.selectors) ? gl.opts.selectors : [];
  return w.grantLists.length === 1 && gl && gl.opts.grants === cfg.grants && /\bfill\b/.test(String(gl.host.className || '')) ? true
    : false;
}, test.limit.quick);
test.run('it hands the grant list no api: its rows\' arming buttons hear a click elsewhere themselves', 0.2, function () {
  if (!gl) return false;
  return !('api' in gl.opts) ? true : false;
}, test.limit.quick);
test.run('nothing above the list fills: the heading, the form and the filters take their own height', 0.2, function () {
  if (!gl) return false;
  const fills = box.nodes.filter(function (n) { return /\bfill\b/.test(n.className || ''); }).length + box.kids.filter(function (k) { return k !== gl.host && /\bfill\b/.test(k.className || ''); }).length;
  return fills === 0 ? true : false;
}, test.limit.quick);
test.run('it hands the grant list its selectors: the ID filter, then the branch selector, each named with its test', 0.2, function () {
  if (!gl) return false;
  return sels.length === 2 && sels[0].element === filterId && sels[1].element === filterPicker && sels.every(function (x) { return typeof x.test === 'function' && !!x.name; }) ? true
    : false;
}, test.limit.quick);

test.run('with nothing chosen, every grant passes', 0.2, function () {
  if (!gl) return false;
  return pass(NIGHT) && pass(DAY) ? true : false;
}, test.limit.quick);
test.run('the ID filter narrows to that ID\'s grants, read from the table\'s key field', 0.2, function () {
  if (!gl) return false;
  if (!filterId) return false;
  filterId.value = 'J1'; filterId.fire('change', { target: filterId });
  const r = pass(NIGHT) && !pass(DAY) ? true : false;
  filterId.value = ''; filterId.fire('change', { target: filterId });
  return r;
}, test.limit.quick);
test.run('the branch filter narrows to that branch\'s paths', 0.2, function () {
  if (!gl) return false;
  const pk = filterPicker;
  if (!pk) return false;
  pk.branch = 'gone'; pk.value = 'gone'; pk.fire('change', { target: pk });
  return !pass(NIGHT) && pass(DAY) ? true : false;
}, test.limit.quick);
test.run('a verb chosen narrows to that verb', 0.2, function () {
  if (!gl) return false;
  const pk = filterPicker;
  if (!pk) return false;
  pk.branch = 'fs'; pk.verb = 'search'; pk.value = 'fs.search'; pk.fire('change', { target: pk });
  const r = pass(NIGHT) && !pass({ job_id: 'J1', path: 'fs.loadFile', job: 'Night' }) ? true : false;
  pk.branch = ''; pk.verb = ''; pk.value = ''; pk.fire('change', { target: pk });
  return r;
}, test.limit.quick);

test.run('it hands the grant list no deprecated filter', 0.2, function () {
  if (!gl) return false;
  return !(gl.opts.filters || []).some(function (f) { return f && /deprecated/i.test(String(f.name || '') + String(f.word || '')); }) ? true : false;
}, test.limit.quick);
test.run('it hands the grant list nothing that judges whether a server serves a path', 0.2, function () {
  if (!gl) return false;
  return !('serves' in gl.opts) ? true : false;
}, test.limit.quick);
test.run('it reads no api tree', 0.2, function () {
  if (!gl) return false;
  return w.treeAsked === 0 ? true : false;
}, test.limit.quick);
test.run('a server job changing reads nothing', 0.2, async function () {
  if (!gl) return false;
  D = w.win.spirit.client;
  const asked0 = w.treeAsked;
  const calls0 = w.calls.length;
  D.takeJob({ id: 'spirit.app.gone', kind: 'server', status: 'running', module: 'spirit.app.gone', data: {} });
  await settle();
  return w.treeAsked === asked0 && w.calls.length === calls0 ? true : false;
}, test.limit.quick);
test.run('grantsPanel.js names no deprecated', 0.2, function () {
  return !/deprecated/i.test(code || '') ? true : false;
}, test.limit.quick);

test.run('its branch filter says every branch when none is chosen, in its placeholder and its first row', 0.2, function () {
  const pk = filterPicker;
  if (!pk) return false;
  return /\bevery branch\b/i.test(String(pk.opts.all || '')) && /\bevery branch\b/i.test(String(pk.opts.placeholder || '')) ? true : false;
}, test.limit.quick);
let searched;
test.run('choosing an ID asks the grants table\'s search again, with that ID in its text', 0.2, async function () {
  if (!filterId) return false;
  const at = w.calls.length;
  filterId.value = 'J7'; filterId.fire('change', { target: filterId });
  await settle();
  searched = w.calls.slice(at).filter(function (c) { return c.name === 'grants.search'; });
  filterId.value = ''; filterId.fire('change', { target: filterId });
  await settle();
  return searched.some(function (c) { return String(c.args).indexOf('J7') !== -1; }) ? true : false;
}, test.limit.quick);
test.run('choosing a branch asks the grants table\'s search again, with that branch in its text', 0.2, async function () {
  const pk = filterPicker;
  if (!pk) return false;
  const at = w.calls.length;
  pk.branch = 'desk'; pk.verb = ''; pk.value = 'desk'; pk.fire('change', { target: pk });
  await settle();
  const s = w.calls.slice(at).filter(function (c) { return c.name === 'grants.search'; });
  pk.branch = ''; pk.value = ''; pk.fire('change', { target: pk });
  await settle();
  return s.some(function (c) { return String(c.args).indexOf('desk') !== -1; }) ? true : false;
}, test.limit.quick);
test.run('choosing a verb asks the grants table\'s search again, with its branch and that verb in its text', 0.2, async function () {
  const pk = filterPicker;
  if (!pk) return false;
  const at = w.calls.length;
  pk.branch = 'desk'; pk.verb = 'chat'; pk.value = 'desk.chat'; pk.fire('change', { target: pk });
  await settle();
  const s = w.calls.slice(at).filter(function (c) { return c.name === 'grants.search'; });
  pk.branch = ''; pk.verb = ''; pk.value = ''; pk.fire('change', { target: pk });
  await settle();
  return s.some(function (c) { const t = String(c.args); return t.indexOf('desk') !== -1 && t.indexOf('chat') !== -1; }) ? true : false;
}, test.limit.quick);

let del, delArm, delAt, delId, delPicker;
const ROWS = [{ job_id: 'J1', path: 'fs.search', job: 'Night' }, { job_id: 'J1', path: 'jobs.list', job: 'Night' },
  { job_id: 'J2', path: 'fs.loadFile', job: 'Day' }, { job_id: 'J1', path: 'fs.loadFile', job: 'Night' }, { job_id: 'J1', path: 'gone.verb', job: 'Night' }];
const revoked = function () { return w.calls.slice(delAt).filter(function (c) { return c.name === 'grants.revoke'; }).map(function (c) { return c.args.id + ' ' + c.args.path; }).sort(); };
const inDel = function (el) { return !!del && del.span.kids.some(function (k) { return k === el || k === el.container || (k.kids || []).indexOf(el) !== -1; }); };
const deleteWith = async function (id, branch, verb) {
  w.grantRows = ROWS.map(function (r) { return Object.assign({}, r); });
  w.searchCap = 2;
  delId.value = id; delId.row = id ? { key: id, name: id } : null; delId.fire('change', { target: delId });
  delPicker.branch = branch; delPicker.verb = verb; delPicker.value = branch ? (verb ? branch + '.' + verb : branch) : ''; delPicker.fire('change', { target: delPicker });
  await settle();
  delAt = w.calls.length;
  del.button.fire('click', { target: del.button }); del.button.fire('click', { target: del.button });
  for (let i = 0; i < 5; i++) await settle();
  const r = revoked();
  w.grantRows = []; w.searchCap = 0;
  delId.value = ''; delId.row = null; delPicker.branch = ''; delPicker.verb = ''; delPicker.value = '';
  return r;
};
test.run('it makes a second rowForm, its icon ❌', 0.2, function () {
  if (!w) return false;
  del = w.rowForms.filter(function (f) { return f.opts.icon === '❌'; })[0];
  return !!del ? true : false;
}, test.limit.quick);
test.run('its span holds an ID selector of the ID table it was handed, then a branch picker, its branch and verb dropdowns', 0.2, function () {
  if (!del) return false;
  delId = w.ids.filter(inDel)[0];
  delPicker = w.pickers.filter(inDel)[0];
  const at = function (el) { return del.span.kids.findIndex(function (k) { return k === el || k === el.container || (k.kids || []).indexOf(el) !== -1; }); };
  return !!delId && !!delPicker && delId.opts.table === cfg.ids.table && at(delId) < at(delPicker) && del.span.kids.length === 2 ? true : false;
}, test.limit.quick);
test.run('its button says Delete', 0.2, function () {
  if (!del) return false;
  return del.opts.button === 'Delete' ? true : false;
}, test.limit.quick);
test.run('it loads the arming button itself', 0.2, function () {
  if (!w) return false;
  return w.required.indexOf('spirit/element/armingButton/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('its Delete is an arming button, and no press of the rowForm', 0.2, function () {
  if (!del) return false;
  delArm = w.arming.filter(function (a) { return a.button === del.button; })[0];
  return !!delArm && typeof delArm.opts.run === 'function' && typeof del.opts.press !== 'function' ? true : false;
}, test.limit.quick);
test.run('it stands at the bottom, below the grant list', 0.2, function () {
  if (!del || !gl) return false;
  const at = function (n) { return box.kids.lastIndexOf(n); };
  const delAtBox = Math.max(at(del.root), at(del.container));
  return delAtBox !== -1 && delAtBox === box.kids.length - 1 && at(gl.host) !== -1 && at(gl.host) < delAtBox ? true : false;
}, test.limit.quick);
test.run('the first press arms it and revokes nothing', 0.2, async function () {
  if (!delArm || !delId) return false;
  w.grantRows = ROWS.map(function (r) { return Object.assign({}, r); });
  delId.value = 'J1'; delId.row = { key: 'J1', name: 'J1' }; delId.fire('change', { target: delId });
  await settle();
  delAt = w.calls.length;
  del.button.fire('click', { target: del.button });
  await settle();
  const r = delArm.armed === true && revoked().length === 0;
  if (delArm.armed) { delArm.armed = false; }
  w.grantRows = [];
  delId.value = ''; delId.row = null;
  return r ? true : false;
}, test.limit.quick);
test.run('only a contact chosen, the second press revokes every grant of that contact, past the first answer, and no other', 0.2, async function () {
  if (!delArm || !delId || !delPicker) return false;
  const r = await deleteWith('J1', '', '');
  return JSON.stringify(r) === JSON.stringify(['J1 fs.loadFile', 'J1 fs.search', 'J1 gone.verb', 'J1 jobs.list']) ? true : false;
}, test.limit.quick);
test.run('a contact and a branch chosen, it revokes every grant of that branch for that contact, and no other', 0.2, async function () {
  if (!delArm || !delId || !delPicker) return false;
  const r = await deleteWith('J1', 'fs', '');
  return JSON.stringify(r) === JSON.stringify(['J1 fs.loadFile', 'J1 fs.search']) ? true : false;
}, test.limit.quick);
test.run('all three chosen, it revokes only that one grant', 0.2, async function () {
  if (!delArm || !delId || !delPicker) return false;
  const r = await deleteWith('J1', 'fs', 'search');
  return JSON.stringify(r) === JSON.stringify(['J1 fs.search']) ? true : false;
}, test.limit.quick);
test.run('it acts on what is chosen in it, not on what the list\'s filters choose', 0.2, async function () {
  if (!delArm || !delId || !delPicker || !filterId) return false;
  filterId.value = 'J2'; filterId.fire('change', { target: filterId });
  await settle();
  const r = await deleteWith('J1', 'fs', 'search');
  filterId.value = ''; filterId.fire('change', { target: filterId });
  await settle();
  return JSON.stringify(r) === JSON.stringify(['J1 fs.search']) ? true : false;
}, test.limit.quick);

test.run('with no bundle or no ID chosen, Grant asks nothing', 0.2, async function () {
  if (!box) return false;
  D = w.win.spirit.client;
  grantBtn = rf ? rf.button : null;
  press = function () { if (grantBtn) grantBtn.fire('click', { target: grantBtn, preventDefault: function () {} }); };
  at0 = w.calls.length;
  press(); await settle();
  return !w.calls.slice(at0).some(function (c) { return c.name === 'grants.grant'; }) ? true : false;
}, test.limit.quick);
test.run("Grant reads the chosen bundle's entries by asking spirit.bundle.entry.search for that bundle's owner and label, no number", 0.2, async function () {
  if (!press) return false;
  if (!formId || !w.bundles[0]) return false;
  w.bundles[0].value = 'node\nReader'; w.bundles[0].row = { owner: 'node', label: 'Reader' };
  w.entriesOf['node\nReader'] = ['jobs.list', 'fs.search', 'desk'];
  formId.value = 'J3'; formId.row = { key: 'J3', name: 'Cat' };
  w.grantAnswer = function (id, p) { return p === 'fs.search' ? { ok: false, code: 'already-granted', error: 'already granted' } : { ok: true }; };
  at0 = w.calls.length;
  press(); await settle();
  const read = w.calls.slice(at0).filter(function (c) { return c.name === 'spirit.bundle.entry.search'; })[0];
  return (!!read && read.args.owner === 'node' && read.args.label === 'Reader' && !Object.keys(read.args).some(function (k) { return typeof read.args[k] === 'number'; })) || false;
}, test.limit.quick);
test.run("Grant grants each entry through the grants table it was handed, by id and the entry's path as it is", 0.2, function () {
  if (!press) return false;
  const grants = w.calls.slice(at0).filter(function (c) { return c.name === 'grants.grant'; });
  return grants.length === 3 && grants.every(function (c) { return c.args.id === 'J3'; }) && JSON.stringify(grants.map(function (c) { return c.args.path; }).sort()) === '["desk","fs.search","jobs.list"]' ? true
    : false;
}, test.limit.quick);
test.run('nothing is granted, or read, past the table it was handed', 0.2, function () {
  if (!press) return false;
  return !w.calls.slice(at0).some(function (c) { return /^spirit\.grant\.(add|search)$/.test(c.name) || /^agent\./.test(c.name); }) ? true : false;
}, test.limit.quick);
test.run('a path the ID holds already is counted done, never said as a refusal', 0.2, function () {
  if (!press) return false;
  return !/already-granted|already granted|not granted|refused/i.test(said()) ? true : false;
}, test.limit.quick);
test.run('Grant reads no grant again', 0.2, function () {
  if (!press) return false;
  return !w.calls.slice(at0).some(function (c) { return c.name === 'grants.search'; }) ? true : false;
}, test.limit.quick);
test.run('a grant it sent, arriving through the grants table\'s watch, is said as arrived', 0.2, async function () {
  if (!press) return false;
  const said0 = box.innerHTML;
  w.grantWatchers.slice().forEach(function (fn) { fn('J3\njobs.list', { job_id: 'J3', path: 'jobs.list' }); });
  await settle();
  return w.grantWatchers.length > 0 && /arrived/.test(said()) && box.innerHTML !== said0 ? true : false;
}, test.limit.quick);
test.run('a grant refused for another reason says so', 0.2, async function () {
  if (!press) return false;
  w.grantAnswer = function () { return { ok: false, code: 'owner-only', error: 'owner only' }; };
  press(); await settle();
  return /owner-only|owner only/.test(box.innerHTML) ? true : false;
}, test.limit.quick);
let failAt = 0;
test.run('a grant that fails outright on one path still grants every other path of the bundle', 0.2, async function () {
  if (!press) return false;
  w.grantAnswer = function (id, p) { if (p === 'jobs.list') return Promise.reject(new Error('no such verb')); return { ok: true }; };
  failAt = w.calls.length;
  press(); await settle();
  const asked = w.calls.slice(failAt).filter(function (c) { return c.name === 'grants.grant'; }).map(function (c) { return c.args.path; });
  return (asked.indexOf('jobs.list') !== -1 && asked.indexOf('fs.search') !== -1 && asked.indexOf('desk') !== -1) ? true : false;
}, test.limit.quick);
test.run('the path that failed is said as not granted, and only it', 0.2, function () {
  if (!press) return false;
  const t = said();
  const r = /not granted[^<]*jobs\.list/.test(t) && t.indexOf('fs.search') === -1 ? true : false;
  w.grantAnswer = null;
  return r;
}, test.limit.quick);

let conf0;
test.run('Grant reads no <verb>.warning.txt', 0.2, async function () {
  if (!press) return false;
  w.warnings['jobs.list'] = 'it lists every job';
  w.confirmAnswer = false;
  at0 = w.calls.length;
  conf0 = w.confirms.length;
  press(); await settle();
  const read1 = w.calls.slice(at0).filter(function (c) { return /\.FS\.loadFile$/.test(c.name) && /\.warning\.txt$/.test(String((c.args && c.args.path) || '')); });
  return read1.length === 0 ? true : false;
}, test.limit.quick);
test.run('the owner is asked nothing before the grant', 0.2, function () {
  if (conf0 === undefined) return false;
  return w.confirms.slice(conf0).length === 0 ? true : false;
}, test.limit.quick);
test.run('the grant goes out at once', 0.2, function () {
  if (conf0 === undefined) return false;
  const r = w.calls.slice(at0).some(function (c) { return c.name === 'grants.grant'; }) ? true : false;
  w.warnings = {};
  if (w.bundles[0]) { w.bundles[0].value = 'node\nReader'; w.bundles[0].row = { owner: 'node', label: 'Reader' }; }
  return r;
}, test.limit.quick);
test.run('grantsPanel.js holds no warning reading and no confirm', 0.2, function () {
  return !/warning\.txt|window\.confirm/.test(fs.readFileSync(path.join(RUN, 'spirit', 'element', 'search', 'grant', 'grantsPanel', 'script.js'), 'utf8').replace(/\/\/[^\n]*/g, '')) ? true : false;
}, test.limit.quick);

test.run('it attaches no busyButton of its own: the rowForm\'s waits on its press', 0.2, function () {
  if (!w) return false;
  return w.busy.length === 0 ? true : false;
}, test.limit.quick);
test.run('its Grant is handed to the rowForm as press, the grant its request', 0.2, function () {
  if (!box) return false;
  gb = rf ? rf.button : null;
  gbusy = rf && typeof rf.opts.press === 'function' ? rf : null;
  return !!gbusy ? true : false;
}, test.limit.quick);
let letGo = null;
test.run('a press grants, and the request it hands the button is still waiting while the grant is not answered', 0.2, async function () {
  if (!gbusy) return false;
  w.grantAnswer = function () { return new Promise(function (r) { letGo = r; }); };
  const before = gbusy.answers.length;
  const at1 = w.calls.length;
  gb.fire('click', { target: gb, preventDefault: function () {} });
  await settle();
  gReq = gbusy.answers[before];
  gSettled = false;
  Promise.resolve(gReq).then(function () { gSettled = true; }, function () { gSettled = true; });
  await settle();
  const asked = w.calls.slice(at1).filter(function (c) { return c.name === 'grants.grant'; }).length;
  return asked === 1 && !!gReq && typeof gReq.then === 'function' && !gSettled ? true
    : false;
}, test.limit.quick);
test.run('the request settles once every grant is answered, so the button is plain again', 0.2, async function () {
  if (!gbusy) return false;
  w.grantAnswer = null;
  for (let i = 0; i < 5 && letGo; i++) { const go = letGo; letGo = null; go({ ok: true }); await settle(); }
  return gSettled ? true : false;
}, test.limit.quick);

test.run('grantsPanel.nodeGrants\'s branch is a handle on the grant client\'s branch, keyed by key, labelled by label', 0.2, function () {
  if (!GP) return false;
  g = GP.nodeGrants;
  A = (w.win.spirit.grant || {}).client;
  return !!g && !!A && !!g.branch && typeof g.branch.whole === 'function' && g.branch.path === A.branch && g.key === 'key' && g.label === 'label' ? true : false;
}, test.limit.quick);
test.run('grantsPanel.nodeGrants has search, grant, revoke and watch, and no stream of its own', 0.2, function () {
  if (!g || !A) return false;
  return ['search', 'grant', 'revoke', 'watch'].every(function (f) { return typeof g[f] === 'function'; }) && !('stream' in g) ? true : false;
}, test.limit.quick);
test.run('the panel takes nodeGrants as a grants table, and configured with it says nothing is missing', 0.2, async function () {
  if (!g || !A) return false;
  const panelOk = node('ok');
  GP.create(panelOk, { ids: { table: 'spirit.contact.search' }, grants: g });
  await settle();
  return !/not configured/.test(panelOk.kids.map(function (k) { return k.textContent; }).join(' ')) ? true : false;
}, test.limit.quick);
test.run('the search of nodeGrants asks spirit.grant.search with the text and answers its items and more', 0.2, async function () {
  if (!g || !A) return false;
  const at = w.calls.length;
  found = await g.search('bo');
  const s = w.calls.slice(at)[0];
  return s && s.name === 'spirit.grant.search' && s.args.text === 'bo' && found && Array.isArray(found.items) && found.more === true ? true : false;
}, test.limit.quick);
test.run('a found grant carries whose it is in the table\'s label field, label', 0.2, function () {
  if (!found || !Array.isArray(found.items)) return false;
  let hit = null; try { hit = JSON.parse(found.items[0].label); } catch (e) { hit = null; }
  return hit && hit[g.label] === 'Bob' && hit.key === 'K1' && hit.path === 'fs.search' ? true : false;
}, test.limit.quick);
test.run('a row it cannot read is handed on as it came', 0.2, function () {
  if (!found || !Array.isArray(found.items)) return false;
  return found.items[1] && found.items[1].label === 'not json' ? true : false;
}, test.limit.quick);
test.run('the grant of nodeGrants asks spirit.grant.add with the key and the path and answers ok true', 0.2, async function () {
  if (!g || !A) return false;
  const at = w.calls.length;
  const madeG = await g.grant('K3', 'jobs.list');
  const gr = w.calls.slice(at)[0];
  return gr && gr.name === 'spirit.grant.add' && gr.args.key === 'K3' && gr.args.path === 'jobs.list' && madeG && madeG.ok === true ? true : false;
}, test.limit.quick);
test.run('a refused grant answers ok false with its code and error, in the node\'s words', 0.2, async function () {
  if (!g || !A) return false;
  const already = await g.grant('K3', 'fs.search');
  return already && already.ok === false && already.code === 'already-granted' && already.error === 'already granted' ? true : false;
}, test.limit.quick);
test.run('the revoke of nodeGrants asks spirit.grant.delete with the key and the path and answers ok true', 0.2, async function () {
  if (!g || !A) return false;
  const at = w.calls.length;
  const rvd = await g.revoke('K3', 'jobs.list');
  const rv = w.calls.slice(at)[0];
  return rv && rv.name === 'spirit.grant.delete' && rv.args.key === 'K3' && rv.args.path === 'jobs.list' && rvd && rvd.ok === true ? true : false;
}, test.limit.quick);
let heard, off;
test.run('the watch of nodeGrants hears a grant in the grant branch\'s client as <key>\\n<path> with its row, once revoked none', 0.2, function () {
  if (!g || !A) return false;
  D = w.win.spirit.client;
  heard = [];
  off = g.watch(function (k, row) { heard.push({ k: k, row: row }); });
  D.takeJob({ id: 'spirit.grant', data: { row: { key: 'K9', path: 'jobs.list', label: 'Zed' } } });
  D.takeJob({ id: 'spirit.grant', data: { row: { key: 'K9', path: 'jobs.list' }, gone: true } });
  return heard.length === 2 && heard[0].k === 'K9\njobs.list' && heard[0].row && heard[0].row.label === 'Zed' && heard[1].k === 'K9\njobs.list' && !heard[1].row ? true : false;
}, test.limit.quick);
test.run('its release ends the watch', 0.2, function () {
  if (!heard) return false;
  if (typeof off === 'function') off();
  D.takeJob({ id: 'spirit.grant', data: { row: { key: 'K8', path: 'jobs.list', label: 'Yan' } } });
  return typeof off === 'function' && heard.length === 2 ? true : false;
}, test.limit.quick);

function codeOf(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); } catch (e) { return ''; } }
let panel = '';
test.run('spirit/element/search/grant/grantsPanel/script.js is there', 0.2, function () {
  panel = codeOf(path.join(RUN, 'spirit', 'element', 'search', 'grant', 'grantsPanel', 'script.js'));
  return panel.length > 0 ? true : false;
}, test.limit.quick);
test.run('Grants\' data source has moved into grantsPanel, which asks spirit.grant.search', 0.2, function () {
  return /'spirit\/grant\/script\.js',\s*'search'/.test(panel) ? true : false;
}, test.limit.quick);
test.run('Grants\' data source has moved into grantsPanel, which asks spirit.grant.add', 0.2, function () {
  return /'spirit\/grant\/script\.js',\s*'add'/.test(panel) ? true : false;
}, test.limit.quick);
test.run('Grants\' data source has moved into grantsPanel, which asks spirit.grant.delete', 0.2, function () {
  return /'spirit\/grant\/script\.js',\s*'delete'/.test(panel) ? true : false;
}, test.limit.quick);
test.run('grantsPanel holds the grant cache it reads, the grant branch\'s client', 0.2, function () {
  const holds = /\bdata\.grant\b|require(?:Script)?\s*\(\s*['"]spirit\/grant\/script\.js['"]/.test(panel);
  return holds ? true : false;
}, test.limit.quick);
