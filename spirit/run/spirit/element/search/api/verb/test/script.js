'use strict';

// spirit/run/spirit/element/search/api/verb/test/script.js
// The tests of spirit/element/search/api/verb/script.js, and of no other module (spec: ./script.md; goal/G41.5). The browser
// file runs in node on a window of its own: probabilitySearch is a stub that keeps every list it was asked to make; a branch's verbs
// come from its own script.js, stood in here, kept in the store (the real spirit/client/script.js) at '<branch>/verbs' (goal/G49.41).

const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/element/search/api/verb/script.js';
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

// A NODE'S ANSWER NAMES THE VERBS IT LETS THIS CALLER REACH (Andy: "the only important information a peers supplied is: WHICH verbs are
// reachable"); THE VERBS THEMSELVES ARE THE LOCAL BRANCH SCRIPT'S ("the verbs ALWAYS come from the local node's <branch>/script.js").
// Its answer to {api: {branch: 'spirit.fs'}}, the verb names it lets this caller reach (Q9, f21f30bab).
const TREE = ['search'];
const FS_SCRIPT = { verbs: { search: { q: 'spirit/type/string/descriptionSelect/script.js?' }, loadFile: { path: 'spirit/type/string/file/script.js' } } };

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let SRC, w, win, E, made, box, verbs, l, mine, m, N;
const seen = [];
// goal/G49.23: the rows a list shows are its branch's handle's rows (opts.data) that every filter passes; it is handed no rows
// of its own (the old own: false rows went with goal/G48.4's party, which makes it a view of another party's verbs).
const PARTY = 'PEER+VERB/SELECTOR==';
const rows = function () {
  const data = l && l.opts.data;
  const all = data && typeof data.rows === 'function' ? data.rows() : [];
  return all.filter(function (r) { return (l.opts.filters || []).every(function (f) { return f.test(r) > 0; }); }).map(function (r) { return r.name; }).sort();
};

test.run('spirit/element/search/api/verb/script.js exists', 0.2, function () {
  return fs.existsSync(FILE) || false;
}, test.limit.quick);
test.run('it names no shellCreateListSearch', 0.2, function () {
  SRC = fs.readFileSync(FILE, 'utf8');
  return !/shellCreateListSearch/.test(SRC) || false;
}, test.limit.quick);

// a shell element of its own, on probabilitySearch
test.run('it adds apiVerbSelector with a create to window.spirit.element.search.api.verb, and createApiVerbSelector no more', 0.2, async function () {
  if (!SRC) return false;
  // A BARE WINDOW (rule/26): probabilitySearch is on the page only once the selector requires it.
  w = { lists: [], required: [] };
  // ITS STAND-INS ARE requireScript's ANSWERS (goal/G49.9, box v5: "a test hands its stand-ins as requireScript's answers ...
  // never by writing them into spirit.required"; Andy: "spirit.requireScript must allways return either an object or a
  // function... or fail/throw"): the search, its list part and the spirit branch, each an object.
  const SEARCH = { create: function (host, opts) { const l = { host: host, opts: opts, redrawn: 0,
    redraw: function () { l.redrawn += 1; }, refresh: function () {}, destroy: function () {} }; w.lists.push(l); return l; } };
  const STANDS = { 'spirit/element/search/script.js': SEARCH, 'spirit/element/search/api/list/script.js': {}, 'spirit/fs/script.js': FS_SCRIPT,
    // goal/G49.23, box v22 Part 2: the spirit branch, spirit/script.js, carries its client (the store, spirit.client) as client,
    // as the loader's branch does, read at each use.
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
  // The files of the tree it loads as they are, by their paths, through the page's requireScript (goal/G49.6).
  const REAL = [SUBJECT, 'spirit/fuckingGarbage/apiTreeIndex/script.js', 'spirit/client/script.js'];
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: REAL });
  const pageRequire = win.spirit.requireScript;
  win.spirit.requireScript = function (p) { return REAL.indexOf(String(p)) !== -1 ? pageRequire(p) : recorder(p); };
  vm.createContext(win);
  win.spirit.requireScript('spirit/fuckingGarbage/apiTreeIndex/script.js');
  // The page's one data set, its node known (goal/G41.28, Q10), as spirit.startPage leaves it before any element runs.
  win.spirit.requireScript('spirit/client/script.js');
  win.spirit.nodeFacts = { key: 'KEY+VERB/SELECTOR==' };
  // spirit.fs's own store at its client's place, spirit.fs.client, as its client makes it on a page (spirit/client/script.js makeStore,
  // storeOf): the verbs are kept in it at 'spirit.fs/verbs'.
  win.spirit.fs = win.spirit.fs || {};
  win.spirit.fs.client = win.spirit.client.makeStore({}, 'spirit.fs', function () { return {}; });
  made = await pageRequire(SUBJECT);
  await settle();
  // goal/G43.32, G49.23: it stands at its path on the spirit object, spirit.element.search.api.verb, and is its require's answer.
  E = (win.spirit.element || {});
  if (!(E.search && E.search.api && E.search.api.verb === made)) made = null;
  return made && typeof made.create === 'function' && !('createApiVerbSelector' in E) ? true : false;
}, test.limit.quick);
test.run('it loads probabilitySearch itself', 0.2, function () {
  if (!made || typeof made.create !== 'function') return false;
  return w.required.indexOf('spirit/element/search/script.js') !== -1 ? true : false;
}, test.limit.quick);
// Box v23: "every element gets a container and appends itself".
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
// Andy, goal/G41.14: "the apiVerbSelector element MUST offer a (valid) \"All Verbs\" option at the top, which results in an
// empty string as \"value\"".
test.run('its first option, at the top, reads All Verbs', 0.2, function () {
  if (!l) return false;
  return l.opts.all === 'All Verbs' ? true : false;
}, test.limit.quick);

// another party's tree (party: its key), its verbs the branch under that party's node (goal/G48.4; Andy: "fix the
// introSpector, too", which ended the box's deferred exception)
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

// this node's own verbs are the node branch's cache (goal/G41.28; Andy, Q7: "the branch, verb and app-server selectors
// draw from it")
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
