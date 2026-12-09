'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'grant', 'row', 'script.js');

const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

function cell() {
  const c = { kids: [], html: '' };
  Object.defineProperty(c, 'innerHTML', { get: function () { return c.html; }, set: function (v) {
    c.html = String(v); c.kids.length = 0;
    const b = /<button[^>]*data-action="([^"]+)"[^>]*>([^<]*)</.exec(c.html);
    if (b) c.kids.push({ tag: 'button', action: b[1], textContent: b[2], getAttribute: function (k) { return k === 'data-action' ? b[1] : null; } });
  } });
  c.querySelector = function (sel) { const m = /^\[data-action="([^"]+)"\]$/.exec(sel); return m ? c.kids.filter(function (k) { return k.action === m[1]; })[0] || null : null; };
  return c;
}

function grantsTable(o) {
  const t = { key: o.key, label: o.label, revoked: [], watch: o.watch,
    revoke: function (id, p) { t.revoked.push({ id: id, path: p }); return Promise.resolve({ ok: true }); } };
  Object.defineProperty(t, 'branch', Object.getOwnPropertyDescriptor(o, 'branch'));
  return t;
}
const NODE = grantsTable({ get branch() { return ((global.window.spirit.grant || {}).client || {}).branch || ''; }, key: 'key', label: 'label',
  watch: function (fn) { return global.window.spirit.grant.client.watch(fn); } });
const AGENT = grantsTable({ get branch() { return global.window.spirit.client.viewAt('spirit.app.agent').path('grant'); }, key: 'job_id', label: 'job',
  watch: function (fn) { const v = global.window.spirit.client.viewAt('spirit.app.agent'); return v.watch('grant', function (whole, row) { fn(v.row(whole, 'grant'), row); }); } });

let SRC, required, loaded, armed, DATA, A, V, E;
function noRow() { if (!A) return true; if (!E.search.grant.row || typeof E.search.grant.row.create !== 'function') return true; return false; }

test.run("the grant row runs on a bare window, with the page's data set real", 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  SRC = fs.readFileSync(FILE, 'utf8').replace(/\/\/.*$/gm, '');
  required = [];
  armed = [];
  const STANDS = {
    'spirit/element/row/script.js': function () { return PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'element', 'row', 'script.js')); },
    'spirit/element/armingButton/script.js': function () { return { attach: function (b, o) { armed.push({ button: b, o: o }); return b; } }; },
  };
  global.document = { createElement: function () { return {}; } };
  global.window = { spirit: { escapeHtml: function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }, readyPromise: Promise.resolve({}), element: {} } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  DATA = PAGE_LOAD.runAsPage('spirit/client/script.js');
  global.window.spirit.app = { agent: { client: DATA.makeStore({}, 'spirit.app.agent', function () { return {}; }) } };
  const pageAsk = global.window.spirit.requireScript;
  global.window.spirit.requireScript = function (p) { return p === 'spirit/client/script.js' ? Promise.resolve(DATA) : pageAsk(p); };
  try { A = PAGE_LOAD.runAsPage(path.join(RUN, 'spirit', 'grant', 'client', 'script.js')); } finally { global.window.spirit.requireScript = pageAsk; }
  global.window.spirit.grant = Object.assign(global.window.spirit.grant || {}, { client: A });
  V = { set: function (p, v) { const view = DATA.viewAt('spirit.grant'); if (view) view.set(p, v); } };
  const made = {};
  global.window.spirit.requireScript = function (p) { required.push(String(p)); if (!STANDS[p]) return Promise.resolve({}); if (!(p in made)) made[p] = STANDS[p](); return Promise.resolve(made[p]); };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  loaded = required.slice();
  E = global.window.spirit.element || {};
  return true;
}, test.limit.quick);

test.run("the grant branch's data is on the page, and each table names a table of its own", 0.2, function () {
  if (!DATA) return false;
  return !!A && typeof A.row === 'function' && typeof NODE.branch === 'string' && NODE.branch !== '' && typeof AGENT.branch === 'string' && AGENT.branch !== '' && NODE.branch !== AGENT.branch ? true
    : false;
}, test.limit.quick);

test.run('the grant row requires the shared row element and the arming button, and no data script', 0.2, function () {
  if (!A) return false;
  if (!loaded) return false;
  return ['spirit/element/row/script.js', 'spirit/element/armingButton/script.js'].every(function (p) { return loaded.indexOf(p) !== -1; }) && !loaded.some(function (p) { return /data\.js$/.test(p); }) ? true : false;
}, test.limit.quick);
test.run('the grant row names no table: no auth verb, no agent grant, and no stream job of its own', 0.2, function () {
  if (!A) return false;
  const names = /auth\.|spirit\.grant\.|agent\.grant|'bundles'|"bundles"|job_id/.test(SRC);
  return !names ? true : false;
}, test.limit.quick);
test.run('the grant row registers spirit.element.search.grant.row.create', 0.2, function () {
  if (!A) return false;
  return E.search.grant.row && typeof E.search.grant.row.create === 'function' ? true : false;
}, test.limit.quick);
test.run('made with no grants table, the grant row throws nothing and is a row all the same', 0.2, function () {
  if (noRow()) return false;
  let thrown = null; let bare = null;
  try { bare = E.search.grant.row.create({ key: 'K1', path: 'fs.search' }); } catch (e) { thrown = true; }
  return thrown === null && !!bare ? true : false;
}, test.limit.quick);

const TABLES = {
  node: { name: 'the node\'s grants', g: NODE, id: 'K1', label: 'Bob <b>', row: function (x) { return { key: x.id, path: x.path, label: x.label }; } },
  agent: { name: 'the agent\'s grants by job', g: AGENT, id: 'J1', label: 'Night <b>', row: function (x) { return { job_id: x.id, path: x.path, job: x.label }; } },
};
const made = {};
function makeRow(t) { const el = E.search.grant.row.create(t.row({ id: t.id, path: 'desk.chat<add>', label: t.label }), { grants: t.g }); made[t.name] = { el: el }; return el; }
function cellsOf(el) { const cells = {}; (el.cells() || []).forEach(function (c) { cells[c.name] = c.html; }); return cells; }
function drawnOf(t) { const cells = cellsOf(made[t.name].el); return cells.name.indexOf(t.label.replace('<', '&lt;')) !== -1 && /desk\.chat&lt;add>/.test(cells.path || '') && !/<b>|<add>/.test(cells.name + cells.path) ? true : false; }
function mountOf(t) {
  const el = made[t.name].el;
  armed.length = 0;
  el.mount({ name: cell(), path: cell(), revoke: cell() });
  const rv = armed.filter(function (a) { return a.button && a.button.action === 'revoke'; })[0];
  made[t.name].rv = rv;
  return !!rv && t.g.revoked.length === 0 ? true : false;
}
async function revokeOf(t) {
  const rv = made[t.name] && made[t.name].rv;
  if (rv) { await rv.o.run(); await settle(); }
  return t.g.revoked.length === 1 && t.g.revoked[0].id === t.id && t.g.revoked[0].path === 'desk.chat<add>' ? true : false;
}
function keyedOf(t) { const el = makeRow(t); return el.kind === 'grant' && el.key === t.id + '\ndesk.chat<add>' ? true : false; }
function fieldsOf(t) { const k = Object.keys(cellsOf(made[t.name].el)); return JSON.stringify(k) === '["name","path","revoke"]' ? true : false; }

test.run('a node grant is a row of kind grant, keyed by its id and its path, the id read from the key field', 0.2, function () {
  if (noRow()) return false;
  return keyedOf(TABLES.node);
}, test.limit.quick);
test.run('the fields of a node grant are name, path and revoke, with Revoke the rightmost', 0.2, function () {
  if (!made[TABLES.node.name]) return false;
  return fieldsOf(TABLES.node);
}, test.limit.quick);
test.run('a node grant shows whose grant it is, read from the label field, and its path, both drawn escaped', 0.2, function () {
  if (!made[TABLES.node.name]) return false;
  return drawnOf(TABLES.node);
}, test.limit.quick);
test.run('a node grant mounted has an armingButton as its Revoke, and nothing is revoked yet', 0.2, function () {
  if (!made[TABLES.node.name]) return false;
  return mountOf(TABLES.node);
}, test.limit.quick);
test.run('the second press of a node grant\'s Revoke revokes its id and path through the table it was handed', 0.2, async function () {
  if (!made[TABLES.node.name]) return false;
  return revokeOf(TABLES.node);
}, test.limit.quick);
test.run('an agent grant is a row of kind grant, keyed by its id and its path, the id read from the job_id field', 0.2, function () {
  if (noRow()) return false;
  return keyedOf(TABLES.agent);
}, test.limit.quick);
test.run('the fields of an agent grant are name, path and revoke, with Revoke the rightmost', 0.2, function () {
  if (!made[TABLES.agent.name]) return false;
  return fieldsOf(TABLES.agent);
}, test.limit.quick);
test.run('an agent grant shows whose grant it is, read from the job field, and its path, both drawn escaped', 0.2, function () {
  if (!made[TABLES.agent.name]) return false;
  return drawnOf(TABLES.agent);
}, test.limit.quick);
test.run('an agent grant mounted has an armingButton as its Revoke, and nothing is revoked yet', 0.2, function () {
  if (!made[TABLES.agent.name]) return false;
  return mountOf(TABLES.agent);
}, test.limit.quick);
test.run('the second press of an agent grant\'s Revoke revokes its id and path through the table it was handed', 0.2, async function () {
  if (!made[TABLES.agent.name]) return false;
  return revokeOf(TABLES.agent);
}, test.limit.quick);

test.run('the grant row\'s code registers no translator and takes no stream', 0.2, function () {
  if (!SRC) return false;
  const takes = /\.translate\s*\(|onJob|\bstream\b|event\.subscribe/.test(SRC);
  return !takes ? true : false;
}, test.limit.quick);
test.run('a table with no watch is no table: the row has no Revoke', 0.2, function () {
  if (noRow()) return false;
  const unwatched = grantsTable({ branch: NODE.branch, key: 'key', label: 'label' });
  const nwCells = cellsOf(E.search.grant.row.create({ key: 'K5', path: 'fs.search', label: 'Eve' }, { grants: unwatched }));
  return !('revoke' in nwCells) || !/Revoke/.test(nwCells.revoke || '') ? true : false;
}, test.limit.quick);

let live;
test.run('when its row in its branch changes, the grant row repaints whose grant it is', 0.2, async function () {
  if (noRow()) return false;
  live = E.search.grant.row.create({ key: 'K2', path: 'fs.search', label: 'Ann' }, { grants: NODE });
  const lh = { name: cell(), path: cell(), revoke: cell() };
  live.mount(lh);
  V.set('rows/K2\nfs.search', { key: 'K2', path: 'fs.search', label: 'Ann, renamed' });
  await settle();
  return live.row.label === 'Ann, renamed' && /Ann, renamed/.test(lh.name.innerHTML) ? true : false;
}, test.limit.quick);
test.run('another grant, or the same key in another table\'s branch, changes nothing here', 0.2, async function () {
  if (!live) return false;
  DATA.setPath(AGENT.branch + '/K2\nfs.search', { job_id: 'K2', path: 'fs.search', job: 'Other table' });
  V.set('rows/K3\nfs.search', { key: 'K3', path: 'fs.search', label: 'Other' });
  await settle();
  return live.row.label === 'Ann, renamed' ? true : false;
}, test.limit.quick);

test.run('row.js names no deprecated and takes no serves, its comments left out', 0.2, function () {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, 'spirit/element/search/grant/row/script.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); } catch (e) { return false; }
  return (src.length > 0 && !/deprecated/i.test(src) && !/\bserves\b/.test(src)) ? true : false;
}, test.limit.quick);
