'use strict';

// spirit/run/spirit/app/agent/element/table/row/test/script.js
// The tests of spirit/app/agent/element/table/row/script.js, and of no other module (spec: ./row.md; goal/G41.4, goal/G41.28).
// Its tables' shared element (../list/script.js, spirit.app.agent.element.table.list) is part of its tree and runs real beside it.
// The browser file runs in node on a window of its own, over the real store, spirit.client (spirit/client/script.js). The boxes,
// the probabilitySearch element, the icon selector and the agent server's interface are stubs that keep what was asked
// of them; the agent server answers as rowTable.js does.
// One test.run per test (goal/G47.2): each test does its step and judges it; what the steps make is kept below for the
// tests after them.

// spirit.js first (goal/G47.1 box v73, Andy: "if a module requires anything, it must require spirit.js first").
const S = require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = S.requireScript('spirit/testicle/headLessChrome/script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE DOOR (goal/G47.1, the box, no pollution: "One helper on the spirit object hands a process
// its temp folder, made empty when asked; nothing else builds a temp path"): each under its suite's route, removed after.
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/app/agent/element/table/test/row/' + name + tempAsked); }
// THE DATABASES IT OPENS ARE CLOSED BEFORE ITS TEMP FOLDER GOES (goal/G47.1, no pollution; testicle's "it leaves no temp
// folder behind", red on Andy's node 2026-11-18): Windows deletes no open file, so a database still open kept the folder.
// Every DatabaseSync opened from here on, by the test or by what it requires, is recorded and closed first.
const OPEN_DBS = [];
{
  const sqlite = require('node:sqlite');
  const RealDb = sqlite.DatabaseSync;
  sqlite.DatabaseSync = class extends RealDb { constructor() { super(...arguments); OPEN_DBS.push(this); } };
}
test.after(function () {
  OPEN_DBS.forEach(function (d) { try { d.close(); } catch (e) { /* closed */ } });
  try { require('fs').rmSync(tempFolder.path('spirit/app/agent/element/table/test/row'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ }
});

const FILE = path.join(__dirname, '..', 'script.js');
const SHARED = path.join(__dirname, '..', '..', 'list', 'script.js');
const AGENT = 'spirit/app/agent/script.js';
// The page's own node, as node.card answers it: a public key in base64, its + and / kept, so the data set names it in
// base64url (the store's nodeId).
const HOME_KEY = 'MCowBQYDK2VwAyEA+home/node+key/for+the+page/test0000000=';
function load(file) { return PAGE_LOAD.runAsPage(file); }
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 10; i++) await tick(); };

// ── the stubs ──────────────────────────────────────────────────────────────────────────────────────────────────────
// A box: its markup makes a part per id, each with its tag's value and its own listeners; a new markup makes new parts.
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
    // An edit finished, as the browser says it: change, then a blur.
    fire: function (type) { (heard[type] || []).slice().forEach(function (fn) { fn({ type: type, target: n }); }); } };
  return n;
}
// The parts of a box whose id ends in the given name.
function the(b, end) { const k = Object.keys(b.parts).filter(function (id) { return id.slice(-end.length - 1) === '-' + end; })[0]; return k ? b.parts[k] : null; }

// The world: the agent server's interface answering as rowTable.js does, the searches made, the icon selectors made.
function world() {
  const w = { calls: [], searches: [], icons: [], arming: [], required: [], answer: null };
  // Not a thenable: Promise.resolve hands the interface itself on.
  w.branch = new Proxy({}, { get: function (o, table) {
    if (table === 'then') return undefined;
    // ITS ROWS ON THE BRANCH, AT ITS CLIENT (goal/G49.38: no old-shape branch is left, so no .data; goal/G49.39: a branch's rows live at
    // spirit.<branch path>.client): the real client/script.js's, once it has run.
    if (table === 'client') return w.agentRows;
    // A table's actions, each a verb of its own (goal/G49.50), bound on the branch by its whole name, as a branch binds a
    // dotted verb: agent['<table>.<action>'](args).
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


// What the tests make, for the tests after them.
let w = null;
let D = null;
let AT = null;
let PE = null;
let rowPath = null;
let BRANCH = null;
const E = {};

// ── its file ──
test.run('the shared element runs on a window of its own, over the real store, spirit.client', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  w = world();
  global.window = { spirit: { get element() { return this.elements; }, elements: {}, isBrowser: function () { return false; } } };
  global.spirit = global.window.spirit;
  // THE STORE AS THE LOADER HANDS IT BACK (goal/G49.23: no spirit.required), and handed as requireScript's answer below.
  D = load(path.join(RUN, 'spirit', 'client', 'script.js'));
  // THE WINDOW AS THE PAGE NOW STARTS (goal/G41.28): the data set knows its home node, the page's own, from node.card,
  // kept as spirit.nodeFacts.key; the row element requires the agent branch's interface (spirit/app/agent/script.js), which brings
  // its data.js; the stand-in require below runs that data.js through the real one, which in node reads it from its own
  // disk. The agent branch's data.js (spirit/app/agent/client/script.js) keeps the tables' branches, spirit.app.agent/<table>, and answers them through
  // what it put out, its reads (w.agentRows; goal/G49.23: the store hands out no branch by name), the branch named by the app's id (goal/G49.19).
  global.window.spirit.nodeFacts = { key: HOME_KEY };
  // A row's whole path in its table's branch, as the agent branch's cache manager names it.
  rowPath = function (table, id) { return w.agentRows.branch(table) + '/' + id; };
  BRANCH = function (table) { return 'spirit.app.agent/' + table; };
  global.window.spirit.readyPromise = Promise.resolve(global.window.spirit);
  // EACH PART'S ANSWER IS requireScript's (goal/G49.9, box v5: "a test hands its stand-ins as requireScript's answers ... never by
  // writing them into spirit.required"; Andy: "spirit.requireScript must allways return either an object or a function... or
  // fail/throw"): the agent branch, the real shared element as it loaded, and stand-ins for the parts tested in their own folders
  // (the are-you-sure button, the search and the icon search, fieldInput); any other part an empty object.
  w.fieldInput = { attach: function (el) { return el; } };
  const STANDS = {
    // The are-you-sure button (spirit/element/armingButton/script.js): its first press arms, its second runs, as the real one.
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
    // The shell's element shape (goal/G41.19): create(container, options) appends the dropdown and answers it.
    'spirit/element/search/icon/script.js': { create: function (c, opts) { const sel = { value: (opts && opts.value) || '', opts: opts, container: c }; w.icons.push(sel); c.appendChild(sel); return sel; } },
    'spirit/element/fieldInput/script.js': w.fieldInput,
  };
  global.window.spirit.requireScript = function (p) {
    w.required.push(String(p));
    // The agent branch's interface brings its data.js, as the real api.js does: run once, as the page runs it, into
    // this page's store (branch data).
    if (p === AGENT && !w.agentData) {
      w.agentData = true; w.agentRows = load(path.join(RUN, 'spirit', 'app', 'agent', 'client', 'script.js'));
      // AT ITS PLACE, AS THE PAGE'S LOADER PUTS IT (goal/G49.39, box v12: "a branch's rows live at spirit.<branch path>.client"): the store
      // finds the agent branch's rows on the client object there.
      const sp = global.window.spirit; sp.app = sp.app || {}; sp.app.agent = sp.app.agent || {}; sp.app.agent.client = w.agentRows;
    }
    if (p === AGENT) return Promise.resolve(w.branch);
    // The store, the real one run above (goal/G49.23: the elements and data.js keep it as handed back).
    if (p === 'spirit/client/script.js') return Promise.resolve(D);
    if (p === 'spirit/app/agent/element/table/list/script.js') return Promise.resolve(w.shared || {});
    if (Object.prototype.hasOwnProperty.call(STANDS, p)) return Promise.resolve(STANDS[p]);
    return Promise.resolve({});
  };
  S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
  // Its tree as the page loads it: the shared element first, then this file.
  w.shared = load(SHARED);
  await settle();
  // At its path on the spirit object itself (goal/G49.23: no spirit.required).
  AT = function () { return ((((global.window.spirit.app || {}).agent || {}).element || {}).table || {}); };
  return true;
}, test.limit.quick);
test.run('before row.js runs, the page has no row element', 0.2, function () {
  if (!AT) return false;
  return !AT().row ? true : false;
}, test.limit.quick);
test.run('row.js places spirit.app.agent.element.table.row, with create', 0.2, async function () {
  if (!AT) return false;
  load(FILE);
  await settle();
  // One file, one element (goal/G41.28; the general test: a file registers one element). goal/G43.32: at its path,
  // spirit.app.agent.element.table.row (goal/G49.23).
  E.agentRow = AT().row;
  return E.agentRow && typeof E.agentRow.create === 'function' ? true : false;
}, test.limit.quick);
test.run('the row element loads the tables\' shared element itself, as part of its tree', 0.2, function () {
  if (!w) return false;
  return w.required.indexOf('spirit/app/agent/element/table/list/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('the row element registers no other element: agentTable is list.js\'s', 0.2, function () {
  return !/E\.agentTable\s*=/.test(fs.readFileSync(FILE, 'utf8')) ? true : false;
}, test.limit.quick);

// ── unconfigured, the row says so and throws nothing (goal/G41.19, box v23) ──
// The general test mounts every element by itself, handed nothing; the shared element says it is not configured.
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

// ── a row's editor: from the server's get, put where the stream writes it ──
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

// ── the Add mode: "Add new <name>", and nothing made until every mandatory field is filled (goal/G41.21) ──
// Andy: "with an "Add new <persona|job>" button at the bottom. Only when all fields, including icon, are filled,
// will the "Add" button not respopnd with an error."; "# mandatory fields (server AND ui) - provider: icon, label,
// valid URL". The table hands its editor its mandatory fields, as its server names them (o.required).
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
  // The form is drawn once (goal/G49.48): the title then stands in its own part, written there alone.
  const head = the(A.ea, 'head');
  const title = head && typeof head.innerHTML === 'string' ? head.innerHTML : A.ea.innerHTML;
  const verdict = /<b>Change<\/b>/.test(title) && !/Add new Persona/.test(title) ? true : false;
  A.ra.destroy();
  return verdict;
}, test.limit.quick);

// ── the editor follows its row in the store ──
test.run('a row written to its path shows at once, with nothing listening by hand', 0.2, async function () {
  if (!ed) return false;
  D.mergePath(rowPath('persona', 'KR'), { label: 'From the stream' });
  await settle();
  return the(ed, 'label').value === 'From the stream' ? true : false;
}, test.limit.quick);

// ── a field changed saves the whole row at once; there is no Save (goal/G41.21) ──
// Andy: "and why the fuck does a row not automatically save when i make a change to a field?", and on Q2, does the Save
// button go: "yes, send the whole row for update. it costs nothing, and we don't need more fucking verbs than
// necessary."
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
  // The whole row as the editor shows it: every field, the icon its chooser shows (the table's while the row has none:
  // "all table rows will have an icon, by default the tables icon").
  return sets().length === 1 && whole.table === 'persona' && JSON.stringify(whole.args) === JSON.stringify({ id: 'KR', icon: '🏢', label: 'Typed', url: 'https://one.example', on: true, tags: JSON.stringify(['a', 'b']) })
    ? true : false;
}, test.limit.quick);
test.run('the editor draws nothing it typed into the row: the row changes only by the server\'s stream', 0.2, function () {
  if (!ed) return false;
  return w.agentRows.row('persona', 'KR').label === 'From the stream' ? true : false;
}, test.limit.quick);
test.run('a tick changed saves the whole row too, with the label as typed', 0.2, async function () {
  if (!ed) return false;
  // The server takes it and its stream says so, as rowTable publishes every row it changes.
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

// ── Delete is an are-you-sure button; the stream says it is gone (goal/G41.21) ──
// Andy: "and why are the 'Delete' buttons in the detail panels not armingButtons?"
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

// ── a row already in its branch is read whole by get (goal/G41.18) ──
// A search answers only what a list shows (Andy: "only the ID and the fields shown in a table"), so a row in the branch
// may be that slim row: the editor asks get as it opens, whatever the branch holds (Andy: "that exactly what GET is
// for, to bring in the rest for detail panels etc...").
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

// ── an output field shows, and is never picked or sent (goal/G41.21) ──
// Andy: "In model, the fucking <provider> field is OUTPUT ONLY. I NEVER ordered a fucking picker for that.............".
// goal/G49.48: the model's pairing is such a field, shown in the words its shown(value) resolves to.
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

// ── a pick on a real job row saves, whatever else is unpicked (goal/G41.21) ──
// Andy: "when i pick a persona, provider, or a bundle, the UI responds to ALL three of those picker changes with exactly
// these words: "Not saved: agent.job: provider must be a peer's public key".... WTF!", and "that message could not be more
// stupid, when the user just selected a key by label for the respective table!!!!!". The server here is the real job,
// persona and model tables on a scratch agent.db: a job whose persona and model are not picked yet.
const J = { scratch: '', sctx: null, ej: null, rj: null, before: 0, PZ: '', JZ: '' };
test.after(function () { if (J.scratch) fs.rmSync(J.scratch, { recursive: true, force: true }); });
// A verb asked of the real tables by its name, <table>.<action> (goal/G49.50).
const viaTables = function (name, a) {
  const at = String(name).split('.');
  try { return J.sctx.tables[at[0]].verbs[at[1]].handler(a); } catch (e) { return refused(String((e.extra && e.extra.why) || e.message)); }
};
const saidNow = function () { return J.ej.innerHTML + ' ' + Object.keys(J.ej.parts).map(function (k) { return String(J.ej.parts[k].textContent || ''); }).join(' '); };
const pickIn = function (table, key) {
  const s = w.searches.slice(J.before).filter(function (x) { return x.o && x.o.verb === table + '.search'; }).pop();
  if (!s) return false;
  s.value = key; s.row = { id: key, label: table };
  if (typeof s.o.pick === 'function') s.o.pick(s.row, key);
  return true;
};
test.run('picking a persona, with the model not picked yet, saves the job with the persona picked, and nothing says Not saved', 0.2, async function () {
  if (!E.agentRow) return false;
  const { DatabaseSync } = require('node:sqlite');
  J.scratch = ownTemp('spirit-list');
  J.sctx = { db: new DatabaseSync(path.join(J.scratch, 'agent.db')), dbFile: path.join(J.scratch, 'agent.db'), tables: {}, publish: function () {} };
  // A server runs in node, where spirit is spirit.js itself (goal/G43.32); the page's stand-in is the global spirit only
  // for the page's scripts.
  const pageSpiritObj = global.spirit;
  global.spirit = require(path.join(RUN, 'spirit', 'script.js'));
  try {
    ['model', 'persona', 'job'].forEach(function (n) { J.sctx.tables[n] = S.requireScript('spirit/app/agent/' + n + '/script.js').table(J.sctx); });
  } finally { global.spirit = pageSpiritObj; }
  J.PZ = viaTables('persona.add', { icon: '🎭', label: 'A reviewer', persona: 'You review.' }).id;
  J.JZ = viaTables('job.add', { icon: '📋', label: 'A job' }).id;
  w.calls.length = 0;
  w.answer = function (table, a, v) { return viaTables(table + '.' + v, a); };
  J.before = w.searches.length;
  J.ej = box('real-job');
  J.rj = E.agentRow.create(J.ej, { table: 'job', id: J.JZ, added: false, look: look, fields: [{ field: 'label', label: 'Label', kind: 'name' },
    { field: 'persona', label: 'Persona', kind: 'pick', pick: 'persona' }, { field: 'model', label: 'Model', kind: 'pick', pick: 'model' }] });
  await settle(); await settle();
  const picked = pickIn('persona', J.PZ); await settle(); await settle();
  const after = viaTables('job.get', { id: J.JZ });
  return picked && after.persona === J.PZ && !/Not saved/.test(saidNow()) ? true : false;
}, test.limit.quick);
// A JOB HAS NO MODEL NOW (goal/G49.51, box v15, point 2: "A cognitive job loses its model field. A persona keeps its model."): the
// model is picked in a persona's row, the real persona table on the same scratch agent.db.
test.run('picking a model saves the persona, and nothing says Not saved', 0.2, async function () {
  if (!J.ej) return false;
  J.rj.destroy();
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

// ── a code field left is saved, and says so (goal/G49.48) ──
// Andy: "in agent, those codeMirror items, they don't report \"saved\" and don't save when left....", and "flaky is it,
// sometimes they save but i can't tell." A real node and a real page: the persona's and the job's editors as the app mounts
// them, typed into with the keyboard and left for the label field. Nothing else of the row is changed.
const B = { node: null, chrome: null, persona: '', job: '' };
test.after(async function () {
  try { if (B.chrome && B.chrome.kid) B.chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (B.node) await B.node.release(); } catch (e) { /* gone */ }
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
// The table's editor for the row, mounted alone on the node's page, drawn with its code field.
async function editorOf(table, id) {
  await inPage("(function () { if (window.zzrow) window.zzrow.destroy(); var old = document.getElementById('zzcode'); if (old) old.remove();" +
    " var d = document.createElement('div'); d.id = 'zzcode'; d.className = 'fill'; d.style.cssText = 'position:fixed;left:0;top:0;width:900px;height:700px;background:#fff;z-index:99999;display:flex;flex-direction:column'; document.body.appendChild(d);" +
    " return spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/table/" + table + "/row/script.js'); }).then(function (R) { window.zzrow = R.create(d, " + JSON.stringify(String(id)) + "); return true; }); }())");
  return PAGE_LOAD.until(function () { return inPage("!!(document.querySelector('#zzcode .CodeMirror') || {}).CodeMirror"); }, 10000);
}
// Typed at the end of the code field as a keyboard types, then left: the focus goes to the label field.
async function typeAndLeave(words) {
  const there = await inPage("(function () { var c = (document.querySelector('#zzcode .CodeMirror') || {}).CodeMirror; if (!c) return false; c.focus(); c.setCursor(c.lineCount(), 0); return c.hasFocus(); }())");
  if (!there) return false;
  await B.chrome.send('Input.insertText', { text: words });
  // A person pauses before they click away: the editor has taken the typing in.
  await PAGE_LOAD.sleep(400);
  if (!(await inPage("document.querySelector('#zzcode .CodeMirror').CodeMirror.getValue().indexOf(" + JSON.stringify(words) + ") !== -1"))) return false;
  return inPage("(function () { var i = document.querySelector('#zzcode [id$=\"-label\"]'); if (!i) return false; i.focus(); return document.activeElement === i; }())");
}
const holds = function (table, field, id, words) {
  return PAGE_LOAD.until(async function () { const r = await nodeAsk(table + '.get', { id: id }); return !!r && String(r[field] || '').indexOf(words) !== -1; }, 4000);
};
const saysSaved = function () { return PAGE_LOAD.until(async function () { return String(await inPage(saysIn)) === 'Saved.'; }, 4000); };

test.run('a scratch node comes up with a persona and a job, and Chrome on its page', 0.2, async function () {
  B.node = await PAGE_LOAD.scratchNode({ servers: ['spirit.app.agent'] });
  if (!B.node || !B.node.up) return false;
  const up = await PAGE_LOAD.until(async function () { return !!(await nodeAsk('DEBUG', {})); }, 15000);
  const p = await nodeAsk('persona.add', { icon: '🧙', label: 'zzPersona', persona: 'first' });
  const j = await nodeAsk('job.add', { icon: '🧰', label: 'zzJob', job: 'first' });
  B.persona = (p && p.id) || '';
  B.job = (j && j.id) || '';
  B.chrome = await PAGE_LOAD.chromePage(PAGE_LOAD.findChrome());
  if (!B.chrome || B.chrome.error) return false;
  await B.chrome.send('Page.navigate', { url: B.node.base + '/' });
  const page = await PAGE_LOAD.until(function () { return inPage('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  return (!!up && B.persona !== '' && B.job !== '' && !!page) || false;
}, test.limit.slow, { why: 'a node and a browser are started' });
// One field's three checks, each under its own title below.
const LEFT = {};
async function saved(table) {
  if (!B[table] || !(await editorOf(table, B[table]))) return false;
  LEFT[table] = !!(await typeAndLeave(' zzone'));
  return (LEFT[table] && !!(await holds(table, table, B[table], 'zzone'))) || false;
}
async function said(table) { return (LEFT[table] && !!(await saysSaved())) || false; }
// The editor is drawn again after a save: the field drawn then saves when left as the first did.
async function savedAgain(table) {
  if (!LEFT[table]) return false;
  await PAGE_LOAD.sleep(500);
  const again = !!(await typeAndLeave(' zztwo'));
  return (again && !!(await holds(table, table, B[table], 'zztwo'))) || false;
}
const HELD = { why: 'it waits for the node to hold it' };
const SAID = { why: 'it waits for the page to say it' };
test.run('a persona\'s text typed and left is saved', 0.2, function () { return saved('persona'); }, test.limit.slow, HELD);
test.run('a persona\'s text typed and left says Saved.', 0.2, function () { return said('persona'); }, test.limit.slow, SAID);
test.run('a persona\'s text typed and left a second time is saved too', 0.2, function () { return savedAgain('persona'); }, test.limit.slow, HELD);
test.run('a job\'s text typed and left is saved', 0.2, function () { return saved('job'); }, test.limit.slow, HELD);
test.run('a job\'s text typed and left says Saved.', 0.2, function () { return said('job'); }, test.limit.slow, SAID);
test.run('a job\'s text typed and left a second time is saved too', 0.2, function () { return savedAgain('job'); }, test.limit.slow, HELD);
// Closed is left too: the editor taken down with the cursor still in the field.
test.run('a persona\'s text typed and not yet left is saved when its editor is closed', 0.2, async function () {
  if (!B.persona || !(await editorOf('persona', B.persona))) return false;
  // Opened and settled, as a person finds it.
  await PAGE_LOAD.sleep(500);
  const there = await inPage("(function () { var c = document.querySelector('#zzcode .CodeMirror').CodeMirror; c.focus(); c.setCursor(c.lineCount(), 0); return c.hasFocus(); }())");
  if (!there) return false;
  await B.chrome.send('Input.insertText', { text: ' zzclosed' });
  await PAGE_LOAD.sleep(400);
  if (!(await inPage("document.querySelector('#zzcode .CodeMirror').CodeMirror.getValue().indexOf('zzclosed') !== -1"))) return false;
  await inPage('window.zzrow.destroy(); window.zzrow = null; true');
  return !!(await holds('persona', 'persona', B.persona, 'zzclosed')) || false;
}, test.limit.slow, HELD);
