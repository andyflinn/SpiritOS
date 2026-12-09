'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'grant', 'list', 'script.js');

const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

let SRC, required, lists, rows, E, made, l, o, AGENT, filters, selectors, serves, searched;
function noList() { return !E || !E.search.grant || !E.search.grant.list || typeof E.search.grant.list.create !== 'function'; }

test.run('the grant list runs on a bare window', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  SRC = fs.readFileSync(FILE, 'utf8').replace(/\/\/.*$/gm, '');
  required = [];
  lists = [];
  rows = [];
  const STANDS = {
    'spirit/element/search/script.js': function () { return { create: function (host, o) {
      const l = { host: host, o: o, refreshes: 0, destroyed: false, refresh: function () { l.refreshes += 1; }, redraw: function () {}, destroy: function () { l.destroyed = true; } };
      lists.push(l); return l;
    } }; },
    'spirit/element/search/grant/row/script.js': function () { return { create: function (row, opts) { const r = { kind: 'grant', row: row, opts: opts || {} }; rows.push(r); return r; } }; },
  };
  global.window = { spirit: { escapeHtml: function (s) { return String(s); }, readyPromise: Promise.resolve({}), element: {} } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  global.spirit = global.window.spirit;
  global.document = { createElement: function () { return {}; } };
  const made = {};
  global.window.spirit.requireScript = function (p) { required.push(String(p)); if (!STANDS[p]) return Promise.resolve({}); if (!(p in made)) made[p] = STANDS[p](); return Promise.resolve(made[p]); };
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  E = global.window.spirit.element || {};
  return true;
}, test.limit.quick);

test.run('it requires the search element and its row element, and no data script', 0.2, function () {
  if (!required) return false;
  return ['spirit/element/search/script.js', 'spirit/element/search/grant/row/script.js'].every(function (p) { return required.indexOf(p) !== -1; }) && !required.some(function (p) { return /data\.js$/.test(p); }) ? true : false;
}, test.limit.quick);
test.run('it names no table and no branch of its own: no auth verb, no agent grant and no data.grants', 0.2, function () {
  if (!SRC) return false;
  const names = /auth\.|agent\.grant|job_id|'grants'|"grants"/.test(SRC);
  return !names ? true : false;
}, test.limit.quick);
test.run('it registers spirit.element.search.grant.list.create', 0.2, function () {
  if (!E) return false;
  return !noList() ? true : false;
}, test.limit.quick);
test.run('made with no grants table, it is refused, and draws nothing', 0.2, function () {
  if (noList()) return false;
  let refused = false;
  try { E.search.grant.list.create({}, {}); } catch (e) { refused = (e && e.message) !== null; }
  return refused && lists.length === 0 ? true : false;
}, test.limit.quick);

test.run('it draws one probabilitySearch into its host, and fills it as soon as it is drawn', 0.2, async function () {
  if (noList()) return false;
  searched = [];
  AGENT = { branch: 'spirit.app.agent/grant', key: 'job_id', label: 'job',
    search: function (text) { searched.push(text); return Promise.resolve({ items: [{ key: 'J1\nfs.search', label: JSON.stringify({ job_id: 'J1', path: 'fs.search', job: 'Night' }) }], more: false }); },
    revoke: function () { return Promise.resolve({}); }, watch: function () { return function () {}; } };
  const host = {};
  filters = [{ name: 'id', test: function () { return 1; } }];
  serves = function () { return true; };
  selectors = [{ name: 'id', element: { addEventListener: function () {} }, test: function () { return 1; } }];
  made = E.search.grant.list.create(host, { grants: AGENT, filters: filters, selectors: selectors, serves: serves });
  await settle();
  l = lists[0];
  if (l) o = l.o;
  return !!l && l.host === host && l.refreshes === 1 ? true : false;
}, test.limit.quick);
test.run('it is a view of the table its grants table names, here spirit.app.agent/grant', 0.2, function () {
  if (!l) return false;
  return o.data === 'spirit.app.agent/grant' ? true : false;
}, test.limit.quick);
test.run('it hands its search a data source of its own as options.search, and no api', 0.2, function () {
  if (!l) return false;
  return o.branch === undefined && typeof o.search === 'function' ? true : false;
}, test.limit.quick);
test.run('its search asks the table\'s search with the text trimmed, and answers as a reply', 0.2, async function () {
  if (!l) return false;
  if (typeof o.search !== 'function') return false;
  const got = await o.search(o.args(' ni ', {}), o.verb);
  return searched.length === 1 && searched[0] === 'ni' && got && got.status === 200 && got.body && got.body.items.length === 1 ? true : false;
}, test.limit.quick);
test.run('its columns are whose it is, the path and Revoke, with Revoke the rightmost', 0.2, function () {
  if (!l) return false;
  const cols = (o.columns || []).map(function (c) { return c.field; });
  return JSON.stringify(cols) === '["name","path","revoke"]' ? true : false;
}, test.limit.quick);
test.run('each row is a grantElement, handed the same table and nothing that judges whether a server serves its path', 0.2, function () {
  if (!l) return false;
  const el = o.element({ job_id: 'J1', path: 'fs.search', job: 'Night' }, 'J1\nfs.search');
  return el && el.kind === 'grant' && el.opts.grants === AGENT && !('serves' in el.opts) ? true : false;
}, test.limit.quick);
test.run('it hands its search no matched function, so the whole row is matched', 0.2, function () {
  if (!l) return false;
  return typeof o.matched !== 'function' ? true : false;
}, test.limit.quick);
test.run('the filters the page hands it are its own', 0.2, function () {
  if (!l) return false;
  return o.filters === filters ? true : false;
}, test.limit.quick);
test.run('the selectors the page hands it go to the search as they are, for its 🪣 row', 0.2, function () {
  if (!l) return false;
  return o.selectors === selectors ? true : false;
}, test.limit.quick);

test.run("it is a pane unless told otherwise; given face dropdown, a dropdown, its placeholder and its pick handed on", 0.2, async function () {
  if (!l) return false;
  const n = lists.length;
  const picked = [];
  E.search.grant.list.create({}, { grants: AGENT, face: 'dropdown', placeholder: 'which grant?', pick: function (row, key) { picked.push(key); } });
  await settle();
  const d = lists[n] && lists[n].o;
  if (d && typeof d.pick === 'function') d.pick({ job_id: 'J1' }, 'J1 fs.search');
  return o.face === 'pane' && !!d && d.face === 'dropdown' && d.placeholder === 'which grant?' && picked.length === 1 && picked[0] === 'J1 fs.search' ? true : false;
}, test.limit.quick);

test.run('a list made with no row drawn is a view of the branch its first grant lands in', 0.2, async function () {
  if (noList()) return false;
  const DATA = PAGE_LOAD.runAsPage('spirit/client/script.js');
  const was = global.window.spirit.requireScript;
  global.window.spirit.requireScript = function (q) { return q === 'spirit/client/script.js' ? Promise.resolve(DATA) : was(q); };
  const C = PAGE_LOAD.runAsPage('spirit/grant/client/script.js');
  await settle();
  global.window.spirit.requireScript = was;
  global.window.spirit.grant = Object.assign(global.window.spirit.grant || {}, { client: C });
  if (!C || typeof C.handle !== 'function') return false;
  const GRANTS = { get branch() { return C.handle('rows'); }, key: 'key', label: 'label', search: function () { return Promise.resolve({ items: [], more: false }); },
    revoke: function () { return Promise.resolve({}); }, watch: function (fn) { return C.watch(fn); } };
  const n = lists.length;
  E.search.grant.list.create({}, { grants: GRANTS });
  await settle();
  DATA.takeJob({ id: 'spirit.grant', data: { row: { key: 'K7', path: 'job.list', label: 'First' } } });
  await settle();
  const fresh = lists[n];
  const kept = C.row(C.grantKey('K7', 'job.list'));
  return !!fresh && !!fresh.o.data && fresh.o.data.path === C.branch && kept && kept.label === 'First' ? true : false;
}, test.limit.quick);

test.run('refresh and destroy reach the search element, and its list property is that element', 0.2, function () {
  if (!l) return false;
  const r0 = l.refreshes;
  made.refresh(); made.destroy();
  return l.refreshes === r0 + 1 && l.destroyed === true && made.list === l ? true : false;
}, test.limit.quick);

test.run('list.js names no deprecated and takes no serves, its comments left out', 0.2, function () {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, 'spirit/element/search/grant/list/script.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); } catch (e) { return false; }
  return (src.length > 0 && !/deprecated/i.test(src) && !/\bserves\b/.test(src)) ? true : false;
}, test.limit.quick);

test.run('the revoke column has a fixed width and aligns its button to the right edge', 0.2, function () {
  if (!l) return false;
  const rv = (o.columns || [])[(o.columns || []).length - 1] || {};
  return rv.field === 'revoke' && /^\d+(\.\d+)?(px|em|rem|ch)$/.test(String(rv.width || '')) && rv.align === 'right' ? true : false;
}, test.limit.quick);
