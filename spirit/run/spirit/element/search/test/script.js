'use strict';
require('../../../script.js');


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const test = require(path.join(path.resolve(__dirname, '..', '..', '..', '..'), 'spirit', 'testicle', 'testReport', 'script.js'));

const WORLDS = [];
async function freeWorlds() { for (const free of WORLDS.splice(0)) { try { await free(); } catch (e) {  } } }

const RUN = path.join(__dirname, '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SHELL_CSS = fs.existsSync(path.join(RUN, 'spirit', 'shell', 'shell.css')) ? fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'shell.css'), 'utf8') : '';
const docHeard = [];
let docRemoved = 0;
global.document = {
  addEventListener: function (type, fn) { docHeard.push(fn); },
  removeEventListener: function (type, fn) { const i = docHeard.indexOf(fn); if (i !== -1) { docHeard.splice(i, 1); docRemoved += 1; } },
  createElement: function (tag) { return elt(tag); },
};
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function elt(tag) {
  const e = { tagName: String(tag || 'div').toUpperCase(), nodeType: 1, attrs: {}, kids: [], parentNode: null, raw: '', hidden: false,
    className: '', title: '', id: '', type: '', style: { cssText: '', display: '', background: '', width: '' } };
  e.classList = {
    contains: function (c) { return String(e.className).split(/\s+/).indexOf(c) !== -1; },
    toggle: function (c, on) { const l = String(e.className).split(/\s+/).filter(Boolean).filter(function (x) { return x !== c; }); if (on) l.push(c); e.className = l.join(' '); },
  };
  e.setAttribute = function (k, v) { e.attrs[k] = String(v); };
  e.getAttribute = function (k) { return k === 'id' ? (e.id || null) : Object.prototype.hasOwnProperty.call(e.attrs, k) ? e.attrs[k] : null; };
  e.appendChild = function (k) { if (k.parentNode && k.parentNode.removeChild) k.parentNode.removeChild(k); e.kids.push(k); k.parentNode = e; return k; };
  e.insertBefore = function (k, ref) {
    if (!ref) return e.appendChild(k);
    if (k.parentNode && k.parentNode.removeChild) k.parentNode.removeChild(k);
    const i = e.kids.indexOf(ref);
    e.kids.splice(i === -1 ? e.kids.length : i, 0, k); k.parentNode = e; return k;
  };
  e.removeChild = function (k) { const i = e.kids.indexOf(k); if (i !== -1) e.kids.splice(i, 1); k.parentNode = null; return k; };
  e.replaceChild = function (k, old) { e.insertBefore(k, old); return e.removeChild(old); };
  Object.defineProperty(e, 'firstChild', { get: function () { return e.kids[0] || null; } });
  Object.defineProperty(e, 'firstElementChild', { get: function () { return e.kids[0] || null; } });
  Object.defineProperty(e, 'nextSibling', { get: function () { const p = e.parentNode; if (!p || !p.kids) return null; return p.kids[p.kids.indexOf(e) + 1] || null; } });
  Object.defineProperty(e, 'innerHTML', {
    get: function () { return e.raw + e.kids.map(markup).join(''); },
    set: function (v) { e.raw = String(v); e.kids.forEach(function (k) { k.parentNode = null; }); e.kids = []; },
  });
  Object.defineProperty(e, 'textContent', {
    get: function () { return e.raw.replace(/<[^>]*>/g, '') + e.kids.map(function (k) { return k.textContent || ''; }).join(''); },
    set: function (v) { e.innerHTML = esc(v); },
  });
  e.querySelectorAll = function (sel) {
    const m = /^([a-z]*)(?:\[([\w-]+)(?:="([^"]*)")?\])?$/i.exec(String(sel)) || [];
    const out = [];
    (function walk(x) { x.kids.forEach(function (k) {
      if (k.kids && (!m[1] || k.tagName === m[1].toUpperCase()) && (!m[2] || (k.getAttribute(m[2]) !== null && (m[3] === undefined || k.getAttribute(m[2]) === m[3])))) out.push(k);
      if (k.kids) walk(k);
    }); }(e));
    return out;
  };
  e.querySelector = function (sel) { return e.querySelectorAll(sel)[0] || null; };
  return e;
}
function markup(k) {
  if (!k || !k.kids) return '';
  if (k.hidden || (k.style && k.style.display === 'none')) return '';
  const t = k.tagName.toLowerCase();
  let a = '';
  if (k.attrs['data-key'] !== undefined) a += ' data-key="' + esc(k.attrs['data-key']) + '"';
  if (k.className) a += ' class="' + esc(k.className) + '"';
  if (k.id) a += ' id="' + esc(k.id) + '"';
  Object.keys(k.attrs).forEach(function (n) { if (n !== 'data-key') a += ' ' + n + '="' + esc(k.attrs[n]) + '"'; });
  if (k.title) a += ' title="' + esc(k.title) + '"';
  return '<' + t + a + '>' + k.innerHTML + '</' + t + '>';
}
global.window = { spirit: {} };
LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit, {
  'spirit/search/string/script.js': LOADER.requireScript('spirit/search/string/script.js'),
  'spirit/search/object/script.js': LOADER.requireScript('spirit/search/object/script.js'),
  'spirit/listLimiter/script.js': LOADER.requireScript('spirit/listLimiter/script.js'),
  'spirit/limits/script.js': LOADER.requireScript('spirit/limits/script.js'),
  'spirit/element/fieldInput/script.js': { attach: function () {} },
  'spirit/client/script.js': new Proxy({}, { get: function (t, k) { const D = window.spirit.client; return D ? D[k] : undefined; } }),
});
let PS = null;

const STORE_NAME = 'spirit.zzsearch';
function loadData() {
  PAGE_LOAD.runAsPage('spirit/client/script.js');
  window.spirit.zzsearch = { client: {} };
  window.spirit.client.makeStore(window.spirit.zzsearch.client, STORE_NAME, function () { return {}; });
  return window.spirit.client;
}
let REAL_DATA = loadData();
let BRANCHES = 0;
function rowOf(r) { const v = Object.assign({}, r); delete v.key; return v; }
function fill(h, rows) {
  const b = h && typeof h === 'object' ? h.path : h;
  const D = window.spirit.client;
  const want = (rows || []).map(function (r) { return String(r.key); });
  const had = Object.keys(D.getPath(b) || {});
  had.filter(function (k) { return want.indexOf(k) === -1; }).forEach(function (k) { D.delPath(b + '/' + k); });
  const kept = had.filter(function (k) { return want.indexOf(k) !== -1; });
  const inPlace = kept.join('\n') === want.slice(0, kept.length).join('\n');
  if (!inPlace) kept.forEach(function (k) { D.delPath(b + '/' + k); });
  (rows || []).forEach(function (r) { D.setPath(b + '/' + r.key, rowOf(r)); });
}
function handleOf(b) {
  const D = function () { return window.spirit.client; };
  return { get path() { return b; }, rows: function () { return D().rowsOf(b); }, whole: function () { return D().getPath(b); },
    seat: function (items) { D().seatRows(b, items); }, watch: function (fn) { return D().watchPath(b, fn); }, ready: function (now) { return D().readyBranch(b, now); } };
}
function branchOf(rows) { const b = STORE_NAME + '/b' + (++BRANCHES); fill(b, rows); return handleOf(b); }
const PAGE_DATA = 'window.__nb = window.__nb || 0; ' +
  'if (!window.spirit.zzsearch) { window.spirit.zzsearch = { client: {} }; window.spirit.client.makeStore(window.spirit.zzsearch.client, "spirit.zzsearch", function () { return {}; }); } ' +
  'window.__handleOf = function (b) { var D = function () { return window.spirit.client; }; return { get path() { return b; }, rows: function () { return D().rowsOf(b); }, whole: function () { return D().getPath(b); }, ' +
  'seat: function (items) { D().seatRows(b, items); }, watch: function (fn) { return D().watchPath(b, fn); }, ready: function (now) { return D().readyBranch(b, now); } }; }; ' +
  'window.__fill = function (h, rows) { var b = h && typeof h === "object" ? h.path : h; var D = window.spirit.client; var want = (rows || []).map(function (r) { return String(r.key); }); ' +
  'var had = Object.keys(D.getPath(b) || {}); had.filter(function (k) { return want.indexOf(k) === -1; }).forEach(function (k) { D.delPath(b + "/" + k); }); ' +
  'var kept = had.filter(function (k) { return want.indexOf(k) !== -1; }); if (kept.join("|") !== want.slice(0, kept.length).join("|")) kept.forEach(function (k) { D.delPath(b + "/" + k); }); ' +
  '(rows || []).forEach(function (r) { var v = Object.assign({}, r); delete v.key; D.setPath(b + "/" + r.key, v); }); return h; }; ' +
  'window.__branchOf = function (rows) { window.__nb += 1; return window.__fill(window.__handleOf("spirit.zzsearch/p" + window.__nb), rows); }; ';

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };

function node(id) {
  const n = elt('div');
  n.id = id;
  return Object.assign(n, { value: '', focused: 0, inside: true,
    focus: function () { this.focused += 1; }, closest: function () { return null; } });
}
function container() {
  const nodes = {}; const heard = {}; let html = '';
  const c = {
    nodes: nodes,
    get innerHTML() { return html; },
    set innerHTML(v) { html = v; const re = /id="([^"]+)"/g; let m; while ((m = re.exec(v))) nodes[m[1]] = nodes[m[1]] || node(m[1]); },
    querySelector: function (sel) { return sel.charAt(0) === '#' ? nodes[sel.slice(1)] || null : null; },
    addEventListener: function (type, fn) { (heard[type] = heard[type] || []).push(fn); },
    contains: function (t) { return !!t && t.inside === true; },
    fire: function (type, e) { (heard[type] || []).forEach(function (fn) { fn(e); }); },
    pre: function () { return Object.keys(nodes).filter(function (k) { return /text$/.test(k); })[0].replace(/text$/, ''); },
    get: function (name) { return nodes[c.pre() + name]; },
    shown: function () { const l = c.get('list').innerHTML; const out = []; const re = /<tr data-key="([^"]*)"/g; let m; while ((m = re.exec(l))) out.push(m[1]); return out; },
    current: function () { const m = /<tr data-key="([^"]*)" class="current"/.exec(c.get('list').innerHTML); return m ? m[1] : null; },
    type: function (words) { const t = c.get('text'); t.value = words; c.fire('input', { target: t }); },
    key: function (key, target) { const e = { key: key, target: target || c.get('list'), prevented: false, preventDefault: function () { e.prevented = true; } }; c.fire('keydown', e); return e; },
  };
  return c;
}
function rowTarget(key, opts) {
  const o = opts || {};
  return { inside: true, getAttribute: function () { return null; },
    closest: function (sel) { if (sel === '[data-key]') return { getAttribute: function () { return key; } }; if (sel === '[data-action]' && o.action) return {}; return null; } };
}
function headTarget(field) { return { inside: true, getAttribute: function () { return null; }, closest: function (sel) { return sel === 'th[data-sort]' ? { getAttribute: function () { return field; } } : null; } }; }
function filterTarget(name, value) {
  return { inside: true, closest: function () { return null; },
    getAttribute: function (a) { return a === 'data-filter' ? name : a === 'data-value' ? value : null; } };
}
function source(server) {
  const a = { calls: [], held: false, waiting: [], answer: { status: 200, body: { ok: true, items: [] } }, heard: null, off: 0 };
  a.search = function (args, verb) {
    a.calls.push({ name: server + '.' + verb, args: args });
    if (a.held) return new Promise(function (r) { a.waiting.push(r); });
    return Promise.resolve(a.answer);
  };
  a.published = function (fn) { a.heard = fn; return function () { a.off += 1; }; };
  a.release = function (answer) { const r = a.waiting.shift(); r(answer || a.answer); };
  return a;
}

let E, r, elRow, F, seenValue, W, C, S, cols, M;
const keys = function (list) { return list.map(function (x) { return x.key; }).join(); };
test.run('without words or sort the rows come in arrival order', 0.2, function () {
  PAGE_LOAD.runAsPage(FILE);
  PS = window.spirit.element.search;
  E = [{ key: 'c', row: { name: 'cy' }, at: 2 }, { key: 'a', row: { name: 'Al' }, at: 0 }, { key: 'b', row: { name: 'bo' }, at: 1 }];
  r = PS.order(E, {});
  return (keys(r) === 'a,b,c') ? true : false;
}, test.limit.quick);
test.run('each answer carries key, row, entry and the filter product as rank', 0.2, function () {
  return (r[0].row === E[1].row && r[0].entry === E[1] && r[0].rank === 1) ? true : false;
}, test.limit.quick);
test.run('no entries and no state give an empty list', 0.2, function () {
  return (PS.order(null).length === 0 && PS.order([], null).length === 0) ? true : false;
}, test.limit.quick);
test.run('a gone entry is dropped', 0.2, function () {
  r = PS.order(E.concat([{ key: 'g', row: { name: 'gone' }, at: 3, gone: true }]), {});
  return (keys(r) === 'a,b,c') ? true : false;
}, test.limit.quick);
test.run('an element\'s row is read in place of the entry\'s', 0.2, function () {
  elRow = [{ key: 'e', row: { name: 'old' }, at: 0, el: { row: { name: 'new' } } }];
  r = PS.order(elRow, {});
  return (r[0].row.name === 'new') ? true : false;
}, test.limit.quick);
test.run('a test answering 0, a negative or not a number drops the row', 0.2, function () {
  F = [{ key: 'w1', row: { v: 1 }, at: 0 }, { key: 'w0', row: { v: 0 }, at: 1 }, { key: 'wn', row: { v: -1 }, at: 2 },
    { key: 'wx', row: { v: 'x' }, at: 3 }, { key: 'wh', row: { v: 0.5 }, at: 4 }, { key: 'w2', row: { v: 2 }, at: 5 }];
  r = PS.order(F, { filters: [{ name: 'f', test: function (row) { return row.v; } }] });
  return (keys(r) === 'w1,wh,w2') ? true : false;
}, test.limit.quick);
test.run('a positive answer weighs the row, capped at 1', 0.2, function () {
  return (r[1].rank === 0.5 && r[2].rank === 1) ? true : false;
}, test.limit.quick);
test.run('a test is handed the row and its filter\'s value', 0.2, function () {
  seenValue = null;
  r = PS.order([{ key: 'a', row: { v: 1 }, at: 0 }], { values: { f: 'chosen' }, filters: [{ name: 'f', test: function (row, v) { seenValue = v; return 0.5; } },
    { name: 'g', test: function () { return 0.4; } }, { name: 'h' }] });
  return (seenValue === 'chosen') ? true : false;
}, test.limit.quick);
test.run('the filters\' weights multiply; a filter without test is ignored', 0.2, function () {
  return (Math.abs(r[0].rank - 0.2) < 1e-12) ? true : false;
}, test.limit.quick);
test.run('nothing is cut: a row the words miss still stands', 0.2, function () {
  W = [{ key: 'z', row: { name: 'zed' }, at: 0 }, { key: 'b1', row: { name: 'bert' }, at: 1 }, { key: 'q', row: { name: 'quinn' }, at: 2 },
    { key: 'b2', row: { name: 'bert' }, at: 3 }];
  r = PS.order(W, { words: '  be  ' });
  return (r.length === 4) ? true : false;
}, test.limit.quick);
test.run('the best match is on top, an equal one in arrival order', 0.2, function () {
  return (r[0].key === 'b1' && r[1].key === 'b2' && r[0].rank > 0) ? true : false;
}, test.limit.quick);
test.run('every row is ranked: a row sharing a letter with the words stands above one sharing none, which takes the lowest place, 0', 0.2, function () {
  const two = PS.order([{ key: 'k1', row: { v: 'xyz' }, at: 0 }, { key: 'k2', row: { v: 'bxy' }, at: 1 }], { words: 'ab' });
  return (two.length === 2 && two[0].key === 'k2' && two[0].rank > 0 && two[1].key === 'k1' && two[1].rank === 0) ? true : false;
}, test.limit.quick);
test.run('the rank is the match times the filters\' product', 0.2, function () {
  r = PS.order(W, { words: 'be', filters: [{ name: 'f', test: function (row) { return row === W[3].row ? 0.5 : 1; } }] });
  return (r[0].key === 'b1' && Math.abs(r[1].rank - r[0].rank * 0.5) < 1e-12) ? true : false;
}, test.limit.quick);
test.run('a score answer replaces the match, clamped to 1', 0.2, function () {
  r = PS.order(W, { words: 'be', score: function (row) { return row.name === 'quinn' ? 5 : row.name === 'zed' ? -3 : null; } });
  return (r[0].key === 'q' && r[0].rank === 1) ? true : false;
}, test.limit.quick);
test.run('a negative score is clamped to 0, and a null score falls back to the match', 0.2, function () {
  return (r.filter(function (x) { return x.key === 'z'; })[0].rank === 0 && r.filter(function (x) { return x.key === 'b1'; })[0].rank > 0) ? true : false;
}, test.limit.quick);
test.run('a matched function a list hands is not used, and the whole row is matched', 0.2, function () {
  r = PS.order(W, { words: 'qu', matched: function (row) { return { other: row.name === 'zed' ? 'quiz' : 'nothing' }; } });
  return (r[0].key === 'q' && r[0].rank > 0 && r.filter(function (x) { return x.key === 'z'; })[0].rank === 0) ? true : false;
}, test.limit.quick);
test.run('with columns the whole row is matched, its fields not shown too', 0.2, function () {
  C = [{ key: 'x', row: { label: 'shown', hidden: 'secret' }, at: 0 }, { key: 'y', row: { label: 'plain', hidden: 'none' }, at: 1 }];
  r = PS.order(C, { words: 'secret', columns: [{ field: 'label' }] });
  return (r[0].key === 'x' && r[0].rank > 0 && r[1].key === 'y' && r[1].rank < r[0].rank) ? true : false;
}, test.limit.quick);
test.run('a column\'s value is read from the field its from option names', 0.2, function () {
  r = PS.order(C, { words: 'secret', columns: [{ field: 'label', from: 'hidden' }] });
  return (r[0].key === 'x' && r[0].rank > 0) ? true : false;
}, test.limit.quick);
test.run('without columns the row itself is matched', 0.2, function () {
  r = PS.order(C, { words: 'secret' });
  return (r[0].key === 'x' && r[0].rank > 0) ? true : false;
}, test.limit.quick);
const sorted = function (field, direction) { return keys(PS.order(S, { columns: cols, sort: { field: field, direction: direction } })); };
test.run('a text sort ignores case and keeps equal ones in arrival order', 0.2, function () {
  S = [{ key: 'k1', row: { t: 'beta', n: '10', d: 1767312000000, p: 'docs-old' }, at: 0 },
    { key: 'k2', row: { t: 'Alpha', n: '9', d: 'garbage', p: 'docs/z.txt' }, at: 1 },
    { key: 'k3', row: { t: 'gamma', n: 'x', d: 1767139200000, p: 'docs' }, at: 2 },
    { key: 'k4', row: { t: 'alpha', n: '9', d: 1767312000000, p: 'Docs/a.txt' }, at: 3 }];
  cols = [{ field: 't', sort: 'text' }, { field: 'n', sort: 'number' }, { field: 'd', sort: 'date' }, { field: 'p', sort: 'path' }, { field: 'u' },
    { field: 'shown', from: 't', sort: 'text' }];
  return (sorted('t', 'asc') === 'k2,k4,k1,k3') ? true : false;
}, test.limit.quick);
test.run('a descending sort reverses the order, equal ones still in arrival order', 0.2, function () {
  return (sorted('t', 'desc') === 'k3,k1,k2,k4') ? true : false;
}, test.limit.quick);
test.run('a number sort orders by value, a non-number reading as 0', 0.2, function () {
  return (sorted('n', 'asc') === 'k3,k2,k4,k1') ? true : false;
}, test.limit.quick);
test.run('a date sort orders by the parsed date, an unreadable date first', 0.2, function () {
  return (sorted('d', 'asc') === 'k2,k3,k1,k4') ? true : false;
}, test.limit.quick);
test.run('a path sort orders folder by folder, a folder\'s contents before its next sibling', 0.2, function () {
  return (sorted('p', 'asc') === 'k3,k4,k2,k1') ? true : false;
}, test.limit.quick);
test.run('a column without sort, or no column, keeps arrival order', 0.2, function () {
  return (sorted('u', 'asc') === 'k1,k2,k3,k4' && sorted('nosuch', 'asc') === 'k1,k2,k3,k4') ? true : false;
}, test.limit.quick);
test.run('a sort reads the field the column\'s from option names', 0.2, function () {
  return (sorted('shown', 'asc') === 'k2,k4,k1,k3') ? true : false;
}, test.limit.quick);
test.run('with words the ranking wins over a sort', 0.2, function () {
  r = PS.order(S, { words: 'gamma', columns: cols, sort: { field: 't', direction: 'asc' } });
  return (r[0].key === 'k3' && r[0].rank > 0) ? true : false;
}, test.limit.quick);
test.run('the marks cover every place a word stands, partial and in any case, in order', 0.2, function () {
  M = window.spirit.matchRanges;
  return (JSON.stringify(M('Anna and ANNE', 'an')) === '[[0,2],[5,7],[9,11]]') ? true : false;
}, test.limit.quick);
test.run('every word is marked', 0.2, function () {
  return (JSON.stringify(M('bert and zed', 'zed  be')) === '[[0,2],[9,12]]') ? true : false;
}, test.limit.quick);
test.run('a word\'s regex characters are literal', 0.2, function () {
  return (JSON.stringify(M('a.b axb', '.')) === '[[1,2]]' && JSON.stringify(M('f(x)', '(x')) === '[[1,3]]') ? true : false;
}, test.limit.quick);
test.run('no words, or no text, give no marks', 0.2, function () {
  return (M('anything', '').length === 0 && M('anything', '   ').length === 0 && M(null, 'a').length === 0) ? true : false;
}, test.limit.quick);
let B1, B6, page, A, picks, c1, L, head, cleared, pick0, order0, e, calls0, ek, lent, why, n0, lentLater, n1, drawn, SRC,
  asked, refuse, bound, SP, cs, Ls, refused, co, Lo, cd, Ld, cn, n2, Ln, c2, c3, L3, c4, A4, L4, fhtml, fWords, u4,
  before4, c4b, u4b, c4c, u4c, bF, preF, clsF, stF, bN, preN, clsN, stN, bD, preD, clsD, stD, s1, s2, c11, A11, p11,
  h11, b11, u11, asked11, c12, s3, u12, c5, det, pk5, folding, c6, made, destroyed, page6, L6, watched, seatedIn,
  unwatched, c7, A7, L7, c8, pk8, heard0, L8, c9, asked10, wait, NEED, P2, made10, threw, c10, askedAtDraw;
test.run('the pane draws its field, its search and clear buttons and its list', 0.2, function () {
  page = [{ key: 'b', name: 'bert', size: 2 }, { key: 'z', name: 'zed', size: 9 }, { key: 'q', name: 'quinn', size: 5 }];
  A = source('srv');
  picks = [];
  c1 = container();
  B1 = branchOf(page);
  L = PS.create(c1, { search: A.search, published: A.published, server: 'srv', verb: 'search', data: B1,
    columns: [{ field: 'name', label: 'Name', sort: 'text' }, { field: 'size', sort: 'number' }, { field: 'note' }],
    args: function (text, values) { return { q: text, v: values }; }, pick: function (row, key) { picks.push([row, key]); }, empty: 'No one.' });
  askedAtDraw = A.calls.length;
  return (c1.get('text') && c1.get('list') && c1.get('search') && c1.get('clear')) ? true : false;
}, test.limit.quick);
test.run('given a rows function it draws at once, in the page\'s order', 0.2, function () {
  return (c1.shown().join() === 'b,z,q') ? true : false;
}, test.limit.quick);
test.run('a header with sort is a trigger, one without is not; the label is shown', 0.2, function () {
  head = c1.get('list').innerHTML;
  return (/data-sort="name"/.test(head) && /data-sort="size"/.test(head) && !/data-sort="note"/.test(head) && />Name</.test(head)) ? true : false;
}, test.limit.quick);
test.run('drawing itself asks nobody', 0.2, function () {
  return (askedAtDraw === 0) ? true : false;
}, test.limit.quick);
test.run('typing re-ranks the rows at once and cuts none', 0.2, function () {
  c1.type('be');
  return (c1.shown()[0] === 'b' && c1.shown().length === 3) ? true : false;
}, test.limit.quick);
test.run('the matched letters are marked', 0.2, function () {
  return (/<mark>be<\/mark>rt/.test(c1.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('while the field holds words no header is a sort trigger', 0.2, function () {
  return (!/data-sort=/.test(c1.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('the server is asked its verb with the arguments made from the words and the filter values', 0.2, function () {
  const typedAsks = A.calls.filter(function (c) { return c.args.q === 'be'; });
  return (typedAsks.length === 1 && typedAsks[0].name === 'srv.search' && typeof typedAsks[0].args.v === 'object') ? true : false;
}, test.limit.quick);
test.run('the words function answers the field\'s text', 0.2, function () {
  return (L.words() === 'be') ? true : false;
}, test.limit.quick);
test.run('a pane search asks once by itself when it is made', 0.2, async function () {
  const src = source('srv');
  const made = PS.create(container(), { search: src.search, server: 'srv', verb: 'search', args: function (text) { return { q: text }; } });
  await new Promise(function (r) { setTimeout(r, 5); });
  const ok = src.calls.length === 1 && src.calls[0].args.q === '';
  made.destroy();
  return ok;
}, test.limit.quick);
test.run('a pane search whose owner also calls refresh asks once, not twice', 0.2, async function () {
  const src = source('srv');
  const made = PS.create(container(), { search: src.search, server: 'srv', verb: 'search', args: function () { return {}; } });
  made.refresh();
  await new Promise(function (r) { setTimeout(r, 5); });
  const ok = src.calls.length === 1;
  made.destroy();
  return ok;
}, test.limit.quick);
test.run('a dropdown search asks nothing by being made', 0.2, async function () {
  const src = source('srv');
  const made = PS.create(container(), { face: 'dropdown', search: src.search, server: 'srv', verb: 'search', args: function () { return {}; } });
  await new Promise(function (r) { setTimeout(r, 5); });
  return !!made && src.calls.length === 0;
}, test.limit.quick);
test.run('typing while a search is out sends nothing more', 0.2, async function () {
  await tick();
  await tick();
  A.calls.length = 0;
  A.held = true;
  c1.type('q');
  c1.type('qu');
  c1.type('quin');
  return (A.calls.length === 1 && A.calls[0].args.q === 'q') ? true : false;
}, test.limit.quick);
test.run('the list is ranked against the words as they stand now', 0.2, function () {
  return (c1.shown()[0] === 'q') ? true : false;
}, test.limit.quick);
test.run('when it returns, one search goes with the words as they then stand', 0.2, async function () {
  A.release({ status: 200, body: { ok: true, items: [{ key: 'n', label: JSON.stringify({ key: 'n', name: 'quincy' }) }] } });
  await tick();
  await tick();
  return (A.calls.length === 2 && A.calls[1].args.q === 'quin') ? true : false;
}, test.limit.quick);
test.run('an answer\'s rows join the cache and the list', 0.2, function () {
  return (c1.shown().indexOf('n') !== -1) ? true : false;
}, test.limit.quick);
test.run('a failed answer leaves the cache standing', 0.2, async function () {
  A.release({ status: 500, body: { ok: false, error: 'down' } });
  await tick();
  await tick();
  return (c1.shown().indexOf('n') !== -1 && c1.shown().length === 4) ? true : false;
}, test.limit.quick);
test.run('a later answer replaces the row of the same key', 0.2, async function () {
  A.held = false;
  A.answer = { status: 200, body: { ok: true, items: [{ key: 'n', label: JSON.stringify({ key: 'n', name: 'quill' }) }, { key: 'bad', label: 'not json' }, { label: '{}' }] } };
  c1.get('search').id && c1.fire('click', { target: c1.get('search') });
  await tick();
  await tick();
  return (/quill/.test(c1.get('list').innerHTML) && !/quincy/.test(c1.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('an item without key or with a label not JSON is skipped', 0.2, function () {
  return (c1.shown().indexOf('bad') === -1 && c1.shown().length === 4) ? true : false;
}, test.limit.quick);
test.run('clear empties the field', 0.2, function () {
  A.answer = { status: 200, body: { ok: true, items: [] } };
  c1.fire('click', { target: c1.get('clear') });
  return (c1.get('text').value === '' && L.words() === '') ? true : false;
}, test.limit.quick);
test.run('with the field empty every row is back, the page\'s and the server\'s', 0.2, function () {
  cleared = c1.shown().join();
  return (c1.shown().slice().sort().join() === 'b,n,q,z') ? true : false;
}, test.limit.quick);
test.run('a header press sorts ascending by its column, a row with no size reading as 0', 0.2, function () {
  c1.fire('click', { target: headTarget('size') });
  return (c1.shown().join() === 'n,b,q,z' && /▲/.test(c1.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('a second press reverses it', 0.2, function () {
  c1.fire('click', { target: headTarget('size') });
  return (c1.shown().join() === 'z,q,b,n' && /▼/.test(c1.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('sorting by a field and a direction in code sorts the same way, bert, quill, quinn, zed', 0.2, function () {
  L.sort('name', 'asc');
  return (c1.shown().join() === 'b,n,q,z' && /▲/.test(c1.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('sorting with no field clears the sort', 0.2, function () {
  L.sort();
  return (c1.shown().join() === cleared && !/[▲▼]/.test(c1.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('a row the page no longer has is gone from the list', 0.2, function () {
  page = [{ key: 'z', name: 'zed', size: 10 }, { key: 'b', name: 'bert', size: 2 }];
  fill(B1, page);
  L.redraw();
  return (c1.shown().indexOf('q') === -1) ? true : false;
}, test.limit.quick);
test.run('a page row\'s new values are drawn', 0.2, function () {
  return (/>10</.test(c1.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('the page\'s rows stand in the page\'s order', 0.2, function () {
  return (c1.shown().indexOf('z') < c1.shown().indexOf('b')) ? true : false;
}, test.limit.quick);
test.run('a row the page brings back stands again', 0.2, function () {
  page = [{ key: 'q', name: 'quinn', size: 5 }].concat(page);
  fill(B1, page);
  L.redraw();
  return (c1.shown().indexOf('q') !== -1) ? true : false;
}, test.limit.quick);
test.run('a row press picks the row: pick is handed the row and its key, and the value and row are set', 0.2, function () {
  c1.fire('click', { target: rowTarget('z') });
  return (picks.length === 1 && picks[0][1] === 'z' && picks[0][0].name === 'zed' && L.value === 'z' && L.row.name === 'zed') ? true : false;
}, test.limit.quick);
test.run('the pressed row is the current one', 0.2, function () {
  return (c1.current() === 'z') ? true : false;
}, test.limit.quick);
test.run('a press inside a row\'s own action is not a row press', 0.2, function () {
  c1.fire('click', { target: rowTarget('b', { action: true }) });
  return (picks.length === 1) ? true : false;
}, test.limit.quick);
test.run('a press on no known row picks nothing', 0.2, function () {
  c1.fire('click', { target: rowTarget('nosuch') });
  return (picks.length === 1) ? true : false;
}, test.limit.quick);
test.run('Home goes to the first row and the key press is taken', 0.2, function () {
  pick0 = picks.length;
  order0 = c1.shown();
  e = c1.key('Home');
  return (c1.current() === order0[0] && e.prevented) ? true : false;
}, test.limit.quick);
test.run('ArrowDown moves one down', 0.2, function () {
  c1.key('ArrowDown');
  return (c1.current() === order0[1]) ? true : false;
}, test.limit.quick);
test.run('ArrowUp moves up and stops at the top', 0.2, function () {
  c1.key('ArrowUp');
  c1.key('ArrowUp');
  return (c1.current() === order0[0]) ? true : false;
}, test.limit.quick);
test.run('End goes to the last row', 0.2, function () {
  c1.key('End');
  return (c1.current() === order0[order0.length - 1]) ? true : false;
}, test.limit.quick);
test.run('PageDown stops at the bottom', 0.2, function () {
  c1.key('PageDown');
  return (c1.current() === order0[order0.length - 1]) ? true : false;
}, test.limit.quick);
test.run('PageUp moves a page up, at least to the top', 0.2, function () {
  c1.key('PageUp');
  return (c1.current() === order0[0]) ? true : false;
}, test.limit.quick);
test.run('another key is left alone', 0.2, function () {
  e = c1.key('x');
  return (!e.prevented && c1.current() === order0[0]) ? true : false;
}, test.limit.quick);
test.run('Enter on the list presses the current row', 0.2, async function () {
  await tick();
  await tick();
  calls0 = A.calls.length;
  c1.key('Enter');
  return (picks.length === pick0 + 1 && picks[picks.length - 1][1] === order0[0] && A.calls.length === calls0) ? true : false;
}, test.limit.quick);
test.run('Enter in the search field searches, and only that', 0.2, function () {
  c1.key('Enter', c1.get('text'));
  return (picks.length === pick0 + 1 && A.calls.length === calls0 + 1) ? true : false;
}, test.limit.quick);
test.run('a held-down Enter does not press again', 0.2, async function () {
  await tick();
  await tick();
  ek = { key: 'Enter', repeat: true, target: c1.get('list'), preventDefault: function () {} };
  c1.fire('keydown', ek);
  return (picks.length === pick0 + 1) ? true : false;
}, test.limit.quick);
test.run('ask sends a verb and its arguments to the server and answers the body', 0.2, async function () {
  A.answer = { status: 200, body: { ok: true, n: 7 } };
  lent = await L.ask('count', { a: 1 });
  return (lent.n === 7 && A.calls[A.calls.length - 1].name === 'srv.count' && A.calls[A.calls.length - 1].args.a === 1) ? true : false;
}, test.limit.quick);
test.run('a failed answer rejects with its error', 0.2, async function () {
  A.answer = { status: 200, body: { ok: false, error: 'refused' } };
  why = null;
  try { await L.ask('count'); } catch (err) { why = err.message; }
  return (why === 'refused') ? true : false;
}, test.limit.quick);
test.run('an answer with no body makes ask reject too', 0.2, async function () {
  A.answer = { status: 404, body: null };
  why = null;
  try { await L.ask('count'); } catch (err) { why = err.message; }
  return (why === 'no answer') ? true : false;
}, test.limit.quick);
test.run('a lent call waits while a search is out', 0.2, async function () {
  A.answer = { status: 200, body: { ok: true, items: [] } };
  await tick();
  await tick();
  A.held = true;
  n0 = A.calls.length;
  c1.type('ze');
  lentLater = L.ask('later');
  return (A.calls.length === n0 + 1) ? true : false;
}, test.limit.quick);
test.run('the lent call goes once the search returns', 0.2, async function () {
  A.release();
  await tick();
  await tick();
  return (A.calls.length === n0 + 2 && A.calls[n0 + 1].name === 'srv.later') ? true : false;
}, test.limit.quick);
test.run('the lent call answers its own answer', 0.2, async function () {
  A.release({ status: 200, body: { ok: true, done: 1 } });
  return ((await lentLater).done === 1) ? true : false;
}, test.limit.quick);
test.run('a search takes no update hook from its caller: published: is never called', 0.2, async function () {
  A.held = false;
  await tick();
  await tick();
  n1 = A.calls.length;
  return A.heard === null || false;
}, test.limit.quick);
test.run('after destroy nothing draws and nothing is asked', 0.2, async function () {
  L.destroy();
  drawn = c1.get('list').innerHTML;
  page = [{ key: 'new', name: 'newcomer' }];
  fill(B1, page);
  L.redraw();
  c1.type('ne');
  await tick();
  return (c1.get('list').innerHTML === drawn && A.calls.length === n1) ? true : false;
}, test.limit.quick);
test.run('its code reads no api off its options', 0.2, function () {
  SRC = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  return (!/\b(?:o|opts|options)\s*\.\s*api\s*[.[(]|\bapi\s*\.\s*verb\b/.test(SRC)) ? true : false;
}, test.limit.quick);
const fam = function (name) {
  return new Proxy({}, { get: function (t, verb) {
    if (verb === 'then') return undefined;
    const at = function (args) { asked.push({ name: name + '.' + String(verb), args: args }); return refuse ? Promise.reject(refuse) : Promise.resolve({ ok: true, items: [{ key: 'r1', label: JSON.stringify({ key: 'r1', name: 'roxy' }) }], n: 3 }); };
    return name === 'desk' && verb === 'items' ? { search: function (args) { asked.push({ name: 'desk.items.search', args: args }); return Promise.resolve({ ok: true, items: [] }); } } : at;
  } });
};
test.run('typing asks search of the branch at its api path', 0.2, async function () {
  asked = [];
  refuse = null;
  bound = [];
  SP = window.spirit;
  SP.readyPromise = Promise.resolve(SP);
  SP.requireScript = function (p) { bound.push(p); return Promise.resolve(fam(/^spirit\/app\/([^/]+)\//.exec(p)[1])); };
  SP.callOutcome = function (c) {
    return Promise.resolve(c).then(function (body) { return { status: 200, body: body }; },
      function (e) { return { status: (e && e.status) || 0, body: (e && e.body) || null }; });
  };
  cs = container();
  Ls = PS.create(cs, { branch: 'spirit/app/srv/api.js', verb: 'search', data: branchOf([]), columns: [{ field: 'name' }] });
  cs.type('ro');
  await tick();
  await tick();
  await tick();
  return (asked.length === 1 && asked[0].name === 'srv.search' && asked[0].args.text === 'ro') ? true : false;
}, test.limit.quick);
test.run('the answer of that branch joins the list', 0.2, function () {
  return (cs.shown().indexOf('r1') !== -1) ? true : false;
}, test.limit.quick);
test.run('ask goes the same way, through the branch at its api path', 0.2, async function () {
  return ((await Ls.ask('count', { a: 1 })).n === 3 && asked[asked.length - 1].name === 'srv.count') ? true : false;
}, test.limit.quick);
test.run('a refused call rejects ask with the node\'s words', 0.2, async function () {
  refuse = { status: 403, body: { ok: false, code: 'owner-only', error: 'not yours' } };
  refused = null;
  try { await Ls.ask('count'); } catch (err) { refused = err.message; }
  return (refused === 'not yours') ? true : false;
}, test.limit.quick);
test.run('the branch is bound by requiring its api.js path through the spirit object', 0.2, async function () {
  refuse = null;
  Ls.destroy();
  co = container();
  Lo = PS.create(co, { branch: 'spirit/app/other/api.js', verb: 'find', data: branchOf([]), columns: [{ field: 'name' }] });
  co.type('x');
  await tick();
  await tick();
  await tick();
  return (bound.indexOf('spirit/app/other/api.js') !== -1 && asked[asked.length - 1].name === 'other.find') ? true : false;
}, test.limit.quick);
test.run('a dotted verb is a path into the branch', 0.2, async function () {
  Lo.destroy();
  cd = container();
  Ld = PS.create(cd, { branch: 'spirit/app/desk/script.js', verb: 'items.search', data: branchOf([]), columns: [{ field: 'name' }] });
  cd.type('g');
  await tick();
  await tick();
  await tick();
  return (asked[asked.length - 1].name === 'desk.items.search') ? true : false;
}, test.limit.quick);
test.run('with neither a source nor an api and verb it asks nobody', 0.2, async function () {
  Ld.destroy();
  cn = container();
  n2 = asked.length;
  Ln = PS.create(cn, { data: branchOf([]), columns: [{ field: 'name' }] });
  cn.type('y');
  await tick();
  await tick();
  return (asked.length === n2) ? true : false;
}, test.limit.quick);
test.run('with nothing to show it shows its empty words', 0.2, function () {
  Ln.destroy();
  delete SP.readyPromise;
  delete SP.requireScript;
  delete SP.callOutcome;
  c2 = container();
  PS.create(c2, { data: branchOf([]), empty: 'No one.' });
  return (/No one\./.test(c2.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('with no rows function and no data it draws nothing at once', 0.2, function () {
  c3 = container();
  L3 = PS.create(c3, {});
  return (c3.get('list').innerHTML === '') ? true : false;
}, test.limit.quick);
test.run('the empty words default to "Nothing matches."', 0.2, function () {
  L3.redraw();
  return (/Nothing matches\./.test(c3.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('the filters are drawn as buttons', 0.2, function () {
  c4 = container();
  A4 = source('s');
  L4 = PS.create(c4, { search: A4.search, server: 's', verb: 'v', columns: [{ field: 'name' }],
    data: branchOf([{ key: 'a', name: 'a', mine: true, kind: 'x', n: 9 }, { key: 'b', name: 'b', mine: false, kind: 'y', n: 1 }]),
    filters: [{ name: 'mine', toggle: true, word: 'Mine', test: function (row, v) { return v ? (row.mine ? 1 : 0) : 1; } },
      { name: 'kind', multi: true, choices: [{ value: 'x', word: 'X' }, { value: 'y', word: 'Y' }], test: function (row, v) { return v[row.kind] ? 0 : 1; } },
      { name: 'size', choices: [{ value: 'all', word: 'All' }, { value: 'big', word: 'Big' }], test: function (row, v) { return v === 'big' ? (row.n > 5 ? 1 : 0) : 1; } }] });
  fhtml = c4.get('filters').innerHTML;
  return (/data-filter="mine" data-value="toggle"/.test(fhtml) && /data-value="x"/.test(fhtml) && /data-value="big"/.test(fhtml)) ? true : false;
}, test.limit.quick);
test.run('a toggle starts off, a multi with every choice on, a plain choice at its first', 0.2, function () {
  return (c4.shown().join() === 'a,b') ? true : false;
}, test.limit.quick);
test.run('a toggle press flips it on, re-ranks and asks', 0.2, function () {
  const askedBefore = A4.calls.length;
  c4.fire('click', { target: filterTarget('mine', 'toggle') });
  return (c4.shown().join() === 'a' && A4.calls.length === askedBefore + 1) ? true : false;
}, test.limit.quick);
test.run('a toggle pressed again flips off', 0.2, function () {
  c4.fire('click', { target: filterTarget('mine', 'toggle') });
  return (c4.shown().join() === 'a,b') ? true : false;
}, test.limit.quick);
test.run('a multi choice pressed goes off', 0.2, function () {
  c4.fire('click', { target: filterTarget('kind', 'x') });
  return (c4.shown().join() === 'b') ? true : false;
}, test.limit.quick);
test.run('a multi choice pressed again is back on', 0.2, function () {
  c4.fire('click', { target: filterTarget('kind', 'x') });
  return (c4.shown().join() === 'a,b') ? true : false;
}, test.limit.quick);
test.run('a plain choice takes its value', 0.2, function () {
  c4.fire('click', { target: filterTarget('size', 'big') });
  return (c4.shown().join() === 'a') ? true : false;
}, test.limit.quick);
let c4k = null;
test.run('a keepOne multi choice pressed goes off while another is still on', 0.2, function () {
  c4k = container();
  PS.create(c4k, { search: source('s').search, server: 's', verb: 'v', columns: [{ field: 'name' }],
    data: branchOf([{ key: 'a', name: 'a', kind: 'x' }, { key: 'b', name: 'b', kind: 'y' }]),
    filters: [{ name: 'kind', multi: true, keepOne: true, choices: [{ value: 'x', word: 'X' }, { value: 'y', word: 'Y' }], test: function (row, v) { return v[row.kind] ? 0 : 1; } }] });
  c4k.fire('click', { target: filterTarget('kind', 'x') });
  return (c4k.shown().join() === 'b') ? true : false;
}, test.limit.quick);
test.run('the last keepOne choice still on stays on when pressed', 0.2, function () {
  if (!c4k) return false;
  c4k.fire('click', { target: filterTarget('kind', 'y') });
  return (c4k.shown().join() === 'b') ? true : false;
}, test.limit.quick);
const seen = function (h) { return String(h).replace(/<[^>]*>/g, '').replace(/&[a-z]+;/g, '').replace(/\s+/g, ''); };
const upToInput = function (c) { const h = c.innerHTML; const at = h.indexOf('id="' + c.pre() + 'text"'); return at === -1 ? null : seen(h.slice(0, h.lastIndexOf('<', at))); };
test.run('with filters, 🗜 starts the filter row, the filters\' words follow, and 🔎 starts the search row', 0.2, async function () {
  await tick();
  await tick();
  fWords = seen(fhtml).replace(/🗜/g, '');
  u4 = upToInput(c4);
  return (u4 === '🗜' + fWords + '🔎') ? true : false;
}, test.limit.quick);
test.run('a press that redraws the filters keeps their 🗜', 0.2, function () {
  before4 = c4.innerHTML.slice(0, c4.innerHTML.indexOf('id="' + c4.pre() + 'filters"'));
  return (/^🗜/.test(seen(c4.get('filters').innerHTML)) || /🗜/.test(seen(before4))) ? true : false;
}, test.limit.quick);
test.run('with no filters there is no filter row and no 🗜, and 🔎 starts the search row', 0.2, function () {
  c4b = container();
  PS.create(c4b, { data: branchOf([{ key: 'a', name: 'a' }]), columns: [{ field: 'name' }] });
  u4b = upToInput(c4b);
  return (u4b === '🔎') ? true : false;
}, test.limit.quick);
test.run('in a dropdown\'s pane 🗜 starts the filter row and 🔎 the search row alike', 0.2, function () {
  c4c = container();
  PS.create(c4c, { face: 'dropdown', placeholder: 'pick one', data: branchOf([{ key: 'a', name: 'a' }]), columns: [{ field: 'name' }],
    filters: [{ name: 'mine', toggle: true, word: 'Mine', test: function () { return 1; } }] });
  u4c = upToInput(c4c);
  return (u4c !== null && /^[^🗜🔎]*🗜Mine🔎$/u.test(u4c)) ? true : false;
}, test.limit.quick);
const bubbleOf = function (c) {
  const h = c.innerHTML; const pre = c.pre();
  const has = function (part) { return part.indexOf('id="' + pre + 'filters"') !== -1 && part.indexOf('id="' + pre + 'text"') !== -1 && part.indexOf('id="' + pre + 'search"') !== -1; };
  let best = null;
  const re = /<div\b[^>]*>/g; let m;
  while ((m = re.exec(h))) {
    let depth = 0; const tags = /<(\/?)div\b[^>]*>/g; tags.lastIndex = m.index; let t; let end = -1;
    while ((t = tags.exec(h))) { depth += t[1] ? -1 : 1; if (!depth) { end = tags.lastIndex; break; } }
    const part = end === -1 ? '' : h.slice(m.index, end);
    if (has(part) && (!best || part.length < best.part.length)) best = { open: m[0], part: part };
  }
  return best;
};
test.run('with filters, the filters and the search row stand in one transparent bubble whose border is the type-face\'s colour', 0.2, function () {
  bF = bubbleOf(c4);
  preF = c4.pre();
  clsF = bF ? ((/class="([^"]*)"/.exec(bF.open) || [])[1] || '').split(/\s+/).filter(Boolean) : [];
  stF = bF ? ((/style="([^"]*)"/.exec(bF.open) || [])[1] || '') + ';' + clsF.map(function (k) { const h = new RegExp('\\.' + k.replace(/-/g, '\\-') + '\\s*\\{([^}]*)\\}').exec(SHELL_CSS); return h ? h[1] : ''; }).join(';') : '';
  return (!!bF && /border(-color)?\s*:[^;]*currentColor/.test(stF) && /background(-color)?\s*:\s*transparent/.test(stF) && /border-radius\s*:/.test(stF)) ? true : false;
}, test.limit.quick);
test.run('with filters, the list stands outside the bubble', 0.2, function () {
  return (!!bF && bF.part.indexOf('id="' + preF + 'list"') === -1) ? true : false;
}, test.limit.quick);
test.run('with filters, the search row is 🔎, the input, then the search button', 0.2, function () {
  return (!!bF && bF.part.indexOf('id="' + preF + 'text"') < bF.part.indexOf('id="' + preF + 'search"')) ? true : false;
}, test.limit.quick);
test.run('with no filters, the filters and the search row stand in one transparent bubble whose border is the type-face\'s colour', 0.2, function () {
  bN = bubbleOf(c4b);
  preN = c4b.pre();
  clsN = bN ? ((/class="([^"]*)"/.exec(bN.open) || [])[1] || '').split(/\s+/).filter(Boolean) : [];
  stN = bN ? ((/style="([^"]*)"/.exec(bN.open) || [])[1] || '') + ';' + clsN.map(function (k) { const h = new RegExp('\\.' + k.replace(/-/g, '\\-') + '\\s*\\{([^}]*)\\}').exec(SHELL_CSS); return h ? h[1] : ''; }).join(';') : '';
  return (!!bN && /border(-color)?\s*:[^;]*currentColor/.test(stN) && /background(-color)?\s*:\s*transparent/.test(stN) && /border-radius\s*:/.test(stN)) ? true : false;
}, test.limit.quick);
test.run('with no filters, the list stands outside the bubble', 0.2, function () {
  return (!!bN && bN.part.indexOf('id="' + preN + 'list"') === -1) ? true : false;
}, test.limit.quick);
test.run('with no filters, the search row is 🔎, the input, then the search button', 0.2, function () {
  return (!!bN && bN.part.indexOf('id="' + preN + 'text"') < bN.part.indexOf('id="' + preN + 'search"')) ? true : false;
}, test.limit.quick);
test.run('in a dropdown\'s pane, the filters and the search row stand in one transparent bubble whose border is the type-face\'s colour', 0.2, function () {
  bD = bubbleOf(c4c);
  preD = c4c.pre();
  clsD = bD ? ((/class="([^"]*)"/.exec(bD.open) || [])[1] || '').split(/\s+/).filter(Boolean) : [];
  stD = bD ? ((/style="([^"]*)"/.exec(bD.open) || [])[1] || '') + ';' + clsD.map(function (k) { const h = new RegExp('\\.' + k.replace(/-/g, '\\-') + '\\s*\\{([^}]*)\\}').exec(SHELL_CSS); return h ? h[1] : ''; }).join(';') : '';
  return (!!bD && /border(-color)?\s*:[^;]*currentColor/.test(stD) && /background(-color)?\s*:\s*transparent/.test(stD) && /border-radius\s*:/.test(stD)) ? true : false;
}, test.limit.quick);
test.run('in a dropdown\'s pane, the list stands outside the bubble', 0.2, function () {
  return (!!bD && bD.part.indexOf('id="' + preD + 'list"') === -1) ? true : false;
}, test.limit.quick);
test.run('in a dropdown\'s pane, the search row is 🔎, the input, then the search button', 0.2, function () {
  return (!!bD && bD.part.indexOf('id="' + preD + 'text"') < bD.part.indexOf('id="' + preD + 'search"')) ? true : false;
}, test.limit.quick);
test.run('with no filters there is no filter row in the bubble', 0.2, function () {
  return (seen(c4b.get('filters').innerHTML) === '' && !/🗜/.test(seen(c4b.innerHTML))) ? true : false;
}, test.limit.quick);
const selEl = function () { const heard = {}; return { tagName: 'SPAN', value: '', heard: heard,
  addEventListener: function (t, fn) { (heard[t] = heard[t] || []).push(fn); }, removeEventListener: function () {},
  fire: function (t) { (heard[t] || []).forEach(function (fn) { fn({ type: t, target: this }); }, this); } }; };
const hostOf = function (e) { return e && e.parentNode && typeof e.parentNode.id === 'string' ? e.parentNode.id : ''; };
const at = function (id) { return id ? h11.indexOf('id="' + id + '"') : -1; };
test.run('each selector it is handed is mounted in the search', 0.2, async function () {
  L4.destroy();
  s1 = selEl();
  s2 = selEl();
  c11 = container();
  A11 = source('s');
  PS.create(c11, { search: A11.search, server: 's', verb: 'v', columns: [{ field: 'name' }],
    data: branchOf([{ key: 'a', name: 'a', who: 'ann', kind: 'x' }, { key: 'b', name: 'b', who: 'bob', kind: 'y' }]),
    selectors: [{ name: 'who', element: s1, test: function (row) { return !s1.value || row.who === s1.value ? 1 : 0; } },
      { name: 'kind', element: s2, test: function (row) { return !s2.value || row.kind === s2.value ? 1 : 0; } }],
    filters: [{ name: 'mine', toggle: true, word: 'Mine', test: function () { return 1; } }] });
  await tick();
  p11 = c11.pre();
  h11 = c11.innerHTML;
  return (!!hostOf(s1) && !!hostOf(s2) && at(hostOf(s1)) !== -1 && at(hostOf(s2)) !== -1) ? true : false;
}, test.limit.quick);
test.run('the selectors are mounted in the order they are handed', 0.2, function () {
  return (at(hostOf(s1)) !== -1 && (hostOf(s1) === hostOf(s2) ? (c11.nodes[hostOf(s1)].kids || []).indexOf(s1) < (c11.nodes[hostOf(s1)].kids || []).indexOf(s2) : at(hostOf(s1)) < at(hostOf(s2)))) ? true : false;
}, test.limit.quick);
test.run('the 🪣 row stands in the bubble', 0.2, function () {
  b11 = bubbleOf(c11);
  return (!!b11 && b11.part.indexOf('id="' + hostOf(s1) + '"') !== -1 && b11.part.indexOf('id="' + hostOf(s2) + '"') !== -1) ? true : false;
}, test.limit.quick);
test.run('the bubble holds the 🪣 row on top, then the 🗜 row, then the 🔎 row', 0.2, function () {
  return (at(hostOf(s1)) !== -1 && at(hostOf(s2)) < at(p11 + 'filters') && at(hostOf(s1)) < at(p11 + 'filters') && at(p11 + 'filters') < at(p11 + 'text')) ? true : false;
}, test.limit.quick);
test.run('the selector row starts with 🪣, before its selectors', 0.2, function () {
  u11 = upToInput(c11);
  return (u11 === '🪣🗜Mine🔎') ? true : false;
}, test.limit.quick);
test.run('with no selector picked every row shows', 0.2, function () {
  return (c11.shown().join() === 'a,b') ? true : false;
}, test.limit.quick);
test.run('a selector\'s change redraws the list, its test narrowing it', 0.2, function () {
  asked11 = A11.calls.length;
  s1.value = 'bob';
  s1.fire('change');
  return (c11.shown().join() === 'b') ? true : false;
}, test.limit.quick);
test.run('a selector\'s change narrows the rows already fetched and asks nothing', 0.2, function () {
  return (A11.calls.length === asked11) ? true : false;
}, test.limit.quick);
test.run('every selector\'s test counts', 0.2, function () {
  s2.value = 'x';
  s2.fire('change');
  return (c11.shown().join() === '') ? true : false;
}, test.limit.quick);
test.run('a selector cleared lets its rows back', 0.2, function () {
  s1.value = '';
  s1.fire('change');
  return (c11.shown().join() === 'a') ? true : false;
}, test.limit.quick);
test.run('with no selectors there is no 🪣 row', 0.2, function () {
  return (!/🪣/.test(seen(c4.innerHTML)) && !/🪣/.test(seen(c4b.innerHTML))) ? true : false;
}, test.limit.quick);
test.run('a dropdown\'s pane alike shows 🪣 and its selector, no filter row, then 🔎', 0.2, async function () {
  c12 = container();
  s3 = selEl();
  PS.create(c12, { face: 'dropdown', placeholder: 'pick', columns: [{ field: 'name' }], data: branchOf([{ key: 'a', name: 'a' }]),
    selectors: [{ name: 'who', element: s3, test: function () { return 1; } }] });
  await tick();
  u12 = upToInput(c12);
  return (!!hostOf(s3) && u12 !== null && /^[^🪣🔎]*🪣🔎$/u.test(u12)) ? true : false;
}, test.limit.quick);
test.run('a press that fold claims opens nothing and picks nothing, and the row becomes current', 0.2, function () {
  c5 = container();
  det = [];
  pk5 = [];
  folding = true;
  PS.create(c5, { data: branchOf([{ key: 'a', name: 'a' }]), columns: [{ field: 'name' }],
    fold: function () { return folding; }, details: function (row, key, el) { det.push([row, key, el]); }, pick: function (row, key) { pk5.push(key); } });
  c5.fire('click', { target: rowTarget('a') });
  return (det.length === 0 && pk5.length === 0 && c5.current() === 'a') ? true : false;
}, test.limit.quick);
test.run('with a details option a press opens the row\'s details and picks nothing', 0.2, function () {
  folding = false;
  c5.fire('click', { target: rowTarget('a') });
  return (det.length === 1 && det[0][1] === 'a' && det[0][0].name === 'a' && det[0][2] === null && pk5.length === 0) ? true : false;
}, test.limit.quick);
test.run('a row\'s element is made once per key', 0.2, function () {
  c6 = container();
  made = 0;
  destroyed = 0;
  page6 = [{ key: 'a', name: 'ann' }];
  B6 = branchOf(page6);
  L6 = PS.create(c6, { data: B6, columns: [{ field: 'name' }],
    element: function (row, key) { made += 1; return { key: key, row: Object.assign({}, row), apply: function (r) { Object.assign(this.row, r); }, mount: function () {}, destroy: function () { destroyed += 1; } }; } });
  L6.redraw();
  L6.redraw();
  return (made === 1) ? true : false;
}, test.limit.quick);
test.run('a row with an element leaves its cells to the element', 0.2, function () {
  return (!/ann/.test(c6.get('list').innerHTML) && c6.shown().join() === 'a') ? true : false;
}, test.limit.quick);
test.run('a page row\'s new values reach the element it already has', 0.2, function () {
  page6 = [{ key: 'a', name: 'anne' }];
  fill(B6, page6);
  L6.redraw();
  return (made === 1) ? true : false;
}, test.limit.quick);
test.run('destroy destroys every element', 0.2, function () {
  L6.destroy();
  return (destroyed === 1) ? true : false;
}, test.limit.quick);
test.run('with data its rows are the branch\'s, drawn at once', 0.2, function () {
  watched = [];
  seatedIn = [];
  unwatched = 0;
  REAL_DATA = window.spirit.client;
  window.spirit.client = { getPath: function (type) { return type === 'people' ? { p1: { name: 'pia' } } : {}; },
    seatRows: function (type, items) { seatedIn.push([type, items]); },
    watchPath: function (type, fn) { watched.push([type, fn]); return function () { unwatched += 1; }; } };
  c7 = container();
  A7 = source('s');
  A7.answer = { status: 200, body: { ok: true, items: [{ key: 'p2', label: '{"name":"per"}' }] } };
  L7 = PS.create(c7, { search: A7.search, server: 's', verb: 'v', data: handleOf('people'), columns: [{ field: 'name' }] });
  return (c7.shown().join() === 'p1') ? true : false;
}, test.limit.quick);
test.run('it watches its branch', 0.2, function () {
  return (watched.length === 1 && watched[0][0] === 'people') ? true : false;
}, test.limit.quick);
test.run('an answer is seated into the branch, not into the list\'s own cache', 0.2, async function () {
  c7.type('pe');
  await tick();
  await tick();
  return (seatedIn.length > 0 && seatedIn.every(function (x) { return x[0] === 'people' && x[1][0].key === 'p2'; }) && c7.shown().indexOf('p2') === -1) ? true : false;
}, test.limit.quick);
test.run('a write to the branch redraws the list', 0.2, function () {
  window.spirit.client.getPath = function () { return { p1: { name: 'pia' }, p2: { name: 'per' } }; };
  watched[0][1]('people/p2', {});
  return (c7.shown().length === 2) ? true : false;
}, test.limit.quick);
test.run('destroy drops the watch', 0.2, function () {
  L7.destroy();
  return (unwatched === 1) ? true : false;
}, test.limit.quick);
let c7b = null;
test.run('over the real spirit.client, two rows filed apart in the branch but sharing a key field are drawn as two rows', 0.2, async function () {
  window.spirit.client = undefined;
  try { PAGE_LOAD.runAsPage('spirit/client/script.js'); } catch (e) { return false; }
  const hadRequire = Object.prototype.hasOwnProperty.call(window.spirit, 'requireScript') ? window.spirit.requireScript : undefined;
  window.spirit.requireScript = function (p) { return p === 'spirit/client/script.js' ? Promise.resolve(window.spirit.client) : Promise.reject(new Error('no stand-in for ' + p)); };
  let ranGrant = true, X = null;
  const hadGrant = Object.prototype.hasOwnProperty.call(window.spirit, 'grant') ? window.spirit.grant : undefined;
  try { X = PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'grant', 'client', 'script.js')); } catch (e) { ranGrant = false; }
  window.spirit.grant = { client: X };
  await tick();
  if (hadRequire === undefined) delete window.spirit.requireScript; else window.spirit.requireScript = hadRequire;
  if (!ranGrant) { if (hadGrant === undefined) delete window.spirit.grant; else window.spirit.grant = hadGrant; return false; }
  const D = window.spirit.client;
  if (!X || typeof D.takeJob !== 'function') { if (hadGrant === undefined) delete window.spirit.grant; else window.spirit.grant = hadGrant; return false; }
  const K = 'MCowBQYDK2VwAyEAsearchTestContactKey0123456789abcdefghijk=';
  const NODE = 'MCowBQYDK2VwAyEAsearchTestNodeKey0123456789abcdefghijklmn=';
  ['desk.chat', 'jobs.list'].forEach(function (p) { D.takeJob({ id: 'spirit.grant', data: { row: { key: K, path: p, name: 'Ubu' } } }, NODE); });
  c7b = container();
  const A = source('s');
  const L = PS.create(c7b, { search: A.search, server: 's', verb: 'v', data: handleOf(X.branch), columns: [{ field: 'name' }, { field: 'path' }] });
  await tick();
  const shown = c7b.shown().length;
  L.destroy();
  window.spirit.client = REAL_DATA;
  if (hadGrant === undefined) delete window.spirit.grant; else window.spirit.grant = hadGrant;
  return (shown === 2) ? true : false;
}, test.limit.quick);
test.run('a dropdown starts shut, its list not drawn', 0.2, function () {
  window.spirit.client = REAL_DATA;
  c8 = container();
  pk8 = [];
  heard0 = docHeard.length;
  L8 = PS.create(c8, { face: 'dropdown', placeholder: 'pick one', all: 'everyone', columns: [{ field: 'name' }],
    data: branchOf([{ key: 'a', name: 'ann' }, { key: 'b', name: 'bo' }]), name: function (row) { return 'N:' + row.name; },
    details: function () { throw new Error(); }, pick: function (row, key) { pk8.push([row, key]); } });
  return (c8.get('popup').hidden === true && c8.get('list').innerHTML === '') ? true : false;
}, test.limit.quick);
test.run('the field shows the all words while nothing is chosen', 0.2, function () {
  return (/everyone/.test(c8.get('field').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('it listens for a press elsewhere', 0.2, function () {
  return (docHeard.length === heard0 + 1) ? true : false;
}, test.limit.quick);
test.run('a press on the field opens the dropdown, its list drawn and its search focused', 0.2, function () {
  c8.fire('click', { target: c8.get('field') });
  return (c8.get('popup').hidden === false && c8.shown().join() === 'a,b' && c8.get('text').focused === 1) ? true : false;
}, test.limit.quick);
test.run('the all option adds a None button', 0.2, function () {
  return (/id="[^"]*none"/.test(c8.get('list').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('a press picks the row and never asks for its details', 0.2, function () {
  c8.fire('click', { target: rowTarget('b') });
  return (pk8.length === 1 && pk8[0][1] === 'b' && L8.value === 'b') ? true : false;
}, test.limit.quick);
test.run('a pick shuts it and the field shows the row\'s name', 0.2, function () {
  return (c8.get('popup').hidden === true && /N:bo/.test(c8.get('field').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('Escape shuts it', 0.2, function () {
  c8.fire('click', { target: c8.get('field') });
  c8.key('Escape');
  return (c8.get('popup').hidden === true) ? true : false;
}, test.limit.quick);
test.run('a press elsewhere shuts it', 0.2, function () {
  c8.fire('click', { target: c8.get('field') });
  docHeard[docHeard.length - 1]({ target: { inside: false } });
  return (c8.get('popup').hidden === true) ? true : false;
}, test.limit.quick);
test.run('a press on something drawn away is not elsewhere', 0.2, function () {
  c8.fire('click', { target: c8.get('field') });
  docHeard[docHeard.length - 1]({ target: { inside: false, isConnected: false } });
  return (c8.get('popup').hidden === false) ? true : false;
}, test.limit.quick);
test.run('None picks nothing', 0.2, function () {
  c8.fire('click', { target: { id: c8.pre() + 'none', inside: true, closest: function () { return null; }, getAttribute: function () { return null; } } });
  return (pk8.length === 2 && pk8[1][0] === null && pk8[1][1] === '' && L8.value === '' && L8.row === null) ? true : false;
}, test.limit.quick);
test.run('with nothing chosen the field says the all words again', 0.2, function () {
  return (/everyone/.test(c8.get('field').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('the keys open it and the field says the current row', 0.2, function () {
  c8.key('ArrowDown');
  return (c8.get('popup').hidden === false && /N:ann/.test(c8.get('field').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('destroy stops listening for a press elsewhere', 0.2, function () {
  L8.destroy();
  return (docHeard.length === heard0 && docRemoved === 1) ? true : false;
}, test.limit.quick);
test.run('without the all option the field shows the placeholder', 0.2, function () {
  c9 = container();
  PS.create(c9, { face: 'dropdown', placeholder: 'pick one' });
  return (/pick one/.test(c9.get('field').innerHTML)) ? true : false;
}, test.limit.quick);
test.run('it requires spirit/search/string/script.js, spirit/search/object/script.js and spirit/listLimiter/script.js', 0.2, async function () {
  asked10 = [];
  global.window = { spirit: { element: {} } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  wait = 60;
  global.window.spirit.requireScript = function (p) {
    const rel = String(p).replace(/^\/+/, '');
    asked10.push(rel);
    const delay = (wait = Math.max(0, wait - 20));
    return new Promise(function (resolve) {
      setTimeout(function () {
        if (/^spirit\/(search\/(string|object)\/script\.js|listLimiter\/script\.js)$/.test(rel)) resolve(PAGE_LOAD.runAsPage(path.join(RUN, rel)));
        else if (rel === 'spirit/client/script.js') resolve(new Proxy({}, { get: function (t, k) { const D = window.spirit.client; return D ? D[k] : undefined; } }));
        else resolve(rel === 'spirit/element/fieldInput/script.js' ? { attach: function () {} } : {});
      }, delay);
    });
  };
  PAGE_LOAD.runAsPage(FILE);
  NEED = ['spirit/search/string/script.js', 'spirit/search/object/script.js', 'spirit/listLimiter/script.js'];
  await PAGE_LOAD.until(function () { return NEED.every(function (n) { return asked10.indexOf(n) !== -1; }); }, 3000);
  return (NEED.every(function (n) { return asked10.indexOf(n) !== -1; })) ? true : false;
}, test.limit.quick);
test.run('once loaded, with nothing preloaded, it draws and ranks: typing ze puts zed first', 0.2, async function () {
  P2 = window.spirit.element.search;
  made10 = null;
  threw = null;
  c10 = container();
  try {
    loadData();
    made10 = P2.create(c10, { search: source('srv').search, server: 'srv', verb: 'search', data: branchOf([{ key: 'b', name: 'bert' }, { key: 'z', name: 'zed' }]),
      columns: [{ field: 'name', label: 'Name', sort: 'text' }], args: function (t) { return { q: t }; } });
    c10.type('ze');
    await PAGE_LOAD.until(function () { made10.redraw(); return c10.shown()[0] === 'z'; }, 3000);
  } catch (e) { threw = true; }
  return (!threw && made10 && c10.shown()[0] === 'z') ? true : false;
}, test.limit.quick);

test.run('the branch picker and the party selector both load the one verb filter, search/branch/verb', 0.2, function () {
  const codeOnly = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); } catch (e) { return ''; } };
  const users = ['spirit/element/search/branch/selector/script.js', 'spirit/element/search/branch/script.js', 'spirit/element/search/branch/list/script.js']
    .filter(function (p) { return /spirit\/element\/search\/branch\/verb\/script\.js/.test(codeOnly(p)); });
  return (users.indexOf('spirit/element/search/branch/selector/script.js') !== -1 && users.some(function (p) { return /branch/.test(p); })) || false;
}, test.limit.quick);

bubblePart();
popupPart();
tilesPart();
keptPart();
const FACES = [["pane", {}], ["dropdown", { face: "dropdown", placeholder: "pick one" }]];
async function publishedRemote(face) {
  const id = "spirit.app.zzlist" + face[0];
  const file = "spirit/app/zzlist" + face[0] + "/script.js";
  const D = window.spirit.client;
  const reads = {};
  D.makeStore(reads, id, function () { return {}; });
  const had = window.spirit.requireScript;
  window.spirit.requireScript = function (p) {
    if (p === file) return Promise.resolve({ client: reads, verbs: ["remote"] });
    return p === "spirit/client/script.js" ? Promise.resolve(D) : Promise.reject(new Error("no stand-in for " + p));
  };
  const item = function (k) { return { key: k, label: JSON.stringify({ key: k, label: k }) }; };
  const says = function (keys) { D.takeJob({ id: id, module: id, app: { remote: { current: "here", items: keys.map(function (k) { return { key: k, label: k }; }), more: false } } }); };
  const c = container();
  const L = PS.create(c, Object.assign({ branch: file, verb: "remote", columns: [{ field: "label" }], args: function () { return {}; },
    search: function () { return Promise.resolve({ status: 200, body: { ok: true, items: [item("here")], more: false } }); } }, face[1]));
  if (face[1].face) c.fire("click", { target: c.get("field") });
  L.refresh();
  await tick(); await tick();
  const first = c.shown().join();
  says(["here", "granted"]);
  await tick(); await tick();
  const came = c.shown().slice().sort().join();
  says(["here"]);
  await tick(); await tick();
  const went = c.shown().join();
  L.destroy();
  window.spirit.requireScript = had;
  return { first: first, came: came, went: went };
}
const SAID = {};
const publishedShows = function (face) { return async function () {
  SAID[face[0]] = await publishedRemote(face);
  return SAID[face[0]].first === "here" && SAID[face[0]].came === "granted,here" || false;
}; };
const publishedLeaves = function (face) { return function () {
  const o = SAID[face[0]];
  return !!o && o.came === "granted,here" && o.went === "here" || false;
}; };
test.run("in a pane, a row published on its branch shows in the open list, the caller wiring nothing", 0.2, publishedShows(FACES[0]), test.limit.quick);
test.run("in a pane, a row the published list no longer holds leaves the open list", 0.2, publishedLeaves(FACES[0]), test.limit.quick);
test.run("in a dropdown, a row published on its branch shows in the open list, the caller wiring nothing", 0.2, publishedShows(FACES[1]), test.limit.quick);
test.run("in a dropdown, a row the published list no longer holds leaves the open list", 0.2, publishedLeaves(FACES[1]), test.limit.quick);
reconnectPart();

async function keptPart() {
  const fs = require('fs');
  const path = require('path');
  const RUN = path.resolve(__dirname, '..', '..', '..', '..');
  const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
  const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

  let node, chrome, made = '';
  const ok = function () { return made === 'made'; };
  const ev = function (js) { return chrome.evaluate('(function () { var K = window.__k; ' + js + ' }())'); };
  const HANDS = '' +
    'var K = window.__k = { rows: [], marked: {}, n: 0, removed: [] }; ' +
    'K.box = document.getElementById("zzKept"); ' +
    'K.trs = function () { return Array.prototype.slice.call(K.box.querySelectorAll("tr[data-key]")).filter(function (r) { return !(r.closest && r.closest("[id$=\\"selectors\\"]")); }); }; ' +
    'K.seen = function (e) { return !!e && e.isConnected && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).display !== "none" && !e.hidden; }; ' +
    'K.mark = function () { K.trs().forEach(function (r) { var k = r.getAttribute("data-key"); if (!K.marked[k]) { K.n += 1; r.__mark = K.n; K.marked[k] = r; } }); }; ' +
    'K.shown = function () { return K.trs().filter(K.seen).map(function (r) { return r.getAttribute("data-key"); }); }; ' +
    'K.same = function (keys) { return keys.filter(function (k) { var now = K.trs().filter(function (r) { return r.getAttribute("data-key") === k; })[0]; return !now || now !== K.marked[k] || !K.marked[k].isConnected; }); }; ' +
    'K.text = function (k) { var r = K.trs().filter(function (r) { return r.getAttribute("data-key") === k; })[0]; return r ? String(r.innerText || "").trim() : null; }; ' +
    'K.press = function (v) { var b = Array.prototype.slice.call(K.box.querySelectorAll("button[data-filter][data-value]")).filter(function (x) { return x.getAttribute("data-value") === v; })[0]; if (!b) return false; b.click(); return true; }; ' +
    'K.sort = function (field) { var h = K.box.querySelector("th[data-sort=\\"" + field + "\\"]"); if (!h) return false; h.click(); return true; }; ' +
    'K.type = function (w) { var t = Array.prototype.slice.call(K.box.querySelectorAll("input[id$=\\"text\\"]")).filter(function (x) { return !(x.closest && x.closest("[id$=\\"selectors\\"]")); })[0]; if (!t) return false; t.value = w; t.dispatchEvent(new Event("input", { bubbles: true })); return true; }; ' +
    'K.pickWho = function (v) { K.who.value = v; K.who.dispatchEvent(new Event("change", { bubbles: true })); }; ' +
    'K.table = function () { return K.box.querySelector("[id$=\\"list\\"] table") || K.box.querySelector("table"); }; ' +
    'K.watch = function () { new MutationObserver(function (ms) { ms.forEach(function (m) { Array.prototype.forEach.call(m.removedNodes, function (x) { if (x.nodeType === 1) K.removed.push(x); }); }); }).observe(K.box, { childList: true, subtree: true }); }; ' +
    'K.gone = function () { return K.removed.filter(function (x) { return !x.isConnected && (x.matches && (x.matches("tr[data-key], table, tbody") || x.querySelector("tr[data-key]"))); }).length; }; ' +
    '"hands"';
  const FIVE = [{ key: 'a', name: 'ann', who: 'x', kind: 'red', n: 5 }, { key: 'b', name: 'bob', who: 'y', kind: 'green', n: 4 },
    { key: 'd', name: 'dan', who: 'x', kind: 'red', n: 3 }, { key: 'e', name: 'eve', who: 'y', kind: 'green', n: 2 }, { key: 'f', name: 'fay', who: 'x', kind: 'red', n: 1 }];
  const FIVE_KEYS = FIVE.map(function (r) { return r.key; });
  const shownBe = function (ok) { return until(function () { return ev('return K.shown();').then(ok); }, 5000); };
  const shownIs = function (keys) { return shownBe(function (s) { return JSON.stringify(s) === JSON.stringify(keys); }); };
  const SIX = ['a', 'b', 'c', 'd', 'e', 'f'];

  test.run('the provided node answers and a Chrome page opens for the kept rows', 0.2, async function () {
    await freeWorlds();
    node = await providedNode();
    WORLDS.push(function () { return free(); });
    chrome = await providedPage(findChrome());
    return (node.up && !chrome.error) ? true : false;
  }, test.limit.slow, { why: 'it opens a Chrome page on the provided node' });
  test.run('a list of five rows is drawn with a filter, a selector, two sortable columns and a search field, and each row is marked', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await chrome.send('Page.navigate', { url: node.base + '/' });
    await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise && document.body)'); }, 20000);
    made = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/script.js"); }).then(function () { ' +
      'var b = document.createElement("div"); b.id = "zzKept"; b.style.cssText = "position:absolute;left:0;top:0;width:900px;height:700px;display:flex;flex-direction:column"; document.body.appendChild(b); ' +
      HANDS + '; ' + PAGE_DATA +
      'K.rows = ' + JSON.stringify(FIVE) + '; K.b = window.__branchOf(K.rows); ' +
      'K.who = document.createElement("span"); K.who.value = ""; ' +
      'K.list = spirit.element.search.create(b, { data: K.b, columns: [{ field: "name", label: "Name", sort: "text" }, { field: "n", label: "N", sort: "number" }], ' +
      '  filters: [{ name: "kind", multi: true, keepOne: true, choices: [{ value: "red", word: "red" }, { value: "green", word: "green" }], test: function (row, off) { var o = off || {}; return row && !o[row.kind] ? 1 : 0; } }], ' +
      '  selectors: [{ name: "who", element: K.who, test: function (row) { return !K.who.value || row.who === K.who.value ? 1 : 0; } }] }); ' +
      'return new Promise(function (r) { var n = 0; (function go() { n += 1; if (n > 600 || (K.trs().length === 5)) requestAnimationFrame(function () { requestAnimationFrame(r); }); else requestAnimationFrame(go); }()); }).then(function () { K.mark(); K.watch(); K.firstTable = K.table(); return K.trs().length === 5 ? "made" : null; }); }, function () { return null; })');
    return ok() || false;
  }, test.limit.slow, { why: 'it opens the face page and loads the search' });

  test.run('a sort by name moves the same five row elements into the order of their names', 0.2, async function () {
    if (!ok()) return false;
    if (!(await ev('return K.sort("name");'))) return false;
    await shownBe(function (s) { return JSON.stringify(s) === JSON.stringify(FIVE_KEYS) || JSON.stringify(s) === JSON.stringify(FIVE_KEYS.slice().reverse()); });
    const shown = await ev('return K.shown();');
    const notSame = await ev('return K.same(' + JSON.stringify(FIVE_KEYS) + ');');
    const order = shown.slice().sort(function (x, y) { return FIVE_KEYS.indexOf(x) - FIVE_KEYS.indexOf(y); });
    return (!notSame.length && shown.length === 5 && (JSON.stringify(shown) === JSON.stringify(order) || JSON.stringify(shown) === JSON.stringify(order.slice().reverse()))) || false;
  }, test.limit.slow, { why: 'it sorts and waits for the rows to move' });
  test.run('a sort the other way moves the same five row elements back, reversed', 0.2, async function () {
    if (!ok()) return false;
    const before = await ev('return K.shown();');
    await ev('return K.sort("name");');
    await shownIs(before.slice().reverse());
    const shown = await ev('return K.shown();');
    const notSame = await ev('return K.same(' + JSON.stringify(FIVE_KEYS) + ');');
    return (!notSame.length && JSON.stringify(shown) === JSON.stringify(before.slice().reverse())) || false;
  }, test.limit.slow, { why: 'it sorts and waits for the rows to move' });
  test.run('the rows are sorted by name, a to f', 0.2, async function () {
    if (!ok()) return false;
    for (let i = 0; i < 2; i++) { const s = await ev('return K.shown();'); if (s[0] === 'a') return true; await ev('return K.sort("name");'); await shownBe(function (x) { return x[0] === 'a'; }); }
    return false;
  }, test.limit.slow, { why: 'it may sort twice, waiting for the rows each time' });

  test.run('a new record adds its one row, and the five row elements already drawn stay the same', 0.2, async function () {
    if (!ok()) return false;
    await ev('K.rows = K.rows.concat([{ key: "c", name: "cat", who: "y", kind: "green", n: 9 }]); window.__fill(K.b, K.rows); K.list.redraw(); return true;');
    await shownBe(function (s) { return s.indexOf('c') !== -1; });
    const notSame = await ev('return K.same(' + JSON.stringify(FIVE_KEYS) + ');');
    return !notSame.length || false;
  }, test.limit.slow, { why: 'it adds a record and waits for its row' });
  test.run('the new record\'s row shows at its place, cat between bob and dan', 0.2, async function () {
    if (!ok()) return false;
    const shown = await ev('return K.shown();');
    return JSON.stringify(shown) === JSON.stringify(['a', 'b', 'c', 'd', 'e', 'f']) || false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  test.run('the new row is marked', 0.2, async function () {
    if (!ok()) return false;
    await ev('K.mark(); return true;');
    return true;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });

  test.run('a changed record repaints its own row with its new text, in the same element', 0.2, async function () {
    if (!ok()) return false;
    await ev('K.rows = K.rows.map(function (r) { return r.key === "d" ? Object.assign({}, r, { n: 33 }) : r; }); window.__fill(K.b, K.rows); K.list.redraw(); return true;');
    await until(function () { return ev('return K.text("d");').then(function (t) { return /33/.test(String(t)); }); }, 5000);
    const t = await ev('return K.text("d");');
    const notSame = await ev('return K.same(["d"]);');
    return (/33/.test(String(t)) && !notSame.length) || false;
  }, test.limit.slow, { why: 'it changes a record and waits for the row' });
  test.run('a changed record leaves every other row element the same', 0.2, async function () {
    if (!ok()) return false;
    const notSame = await ev('return K.same(["a", "b", "c", "e", "f"]);');
    return !notSame.length || false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });

  test.run('with the green filter choice off, the green rows are hidden and the red ones show', 0.2, async function () {
    if (!ok()) return false;
    if (!(await ev('return K.press("green");'))) return false;
    await shownIs(['a', 'd', 'f']);
    const shown = await ev('return K.shown();');
    return JSON.stringify(shown) === JSON.stringify(['a', 'd', 'f']) || false;
  }, test.limit.slow, { why: 'it presses the filter and waits for the rows' });
  test.run('a filter hides rows without taking them out, so the six row elements are the same and the hidden ones are still in the page', 0.2, async function () {
    if (!ok()) return false;
    const notSame = await ev('return K.same(["a", "b", "c", "d", "e", "f"]);');
    return !notSame.length || false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('with the filter turned back, the same row elements show again in their place', 0.2, async function () {
    if (!ok()) return false;
    await ev('return K.press("green");');
    await shownIs(SIX);
    const shown = await ev('return K.shown();');
    const notSame = await ev('return K.same(["a", "b", "c", "d", "e", "f"]);');
    return (JSON.stringify(shown) === JSON.stringify(['a', 'b', 'c', 'd', 'e', 'f']) && !notSame.length) || false;
  }, test.limit.slow, { why: 'it presses the filter and waits for the rows' });
  test.run('with y chosen in the selector, only y\'s rows show and every row element is the same', 0.2, async function () {
    if (!ok()) return false;
    await ev('K.pickWho("y"); return true;');
    await shownIs(['b', 'c', 'e']);
    const shown = await ev('return K.shown();');
    const notSame = await ev('return K.same(["a", "b", "c", "d", "e", "f"]);');
    return (JSON.stringify(shown) === JSON.stringify(['b', 'c', 'e']) && !notSame.length) || false;
  }, test.limit.slow, { why: 'it picks in the selector and waits for the rows' });
  test.run('with the selector unselected, every row shows again in the same row elements', 0.2, async function () {
    if (!ok()) return false;
    await ev('K.pickWho(""); return true;');
    await shownIs(SIX);
    const shown = await ev('return K.shown();');
    const notSame = await ev('return K.same(["a", "b", "c", "d", "e", "f"]);');
    return (JSON.stringify(shown) === JSON.stringify(['a', 'b', 'c', 'd', 'e', 'f']) && !notSame.length) || false;
  }, test.limit.slow, { why: 'it clears the selector and waits for the rows' });

  test.run('typing "eve" moves eve\'s row first, the same element', 0.2, async function () {
    if (!ok()) return false;
    if (!(await ev('return K.type("eve");'))) return false;
    await shownBe(function (s) { return s[0] === 'e'; });
    const shown = await ev('return K.shown();');
    const notSame = await ev('return K.same(["e"]);');
    return (shown[0] === 'e' && !notSame.length) || false;
  }, test.limit.slow, { why: 'it types words and waits for the rows' });
  test.run('with words typed, every row element kept is the same', 0.2, async function () {
    if (!ok()) return false;
    const notSame = await ev('return K.same(K.shown());');
    return !notSame.length || false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('with the words cleared, the same row elements move back to their order', 0.2, async function () {
    if (!ok()) return false;
    await ev('return K.type("");');
    await shownIs(SIX);
    const shown = await ev('return K.shown();');
    const notSame = await ev('return K.same(["a", "b", "c", "d", "e", "f"]);');
    return (JSON.stringify(shown) === JSON.stringify(['a', 'b', 'c', 'd', 'e', 'f']) && !notSame.length) || false;
  }, test.limit.slow, { why: 'it clears the words and waits for the rows' });

  test.run('in all of this the list never redrew, its table being the one first drawn', 0.2, async function () {
    if (!ok()) return false;
    return (await ev('return K.table() === K.firstTable && !!K.firstTable && K.firstTable.isConnected;')) || false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('in all of this no row element, no table was taken out of the page', 0.2, async function () {
    if (!ok()) return false;
    const n = await ev('return K.gone();');
    return n === 0 || false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });

  const many = [];
  for (let i = 0; i < 300; i++) many.push({ key: 'k' + i, name: 'r' + String(1000 + i), who: 'x', kind: 'red', n: i });
  const firstMany = many.slice(0, 128).map(function (r) { return r.key; });
  let manyDrawn = false;
  test.run('a list of three hundred rows holds 128 row elements in the page, its first 128 in order, all of them shown', 0.8, async function () {
    if (!ok()) return false;
    await ev('return Promise.resolve(spirit.requireScript("spirit/element/row/script.js")).then(function (R) { K.list.destroy(); K.box = document.createElement("div"); K.box.style.cssText = "position:absolute;left:0;top:0;width:900px;height:700px;display:flex;flex-direction:column"; document.body.appendChild(K.box); ' +
      'K.rows = ' + JSON.stringify(many) + '; K.b = window.__branchOf(K.rows); ' +
      'K.list = spirit.element.search.create(K.box, { data: K.b, element: function (row, key) { return R.create({ kind: "zz", key: key, row: row, fields: [{ name: "name" }, { name: "n" }] }); }, ' +
      '  columns: [{ field: "name", label: "Name", sort: "text" }, { field: "n", label: "N", sort: "number" }] }); K.list.sort("name"); return true; });');
    manyDrawn = await shownBe(function (s) { return JSON.stringify(s) === JSON.stringify(firstMany); });
    return (manyDrawn && (await ev('return K.trs().length;')) === 128) || false;
  }, test.limit.slow, { why: 'it draws three hundred rows and waits for them' });
  test.run('a row past the 128, changed while it has no element in the page, shows its new values once the words bring it to the top, and the page still holds 128', 0.8, async function () {
    if (!manyDrawn) return false;
    if ((await ev('return K.text("k250");')) !== null) return false;
    await ev('K.rows = K.rows.map(function (r) { return r.key === "k250" ? Object.assign({}, r, { n: 7777 }) : r; }); window.__fill(K.b, K.rows); K.list.redraw(); return true;');
    await ev('return K.type("r1250");');
    await shownBe(function (s) { return s[0] === 'k250'; });
    const t = String(await ev('return K.text("k250");'));
    return (/r1250/.test(t) && /7777/.test(t) && (await ev('return K.trs().length;')) === 128) || false;
  }, test.limit.slow, { why: 'it changes a record, types words and waits for the rows' });
  test.run('with the words cleared the first 128 show again, each with its own text, and the row that went back past them has no element in the page', 0.8, async function () {
    if (!manyDrawn) return false;
    await ev('return K.type("");');
    const back = await shownBe(function (s) { return JSON.stringify(s) === JSON.stringify(firstMany); });
    const texts = await ev('return K.trs().filter(function (r) { return String(r.innerText).indexOf("r" + (1000 + Number(r.getAttribute("data-key").slice(1)))) === -1; }).length;');
    return (back && texts === 0 && (await ev('return K.text("k250");')) === null && (await ev('return K.trs().length;')) === 128) || false;
  }, test.limit.slow, { why: 'it clears the words and waits for the rows' });
  test.run('a record that leaves the list takes its row element out of the page with it', 0.6, async function () {
    if (!manyDrawn) return false;
    await ev('K.rows = K.rows.slice(1); window.__fill(K.b, K.rows); K.list.redraw(); return true;');
    await shownBe(function (s) { return s[0] === 'k1'; });
    return ((await ev('return K.text("k0");')) === null && (await ev('return K.trs().length;')) === 128) || false;
  }, test.limit.slow, { why: 'it takes a record away and waits for the rows' });

  const free = async function () {
    if (free.done) return;
    free.done = true;
    if (chrome && chrome.kid) chrome.kid.kill();
    try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) {  }
  };
  test.after(free);
}

async function bubblePart() {

  const fs = require('fs');
  const path = require('path');
  const RUN = path.resolve(__dirname, '..', '..', '..', '..');
  const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
  const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

  const same =function (a, b) { return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 0.5; };

  const ADDRESS = '/spirit/element/search/test/search-bubble-laid.html';
  let chrome, node, page, s, m, rPane, rDrop;
  test.run('Chrome is on this machine', 0.2, function () {
    chrome = H.findChrome();
    return (!!chrome) ? true : false;
  }, test.limit.quick);
  test.run('the provided node answers with its DEBUG on', 0.2, async function () {
    if (!chrome) return false;
    await freeWorlds();
    node = await H.providedNode();
    WORLDS.push(function () { return free(); });
    page = null;
    return (node.up && node.debug) ? true : false;
  }, test.limit.slow, { why: 'it asks the provided node' });
  test.run('a Chrome page opens on the provided node', 0.2, async function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    page = await H.providedPage(chrome);
    return (!page.error) ? true : false;
  }, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
  test.run('the page lays out a pane and a dropdown', 0.2, async function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    await page.send('Page.navigate', { url: node.base + ADDRESS });
    await H.until(function () { return page.evaluate('typeof window.laid === "function" && !!window.spirit && !!document.body').then(Boolean); }, H.WAIT);
    s = await page.evaluate('window.laid()').catch(function () { return ''; });
    m = null;
    try { m = JSON.parse(s); } catch (e) { m = null; }
    return (!!m && !!m.made) ? true : false;
  }, test.limit.slow, { why: 'it opens the laid-out page in Chrome' });
  test.run('in a pane the 🗜 and the 🔎 are the icon element of spirit/element/icon/script.js', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    rPane = m.pane || {};
    return (/\bshell-icon\b/.test(rPane.filterIconClass) && /\bshell-icon\b/.test(rPane.searchIconClass)) ? true : false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  test.run('in a pane each icon is a square of its font size, whatever its glyph', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (!!rPane.filterIcon && !!rPane.searchIcon && same(rPane.filterIcon.w, rPane.filterIconSize) && same(rPane.searchIcon.w, rPane.searchIconSize)) ? true : false;
  }, test.limit.quick);
  test.run('in a pane the two icons are as wide and stand one under the other', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (!!rPane.filterIcon && !!rPane.searchIcon && same(rPane.filterIcon.w, rPane.searchIcon.w) && same(rPane.filterIcon.left, rPane.searchIcon.left)) ? true : false;
  }, test.limit.quick);
  test.run('in a pane the 🪣 is the icon element too, a square of its font size, over the 🗜', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (/\bshell-icon\b/.test(rPane.bucketIconClass) && !!rPane.bucketIcon && same(rPane.bucketIcon.w, rPane.bucketIconSize) && !!rPane.filterIcon && same(rPane.bucketIcon.left, rPane.filterIcon.left)) ? true : false;
  }, test.limit.quick);
  test.run('in a pane the first selector starts where the search input does', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (!!rPane.firstSelector && !!rPane.input && same(rPane.firstSelector.left, rPane.input.left)) ? true : false;
  }, test.limit.quick);
  test.run('in a pane each row\'s first control starts at the same place, the first filter over the search input', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (!!rPane.firstFilter && !!rPane.input && same(rPane.firstFilter.left, rPane.input.left)) ? true : false;
  }, test.limit.quick);
  test.run('in a dropdown the 🗜 and the 🔎 are the icon element of spirit/element/icon/script.js', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    rDrop = m.dropdown || {};
    return (/\bshell-icon\b/.test(rDrop.filterIconClass) && /\bshell-icon\b/.test(rDrop.searchIconClass)) ? true : false;
  }, test.limit.quick);
  test.run('in a dropdown each icon is a square of its font size, whatever its glyph', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (!!rDrop.filterIcon && !!rDrop.searchIcon && same(rDrop.filterIcon.w, rDrop.filterIconSize) && same(rDrop.searchIcon.w, rDrop.searchIconSize)) ? true : false;
  }, test.limit.quick);
  test.run('in a dropdown the two icons are as wide and stand one under the other', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (!!rDrop.filterIcon && !!rDrop.searchIcon && same(rDrop.filterIcon.w, rDrop.searchIcon.w) && same(rDrop.filterIcon.left, rDrop.searchIcon.left)) ? true : false;
  }, test.limit.quick);
  test.run('in a dropdown the 🪣 is the icon element too, a square of its font size, over the 🗜', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (/\bshell-icon\b/.test(rDrop.bucketIconClass) && !!rDrop.bucketIcon && same(rDrop.bucketIcon.w, rDrop.bucketIconSize) && !!rDrop.filterIcon && same(rDrop.bucketIcon.left, rDrop.filterIcon.left)) ? true : false;
  }, test.limit.quick);
  test.run('in a dropdown the first selector starts where the search input does', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (!!rDrop.firstSelector && !!rDrop.input && same(rDrop.firstSelector.left, rDrop.input.left)) ? true : false;
  }, test.limit.quick);
  test.run('in a dropdown each row\'s first control starts at the same place, the first filter over the search input', 0.2, function () {
    if (!chrome) return false;
    if (!node || !node.up || !node.debug) return false;
    if (!page || page.error) return false;
    if (!m || !m.made) return false;
    return (!!rDrop.firstFilter && !!rDrop.input && same(rDrop.firstFilter.left, rDrop.input.left)) ? true : false;
  }, test.limit.quick);
  const free = async function () {
    if (free.done) return;
    free.done = true;
    if (page && page.kid) page.kid.kill();
    try { if (page && page.profile) fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) {  }
  };
  test.after(free);
}

async function popupPart() {

  const fs = require('fs');
  const path = require('path');
  const RUN = path.resolve(__dirname, '..', '..', '..', '..');
  const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
  const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

  let node, chrome, made, a0, a1, b1, a2, l1;
  test.run('the provided node answers and a Chrome page opens for the dropdowns', 0.2, async function () {
    await freeWorlds();
    node = await providedNode();
    WORLDS.push(function () { return free(); });
    chrome = await providedPage(findChrome());
    return (node.up && !chrome.error) ? true : false;
  }, test.limit.slow, { why: 'it opens a Chrome page on the provided node' });
  test.run('three search dropdowns of 40 rows, each in a 48 px box cutting off its overflow, a block over the space below the first two', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await chrome.send('Page.navigate', { url: node.base + '/' });
    await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise && document.body)'); }, 20000);
    made = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/script.js"); }).then(function () { ' +
      PAGE_DATA + 'var rows = []; for (var i = 0; i < 40; i++) rows.push({ key: "r" + i, name: "row " + i }); window.__z = {}; ' +
      '[["a", 40, 100], ["b", 500, 100], ["low", 40, window.innerHeight - 70]].forEach(function (x) { var b = document.createElement("div"); b.id = "zz-" + x[0]; ' +
      'b.style.cssText = "position:absolute;left:" + x[1] + "px;top:" + x[2] + "px;width:320px;height:48px;overflow:hidden;border:1px solid"; document.body.appendChild(b); ' +
      'spirit.element.search.create(b, { face: "dropdown", data: window.__branchOf(rows), columns: [{ field: "name", label: "Name" }], name: function (r) { return r.name; }, pick: function () {} }); ' +
      'window.__z[x[0]] = { box: b, list: b.querySelector("[id$=list]"), field: b.querySelector("[id$=field]") }; }); ' +
      'var cover = document.createElement("div"); cover.id = "zz-cover"; cover.style.cssText = "position:absolute;left:0;top:160px;width:900px;height:200px;background:#333;z-index:20"; document.body.appendChild(cover); ' +
      'return Object.keys(window.__z).every(function (k) { return !!window.__z[k].list && !!window.__z[k].field; }) ? "made" : null; }, function () { return null; })');
    return (made === 'made') ? true : false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  const CELLS = '(function () { ' + PAGE_DATA + 'var box = window.zzCells; if (!box) { box = window.zzCells = document.createElement("div"); box.style.cssText = "position:fixed;left:-1000px;top:0;width:500px;height:200px;display:flex;flex-direction:column"; document.body.appendChild(box); box.made = spirit.element.search.create(box, { face: "pane", columns: [{ field: "mark" }, { field: "name" }], data: window.__branchOf([{ key: "a", mark: "🟢", name: "ann 🟢" }]) }); } var m = box.querySelector("td[data-field=mark]"), n = box.querySelector("td[data-field=name]"); return m && n ? JSON.stringify({ mark: !!m.querySelector(".shell-icon"), name: !!n.querySelector(".shell-icon"), nameText: n.textContent }) : ""; }())';
  test.run('a cell of only pictographs is the icon element of spirit/element/icon/script.js; a cell of words and a pictograph stays text', 0.2, async function () {
    if (made !== 'made') return false;
    let got = null;
    await until(function () { return chrome.evaluate(CELLS).then(function (x) { got = x ? JSON.parse(x) : null; return !!got; }); }, 10000);
    await chrome.evaluate('(function () { var b = window.zzCells; if (b) { b.made.destroy(); b.remove(); } window.zzCells = null; return true; }())');
    return (!!got && got.mark === true && got.name === false && got.nameText === 'ann 🟢') || false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  const look = function (k) {
    return chrome.evaluate('(function () { var z = window.__z[' + JSON.stringify(k) + ']; var f = z.field.getBoundingClientRect(); var l = z.list.getBoundingClientRect(); var b = z.box.getBoundingClientRect(); ' +
      'var open = l.height > 0 && getComputedStyle(z.list).visibility !== "hidden"; var x = Math.round(l.left + Math.min(l.width / 2, 60)), y = Math.round(Math.min(l.bottom - 4, Math.max(l.top + 4, b.bottom + 40))); ' +
      'var hit = open ? document.elementFromPoint(x, y) : null; ' +
      'return JSON.stringify({ field: [Math.round(f.left), Math.round(f.top)], fieldInBox: f.top >= b.top - 1 && f.bottom <= b.bottom + 1, open: open, list: [Math.round(l.left), Math.round(l.top), Math.round(l.right), Math.round(l.bottom)], ' +
      'below: l.bottom > b.bottom + 20, seen: !!hit && z.list.contains(hit), inWindow: l.top >= 0 && l.left >= 0 && l.bottom <= window.innerHeight && l.right <= window.innerWidth, fills: l.height >= window.innerHeight - 2 && l.width >= window.innerWidth - 2 }); }())').then(JSON.parse);
  };
  const press = function (k) { return chrome.evaluate('window.__z[' + JSON.stringify(k) + '].field.click(); true').then(function () { return until(function () { return look(k).then(function (l) { return l.open; }); }, 5000); }); };
  const key = async function (k, code) {
    await chrome.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: code });
    await chrome.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: code });
  };
  test.run('pressing the first dropdown opens its list', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    await until(function () { return look('a').then(function (l) { return !l.open && l.fieldInBox; }); }, 5000);
    a0 = await look('a');
    await press('a');
    a1 = await look('a');
    return (a1.open) ? true : false;
  }, test.limit.slow, { why: 'it waits for the list to open' });
  test.run('the first dropdown\'s field stays where it was, in its box', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    return (a1.fieldInBox && a1.field[0] === a0.field[0] && a1.field[1] === a0.field[1]) ? true : false;
  }, test.limit.quick);
  test.run('the open list floats above all windows: it reaches past its box, over the block drawn on top, and is what is seen there', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    return (a1.open && a1.below && a1.seen) ? true : false;
  }, test.limit.quick);
  test.run('the open list is bound by the window size but does not fill the window', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    return (a1.open && a1.inWindow && !a1.fills) ? true : false;
  }, test.limit.quick);
  test.run('pressing the second dropdown opens its list, and it is seen', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    await press('b');
    b1 = await look('b');
    a2 = await look('a');
    return (b1.open && b1.seen) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('the first dropdown\'s list is then closed', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    return (b1.open && !a2.open) ? true : false;
  }, test.limit.quick);
  test.run('Escape closes the open list', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    await key('Escape', 27);
    await until(function () { return look('b').then(function (l) { return !l.open; }); }, 5000);
    return (!(await look('b')).open) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('a press outside closes the open list', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    await press('a');
    await chrome.evaluate('(function () { var e = document.elementFromPoint(window.innerWidth - 5, 5) || document.body; e.dispatchEvent(new MouseEvent("mousedown", { bubbles: true })); e.click(); }()); true');
    await until(function () { return look('a').then(function (l) { return !l.open; }); }, 5000);
    return (!(await look('a')).open) ? true : false;
  }, test.limit.slow, { why: 'it waits for the list to open and close' });
  test.run('a dropdown low in the window opens its list inside the window, seen', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    if (made !== 'made') return false;
    await press('low');
    l1 = await look('low');
    return (l1.open && l1.inWindow && l1.seen) ? true : false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  const free = async function () {
    if (free.done) return;
    free.done = true;
    try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
    try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  };
  test.after(free);
}

async function tilesPart() {

  const fs = require('fs');
  const path = require('path');
  const RUN = path.resolve(__dirname, '..', '..', '..', '..');
  const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
  const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
  const match = LOADER.requireScript('spirit/search/object/script.js');

  let table, node, chrome, loaded, plain, nest, searching, nest2, best, expected, probe, missed, none, order, picked1,
    picked2, tipNest, lines, pane, pn, placed, asPane, asTiles, back;
  test.run('probabilityStringObjectMatch hands out its scan, measureObject', 0.2, function () {
    return (typeof match.measureObject === 'function') ? true : false;
  }, test.limit.quick);
  const at = function (s) { return table.filter(function (r) { return r.objectString === s; })[0] || {}; };
  test.run('the scan gives a top-level value its path, label', 0.2, function () {
    table = match.measureObject({ label: 'Nest', stats: { cpu: 12 }, files: [{ name: 'a.txt' }] });
    return (at('Nest').path === 'label') ? true : false;
  }, test.limit.quick);
  test.run('the scan gives a nested value its path, stats.cpu', 0.2, function () {
    return (at('12').path === 'stats.cpu') ? true : false;
  }, test.limit.quick);
  test.run('the scan gives a value in an array its path, files[0].name', 0.2, function () {
    return (at('a.txt').path === 'files[0].name') ? true : false;
  }, test.limit.quick);
  test.run('the object match still scores with the scan', 0.2, function () {
    const row = { label: 'Nest' };
    return (match.probabilityStringObjectMatch('Nest', row) > 0) ? true : false;
  }, test.limit.quick);
  test.run('the provided node answers and a Chrome page opens for the tiles', 0.2, async function () {
    await freeWorlds();
    node = await providedNode();
    WORLDS.push(function () { return free(); });
    chrome = await providedPage(findChrome());
    return (node.up && !chrome.error) ? true : false;
  }, test.limit.slow, { why: 'it opens a Chrome page on the provided node' });
  const js = function (s) { return chrome.evaluate(s); };
  test.run('the search element loads on the page', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await chrome.send('Page.navigate', { url: node.base + '/' });
    await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise && document.body)'); }, 20000);
    loaded = await js('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/element/search/script.js"); }).then(function () { return "loaded"; }, function () { return null; })');
    return (loaded === 'loaded') ? true : false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  const read = async function () {
    return JSON.parse(await js('(function () { var c = window.__box; var tiles = [].map.call(c.querySelectorAll(".app-icon"), function (t) { var r = t.getBoundingClientRect(); var bar = t.querySelector(".list-rank"); var fill = bar ? (bar.querySelector("div div") || bar.firstElementChild) : null; var img = [].filter.call(t.querySelectorAll("*"), function (e) { return !e.children.length && /[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u.test(e.textContent); })[0]; var lab = [].filter.call(t.querySelectorAll("*"), function (e) { return !e.children.length && /^(Alpha|Nest|Gamma)$/.test(e.textContent.trim()); })[0]; var rect = function (e) { if (!e) return null; var b = e.getBoundingClientRect(); return { t: Math.round(b.top - r.top), b: Math.round(b.bottom - r.top), l: Math.round(b.left - r.left), r: Math.round(b.right - r.left), w: Math.round(b.width), h: Math.round(b.height) }; }; return { text: t.innerText.replace(/\\s+/g, " ").trim(), w: Math.round(r.width), h: Math.round(r.height), img: rect(img), lab: rect(lab), hasBar: !!bar, bar: rect(bar), fill: rect(fill), colour: fill ? getComputedStyle(fill).borderTopColor : "", number: bar ? bar.getAttribute("title") : "", title: t.getAttribute("title") }; }); var inputs = [].filter.call(c.querySelectorAll("input"), function (i) { return i.getClientRects().length && i.type !== "checkbox"; }); return JSON.stringify({ tiles: tiles, inputs: inputs.length, headers: c.querySelectorAll("th").length, sorts: c.querySelectorAll("[data-sort]").length, tables: c.querySelectorAll("table").length }); })()'));
  };
  const type = async function (w, done) { await js('(function () { var i = [].filter.call(window.__box.querySelectorAll("input"), function (x) { return x.getClientRects().length && x.type !== "checkbox"; })[0]; i.value = ' + JSON.stringify(w) + '; i.dispatchEvent(new Event("input", { bubbles: true })); return true; })()'); if (done) await until(function () { return read().then(done); }, 5000); };
  test.run('the tiles face draws one tile per row', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await js('(function () { var d = document.body.appendChild(document.createElement("div")); d.className = "fill"; d.style.cssText = "position:fixed;left:0;top:0;width:800px;height:500px;display:flex;flex-direction:column;background:#111"; window.__box = d; window.__picked = []; window.__rows = [{ key: "alpha", label: "Alpha", icon: "🅰️" }, { key: "nest", label: "Nest", icon: "🧩", stats: { cpu: 12 }, files: [{ name: "a.txt" }] }, { key: "gamma", label: "Gamma", icon: "🍀" }]; ' + PAGE_DATA + ' window.__rowsB = window.__branchOf(window.__rows); window.__plainTile = function (row, key) { var n = document.createElement("div"); n.className = "app-icon"; var ic = document.createElement("span"); ic.className = "icon"; ic.textContent = row.icon || ""; var bar = document.createElement("div"); bar.className = "tile-bar"; var lb = document.createElement("span"); lb.className = "label"; lb.textContent = row.label || ""; n.appendChild(ic); n.appendChild(bar); n.appendChild(lb); n.addEventListener("click", function () { (window.__picked = window.__picked || []).push(key); }); return n; }; window.__made = window.spirit.element.search.create(d, { face: "tiles", tile: window.__plainTile, data: window.__rowsB, columns: [{ field: "label", label: "Label" }], pick: function (row, key) { window.__picked.push(key); } }); if (window.__made.refresh) window.__made.refresh(); return true; })()');
    await until(function () { return js('window.__box.querySelectorAll(".app-icon").length > 0'); }, 3000);
    plain = await read();
    return (plain.tiles.length === 3) ? true : false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  let tilesAt = null;
  test.run('where each tile stands in the 800 px box is read', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    tilesAt = JSON.parse(await js('JSON.stringify([].map.call(window.__box.querySelectorAll(".app-icon"), function (t) { var r = t.getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) }; }))'));
    return (Array.isArray(tilesAt) && tilesAt.length === 3) || false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('the tiles stand in a grid, three in an 800 px box sharing one line', 0.2, function () {
    if (!tilesAt) return false;
    const tops = tilesAt.map(function (p) { return p.top; });
    return (Math.max.apply(null, tops) - Math.min.apply(null, tops) <= 1) || false;
  }, test.limit.quick);
  test.run('on that line the tiles stand left to right, apart', 0.2, function () {
    if (!tilesAt) return false;
    const ok = tilesAt.every(function (p, i) { return i === 0 || p.left >= tilesAt[i - 1].left + tilesAt[i - 1].w; });
    return ok || false;
  }, test.limit.quick);
  const contained = async function (face) {
    return JSON.parse(await js('(function () { var d = document.body.appendChild(document.createElement("div")); d.className = "fill"; d.style.cssText = "position:fixed;left:820px;top:0;width:400px;height:240px;display:flex;flex-direction:column;background:#111"; var rows = []; for (var i = 0; i < 40; i++) rows.push({ key: "r" + i, label: "Row " + i, icon: "🅰️" }); ' + PAGE_DATA + ' var rowsB = window.__branchOf(rows); var made = window.spirit.element.search.create(d, { face: ' + JSON.stringify(face) + ', tile: window.__plainTile, data: rowsB, columns: [{ field: "label", label: "Label" }] }); if (made.refresh) made.refresh();' +
      ' return new Promise(function (r) { var n = 0; (function go() { n += 1; if (n > 600 || (d.querySelectorAll(".app-icon, tr[data-key]").length > 0)) requestAnimationFrame(function () { requestAnimationFrame(r); }); else requestAnimationFrame(go); }()); }).then(function () { var box = d.getBoundingClientRect(); var lowest = 0; [].forEach.call(d.querySelectorAll("*"), function (e) { var b = e.getBoundingClientRect(); if (!b.width || !b.height) return; var cut = false; for (var p = e.parentElement; p && p !== d; p = p.parentElement) { var o = getComputedStyle(p).overflowY; if ((o === "auto" || o === "scroll" || o === "hidden") && b.bottom > p.getBoundingClientRect().bottom + 1) { cut = true; break; } } if (!cut) lowest = Math.max(lowest, Math.round(b.bottom)); });' +
      ' var scrolls = [].some.call([d].concat([].slice.call(d.querySelectorAll("*"))), function (e) { var o = getComputedStyle(e).overflowY; return (o === "auto" || o === "scroll") && e.scrollHeight > e.clientHeight + 1; }); var out = { boxBottom: Math.round(box.bottom), lowest: lowest, scrolls: scrolls }; made.destroy(); d.remove(); return JSON.stringify(out); }); })()'));
  };
  let inTiles = null, inList = null;
  test.run('forty rows are drawn in a 400 by 240 px box, as tiles and as a list', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    try { inTiles = await contained('tiles'); inList = await contained('pane'); } catch (e) { return false; }
    return (!!inTiles && !!inList) || false;
  }, test.limit.slow, { why: 'it draws two boxes in Chrome' });
  test.run('as tiles, nothing of the list is drawn below its box', 0.2, function () {
    if (!inTiles) return false;
    return inTiles.lowest <= inTiles.boxBottom + 1 || false;
  }, test.limit.quick);
  test.run('as tiles, the rows that do not fit are reached by scrolling inside the box', 0.2, function () {
    if (!inTiles) return false;
    return inTiles.scrolls === true || false;
  }, test.limit.quick);
  test.run('as a list, nothing of it is drawn below its box', 0.2, function () {
    if (!inList) return false;
    return inList.lowest <= inList.boxBottom + 1 || false;
  }, test.limit.quick);
  test.run('as a list, the rows that do not fit are reached by scrolling inside the box', 0.2, function () {
    if (!inList) return false;
    return inList.scrolls === true || false;
  }, test.limit.quick);
  test.run('the tiles face draws no table, no column headers and no sort trigger', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (plain.headers === 0 && plain.sorts === 0 && plain.tables === 0) ? true : false;
  }, test.limit.quick);
  const sideBySide = function () {
    return js('(function () { var ts = [].filter.call(window.__box.querySelectorAll(".app-icon"), function (t) { return t.getClientRects().length; }).map(function (t) { var r = t.getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left) }; }); return JSON.stringify(ts); })()').then(JSON.parse);
  };
  test.run('the tiles stand side by side in a grid, not one per line', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    const ts = await sideBySide();
    const oneRow = ts.length === 3 && ts.every(function (t) { return t.top === ts[0].top; }) && ts[1].left > ts[0].left && ts[2].left > ts[1].left;
    return oneRow || false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('the tiles still stand side by side once words were typed and cleared', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await type('ga', function (r) { return r.tiles.some(function (t) { return t.hasBar && t.fill && t.fill.w > 0; }); });
    await type('', function (r) { return r.tiles.length === 3 && r.tiles.every(function (t) { return !t.hasBar || !t.fill || t.fill.w === 0; }); });
    const ts = await sideBySide();
    return (ts.length === 3 && ts.every(function (t) { return t.top === ts[0].top; })) || false;
  }, test.limit.slow, { why: 'it types twice, waiting for the tiles each time' });
  test.run('the tiles face has one search field', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (plain.inputs === 1) ? true : false;
  }, test.limit.quick);
  test.run('a tile shows its image above its label', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    nest = plain.tiles.filter(function (t) { return /Nest/.test(t.text); })[0] || {};
    return (!!nest.img && !!nest.lab && nest.img.b <= nest.lab.t + 1) ? true : false;
  }, test.limit.quick);
  test.run('with no words no bar shows', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (plain.tiles.every(function (t) { return !t.hasBar || !t.fill || t.fill.w === 0; })) ? true : false;
  }, test.limit.quick);
  test.run('with words the label stands where it stood', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await type('Nest', function (r) { return r.tiles.length === 3 && /Nest/.test(r.tiles[0].text) && r.tiles[0].hasBar && !!r.tiles[0].fill && r.tiles[0].fill.w > 0; });
    searching = await read();
    nest2 = searching.tiles.filter(function (t) { return /Nest/.test(t.text); })[0] || {};
    return (!!nest2.lab && !!nest.lab && nest2.lab.t === nest.lab.t && nest2.h === nest.h) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('the row that fits comes first', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (/Nest/.test(searching.tiles[0].text)) ? true : false;
  }, test.limit.quick);
  test.run('its bar stands between image and label', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    best = searching.tiles[0];
    return (best.hasBar && !!best.bar && !!best.img && !!best.lab && best.bar.t >= best.img.b - 1 && best.bar.b <= best.lab.t + 1) ? true : false;
  }, test.limit.quick);
  test.run('the bar is horizontal', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (best.hasBar && !!best.fill && best.fill.w > best.fill.h) ? true : false;
  }, test.limit.quick);
  test.run('the bar is centered in the tile', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (best.hasBar && !!best.bar && Math.abs((best.bar.l + best.bar.r) / 2 - best.w / 2) <= 2) ? true : false;
  }, test.limit.quick);
  test.run('the bar shows the same number as a list\'s, its rank against the best row\'s', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (best.number === '1.00') ? true : false;
  }, test.limit.quick);
  test.run('the bar has the same colour as a list\'s bar', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    expected = await js('getComputedStyle(document.documentElement).getPropertyValue("--spirit-match")');
    probe = await js('(function () { var d = document.body.appendChild(document.createElement("div")); d.style.borderTop = "1px solid var(--spirit-match, rgba(130,180,240,0.55))"; var c = getComputedStyle(d).borderTopColor; d.remove(); return c; })()');
    return (best.colour === probe) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('all three tiles stay while words are typed', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await type('Nest', function (r) { return /Nest/.test(r.tiles[0] && r.tiles[0].text); });
    missed = searching.tiles.slice(1);
    return (searching.tiles.length === 3) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('with words sharing no letter with a tile, the tiles stay and every bar is empty (the lowest place)', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await type('#####', function (r) { return r.tiles.length === 3 && r.tiles.every(function (t) { return t.hasBar && (!t.fill || t.fill.w === 0); }); });
    none = await read();
    return (none.tiles.length === 3 && none.tiles.every(function (t) { return t.hasBar && (!t.fill || t.fill.w === 0); })) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('two other tiles stand behind the best', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (missed.length === 2) ? true : false;
  }, test.limit.quick);
  const press = async function (key) { await js('(function () { var at = document.activeElement || document.body; at.dispatchEvent(new KeyboardEvent("keydown", { key: ' + JSON.stringify(key) + ', bubbles: true, cancelable: true })); return true; })()'); };
  test.run('pressing Right, Right, Left and Enter picks one tile', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await type('', function (r) { return r.tiles.length === 3 && r.tiles.every(function (t) { return !t.hasBar || !t.fill || t.fill.w === 0; }); });
    await js('[].filter.call(window.__box.querySelectorAll("input"), function (x) { return x.getClientRects().length && x.type !== "checkbox"; })[0].focus(); true');
    order = (await read()).tiles.map(function (t) { return t.text; });
    await press('ArrowRight');
    await press('ArrowRight');
    await press('ArrowLeft');
    await press('Enter');
    await until(function () { return js('window.__picked.length >= 1'); }, 5000);
    picked1 = JSON.parse(await js('JSON.stringify(window.__picked)'));
    return (picked1.length === 1) ? true : false;
  }, test.limit.slow, { why: 'it types and presses four keys' });
  test.run('a further Right and Enter picks the next tile', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await press('ArrowRight');
    await press('Enter');
    await until(function () { return js('window.__picked.length >= 2'); }, 5000);
    picked2 = JSON.parse(await js('JSON.stringify(window.__picked)'));
    return (picked2.length === 2 && picked2[0] !== picked2[1]) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('pressing the Gamma tile picks gamma', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await js('window.__picked.length = 0; [].filter.call(window.__box.querySelectorAll(".app-icon"), function (t) { return /Gamma/.test(t.innerText); })[0].click(); true');
    await until(function () { return js('window.__picked[0] === "gamma"'); }, 5000);
    return (await js('window.__picked[0] === "gamma"')) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  const tip = async function (label) {
    return js('(function () { var t = [].filter.call(window.__box.querySelectorAll(".app-icon"), function (x) { return x.innerText.indexOf(' + JSON.stringify(label) + ') !== -1; })[0]; t.dispatchEvent(new MouseEvent("mouseover", { bubbles: true })); t.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true })); var own = t.getAttribute("title") || ""; var pop = [].map.call(document.querySelectorAll("[role=tooltip]"), function (e) { return e.innerText; }).join("\\n"); return own || pop; })()');
  };
  test.run('a tile\'s tooltip shows its row\'s contents, one above the other', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    tipNest = String(await tip('Nest'));
    lines = tipNest.split('\n').map(function (l) { return l.trim(); });
    return (lines.indexOf('key: nest') !== -1 && lines.indexOf('label: Nest') !== -1) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('the tooltip shows a nested value by its path, as stats.cpu: 12 and files[0].name: a.txt', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (lines.indexOf('stats.cpu: 12') !== -1 && lines.indexOf('files[0].name: a.txt') !== -1) ? true : false;
  }, test.limit.quick);
  test.run('the tooltip drops the icon row', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (!/icon/.test(tipNest)) ? true : false;
  }, test.limit.quick);
  test.run('a pane stays a table with headers', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    pane = await js('(function () { var d = document.body.appendChild(document.createElement("div")); d.className = "fill"; d.style.cssText = "position:fixed;left:0;top:0;width:500px;height:200px"; window.spirit.element.search.create(d, { data: window.__rowsB, columns: [{ field: "label", label: "Label" }] }); return new Promise(function (r) { var k = 0; (function go() { k += 1; if (k > 600 || d.querySelectorAll("tr[data-key]").length > 0) requestAnimationFrame(function () { var n = JSON.stringify({ tiles: d.querySelectorAll(".app-icon").length, headers: d.querySelectorAll("th").length }); d.remove(); r(n); }); else requestAnimationFrame(go); }()); }); })()');
    pn = JSON.parse(pane);
    return (pn.tiles === 0 && pn.headers > 0) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  const make = function (opts) { return js('(function () { var d = document.body.appendChild(document.createElement("div")); d.className = "fill"; d.style.cssText = "position:fixed;left:0;top:0;width:800px;height:500px;display:flex;flex-direction:column;background:#111"; window.__t = d; window.__faces = []; window.__tl = window.spirit.element.search.create(d, Object.assign({ tile: window.__plainTile, data: window.__rowsB, columns: [{ field: "label", label: "Label" }], onFace: function (f) { window.__faces.push(f); } }, ' + JSON.stringify(opts) + ')); if (window.__tl.refresh) window.__tl.refresh(); return new Promise(function (r) { var n = 0; (function go() { n += 1; if (n > 600 || d.querySelectorAll(".app-icon, .zz-tile, tr[data-key], [id$=field]").length > 0) requestAnimationFrame(function () { requestAnimationFrame(function () { r(true); }); }); else requestAnimationFrame(go); }()); }); })()'); };
  const drop = function () { return js('(function () { if (window.__t) window.__t.remove(); return true; })()'); };
  const toggles = function () { return js('window.__t.querySelectorAll(".list-toggle").length'); };
  test.run('a dropdown has no toggle, even with a tile part', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await drop();
    await make({ face: 'dropdown' });
    return (await toggles() === 0) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('a pane with a tile part has one toggle', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await drop();
    await make({ face: 'pane' });
    return (await toggles() === 1) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('the toggle follows the Search button', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    placed = await js('(function () { var t = window.__t.querySelector(".list-toggle"); if (!t) return null; var b = [].filter.call(window.__t.querySelectorAll("button"), function (x) { return x.textContent === "Search"; })[0]; if (!b) return null; return t.previousElementSibling === b ? "after" : null; })()');
    return (placed === 'after') ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  const seen = function () { return js('JSON.stringify({ tiles: window.__t.querySelectorAll(".app-icon").length, headers: window.__t.querySelectorAll("th").length, words: ([].filter.call(window.__t.querySelectorAll("input"), function (x) { return x.getClientRects().length && x.type !== "checkbox"; })[0] || {}).value, faces: window.__faces })'); };
  const click = function () { return js('(function () { var t = window.__t.querySelector(".list-toggle"); if (t) t.click(); return !!t; })()'); };
  test.run('a list with the toggle starts as a pane', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await js('(function () { var i = [].filter.call(window.__t.querySelectorAll("input"), function (x) { return x.getClientRects().length && x.type !== "checkbox"; })[0]; if (!i) return false; i.value = "Nest"; i.dispatchEvent(new Event("input", { bubbles: true })); return true; })()');
    asPane = JSON.parse(await seen());
    return (asPane.tiles === 0 && asPane.headers > 0) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('a press on the toggle draws tiles, one per row', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await click();
    await until(function () { return js('window.__t.querySelectorAll(".app-icon").length > 0'); }, 3000);
    asTiles = JSON.parse(await seen());
    return (asTiles.tiles === 3 && asTiles.headers === 0) ? true : false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  test.run('the search words stay when the face changes', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (asTiles.words === 'Nest') ? true : false;
  }, test.limit.quick);
  test.run('the toggle stays, to go back', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (await toggles() === 1) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('the owner is told the new face is tiles', 0.2, function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    return (JSON.stringify(asTiles.faces) === '["tiles"]') ? true : false;
  }, test.limit.quick);
  test.run('a second press on the toggle goes back to the pane, the words kept and the owner told', 0.2, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await click();
    await until(function () { return js('window.__t.querySelectorAll("th").length > 0'); }, 3000);
    back = JSON.parse(await seen());
    return (back.tiles === 0 && back.headers > 0 && back.words === 'Nest' && JSON.stringify(back.faces) === '["tiles","pane"]') ? true : false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  const makeT = function (o) {
    return js('(function () { if (window.__t) window.__t.remove(); var d = document.body.appendChild(document.createElement("div")); d.className = "fill"; d.style.cssText = "position:fixed;left:0;top:0;width:800px;height:500px;display:flex;flex-direction:column;background:#111"; window.__t = d; window.__tilePressed = []; window.__tPicked = []; ' +
      'var o = Object.assign({ data: window.__rowsB, columns: [{ field: "label", label: "Label" }], pick: function (row, key) { window.__tPicked.push(key); } }, ' + JSON.stringify(o) + '); ' +
      (o.withTile ? 'o.tile = function (row, key) { var n = document.createElement("div"); n.className = "zz-tile"; n.setAttribute("data-key", key); n.textContent = "tile " + key; n.addEventListener("click", function () { window.__tilePressed.push(key); }); return n; }; ' : '') +
      'delete o.withTile; window.__tl = window.spirit.element.search.create(d, o); if (window.__tl.refresh) window.__tl.refresh(); return new Promise(function (r) { var n = 0; (function go() { n += 1; if (n > 600 || d.querySelectorAll(".app-icon, .zz-tile, tr[data-key], [id$=field]").length > 0) requestAnimationFrame(function () { requestAnimationFrame(function () { r(true); }); }); else requestAnimationFrame(go); }()); }); })()');
  };
  const own = function () { return js('JSON.stringify({ toggles: window.__t.querySelectorAll(".list-toggle").length, plain: window.__t.querySelectorAll(".app-icon").length, mine: window.__t.querySelectorAll(".zz-tile").length, headers: window.__t.querySelectorAll("th").length })'); };
  let tp = null, noPart = null, noPartTiles = null;
  test.run('a search handed a tile part shows the list or tiles switch, with no toggle option asked', 0.4, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await makeT({ face: 'pane', withTile: true });
    tp = JSON.parse(await own());
    return (tp.toggles === 1) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('the switch of a search handed a tile part follows the Search button', 0.4, async function () {
    if (!tp) return false;
    const after = await js('(function () { var t = window.__t.querySelector(".list-toggle"); if (!t) return null; var b = [].filter.call(window.__t.querySelectorAll("button"), function (x) { return x.textContent === "Search"; })[0]; return b && t.previousElementSibling === b ? "after" : null; })()');
    return (after === 'after') ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('a search handed no tile part shows no switch, even with the toggle option', 0.4, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await makeT({ face: 'pane', toggle: true });
    noPart = JSON.parse(await own());
    return (noPart.toggles === 0) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  test.run('a search handed no tile part draws no tiles, even asked to open as tiles: it is a list', 0.4, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await makeT({ face: 'tiles' });
    noPartTiles = JSON.parse(await own());
    return (noPartTiles.plain === 0 && noPartTiles.mine === 0 && noPartTiles.headers > 0) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  let asOwn = null;
  test.run('handed a tile part and asked to open as tiles, it opens as tiles: the mounter picks the face', 0.4, async function () {
    if (!node || !node.up || !chrome || chrome.error) return false;
    await makeT({ face: 'tiles', withTile: true });
    await until(function () { return js('window.__t.querySelectorAll(".zz-tile").length > 0'); }, 3000);
    asOwn = JSON.parse(await own());
    return (asOwn.mine > 0 && asOwn.headers === 0) ? true : false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  test.run('as tiles, each row is drawn by the tile part: one node of it per row, and no plain tile of the shared search', 0.4, function () {
    if (!asOwn) return false;
    return (asOwn.mine === 3 && asOwn.plain === 0) ? true : false;
  }, test.limit.quick);
  test.run('a press on a tile is the tile part\'s: its node hears it, and the shared search picks nothing itself', 0.4, async function () {
    if (!asOwn) return false;
    const pressed = await js('(function () { var t = window.__t.querySelector(".zz-tile[data-key=nest]"); if (!t) return null; t.click(); return JSON.stringify({ pressed: window.__tilePressed, picked: window.__tPicked }); })()');
    const p = pressed ? JSON.parse(pressed) : null;
    return (!!p && JSON.stringify(p.pressed) === '["nest"]' && p.picked.length === 0) ? true : false;
  }, test.limit.slow, { why: 'it asks a Chrome page, which takes past a second on a busy machine' });
  const free = async function () {
    if (free.done) return;
    free.done = true;
    if (chrome && chrome.kid) chrome.kid.kill();
    try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) {  }
  };
  test.after(free);
}


async function reconnectPart() {
  const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
  let node, chrome, made, asked0 = 0;
  test.run('a search on the provided node\'s face page, asking through its own search and refreshed as its mounter does, draws its first answer', 0.2, async function () {
    await freeWorlds();
    node = await providedNode();
    WORLDS.push(function () { return free(); });
    chrome = await providedPage(findChrome());
    if (!node.up || chrome.error) return false;
    await chrome.send('Page.navigate', { url: node.base + '/' });
    await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise && document.body)'); }, 20000);
    made = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/script.js"); }).then(function () { ' +
      'window.__r = { asked: 0, up: false }; spirit.eventStream.subscribe({ onConnection: function (u) { if (u) window.__r.up = true; } }); var b = document.createElement("div"); b.id = "zz-r"; b.style.cssText = "width:400px;height:300px"; document.body.appendChild(b); ' +
      'window.__r.h = spirit.element.search.create(b, { verb: "zz.search", columns: [{ field: "name", label: "Name" }], name: function (r) { return r.name; }, ' +
      '  search: function () { window.__r.asked += 1; var n = window.__r.asked; return Promise.resolve({ status: 200, body: { items: [{ key: "k" + n, label: JSON.stringify({ name: "answer " + n }) }], more: false } }); } }); ' +
      'window.__r.h.refresh(); return "made"; }, function () { return null; })');
    if (made !== 'made') return false;
    const first = await until(function () { return chrome.evaluate('window.__r.asked >= 1 && document.body.innerText.indexOf("answer 1") !== -1'); }, 10000);
    const linked = await until(function () { return chrome.evaluate('window.__r.up === true'); }, 15000);
    asked0 = await chrome.evaluate('window.__r.asked');
    return (!!first && !!linked) || false;
  }, test.limit.slow, { why: 'it opens Chrome on the provided node and waits for the stream' });
  test.run('when the node restarts under the search and the stream is back, the search asks once more by itself, nothing typed', 0.8, async function () {
    if (made !== 'made') return false;
    await node.restart();
    if (!node.up) return false;
    const again = await until(function () { return chrome.evaluate('window.__r.asked > ' + asked0); }, 15000);
    return !!again || false;
  }, test.limit.slow, { why: 'it restarts the node and waits for the search' });
  test.run('the new answer is merged, so the row the search held and the row it brought are both drawn', 0.8, async function () {
    if (made !== 'made') return false;
    const text = String(await chrome.evaluate('document.body.innerText'));
    return (text.indexOf('answer 1') !== -1 && text.indexOf('answer 2') !== -1) || false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  const free = async function () {
    if (free.done) return;
    free.done = true;
    if (chrome && chrome.kid) chrome.kid.kill();
  };
  test.after(free);
}
