'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'bundle', 'list', 'script.js');

const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 20; i++) await tick(); };

let asked, required, loaded, lists, rows, DATA, V, E, made, l, o, got, p, fo, LIST, bundleClient;
let answer = { items: [{ key: 'node\nReader', label: JSON.stringify({ owner: 'node', label: 'Reader' }) }], more: true };
const picked = [];
const listed = function () { return !!(E && E.search && E.search.bundle && E.search.bundle.list && typeof E.search.bundle.list.create === 'function'); };

test.run("the bundle list runs on a bare window with the page's real data set", 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  asked = [];
  required = [];
  lists = [];
  rows = [];
  const bundleBranch = { search: function (a) { asked.push(a); return answer ? Promise.resolve(answer) : Promise.resolve(null); } };
  const STANDS = {
    'spirit/element/search/script.js': function (E) { E.search = Object.assign(E.search || {}, { create: function (host, o) {
      const l = { host: host, o: o, refreshes: 0, destroyed: false, refresh: function () { l.refreshes += 1; }, redraw: function () {}, destroy: function () { l.destroyed = true; } };
      lists.push(l); return l;
    } }); },
    'spirit/element/search/bundle/row/script.js': function (E) { global.window.spirit.requireScript('spirit/bundle/script.js'); ((E.search = E.search || {}).bundle = E.search.bundle || {}).row = { create: function (row, opts) { const r = { kind: 'bundle', row: row, opts: opts || {} }; rows.push(r); return r; } }; },
  };
  global.window = { spirit: { escapeHtml: function (s) { return String(s); }, readyPromise: Promise.resolve({}), element: {} } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  DATA = PAGE_LOAD.runAsPage('spirit/client/script.js');
  V = { set: function (p, v) { const view = DATA.viewAt('spirit.bundle'); if (view) view.set(p, v); } };
  global.window.spirit.bundle = bundleBranch;
  global.document = { createElement: function () { return {}; } };
  let ran = false;
  let recording = true;
  const standIn = function (p) {
    const keys = String(p).replace(/\.js$/, '').split('/'); if (keys[keys.length - 1] === 'script') keys.pop();
    const v = keys.slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, global.window.spirit);
    return v && (typeof v === 'object' || typeof v === 'function') ? v : {};
  };
  bundleClient = function () { return bundleBranch.client; };
  global.window.spirit.requireScript = function (p) {
    if (recording) required.push(String(p));
    if (p === 'spirit/bundle/script.js' && !ran) { ran = true; recording = false; try { bundleBranch.client = PAGE_LOAD.runAsPage('spirit/bundle/client/script.js'); } finally { recording = true; } }
    if (STANDS[p] && !STANDS[p].done) { STANDS[p].done = true; STANDS[p]((global.window.spirit.element = global.window.spirit.element || {})); }
    return Promise.resolve(p === 'spirit/bundle/script.js' ? bundleBranch : p === 'spirit/client/script.js' ? DATA : standIn(p));
  };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  loaded = required.slice();
  E = global.window.spirit.element || {};
  return true;
}, test.limit.quick);

test.run('it requires the search element, its row element and spirit/bundle/script.js through spirit.requireScript, and no data script or branch client', 0.2, function () {
  if (!loaded) return false;
  return ['spirit/element/search/script.js', 'spirit/element/search/bundle/row/script.js', 'spirit/bundle/script.js'].every(function (p) { return loaded.indexOf(p) !== -1; }) && !loaded.some(function (p) { return /data\.js$/.test(p) || /^spirit\/.+\/client\/script\.js$/.test(p); }) ? true : false;
}, test.limit.quick);
test.run('it registers spirit.element.search.bundle.list.create', 0.2, function () {
  if (!E) return false;
  return listed() ? true : false;
}, test.limit.quick);

test.run('it draws one probabilitySearch into the host it is given', 0.2, async function () {
  if (!listed()) return false;
  const host = {};
  made = E.search.bundle.list.create(host, { face: 'dropdown', placeholder: 'choose a bundle…', all: 'no bundle', pick: function (row, key) { picked.push(key); } });
  await settle();
  l = lists[0];
  if (l) o = l.o;
  return !!l && l.host === host ? true : false;
}, test.limit.quick);
test.run('its face, its placeholder and the rest of its options are handed on, pane or dropdown as asked', 0.2, function () {
  if (!l) return false;
  return o.face === 'dropdown' && o.placeholder === 'choose a bundle…' && o.all === 'no bundle' ? true : false;
}, test.limit.quick);
test.run('a pick reaches opts.pick', 0.2, function () {
  if (!l) return false;
  o.pick({ owner: 'node', label: 'Reader' }, 'node\nReader');
  return picked.length === 1 && picked[0] === 'node\nReader' ? true : false;
}, test.limit.quick);
test.run('it fills as soon as it is drawn, with one refresh at create', 0.2, function () {
  if (!l) return false;
  return l.refreshes === 1 ? true : false;
}, test.limit.quick);
test.run("it is a view of the bundle branch's rows as its client keeps them, which the node's stream keeps current", 0.2, function () {
  if (!l) return false;
  const C = bundleClient ? bundleClient() : null;
  return !!C && typeof C.branch === 'string' && C.branch !== '' && !!o.data && o.data.path === C.branch && typeof o.data.rows === 'function' ? true : false;
}, test.limit.quick);
test.run('its search asks spirit.bundle.search for the trimmed text, through the spirit object', 0.2, async function () {
  if (!l) return false;
  got = await o.search(o.args('  rea ', {}));
  return o.branch === 'spirit/bundle/script.js' && o.verb === 'search' && asked.length === 1 && asked[0].text === 'rea' ? true : false;
}, test.limit.quick);
test.run('its search answers as a reply, with items and more', 0.2, function () {
  if (!l) return false;
  return got && got.status === 200 && got.body && got.body.ok === true && got.body.items.length === 1 && got.body.more === true ? true : false;
}, test.limit.quick);
test.run('an empty answer is an empty list, like any other', 0.2, async function () {
  if (!l) return false;
  answer = null;
  const empty = await o.search(o.args('', {}));
  return empty && empty.body && Array.isArray(empty.body.items) && empty.body.items.length === 0 && empty.body.more === false ? true : false;
}, test.limit.quick);
test.run('by default its columns are the label, then the owner', 0.2, function () {
  if (!l) return false;
  const cols = (o.columns || []).map(function (c) { return c.field; });
  return JSON.stringify(cols) === '["label","owner"]' ? true : false;
}, test.limit.quick);
test.run('made for no app server, its search names no owner: every bundle', 0.2, async function () {
  if (!l) return false;
  answer = { items: [], more: false };
  await o.search(o.args('', {}));
  return asked.length > 0 && typeof asked[asked.length - 1].text === 'string' && !('owner' in asked[asked.length - 1]) ? true : false;
}, test.limit.quick);
test.run('it hands its search no matched function, so the whole row is matched', 0.2, function () {
  if (!l) return false;
  return typeof o.matched !== 'function' ? true : false;
}, test.limit.quick);
test.run('a picked bundle is shown by its label, never its number', 0.2, function () {
  if (!l) return false;
  return typeof o.name === 'function' && o.name({ owner: 'node', label: 'Reader' }, 'node\nReader') === 'Reader' ? true : false;
}, test.limit.quick);

test.run('each row is a bundleElement of that bundle, not editable by default', 0.2, function () {
  if (!l) return false;
  const el = o.element({ owner: 'node', label: 'Reader' }, 'node\nReader');
  return el && el.kind === 'bundle' && el.row.owner === 'node' && el.row.label === 'Reader' && !el.opts.editable ? true : false;
}, test.limit.quick);

test.run("opts.columns names the row's fields it shows, in order", 0.2, async function () {
  if (!listed()) return false;
  E.search.bundle.list.create({}, { face: 'pane', columns: ['owner', 'label'], editable: true });
  await settle();
  p = lists[1] && lists[1].o;
  return p && JSON.stringify((p.columns || []).map(function (c) { return c.field; })) === '["owner","label"]' ? true : false;
}, test.limit.quick);
test.run('no row edits its label: an editable asked for is handed to no row', 0.2, function () {
  if (!p) return false;
  const pe = p.element({ owner: 'node', label: 'Writer' }, 'node\nWriter');
  return pe && !pe.opts.editable ? true : false;
}, test.limit.quick);

test.run("made for an app server, its search asks spirit.bundle.search for the trimmed text with that server's path as the owner", 0.2, async function () {
  if (!listed()) return false;
  E.search.bundle.list.create({}, { face: 'dropdown', owner: 'spirit.app.agent' });
  await settle();
  fo = lists[2] && lists[2].o;
  const nA = asked.length;
  if (fo && typeof fo.search === 'function' && typeof fo.args === 'function') await fo.search(fo.args(' too ', {}), fo.verb);
  const fa = asked[nA];
  return !!fa && asked.length === nA + 1 && fa.text === 'too' && fa.owner === 'spirit.app.agent' ? true : false;
}, test.limit.quick);
const offered = function (opts) {
  if (!opts || !LIST || typeof LIST.order !== 'function') return null;
  const rows = (opts.data && typeof opts.data.rows === 'function' ? opts.data.rows() : []) || [];
  const entries = rows.map(function (r, i) { return { key: String(r.key != null ? r.key : r.owner + '\n' + r.label), row: r, at: i }; });
  return LIST.order(entries, { words: '', values: {}, filters: opts.filters || [], columns: opts.columns || [], matched: opts.matched, score: opts.score })
    .map(function (e) { return String(e.row && e.row.label); }).filter(function (k) { return ['Agent tools', 'Node files', 'Desk hand'].indexOf(k) !== -1; }).sort();
};
test.run("of the bundles the page holds, it offers that server's alone", 0.2, function () {
  if (!fo) return false;
  LIST = (function () {
    const win = { window: null, spirit: { element: {} }, console: console };
    const REAL = ['spirit/search/string/script.js', 'spirit/search/object/script.js', 'spirit/listLimiter/script.js', 'spirit/element/search/script.js'];
    win.window = win;
    LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: REAL });
    REAL.forEach(function (rel) { win.spirit.requireScript(rel); });
    return (win.spirit.element || {}).search;
  }());
  V.set('rows/spirit.app.agent\nAgent tools', { owner: 'spirit.app.agent', label: 'Agent tools' });
  V.set('rows/node\nNode files', { owner: 'node', label: 'Node files' });
  V.set('rows/spirit.app.desk\nDesk hand', { owner: 'spirit.app.desk', label: 'Desk hand' });
  return JSON.stringify(offered(fo)) === '["Agent tools"]' ? true : false;
}, test.limit.quick);
test.run('made for no app server, it offers every bundle, whoever owns it', 0.2, function () {
  if (!l) return false;
  return JSON.stringify(offered(o)) === '["Agent tools","Desk hand","Node files"]' ? true : false;
}, test.limit.quick);

test.run('refresh and destroy reach the search element, and its list property is that element', 0.2, function () {
  if (!l) return false;
  const r0 = l.refreshes;
  made.refresh(); made.destroy();
  return l.refreshes === r0 + 1 && l.destroyed === true && made.list === l ? true : false;
}, test.limit.quick);
