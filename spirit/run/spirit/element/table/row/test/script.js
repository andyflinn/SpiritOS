'use strict';


const S = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const PAGE_LOAD = S.requireScript('spirit/testicle/headLessChrome/script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/element/table/test/row/' + name + tempAsked); }
const OPEN_DBS = [];
{
  const sqlite = require('node:sqlite');
  const RealDb = sqlite.DatabaseSync;
  sqlite.DatabaseSync = class extends RealDb { constructor() { super(...arguments); OPEN_DBS.push(this); } };
}
test.after(function () {
  OPEN_DBS.forEach(function (d) { try { d.close(); } catch (e) {  } });
  try { require('fs').rmSync(tempFolder.path('spirit/element/table/test/row'), { recursive: true, force: true }); } catch (e) {  }
});

const FILE = path.join(__dirname, '..', 'script.js');
const SHARED = path.join(__dirname, '..', '..', 'list', 'script.js');
const AGENT = 'spirit/app/agent/script.js';
const HOME_KEY = 'MCowBQYDK2VwAyEA+home/node+key/for+the+page/test0000000=';
function load(file) { return PAGE_LOAD.runAsPage(file); }
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 10; i++) await tick(); };

function box(name) {
  let html = '';
  const b = { name: name, className: '', style: {}, parts: {}, isConnected: true,
    get innerHTML() { return html; },
    set innerHTML(v) {
      html = String(v); b.parts = {};
      const re = /<([a-z]+)\b[^>]*>/gi; let m;
      while ((m = re.exec(html))) {
        const id = /\bid="([^"]+)"/.exec(m[0]);
        if (id) b.parts[id[1]] = part(m[0]);
      }
    },
    get textContent() { return html.replace(/<[^>]*>/g, ''); },
    set textContent(v) { html = String(v); b.parts = {}; },
    querySelector: function (sel) { return sel.charAt(0) === '#' ? b.parts[sel.slice(1)] || null : null; },
    appendChild: function (c) { return c; },
    addEventListener: function () {},
  };
  return b;
}
function part(tag) {
  const heard = {};
  const value = /\svalue="([^"]*)"/.exec(tag);
  const n = { tag: tag, value: value ? value[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : '',
    checked: /\schecked(\s|>)/.test(tag), isConnected: true, textContent: '', children: [], className: '', style: {},
    addEventListener: function (type, fn) { (heard[type] = heard[type] || []).push(fn); },
    appendChild: function (c) { n.children.push(c); return c; },
    click: function () { (heard.click || []).slice().forEach(function (fn) { fn({}); }); },
    fire: function (type) { (heard[type] || []).slice().forEach(function (fn) { fn({ type: type, target: n }); }); } };
  return n;
}
function the(b, end) { const k = Object.keys(b.parts).filter(function (id) { return id.slice(-end.length - 1) === '-' + end; })[0]; return k ? b.parts[k] : null; }

function world() {
  const w = { calls: [], searches: [], icons: [], arming: [], required: [], answer: null };
  w.branch = new Proxy({}, { get: function (o, table) {
    if (table === 'then') return undefined;
    if (table === 'client') return w.agentRows;
    const dot = String(table).indexOf('.');
    if (dot < 0) return undefined;
    const name = String(table).slice(0, dot);
    const verb = String(table).slice(dot + 1);
    return function (args) {
      w.calls.push({ table: name, verb: verb, args: args });
      const a = w.answer ? w.answer(name, args, verb) : { id: 'KNEW' };
      return a instanceof Error ? Promise.reject(a) : Promise.resolve(a);
    };
  } });
  return w;
}
function refused(why) { const e = new Error('no-such-argument'); e.body = { ok: false, error: 'no-such-argument', extra: { why: why } }; return e; }


let w = null;
let D = null;
let AT = null;
let PE = null;
let rowPath = null;
let BRANCH = null;
const E = {};

test.run('the shared element runs on a window of its own, over the real store, spirit.client', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  w = world();
  global.window = { spirit: { get element() { return this.elements; }, elements: {}, isBrowser: function () { return false; } } };
  global.spirit = global.window.spirit;
  D = load(path.join(RUN, 'spirit', 'client', 'script.js'));
  global.window.spirit.nodeFacts = { key: HOME_KEY };
  rowPath = function (table, id) { return w.agentRows.branch(table) + '/' + id; };
  BRANCH = function (table) { return 'spirit.app.agent/' + table; };
  global.window.spirit.readyPromise = Promise.resolve(global.window.spirit);
  w.fieldInput = { attach: function (el) { return el; } };
  const STANDS = {
    'spirit/element/armingButton/script.js': { attach: function (button, opts) {
      const a = { button: button, opts: opts || {}, armed: false };
      w.arming.push(a);
      button.addEventListener('click', function () { if (!a.armed) { a.armed = true; return; } a.armed = false; if (typeof a.opts.run === 'function') a.opts.run(); });
      return button;
    } },
    'spirit/element/search/script.js': { create: function (host, o) {
      const s = { host: host, o: o, refreshed: 0, destroyed: false, value: '', row: null,
        refresh: function () { s.refreshed += 1; }, destroy: function () { s.destroyed = true; } };
      w.searches.push(s); return s;
    } },
    'spirit/element/search/icon/script.js': { create: function (c, opts) { const sel = { value: (opts && opts.value) || '', opts: opts, container: c }; w.icons.push(sel); c.appendChild(sel); return sel; } },
    'spirit/element/fieldInput/script.js': w.fieldInput,
  };
  global.window.spirit.requireScript = function (p) {
    w.required.push(String(p));
    if (p === AGENT && !w.agentData) {
      w.agentData = true; w.agentRows = load(path.join(RUN, 'spirit', 'app', 'agent', 'client', 'script.js'));
      const sp = global.window.spirit; sp.app = sp.app || {}; sp.app.agent = sp.app.agent || {}; sp.app.agent.client = w.agentRows;
    }
    if (p === AGENT) return Promise.resolve(w.branch);
    if (p === 'spirit/client/script.js') return Promise.resolve(D);
    if (p === 'spirit/element/table/list/script.js') return Promise.resolve(w.shared || {});
    if (Object.prototype.hasOwnProperty.call(STANDS, p)) return Promise.resolve(STANDS[p]);
    return Promise.resolve({});
  };
  S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
  w.shared = load(SHARED);
  await settle();
  AT = function () { return (((global.window.spirit.element || {}).table) || {}); };
  return true;
}, test.limit.quick);
test.run('before row.js runs, the page has no row element', 0.2, function () {
  if (!AT) return false;
  return !AT().row ? true : false;
}, test.limit.quick);
test.run('row.js places spirit.element.table.row, with create', 0.2, async function () {
  if (!AT) return false;
  load(FILE);
  await settle();
  E.agentRow = AT().row;
  return E.agentRow && typeof E.agentRow.create === 'function' ? true : false;
}, test.limit.quick);
test.run('the row element loads the tables\' shared element itself, as part of its tree', 0.2, function () {
  if (!w) return false;
  return w.required.indexOf('spirit/element/table/list/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('the row element registers no other element: agentTable is list.js\'s', 0.2, function () {
  return !/E\.agentTable\s*=/.test(fs.readFileSync(FILE, 'utf8')) ? true : false;
}, test.limit.quick);

const U = { bare: null, made: null };
test.run('agentRow.create, handed a box and no options, throws nothing and says it is not configured', 0.2, async function () {
  if (!E.agentRow) return false;
  U.bare = box('bare');
  let threw = null;
  try { U.made = E.agentRow.create(U.bare, {}); } catch (e) { threw = e; }
  await settle();
  return !threw && !!U.made && /not configured/.test(U.bare.textContent) ? true : false;
}, test.limit.quick);
test.run('the unconfigured row\'s destroy leaves the box empty', 0.2, function () {
  if (!U.made || typeof U.made.destroy !== 'function') return false;
  U.made.destroy();
  return U.bare.innerHTML === '' ? true : false;
}, test.limit.quick);

const FIELDS = [{ field: 'label', label: 'Label', kind: 'name' }, { field: 'url', label: 'URL', kind: 'url' }, { field: 'on', label: 'On', kind: 'bool' }, { field: 'tags', label: 'Tags', kind: 'list' }];
const ROW = { id: 'KR', icon: '', label: 'Row one', url: 'https://one.example', on: true, tags: ['a', 'b'] };
const look = { icon: '🏢', name: 'Persona' };
let ed = null;
let r = null;
test.run('with the row not in its branch, the editor asks persona for a get by its id', 0.2, async function () {
  if (!E.agentRow) return false;
  w.calls.length = 0;
  w.answer = function (table, a, v) { return v === 'get' ? Object.assign({}, ROW) : { id: 'KR' }; };
  ed = box('editor');
  r = E.agentRow.create(ed, { table: 'persona', id: 'KR', added: true, look: look, fields: FIELDS });
  await settle();
  return w.calls.length === 1 && w.calls[0].verb === 'get' && JSON.stringify(w.calls[0].args) === JSON.stringify({ id: 'KR' }) ? true : false;
}, test.limit.quick);
test.run('the editor puts the answer at the persona row\'s path under the node\'s agent branch, where the stream writes it', 0.2, function () {
  if (!ed) return false;
  return w.agentRows.row('persona', 'KR') && w.agentRows.row('persona', 'KR').label === 'Row one' ? true : false;
}, test.limit.quick);
test.run('the editor\'s title row says Add while the row is new', 0.2, function () {
  if (!ed) return false;
  return (/<b>Add<\/b>/).test(ed.innerHTML) && ed.innerHTML.indexOf('Persona') !== -1 ? true : false;
}, test.limit.quick);
test.run('the icon is the editor\'s first field, before the ones the table names (Andy: "the detail panel\'s first input will be the icon")', 0.2, function () {
  if (!ed) return false;
  const ids = Object.keys(ed.parts).map(function (k) { return k.replace(/^ar\d+-/, ''); });
  return ids.indexOf('icon') !== -1 && ids.indexOf('icon') < ids.indexOf('label') ? true : false;
}, test.limit.quick);
test.run('each field shows the row: a line shows its value, a bool its tick, and a list its words split by commas', 0.2, function () {
  if (!ed) return false;
  return the(ed, 'label').value === 'Row one' && the(ed, 'url').value === 'https://one.example' && the(ed, 'on').checked === true && the(ed, 'tags').value === 'a, b'
    ? true : false;
}, test.limit.quick);
test.run('the icon chooser is the shell\'s icon selector, on the table\'s icon while the row has none', 0.2, function () {
  if (!ed) return false;
  const sel = w.icons[w.icons.length - 1];
  return sel && sel.value === '🏢' ? true : false;
}, test.limit.quick);
test.run('the icon selector, made with iconSelector.create in the icon field, stands in that field', 0.2, function () {
  if (!ed) return false;
  const sel = w.icons[w.icons.length - 1];
  return sel && sel.container === the(ed, 'icon') && the(ed, 'icon').children.indexOf(sel) !== -1 ? true : false;
}, test.limit.quick);

const A = { ea: null, ra: null, addBtn: null };
const addButtonOf = function (b) { return Object.keys(b.parts).filter(function (k) { return new RegExp('id="' + k + '"[^>]*>\\s*Add new Persona').test(b.innerHTML); }).map(function (k) { return b.parts[k]; })[0] || null; };
test.run('with no row, the editor asks no get', 0.2, async function () {
  if (!E.agentRow) return false;
  w.calls.length = 0;
  w.answer = function (table, a, v) { return v === 'get' ? { id: 'KADD', icon: '🏢', label: 'Fresh', url: 'https://fresh.example' } : { id: 'KADD' }; };
  A.ea = box('adding');
  A.ra = E.agentRow.create(A.ea, { table: 'persona', id: '', added: true, look: look, required: ['icon', 'label', 'url'],
    fields: [{ field: 'label', label: 'Label', kind: 'name' }, { field: 'url', label: 'URL', kind: 'url' }] });
  await settle(); await settle();
  return !w.calls.some(function (c) { return c.verb === 'get' || (c.args && c.args.op); }) ? true : false;
}, test.limit.quick);
test.run('the editor\'s bottom button says Add new Persona, and there is no Delete', 0.2, function () {
  if (!A.ea) return false;
  const addBtnHtml = /<button[^>]*>\s*Add new Persona\s*<\/button>/.test(A.ea.innerHTML);
  return addBtnHtml && !/>\s*Delete\s*</.test(A.ea.innerHTML) ? true : false;
}, test.limit.quick);
test.run('in Add mode a field changed saves nothing', 0.2, async function () {
  if (!A.ea) return false;
  A.addBtn = addButtonOf(A.ea);
  the(A.ea, 'label').value = 'Fresh';
  the(A.ea, 'label').fire('change'); await settle();
  return !w.calls.some(function (c) { return c.verb === 'add' || c.verb === 'set' || (c.args && c.args.op); }) ? true : false;
}, test.limit.quick);
test.run('pressed with the URL empty, Add makes nothing and says the URL is missing', 0.2, async function () {
  if (!A.ea) return false;
  if (A.addBtn) A.addBtn.click(); await settle();
  const said = A.ea.innerHTML + ' ' + Object.keys(A.ea.parts).map(function (k) { return String(A.ea.parts[k].textContent || ''); }).join(' ');
  return !w.calls.some(function (c) { return c.verb === 'add' || (c.args && c.args.op); }) && /url/i.test(said) && /not added|missing|required/i.test(said)
    ? true : false;
}, test.limit.quick);
test.run('with every mandatory field filled, Add adds the whole row once, asking persona to add its icon, label and url', 0.2, async function () {
  if (!A.ea) return false;
  the(A.ea, 'url').value = 'https://fresh.example';
  const addBtn2 = addButtonOf(A.ea) || A.addBtn;
  if (addBtn2) addBtn2.click(); await settle(); await settle();
  const adds = w.calls.filter(function (c) { return c.verb === 'add'; });
  return adds.length === 1 && adds[0].table === 'persona' && adds[0].args.icon === '🏢' && adds[0].args.label === 'Fresh' && adds[0].args.url === 'https://fresh.example'
    ? true : false;
}, test.limit.quick);
test.run('once added, the editor is the new row\'s, with the title Change', 0.2, function () {
  if (!A.ea) return false;
  const head = the(A.ea, 'head');
  const title = head && typeof head.innerHTML === 'string' ? head.innerHTML : A.ea.innerHTML;
  const verdict = /<b>Change<\/b>/.test(title) && !/Add new Persona/.test(title) ? true : false;
  A.ra.destroy();
  return verdict;
}, test.limit.quick);

test.run('a row written to its path shows at once, with nothing listening by hand', 0.2, async function () {
  if (!ed) return false;
  D.mergePath(rowPath('persona', 'KR'), { label: 'From the stream' });
  await settle();
  return the(ed, 'label').value === 'From the stream' ? true : false;
}, test.limit.quick);

const sets = function () { return w.calls.filter(function (c) { return c.verb === 'set'; }); };
test.run('the editor has no Save button', 0.2, function () {
  if (!ed) return false;
  return !the(ed, 'save') && !/>\s*Save\s*</.test(ed.innerHTML) ? true : false;
}, test.limit.quick);
test.run('changing the label saves the whole row at once, every field and its icon, and no field it does not show', 0.2, async function () {
  if (!ed) return false;
  w.calls.length = 0;
  the(ed, 'label').value = 'Typed';
  the(ed, 'label').fire('change'); await settle();
  const whole = sets()[0];
  return sets().length === 1 && whole.table === 'persona' && JSON.stringify(whole.args) === JSON.stringify({ id: 'KR', icon: '🏢', label: 'Typed', url: 'https://one.example', on: true, tags: JSON.stringify(['a', 'b']) })
    ? true : false;
}, test.limit.quick);
test.run('the editor draws nothing it typed into the row: the row changes only by the server\'s stream', 0.2, function () {
  if (!ed) return false;
  return w.agentRows.row('persona', 'KR').label === 'From the stream' ? true : false;
}, test.limit.quick);
test.run('a tick changed saves the whole row too, with the label as typed', 0.2, async function () {
  if (!ed) return false;
  D.mergePath(rowPath('persona', 'KR'), { label: 'Typed' }); await settle();
  w.calls.length = 0;
  the(ed, 'on').checked = false;
  the(ed, 'on').fire('change'); await settle();
  return sets().length === 1 && sets()[0].args.on === false && sets()[0].args.label === 'Typed' ? true : false;
}, test.limit.quick);
test.run('a refused save says the server\'s reason', 0.2, async function () {
  if (!ed) return false;
  w.calls.length = 0;
  w.answer = function () { return refused('persona: url must be a url'); };
  the(ed, 'url').value = 'not a url';
  the(ed, 'url').fire('change'); await settle();
  const verdict = /Not saved: persona: url must be a url/.test(ed.innerHTML + ' ' + String((the(ed, 'note') || {}).textContent || ''))
    ? true : false;
  w.answer = function () { return { id: 'KR' }; };
  the(ed, 'url').value = 'https://one.example';
  the(ed, 'url').fire('change'); await settle();
  return verdict;
}, test.limit.quick);

test.run('the editor\'s Delete button is an armingButton, loaded by the editor itself', 0.2, function () {
  if (!ed) return false;
  w.calls.length = 0;
  w.answer = function () { return { id: 'KR' }; };
  return w.required.indexOf('spirit/element/armingButton/script.js') !== -1 && w.arming.some(function (a) { return a.button === the(ed, 'delete'); })
    ? true : false;
}, test.limit.quick);
test.run('a first press of Delete deletes nothing: it arms', 0.2, async function () {
  if (!ed) return false;
  the(ed, 'delete').click(); await settle();
  return !w.calls.some(function (c) { return c.verb === 'delete' || (c.args && c.args.op); }) ? true : false;
}, test.limit.quick);
test.run('the second press of Delete asks persona once to delete the row by its id', 0.2, async function () {
  if (!ed) return false;
  the(ed, 'delete').click(); await settle();
  const deletes = w.calls.filter(function (c) { return c.verb === 'delete'; });
  return deletes.length === 1 && JSON.stringify(deletes[0].args) === JSON.stringify({ id: 'KR' }) ? true : false;
}, test.limit.quick);
test.run('once the row is deleted from its branch, the editor says Deleted.', 0.2, async function () {
  if (!ed) return false;
  D.delPath(rowPath('persona', 'KR')); await settle();
  return (/Deleted\./).test(ed.innerHTML) ? true : false;
}, test.limit.quick);

let ed2 = null;
let r2 = null;
test.run('the editor asks persona for a get by its id, though the branch holds a row', 0.2, async function () {
  if (!E.agentRow) return false;
  w.calls.length = 0;
  w.answer = function (table, a, v) { return v === 'get' ? { id: 'KS', icon: '🧪', label: 'Seated', url: 'https://whole.example' } : { id: 'KS' }; };
  D.setPath(rowPath('persona', 'KS'), { id: 'KS', icon: '🧪', label: 'Seated' });
  ed2 = box('editor2');
  r2 = E.agentRow.create(ed2, { table: 'persona', id: 'KS', added: false, look: look, fields: FIELDS });
  await settle();
  return w.calls.length === 1 && w.calls[0].verb === 'get' && JSON.stringify(w.calls[0].args) === JSON.stringify({ id: 'KS' }) ? true : false;
}, test.limit.quick);
test.run('the whole row then goes where the stream writes it, with its fields shown', 0.2, function () {
  if (!ed2) return false;
  return w.agentRows.row('persona', 'KS') && w.agentRows.row('persona', 'KS').url === 'https://whole.example' && the(ed2, 'url') && the(ed2, 'url').value === 'https://whole.example'
    ? true : false;
}, test.limit.quick);
test.run('the editor says Change when opened from the list', 0.2, function () {
  if (!ed2) return false;
  return the(ed2, 'label').value === 'Seated' && /<b>Change<\/b>/.test(ed2.innerHTML) ? true : false;
}, test.limit.quick);
test.run('the icon chooser shows the row\'s own icon', 0.2, function () {
  if (!ed2) return false;
  return w.icons[w.icons.length - 1].value === '🧪' ? true : false;
}, test.limit.quick);
test.run('once destroyed, the editor empties its box and hears its row no more', 0.2, async function () {
  if (!ed2) return false;
  r2.destroy();
  D.mergePath(rowPath('persona', 'KS'), { label: 'After' }); await settle();
  const verdict = ed2.innerHTML === '' ? true : false;
  if (r) r.destroy();
  return verdict;
}, test.limit.quick);

const O = { eo: null, ro: null, before: 0, asked: [] };
test.run('an output field with shown() shows the words it resolves to for the row\'s value', 0.2, async function () {
  if (!E.agentRow) return false;
  w.calls.length = 0;
  w.answer = function (table, a, v) { return v === 'get' ? { id: 'KM', icon: '🧠', label: 'A model', offer: 'KOUT' } : { id: 'KM' }; };
  O.before = w.searches.length;
  O.eo = box('output');
  O.ro = E.agentRow.create(O.eo, { table: 'model', id: 'KM', added: false, look: look,
    fields: [{ field: 'label', label: 'Label', kind: 'name' }, { field: 'offer', label: 'Provider', kind: 'output', shown: function (v) { O.asked.push(v); return Promise.resolve('🅰 localchat'); } }] });
  await settle(); await settle();
  const el = the(O.eo, 'offer');
  return (O.asked[O.asked.length - 1] === 'KOUT' && !!el && el.textContent === '🅰 localchat') || false;
}, test.limit.quick);
test.run('the output field has no picker and no input', 0.2, function () {
  if (!O.eo) return false;
  return w.searches.length === O.before && !/<input[^>]*id="[^"]*-offer"/.test(O.eo.innerHTML) ? true : false;
}, test.limit.quick);
test.run('a save of the row never sends the output field', 0.2, async function () {
  if (!O.eo) return false;
  the(O.eo, 'label').value = 'Renamed';
  the(O.eo, 'label').fire('change'); await settle();
  const set = w.calls.filter(function (c) { return c.verb === 'set'; })[0];
  const verdict = set && set.args.label === 'Renamed' && !('offer' in set.args) ? true : false;
  O.ro.destroy();
  return verdict;
}, test.limit.quick);

const J = { scratch: '', sctx: null, ep: null, rp: null, before: 0 };
test.after(function () { if (J.scratch) fs.rmSync(J.scratch, { recursive: true, force: true }); });
const viaTables = function (name, a) {
  const at = String(name).split('.');
  try { return J.sctx.tables[at[0]].verbs[at[1]].handler(a); } catch (e) { return refused(String((e.extra && e.extra.why) || e.message)); }
};
const pickIn = function (table, key) {
  const s = w.searches.slice(J.before).filter(function (x) { return x.o && x.o.verb === table + '.search'; }).pop();
  if (!s) return false;
  s.value = key; s.row = { id: key, label: table };
  if (typeof s.o.pick === 'function') s.o.pick(s.row, key);
  return true;
};
test.run('picking a model saves the persona, and nothing says Not saved', 0.2, async function () {
  if (!E.agentRow) return false;
  const { DatabaseSync } = require('node:sqlite');
  J.scratch = ownTemp('spirit-list');
  J.sctx = { db: new DatabaseSync(path.join(J.scratch, 'agent.db')), dbFile: path.join(J.scratch, 'agent.db'), tables: {}, publish: function () {} };
  const pageSpiritObj = global.spirit;
  global.spirit = require(path.join(RUN, 'spirit', 'script.js'));
  try {
    ['model', 'persona'].forEach(function (n) { J.sctx.tables[n] = S.requireScript('spirit/app/agent/' + n + '/script.js').table(J.sctx); });
  } finally { global.spirit = pageSpiritObj; }
  w.calls.length = 0;
  w.answer = function (table, a, v) { return viaTables(table + '.' + v, a); };
  const M = viaTables('model.add', { label: 'a-model' }).id;
  const PE = viaTables('persona.add', { icon: '🎭', label: 'Another reviewer', persona: 'You also review.' }).id;
  J.before = w.searches.length;
  J.ep = box('real-persona');
  J.rp = E.agentRow.create(J.ep, { table: 'persona', id: PE, added: false, look: look, fields: [{ field: 'label', label: 'Label', kind: 'name' },
    { field: 'model', label: 'Model', kind: 'pick', pick: 'model' }] });
  await settle(); await settle();
  const picked = pickIn('model', M); await settle(); await settle();
  const after = viaTables('persona.get', { id: PE });
  const said = J.ep.innerHTML + ' ' + Object.keys(J.ep.parts).map(function (k) { return String(J.ep.parts[k].textContent || ''); }).join(' ');
  const verdict = picked && after.model === M && !/Not saved/.test(said) ? true : false;
  J.rp.destroy();
  return verdict;
}, test.limit.quick);

const B = { node: null, chrome: null, persona: '' };
test.after(async function () {
  try { if (B.chrome && B.chrome.kid) B.chrome.kid.kill(); } catch (e) {  }
  try { if (B.node) await B.node.release(); } catch (e) {  }
});
async function nodeAsk(table, args) {
  if (!B.node || !B.node.up) return null;
  try {
    const r = await fetch(B.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.app.agent.' + table, args: args }) });
    return r.status === 200 ? await r.json() : null;
  } catch (e) { return null; }
}
const inPage = function (expr) { return B.chrome && B.chrome.evaluate ? B.chrome.evaluate(expr) : Promise.resolve(undefined); };
const saysIn = "((document.querySelector('#zzcode [id$=\"-note\"]') || {}).textContent || '')";
async function editorOf(table, id) {
  await inPage("(function () { if (window.zzrow) window.zzrow.destroy(); var old = document.getElementById('zzcode'); if (old) old.remove();" +
    " var d = document.createElement('div'); d.id = 'zzcode'; d.className = 'fill'; d.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:700px;background:#fff;z-index:99999;display:flex;flex-direction:column'; document.body.appendChild(d);" +
    " return spirit.readyPromise.then(function (s) { return s.requireScript('spirit/element/table/" + table + "/row/script.js'); }).then(function (R) { window.zzrow = R.create(d, " + JSON.stringify(String(id)) + "); return true; }); }())");
  return PAGE_LOAD.until(function () { return inPage("!!(document.querySelector('#zzcode .CodeMirror') || {}).CodeMirror"); }, 10000);
}
async function typeAndLeave(words) {
  const there = await inPage("(function () { var c = (document.querySelector('#zzcode .CodeMirror') || {}).CodeMirror; if (!c) return false; c.focus(); c.setCursor(c.lineCount(), 0); return c.hasFocus(); }())");
  if (!there) return false;
  await B.chrome.send('Input.insertText', { text: words });
  if (!(await cmHas(words))) return false;
  return inPage("(function () { var i = document.querySelector('#zzcode [id$=\"-label\"]'); if (!i) return false; i.focus(); return document.activeElement === i; }())");
}
const cmHas = function (words) { return PAGE_LOAD.until(function () { return inPage("(function () { var c = (document.querySelector('#zzcode .CodeMirror') || {}).CodeMirror; return !!c && c.getValue().indexOf(" + JSON.stringify(words) + ") !== -1; }())"); }, 4000); };
const holds = function (table, field, id, words) {
  return PAGE_LOAD.until(async function () { const r = await nodeAsk(table + '.get', { id: id }); return !!r && String(r[field] || '').indexOf(words) !== -1; }, 4000);
};
const saysSaved = function () { return PAGE_LOAD.until(async function () { return String(await inPage(saysIn)) === 'Saved.'; }, 4000); };

test.run('a scratch node comes up with a persona, and Chrome on its page', 0.2, async function () {
  B.node = await PAGE_LOAD.providedNode({ servers: ['spirit.app.agent'] });
  if (!B.node || !B.node.up) return false;
  const up = await PAGE_LOAD.until(async function () { return !!(await nodeAsk('debug', {})); }, 15000);
  const p = await nodeAsk('persona.add', { icon: '🧙', label: 'zzPersona', persona: 'first' });
  B.persona = (p && p.id) || '';
  B.chrome = await PAGE_LOAD.providedPage(PAGE_LOAD.findChrome());
  if (!B.chrome || B.chrome.error) return false;
  await B.chrome.send('Page.navigate', { url: B.node.base + '/' });
  const page = await PAGE_LOAD.until(function () { return inPage('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  return (!!up && B.persona !== '' && !!page) || false;
}, test.limit.slow, { why: 'a node and a browser are started' });
const LEFT = {};
async function saved(table) {
  if (!B[table] || !(await editorOf(table, B[table]))) return false;
  LEFT[table] = !!(await typeAndLeave(' zzone'));
  return (LEFT[table] && !!(await holds(table, table, B[table], 'zzone'))) || false;
}
async function said(table) { return (LEFT[table] && !!(await saysSaved())) || false; }
async function savedAgain(table) {
  if (!LEFT[table]) return false;
  await saysSaved();
  await cmHas('zzone');
  const again = !!(await typeAndLeave(' zztwo'));
  return (again && !!(await holds(table, table, B[table], 'zztwo'))) || false;
}
const HELD = { why: 'it waits for the node to hold it' };
const SAID = { why: 'it waits for the page to say it' };
test.run('a persona\'s text typed and left is saved', 0.2, function () { return saved('persona'); }, test.limit.slow, HELD);
test.run('a persona\'s text typed and left says Saved.', 0.2, function () { return said('persona'); }, test.limit.slow, SAID);
test.run('a persona\'s text typed and left a second time is saved too', 0.2, function () { return savedAgain('persona'); }, test.limit.slow, HELD);
test.run('a persona\'s text typed and not yet left is saved when its editor is closed', 0.2, async function () {
  if (!B.persona || !(await editorOf('persona', B.persona))) return false;
  const heldRow = await nodeAsk('persona.get', { id: B.persona });
  await cmHas(String((heldRow && heldRow.persona) || ''));
  const there = await inPage("(function () { var c = document.querySelector('#zzcode .CodeMirror').CodeMirror; c.focus(); c.setCursor(c.lineCount(), 0); return c.hasFocus(); }())");
  if (!there) return false;
  await B.chrome.send('Input.insertText', { text: ' zzclosed' });
  if (!(await cmHas(' zzclosed'))) return false;
  await inPage('window.zzrow.destroy(); window.zzrow = null; true');
  return !!(await holds('persona', 'persona', B.persona, 'zzclosed')) || false;
}, test.limit.slow, HELD);
