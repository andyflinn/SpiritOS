'use strict';

// spirit/run/spirit/app/agent/element/table/model/row/test/script.js
// The tests of spirit/app/agent/element/table/model/row/script.js, and of no other module (spec: ../row/script.md). Its own
// test, owed since the rule "every production script has its own test" (goal/G47.1, box v72).
// One model row in the page (goal/G41.4): the fields the model table names, handed to the tables' row element
// (../row.js, tested in its own folder). The browser file runs in node on a window of its own; the row element is a
// stand-in handed as spirit.requireScript's answer, keeping what it was handed. The same world
// as the other tables' row tests. One test.run per test (goal/G47.2).

// spirit.js first (goal/G47.1 box v73).
require('../../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const ROW = 'spirit/app/agent/element/table/row/script.js';

function load(file) { return PAGE_LOAD.runAsPage(file); }
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 10; i++) await tick(); };
// A place on the spirit object itself, spirit.<its path> (goal/G49.23: no spirit.required; its first key spirit the object).
const at = function (place) { return String(place).split('.').slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, global.window.spirit); };

// ── the world: a window of its own, the row element a stand-in ──
// W.made: each row element made, { container, o, destroyed }. W.held: while set, the row element's file has not loaded yet.
const W = { required: [], made: [], held: null };
function world() {
  global.window = { spirit: { elements: {}, get element() { return this.elements; }, set element(v) { this.elements = v; }, isBrowser: function () { return false; } } };
  global.spirit = global.window.spirit;
  // THE ROW ELEMENT'S STAND-IN IS requireScript's ANSWER (goal/G49.9, box v5: "a test hands its stand-ins as requireScript's
  // answers ... never by writing them into spirit.required"; Andy: "spirit.requireScript must allways return either an object or a
  // function... or fail/throw"): the tables' row element for its path, the agent branch's interface an empty object.
  W.row = { create: function (container, o) { const m = { container: container, o: o, destroyed: false, destroy: function () { m.destroyed = true; } }; W.made.push(m); return m; } };
  const STANDS = {}; STANDS[ROW] = W.row; STANDS['spirit/app/agent/script.js'] = {};
  // The pairing table's branch (spirit/provider/offer/script.js): one pairing, P1, and no other.
  STANDS['spirit/provider/offer/script.js'] = { get: function (a) { return a.id === 'P1' ? Promise.resolve({ id: 'P1', icon: '🅰', label: 'localchat' }) : Promise.reject(new Error('no such row')); } };
  global.window.spirit.requireScript = function (p) {
    W.required.push(String(p));
    if (p === ROW && W.held) return W.held.promise;
    return Object.prototype.hasOwnProperty.call(STANDS, p) ? Promise.resolve(STANDS[p]) : Promise.reject(new Error('no stand-in for ' + p));
  };
  S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
}
// The page's detail pane: look(table) gives the title row its icon and name; each ask kept.
const looks = [];
const detail = { look: function (t) { looks.push(t); return { icon: '•', name: 'the ' + t + ' look' }; } };
const E = {};
const plain = function (fields) { return (fields || []).map(function (f) { const o = { field: f.field, kind: f.kind }; if (f.pick) o.pick = f.pick; if (f.of) o.of = f.of; return o; }); };
const fieldOf = function (name) { const m = E.m; return m && m.o && Array.isArray(m.o.fields) ? m.o.fields.filter(function (f) { return f.field === name; })[0] || null : null; };

test.run('the file runs on a window of its own, with a stand-in row element placed as the page places it', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  world();
  W.up = true;
  return true;
}, test.limit.quick);
test.run('before it runs, the page has no model row element', 0.2, function () {
  if (!W.up) return false;
  return at('spirit.app.agent.element.table.model.row') === undefined || false;
}, test.limit.quick);
test.run('it places spirit.app.agent.element.table.model.row, with create', 0.2, async function () {
  if (!W.up) return false;
  // What the element requires is what is asked from here on: the runner's own requires before it are not the element's.
  W.from = W.required.length;
  load(FILE);
  await settle();
  E.row = at('spirit.app.agent.element.table.model.row');
  return (!!E.row && typeof E.row.create === 'function') || false;
}, test.limit.quick);
// "Its table's rows are the agent branch's cache (goal/G41.28) ... it is loaded here, with this element."
test.run('as it loads, it requires the agent branch\'s interface, spirit/app/agent/script.js, and no data.js', 0.2, function () {
  if (!W.up) return false;
  const own = W.required.slice(W.from || 0);
  return (own.indexOf('spirit/app/agent/script.js') !== -1 && !own.some(function (p) { return /data\.js$/.test(p); })) || false;
}, test.limit.quick);

// ── create(container, id, added, detail): the row element, handed the model table's fields ──
test.run('create, given a container, an id, added and a detail, makes the tables\' row element in that container', 0.2, async function () {
  if (!E.row) return false;
  E.box = { id: 'box' };
  E.made = E.row.create(E.box, 'ID1', true, detail);
  await settle();
  E.m = W.made[W.made.length - 1];
  return (!!E.m && E.m.container === E.box) || false;
}, test.limit.quick);
test.run('it loads the row element, spirit/app/agent/element/table/row/script.js, itself', 0.2, function () {
  if (!W.up) return false;
  return W.required.indexOf(ROW) !== -1 || false;
}, test.limit.quick);
test.run('the row element is told its table, model, and the row\'s id', 0.2, function () {
  if (!E.m) return false;
  return (E.m.o.table === 'model' && E.m.o.id === 'ID1') || false;
}, test.limit.quick);
test.run('added, which marks the row just made by Add, is told as true', 0.2, function () {
  if (!E.m) return false;
  return E.m.o.added === true || false;
}, test.limit.quick);
test.run('the title row\'s look is the detail pane\'s look of the model table', 0.2, function () {
  if (!E.m) return false;
  return (looks.indexOf('model') !== -1 && !!E.m.o.look && E.m.o.look.name === 'the model look') || false;
}, test.limit.quick);
// goal/G49.51, box v15, point 1 and 9: "A model row gets a new column, useProbability", "useProbability is edited in the model row's editor".
test.run('its fields are the model table\'s: label, offer, capabilities and useProbability', 0.2, function () {
  if (!E.m) return false;
  return JSON.stringify((E.m.o.fields || []).map(function (f) { return f.field; }).sort()) === JSON.stringify(['capabilities', 'label', 'offer', 'useProbability']) || false;
}, test.limit.quick);
// goal/G41.21: every field shown only, but the one Andy fills out (goal/G49.51: "a new column, useProbability, that Andy fills out for each model").
test.run('every field but useProbability is output only, since a model is shown and its rating is the one thing edited', 0.2, function () {
  if (!E.m) return false;
  const edit = (E.m.o.fields || []).filter(function (f) { return f.field !== 'useProbability' && f.kind !== 'output'; });
  return ((E.m.o.fields || []).length > 1 && edit.length === 0) || false;
}, test.limit.quick);
test.run('its useProbability is a field to edit, not output only', 0.2, function () {
  if (!E.m) return false;
  const f = fieldOf('useProbability');
  return (!!f && f.kind !== 'output') || false;
}, test.limit.quick);
// Point 9: "the model row gives \"never\" and \"always\"" for 0 and 1 to the slider.
test.run('its useProbability field gives the slider never for 0 and always for 1', 0.2, function () {
  if (!E.m) return false;
  const f = fieldOf('useProbability');
  const text = f ? JSON.stringify(f) : '';
  return (!!f && /"never"/.test(text) && /"always"/.test(text)) || false;
}, test.limit.quick);
// Andy: "the label hold the model name as provided by the provider, and is output only in the models UI".
test.run('its label is the model\'s name as the provider gives it, shown as Model', 0.2, function () {
  if (!E.m) return false;
  const f = fieldOf('label');
  return (!!f && f.kind === 'output' && f.label === 'Model') || false;
}, test.limit.quick);
// goal/G49.48, box v7: a model row keeps offer, the pairing it came from, in place of providerId.
test.run('its offer is shown as the pairing\'s icon and label, as Providers has them', 0.2, async function () {
  const f = fieldOf('offer');
  if (!f || typeof f.shown !== 'function') return false;
  return (await f.shown('P1')) === '🅰 localchat' || false;
}, test.limit.quick);
test.run('a model whose pairing was deleted says it is gone from Providers', 0.2, async function () {
  const f = fieldOf('offer');
  if (!f || typeof f.shown !== 'function') return false;
  return /gone/.test(await f.shown('P9')) || false;
}, test.limit.quick);
test.run('its destroy destroys the row element it made', 0.2, function () {
  if (!E.made || !E.m) return false;
  E.made.destroy();
  return E.m.destroyed === true || false;
}, test.limit.quick);
test.run('an added that is anything but true is told as false, and with no detail pane there is no look', 0.2, async function () {
  if (!E.row) return false;
  E.row.create({ id: 'box2' }, 'ID2', 'yes');
  await settle();
  const m = W.made[W.made.length - 1];
  return (!!m && m.o.id === 'ID2' && m.o.added === false && m.o.look === null) || false;
}, test.limit.quick);
test.run('destroyed before the row element has loaded, it makes none', 0.2, async function () {
  if (!E.row) return false;
  let open = null;
  W.held = { promise: new Promise(function (r) { open = r; }) };
  const n = W.made.length;
  const early = E.row.create({ id: 'box3' }, 'ID3', false, detail);
  early.destroy();
  open(W.row); W.held = null;
  await settle();
  return W.made.length === n || false;
}, test.limit.quick);

// THE MODEL ROW'S SLIDER, ASKED OF A REAL BROWSER (goal/G49.51, box v15, test 9: "Open a model row in agent: its useProbability
// shows on the slider, \"never\" at 0 and \"always\" at 1, the number between; drag it to the left end: it is exactly 0; leave the
// field: it saves, and shows the same after a reload."). A scratch node with the agent on, a model of a stand-in provider put in by
// Fill (which adds it at 0, point 4). A slider is a range input of the page, the one word for it the box has.
(function () {
  const { scratchNode, chromePage, findChrome, until } = S.requireScript('spirit/testicle/headLessChrome/script.js');
  const B = { node: null, chrome: null, server: null, model: '' };
  test.after(async function () {
    try { if (B.chrome && B.chrome.kid) B.chrome.kid.kill(); } catch (e) { /* gone */ }
    try { if (B.server) B.server.close(); } catch (e) { /* gone */ }
    try { if (B.node) await B.node.release(); } catch (e) { /* gone */ }
  });
  const call = async function (name, args) {
    try { const r = await fetch(B.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return r.status === 200 ? await r.json() : null; } catch (e) { return null; }
  };
  const page = function (x) { return B.chrome && B.chrome.evaluate ? B.chrome.evaluate(x) : Promise.resolve(undefined); };
  const SLIDER = "document.querySelector('#row input[type=range]')";
  const text = function () { return page("(document.getElementById('row') || {}).innerText || ''"); };
  // The row drawn on a fresh page of the node (a reload is this again).
  const draw = async function () {
    await B.chrome.send('Page.navigate', { url: B.node.base + '/' });
    await until(function () { return page('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
    return page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/table/model/row/script.js'); }).then(function (R) { var d = document.createElement('div'); d.id = 'row'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;overflow:auto'; document.body.appendChild(d); R.create(d, '" + B.model + "', false, { look: function (t) { return { icon: '•', name: t }; } }); return true; }, function () { return false; })");
  };
  // The slider moved and left, as a hand does: its value set, then input, change and blur.
  const moved = function (v) { return page('(function () { var i = ' + SLIDER + '; if (!i) return false; i.focus(); i.value = ' + JSON.stringify(String(v)) + "; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true; })()"); };
  const rated = function (n) { return until(async function () { const r = await call('spirit.app.agent.model.get', { id: B.model }); return !!r && r.useProbability === n; }, 8000); };
  test.run('in a real browser, a model row is drawn on a node whose Fill added a model', 0.2, async function () {
    B.server = require('http').createServer(function (q, s) { s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify({ object: 'list', data: [{ id: 'm-rated' }] })); });
    await new Promise(function (r) { B.server.listen(0, '127.0.0.1', r); });
    B.node = await scratchNode({ servers: ['spirit.app.agent'] });
    if (!B.node || !B.node.up) return false;
    await until(async function () { return !!(await call('spirit.app.agent.DEBUG', {})); }, 30000);
    const p = await call('spirit.provider.add', { icon: '🦙', label: 'local', url: 'http://127.0.0.1:' + B.server.address().port + '/v1' });
    await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: (p || {}).id, icon: '🅰', label: 'one', default: true });
    await call('spirit.app.agent.model.fill', {});
    const found = await call('spirit.app.agent.model.search', { text: 'm-rated' });
    B.model = ((((found || {}).items || [])[0]) || {}).key || '';
    B.chrome = await chromePage(findChrome());
    if (!B.model || !B.chrome || B.chrome.error) return false;
    return (await draw()) === true || false;
  }, test.limit.long, { why: 'a node, the agent server and a browser are started' });
  test.run('its useProbability shows on a slider, and says never at 0 for a model Fill added', 0.2, async function () {
    if (!B.model) return false;
    const there = await until(function () { return page('!!' + SLIDER); }, 8000);
    const at = await page('(function () { var i = ' + SLIDER + '; return i ? { min: i.min, max: i.max, v: Number(i.value) } : null; })()');
    return (!!there && !!at && Number(at.min) === 0 && Number(at.max) === 1 && at.v === 0 && /never/.test(String(await text()))) || false;
  }, test.limit.slow, { why: 'the page draws the row' });
  test.run('moved to the middle and left, it saves that number, and the row shows the number', 0.2, async function () {
    if (!B.model) return false;
    return ((await moved(0.5)) === true && !!(await rated(0.5)) && /0\.5/.test(String(await text()))) || false;
  }, test.limit.slow, { why: 'the page saves the row' });
  test.run('moved to the right end, it saves exactly 1 and says always', 0.2, async function () {
    if (!B.model || !(await rated(0.5))) return false;
    return ((await moved(1)) === true && !!(await rated(1)) && /always/.test(String(await text()))) || false;
  }, test.limit.slow, { why: 'the page saves the row' });
  test.run('dragged to the left end, it is exactly 0, saves 0 and says never', 0.2, async function () {
    if (!B.model || !(await rated(1))) return false;
    return ((await moved(0)) === true && !!(await rated(0)) && /never/.test(String(await text()))) || false;
  }, test.limit.slow, { why: 'the page saves the row' });
  test.run('after a reload the slider shows the number the row saved', 0.2, async function () {
    if (!B.model || !(await rated(0))) return false;
    await moved(0.5);
    if (!(await rated(0.5))) return false;
    if ((await draw()) !== true) return false;
    const same = await until(function () { return page('(function () { var i = ' + SLIDER + '; return !!i && Number(i.value) === 0.5; })()'); }, 8000);
    return !!same || false;
  }, test.limit.slow, { why: 'the page is reloaded' });
}());
