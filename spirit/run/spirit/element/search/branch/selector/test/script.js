'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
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
const JS = path.join(__dirname, '..', '..', '..', '..');
const SUBJECT = 'spirit/element/search/branch/selector/script.js';
const FILE = path.join(RUN, SUBJECT);
const OLD = path.join(JS, 'apiBranchSelector.js');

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

const TREE = { fs: { search: {}, loadFile: {}, DEBUG: {} }, jobs: { list: {} }, broken: { ok: false } };
const OTHER = ['spirit.fs'];
const FILE_ROWS = [
  { key: 'spirit/fs', path: 'spirit/fs', kind: 'folder', branch: true }, { key: 'spirit/app/desk', path: 'spirit/app/desk', kind: 'folder', branch: true },
  { key: 'spirit/fs/server', path: 'spirit/fs/server', kind: 'folder' }, { key: 'spirit/fs/script.js', path: 'spirit/fs/script.js', kind: 'file', branch: true }];
const FILES = { path: 'spirit.fs/files', rows: function () { return FILE_ROWS.map(function (r) { return Object.assign({}, r); }); },
  whole: function () { const o = {}; FILE_ROWS.forEach(function (r) { o[r.key] = Object.assign({}, r); }); return o; }, seat: function () {}, watch: function () { return function () {}; }, ready: function () { return true; } };
const FS_SCRIPT = { client: { handle: function (name) { return name === 'files' ? FILES : null; } }, verbs: { search: { q: 'spirit/type/string/descriptionSelect/script.js?' }, load: { path: 'spirit/type/string/file/script.js' } } };
const DESK_SCRIPT = { verbs: { read: {}, list: {} } };

function world() {
  const w = { lists: [], required: [] };
  const real = function (file) { return function (win) { PAGE_LOAD.runAsPage(path.join(JS, file), win); }; };
  const STANDS = {
    'spirit/element/search/script.js': function (win) { const at = win.spirit.element; at.search = Object.assign(at.search || {}, { create: function (host, opts) { const l = { host: host, opts: opts, redrawn: 0, value: '', row: null,
      redraw: function () { l.redrawn += 1; }, refresh: function () {}, destroy: function () {} }; w.lists.push(l); return l; } }); },
    'spirit/element/search/branch/list/script.js': real('search/branch/list/script.js'),
    'spirit/element/search/branch/verb/script.js': real('search/branch/verb/script.js'),
  };
  const win = {
    spirit: { element: {}, escapeHtml: function (s) { return String(s); },
      readyPromise: Promise.resolve({}) },
    document: { createElement: function (t) { return node(t); } },
    Event: function (type) { this.type = type; },
    setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object,
    console: { log: function () {}, error: function () {} },
  };
  win.spirit.requireScript = function (p) { w.required.push(String(p)); if (STANDS[p] && !w['done' + p]) { w['done' + p] = true; STANDS[p](win); } if (Object.prototype.hasOwnProperty.call(ANSWERS, p)) return Promise.resolve(ANSWERS[p]); return placedAnswer(p, win); };
  const ANSWERS = { 'spirit/fs/script.js': FS_SCRIPT, 'spirit/app/desk/script.js': DESK_SCRIPT, 'spirit/script.js': Object.defineProperty({}, 'client', { get: function () { return win.spirit.client; } }), 'spirit/element/search/branch/row/script.js': { create: function () { return {}; } }, 'spirit/element/search/branch/detail/script.js': { create: function () { return {}; } } };
  win.window = win;
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  vm.createContext(win);
  win.spirit.requireScript('spirit/client/script.js');
  pageData = win.spirit.client;
  win.spirit.nodeFacts = { key: 'nOdE+key/one==' };
  win.spirit.fs = win.spirit.fs || {}; win.spirit.fs.client = win.spirit.client.makeStore({}, 'spirit.fs', function () { return {}; });
  win.spirit.app = win.spirit.app || {}; win.spirit.app.desk = win.spirit.app.desk || {}; win.spirit.app.desk.client = win.spirit.client.makeStore({}, 'spirit.app.desk', function () { return {}; });
  w.mark = 0;
  w.asked = [];
  const pageAsk = win.spirit.requireScript;
  win.spirit.requireScript = function (p) { w.asked.push(String(p)); return pageAsk.apply(this, arguments); };
  win.spirit.requireScript(SUBJECT);
  w.E = win.spirit.element;
  return w;
}
let pageData = null;
const names = function (l) {
  const rows = l.opts.data ? (typeof l.opts.data.rows === 'function' ? l.opts.data.rows() : []) : (typeof l.opts.rows === 'function' ? l.opts.rows() : []);
  return rows.filter(function (r) { return (l.opts.filters || []).every(function (f) { return typeof f.test !== 'function' || f.test(r, undefined) > 0; }); })
    .filter(function (r) { return typeof l.opts.visible !== 'function' || l.opts.visible(r); })
    .map(function (r) { return typeof l.opts.name === 'function' ? l.opts.name(r) : (r.name != null ? r.name : r.key); }).sort();
};

let w, made, box, fam, seen, vl, fl, verbBox;

test.run('spirit/element/search/branch/selector/script.js is there', 0.2, function () {
  return fs.existsSync(FILE) ? true : false;
}, test.limit.quick);
test.run('spirit/element/apiBranchSelector.js is gone, so the rename leaves no copy', 0.2, function () {
  return !fs.existsSync(OLD) ? true : false;
}, test.limit.quick);
test.run('it names no shellCreateListSearch', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  const names = /shellCreateListSearch/.test(fs.readFileSync(FILE, 'utf8').replace(/\/\/.*$/gm, ''));
  return !names ? true : false;
}, test.limit.quick);
test.run('it registers the branch selector with a create at its path, and createApiBranchSelector no more', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  w = world();
  await settle();
  made = w.E.search.branch.selector;
  return made && typeof made.create === 'function' && !('createApiBranchSelector' in w.E) ? true : false;
}, test.limit.quick);
test.run('it loads its two halves itself, the branch list search/branch/list and the verb selector', 0.2, function () {
  if (!made || typeof made.create !== 'function') return false;
  return w.required.indexOf('spirit/element/search/branch/list/script.js') !== -1 && w.required.indexOf('spirit/element/search/branch/verb/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('its halves load the fs branch\'s script, spirit/fs/script.js, and no data script', 0.2, function () {
  if (!made || typeof made.create !== 'function') return false;
  return w.asked.indexOf('spirit/fs/script.js') !== -1 && !w.asked.some(function (p) { return /data\.js$/.test(p); }) ? true : false;
}, test.limit.quick);

test.run('create appends the control to the container it is given and answers it', 0.2, function () {
  if (!made || typeof made.create !== 'function') return false;
  box = node('div');
  fam = made.create(box, { all: 'every branch' });
  seen = [];
  fam.addEventListener('change', function () { seen.push(fam.value); });
  return box.kids.length === 1 && box.kids[0] === fam ? true : false;
}, test.limit.quick);
test.run('it draws two probabilitySearch dropdowns', 0.2, async function () {
  if (!fam) return false;
  await settle();
  return w.lists.length === 2 && w.lists.every(function (l) { return l.opts.face === 'dropdown'; }) ? true : false;
}, test.limit.quick);
test.run('it has BRANCH half and a verb half', 0.2, function () {
  if (!fam) return false;
  vl = w.lists.filter(function (l) { return l.opts.all === 'All Verbs'; })[0];
  fl = w.lists.filter(function (l) { return l !== vl; })[0];
  if (vl) verbBox = vl.host;
  return w.lists.length >= 2 && vl && fl ? true : false;
}, test.limit.quick);
test.run('the option all is what the branch half reads when nothing is chosen', 0.2, function () {
  if (!vl || !fl) return false;
  return fl.opts.all === 'every branch' ? true : false;
}, test.limit.quick);
test.run("its branches are the fs cache's branch folders, each by its dotted path", 0.2, function () {
  if (!vl || !fl) return false;
  return short(names(fl)) === short(['spirit.app.desk', 'spirit.fs']) ? true : false;
}, test.limit.quick);
test.run('with nothing chosen, the verb half is hidden and branch, verb and value are empty', 0.2, function () {
  if (!vl || !fl) return false;
  return verbBox.hidden === true && fam.branch === '' && fam.verb === '' && fam.value === '' ? true : false;
}, test.limit.quick);
test.run('a branch pick sets branch to it and value to the branch alone, with one change', 0.2, function () {
  if (!vl || !fl) return false;
  fl.opts.pick({ key: 'spirit/fs', path: 'spirit/fs', kind: 'folder', branch: true }, 'spirit/fs');
  return fam.branch === 'spirit.fs' && fam.verb === '' && fam.value === 'spirit.fs' && seen[seen.length - 1] === 'spirit.fs' ? true : false;
}, test.limit.quick);
test.run("after a branch pick the verb half shows the verbs its script.js hands out", 0.2, async function () {
  if (!vl || !fl) return false;
  await settle();
  return verbBox.hidden === false && short(names(vl)) === short(['load', 'search']) ? true : false;
}, test.limit.quick);
test.run('a verb pick sets verb to it and value to branch.verb', 0.2, function () {
  if (!vl || !fl) return false;
  vl.opts.pick({ key: 'search', name: 'search' }, 'search');
  return fam.verb === 'search' && fam.value === 'spirit.fs.search' ? true : false;
}, test.limit.quick);
test.run('All Verbs picks the empty verb, and value is the branch again', 0.2, function () {
  if (!vl || !fl) return false;
  vl.opts.pick(null, '');
  return fam.verb === '' && fam.value === 'spirit.fs' ? true : false;
}, test.limit.quick);
test.run('another branch clears the verb and lists its own verbs', 0.2, async function () {
  if (!vl || !fl) return false;
  fl.opts.pick({ key: 'spirit/app/desk', path: 'spirit/app/desk', kind: 'folder', branch: true }, 'spirit/app/desk');
  await settle();
  return fam.branch === 'spirit.app.desk' && fam.verb === '' && short(names(vl)) === short(['list', 'read']) ? true : false;
}, test.limit.quick);
test.run("load lists the fs cache's branches another party's answer names, clears the choice and hides the verb half", 0.2, async function () {
  if (!vl || !fl) return false;
  await fam.load(function () { return Promise.resolve(OTHER); }); await settle();
  const flNow = w.lists.filter(function (l) { return l !== vl; }).pop();
  return fam.branch === '' && fam.value === '' && verbBox.hidden === true && short(names(flNow)) === short(['spirit.fs']) ? true : false;
}, test.limit.quick);

let pane, paneList, paneSeen;
test.run("given face pane, it draws the branch list alone, as a pane filling its box, and no verb half", 0.2, async function () {
  if (!made || typeof made.create !== 'function') return false;
  const n = w.lists.length;
  const host = node('div');
  pane = made.create(host, { face: 'pane' });
  paneSeen = [];
  pane.addEventListener('change', function () { paneSeen.push(pane.value); });
  await settle();
  const mine = w.lists.slice(n);
  paneList = mine[0] || null;
  return host.kids[0] === pane && mine.length === 1 && paneList.opts.face === 'pane' && / fill( |$)/.test(pane.className) && pane.style.overflow === 'hidden' ? true : false;
}, test.limit.quick);
test.run("in the pane, a branch pressed is its branch and its value, with one change", 0.2, function () {
  if (!paneList) return false;
  paneList.opts.pick({ key: 'spirit/fs', path: 'spirit/fs', kind: 'folder', branch: true }, 'spirit/fs');
  return pane.branch === 'spirit.fs' && pane.value === 'spirit.fs' && paneSeen.length === 1 && paneSeen[0] === 'spirit.fs' ? true : false;
}, test.limit.quick);
test.run("the pane, destroyed, leaves its box", 0.2, function () {
  if (!pane) return false;
  let removed = false;
  pane.parentNode = { removeChild: function (c) { removed = c === pane; } };
  pane.destroy();
  return removed ? true : false;
}, test.limit.quick);
test.run('the api search and its branch list never ask the node for its api tree (spirit.apiTree)', 0.4, function () {
  if (!w) return false;
  return !w.treeAsked || false;
}, test.limit.quick);
