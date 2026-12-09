'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/element/search/branch/verb/script.js';
const FILE = path.join(RUN, SUBJECT);

function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

function node(tag) {
  const heard = {};
  const n = { tag: tag, kids: [], style: {}, hidden: false, className: '', innerHTML: '',
    appendChild: function (c) { n.kids.push(c); return c; },
    addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); },
    dispatchEvent: function (e) { (heard[e.type] || []).slice().forEach(function (fn) { fn(e); }); return true; },
  };
  return n;
}

const TREE = ['search'];
const FS_SCRIPT = { verbs: { search: { q: 'spirit/type/string/descriptionSelect/script.js?' }, loadFile: { path: 'spirit/type/string/file/script.js' } } };

let SRC, w, win, E, made, box, verbs, l, mine, m, N;
const seen = [];
const PARTY = 'PEER+VERB/SELECTOR==';
const rows = function () {
  const data = l && l.opts.data;
  const all = data && typeof data.rows === 'function' ? data.rows() : [];
  return all.filter(function (r) { return (l.opts.filters || []).every(function (f) { return f.test(r) > 0; }); }).map(function (r) { return r.name; }).sort();
};

test.run('spirit/element/search/branch/verb/script.js exists', 0.2, function () {
  return fs.existsSync(FILE) || false;
}, test.limit.quick);
test.run('it names no shellCreateListSearch', 0.2, function () {
  SRC = fs.readFileSync(FILE, 'utf8');
  return !/shellCreateListSearch/.test(SRC) || false;
}, test.limit.quick);

test.run('it adds the branch verb selector with a create to window.spirit.element.search.branch.verb, and createApiVerbSelector no more', 0.2, async function () {
  if (!SRC) return false;
  w = { lists: [], required: [] };
  const SEARCH = { create: function (host, opts) { const l = { host: host, opts: opts, redrawn: 0,
    redraw: function () { l.redrawn += 1; }, refresh: function () {}, destroy: function () {} }; w.lists.push(l); return l; } };
  const STANDS = { 'spirit/element/search/script.js': SEARCH, 'spirit/element/search/branch/list/script.js': {}, 'spirit/fs/script.js': FS_SCRIPT,
    'spirit/script.js': Object.defineProperty({}, 'client', { get: function () { return (win && win.spirit && win.spirit.client) || undefined; } }) };
  win = {
    spirit: { escapeHtml: function (s) { return String(s); }, element: {},
      requireScript: function (p) {
        w.required.push(String(p));
        return Object.prototype.hasOwnProperty.call(STANDS, p) ? Promise.resolve(STANDS[p]) : Promise.reject(new Error('no stand-in for ' + p));
      } },
    document: { createElement: function (t) { return node(t); } },
    Event: function (type) { this.type = type; },
    setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object,
    console: { log: function () {}, error: function () {} },
  };
  win.window = win;
  const recorder = win.spirit.requireScript;
  const REAL = [SUBJECT, 'spirit/client/script.js'];
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: REAL });
  const pageRequire = win.spirit.requireScript;
  win.spirit.requireScript = function (p) { return REAL.indexOf(String(p)) !== -1 ? pageRequire(p) : recorder(p); };
  vm.createContext(win);
  win.spirit.requireScript('spirit/client/script.js');
  win.spirit.nodeFacts = { key: 'KEY+VERB/SELECTOR==' };
  win.spirit.fs = win.spirit.fs || {};
  win.spirit.fs.client = win.spirit.client.makeStore({}, 'spirit.fs', function () { return {}; });
  made = await pageRequire(SUBJECT);
  await settle();
  E = (win.spirit.element || {});
  if (!(E.search && E.search.branch && E.search.branch.verb === made)) made = null;
  return made && typeof made.create === 'function' && !('createApiVerbSelector' in E) ? true : false;
}, test.limit.quick);
test.run('it loads probabilitySearch itself', 0.2, function () {
  if (!made || typeof made.create !== 'function') return false;
  return w.required.indexOf('spirit/element/search/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('create appends the control to its container and answers it', 0.2, function () {
  if (!made || typeof made.create !== 'function') return false;
  box = node('div');
  verbs = made.create(box, { party: PARTY });
  return box.kids.length === 1 && box.kids[0] === verbs ? true : false;
}, test.limit.quick);
test.run('it draws one probabilitySearch dropdown', 0.2, async function () {
  if (!verbs) return false;
  verbs.addEventListener('change', function () { seen.push(verbs.value); });
  await settle();
  l = w.lists[0];
  return !!l && l.opts.face === 'dropdown' ? true : false;
}, test.limit.quick);
test.run('its first option, at the top, reads All Verbs', 0.2, function () {
  if (!l) return false;
  return l.opts.all === 'All Verbs' ? true : false;
}, test.limit.quick);

test.run('with no server it is hidden and lists nothing', 0.2, function () {
  if (!l) return false;
  return verbs.hidden === true && rows().length === 0 ? true : false;
}, test.limit.quick);
test.run("show, given a node's answer and a branch, lists the branch script's verbs that answer lets this caller reach", 0.2, async function () {
  if (!l) return false;
  verbs.show(TREE, 'spirit.fs');
  await settle();
  return verbs.hidden === false && short(rows()) === short(['search']) ? true : false;
}, test.limit.quick);
test.run('a pick sets its value and fires change', 0.2, function () {
  if (!l) return false;
  l.opts.pick({ key: 'search', name: 'search' }, 'search');
  return verbs.value === 'search' && seen[seen.length - 1] === 'search' ? true : false;
}, test.limit.quick);
test.run('All Verbs is a valid choice: its value is the empty string, and change says so', 0.2, function () {
  if (!l) return false;
  l.opts.pick(null, '');
  return verbs.value === '' && seen[seen.length - 1] === '' ? true : false;
}, test.limit.quick);
test.run('show with no server hides it and clears the choice', 0.2, function () {
  if (!l) return false;
  l.opts.pick({ key: 'search', name: 'search' }, 'search');
  verbs.show(null, '');
  return verbs.hidden === true && verbs.value === '' && rows().length === 0 ? true : false;
}, test.limit.quick);

test.run("shown a branch, it keeps that branch's own script.js verbs in the store at '<branch>/verbs', and its list is a view of them, no rows of its own", 0.2, async function () {
  if (!made || typeof made.create !== 'function') return false;
  mine = made.create(node('div'), {});
  await settle();
  m = w.lists[w.lists.length - 1];
  mine.show(null, 'spirit.fs');
  await settle();
  N = win.spirit.client;
  const kept = (N && N.getPath('spirit.fs/verbs')) || {};
  return w.required.indexOf('spirit/fs/script.js') !== -1 && !w.required.some(function (p) { return /data\.js$/.test(p); }) && short(Object.keys(kept).sort()) === short(['loadFile', 'search']) && !!m.opts.data && typeof m.opts.data.whole === 'function' && m.opts.data.path === 'spirit.fs/verbs' && m.opts.rows === undefined ? true : false;
}, test.limit.quick);
test.run("shown a branch with no answer to narrow by, it lists every verb the branch's script.js hands out", 0.2, function () {
  if (!N || !m) return false;
  const shown = (m.opts.data.rows() || []).filter(function (r) { return (m.opts.filters || []).every(function (f) { return typeof f.test !== 'function' || f.test(r) > 0; }); }).map(function (r) { return r.name; }).sort();
  return short(shown) === short(['loadFile', 'search']) && mine.hidden === false ? true : false;
}, test.limit.quick);
