'use strict';

// spirit/run/spirit/app/agent/element/table/job/row/test/script.js
// The tests of spirit/app/agent/element/table/job/row/script.js, and of no other module (spec: ../row/script.md). Its own
// test, owed since the rule "every production script has its own test" (goal/G47.1, box v72).
// One job row in the page (goal/G41.4): the fields the job table names, handed to the tables' row element
// (../row.js, tested in its own folder). The browser file runs in node on a window of its own; the row element is a
// stand-in handed as spirit.requireScript's answer, keeping what it was handed. The same world
// as the other tables' row tests. One test.run per test (goal/G47.2).

const S = require('../../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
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

test.run('the file runs on a window of its own, with a stand-in for the row element placed as the page places it', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  world();
  W.up = true;
  return true;
}, test.limit.quick);
test.run('before it runs, the page has no job row element', 0.2, function () {
  if (!W.up) return false;
  return at('spirit.app.agent.element.table.job.row') === undefined || false;
}, test.limit.quick);
test.run('it places spirit.app.agent.element.table.job.row, with create', 0.2, async function () {
  if (!W.up) return false;
  // What this file requires is what is asked from here on; the runner's own asks come before it.
  W.from = W.required.length;
  load(FILE);
  await settle();
  E.row = at('spirit.app.agent.element.table.job.row');
  return (!!E.row && typeof E.row.create === 'function') || false;
}, test.limit.quick);
// "Its table's rows are the agent branch's cache (goal/G41.28) ... it is loaded here, with this element."
test.run('as it loads, it requires the agent branch\'s interface, spirit/app/agent/script.js, and no data.js', 0.2, function () {
  if (!W.up) return false;
  const own = W.required.slice(W.from);
  return (own.indexOf('spirit/app/agent/script.js') !== -1 && !own.some(function (p) { return /data\.js$/.test(p); })) || false;
}, test.limit.quick);

// ── create(container, id, added, detail): the row element, handed the job table's fields ──
test.run('create, given a container, an id, added as true and a detail pane, makes the tables\' row element in that container', 0.2, async function () {
  if (!E.row) return false;
  E.box = { id: 'box' };
  E.made = E.row.create(E.box, 'ID1', true, detail);
  await settle();
  E.m = W.made[W.made.length - 1];
  return (!!E.m && E.m.container === E.box) || false;
}, test.limit.quick);
test.run('it loads the row element itself, spirit/app/agent/element/table/row/script.js', 0.2, function () {
  if (!W.up) return false;
  return W.required.indexOf(ROW) !== -1 || false;
}, test.limit.quick);
test.run('the row element is told its table, job, and the row\'s id', 0.2, function () {
  if (!E.m) return false;
  return (E.m.o.table === 'job' && E.m.o.id === 'ID1') || false;
}, test.limit.quick);
test.run('added, the row just made by Add, is told as true', 0.2, function () {
  if (!E.m) return false;
  return E.m.o.added === true || false;
}, test.limit.quick);
test.run('the title row\'s look is the detail pane\'s look of the job table', 0.2, function () {
  if (!E.m) return false;
  return (looks.indexOf('job') !== -1 && !!E.m.o.look && E.m.o.look.name === 'the job look') || false;
}, test.limit.quick);
// NO BUNDLE (goal/G49.39, box v12: "the agent's persona and job bundle field is dropped").
// NO MODEL (goal/G49.51, box v15, point 2: "A cognitive job loses its model field. A persona keeps its model.").
test.run('its fields beside maxTokens are the job table\'s: label, job, and nothing else', 0.2, function () {
  if (!E.m) return false;
  return JSON.stringify(plain(E.m.o.fields).filter(function (f) { return f.field !== 'maxTokens'; })) === JSON.stringify([{'field':'label','kind':'name'},{'field':'job','kind':'code'}]) || false;
}, test.limit.quick);
// goal/G49.49, box v10, point 11: "The job's editor has a field \"Max tokens\", empty for none."
test.run('it has a field Max tokens, for maxTokens', 0.2, function () {
  if (!E.m) return false;
  const f = fieldOf('maxTokens');
  return (!!f && /max tokens/i.test(String(f.label || (E.m.o.fields.filter(function (x) { return x.field === 'maxTokens'; })[0] || {}).label))) || false;
}, test.limit.quick);
// goal/G49.51, box v15, point 2 and test 5: "A job row has no model field".
test.run('it has no model field, and no persona or provider either', 0.2, function () {
  if (!E.m) return false;
  return (E.m.o.fields.length > 0 && !fieldOf('model') && !fieldOf('persona') && !fieldOf('provider')) || false;
}, test.limit.quick);
test.run('its mandatory fields are icon and label, as its server names them', 0.2, function () {
  if (!E.m) return false;
  return JSON.stringify(E.m.o.required) === JSON.stringify(["icon", "label"]) || false;
}, test.limit.quick);
test.run('its destroy destroys the row element it made', 0.2, function () {
  if (!E.made || !E.m) return false;
  E.made.destroy();
  return E.m.destroyed === true || false;
}, test.limit.quick);
test.run('an added that is anything but exactly true is told as false, and with no detail pane there is no look', 0.2, async function () {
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

// THE ROW HAS NO MODEL DROPDOWN, ASKED OF A REAL BROWSER (goal/G49.51, box v15, point 2: "A cognitive job loses its model field.";
// before it, goal/G49.48's: "a job's offers all"). A scratch node with the agent on, models asked from a stand-in provider.
(function () {
  const { scratchNode, chromePage, findChrome, until } = S.requireScript('spirit/testicle/headLessChrome/script.js');
  const B = { node: null, chrome: null, server: null };
  test.after(async function () {
    try { if (B.chrome && B.chrome.kid) B.chrome.kid.kill(); } catch (e) { /* gone */ }
    try { if (B.server) B.server.close(); } catch (e) { /* gone */ }
    try { if (B.node) await B.node.release(); } catch (e) { /* gone */ }
  });
  const call = async function (name, args) {
    try { const r = await fetch(B.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return r.status === 200 ? await r.json() : null; } catch (e) { return null; }
  };
  const page = function (x) { return B.chrome && B.chrome.evaluate ? B.chrome.evaluate(x) : Promise.resolve(undefined); };
  test.run('in a real browser, a job row is drawn on a node holding models', 0.2, async function () {
    B.server = require('http').createServer(function (q, s) { s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify({ object: 'list', data: [{ id: 'm-plain' }, { id: 'm-painter', task: 'text-to-image' }] })); });
    await new Promise(function (r) { B.server.listen(0, '127.0.0.1', r); });
    B.node = await scratchNode({ servers: ['spirit.app.agent'] });
    if (!B.node || !B.node.up) return false;
    await until(async function () { return !!(await call('spirit.app.agent.DEBUG', {})); }, 30000);
    const p = await call('spirit.provider.add', { icon: '🦙', label: 'local', url: 'http://127.0.0.1:' + B.server.address().port + '/v1' });
    await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: (p || {}).id, icon: '🅰', label: 'one', default: true });
    await call('spirit.app.agent.model.fill', {});
    const made = await call('spirit.app.agent.job.add', { icon: '🧰', label: 'red job' });
    B.chrome = await chromePage(findChrome());
    B.job = (made || {}).id || '';
    if (!made || !B.chrome || B.chrome.error) return false;
    await B.chrome.send('Page.navigate', { url: B.node.base + '/' });
    await until(function () { return page('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
    const drawn = await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/table/job/row/script.js'); }).then(function (R) { var d = document.createElement('div'); d.id = 'row'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;overflow:auto'; document.body.appendChild(d); R.create(d, '" + made.id + "', false, { look: function (t) { return { icon: '•', name: t }; } }); return true; }, function () { return false; })");
    return (drawn === true) || false;
  }, test.limit.long, { why: 'a node, the agent server and a browser are started' });
  // goal/G49.49, point 11, asked at the surface: "The job's editor has a field \"Max tokens\", empty for none."
  const NUMBER = "document.querySelector('#row input[inputmode=numeric]')";
  const typed = function (v) { return page('(function () { var i = ' + NUMBER + '; if (!i) return false; i.focus(); i.value = ' + JSON.stringify(v) + "; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true; })()"); };
  const kept = async function (n) { return until(async function () { const r = await call('spirit.app.agent.job.get', { id: B.job }); return !!r && r.maxTokens === n; }, 8000); };
  test.run('in the editor, Max tokens stands empty for a job with none', 0.2, async function () {
    if (!B.job) return false;
    return (await until(function () { return page('(function () { var i = ' + NUMBER + "; return !!i && i.value === '' && document.getElementById('row').innerText.indexOf('Max tokens') !== -1; })()"); }, 8000)) ? true : false;
  }, test.limit.slow, { why: 'the page draws the row' });
  test.run('a number typed there is saved as the job\'s limit', 0.2, async function () {
    if (!B.job) return false;
    return ((await typed('450')) === true && !!(await kept(450))) || false;
  }, test.limit.slow, { why: 'the page saves the row' });
  test.run('emptied again, the job has no limit', 0.2, async function () {
    if (!B.job || !(await kept(450))) return false;
    return ((await typed('')) === true && !!(await kept(0))) || false;
  }, test.limit.slow, { why: 'the page saves the row' });
  test.run('its row draws no model dropdown and no Model label', 0.2, async function () {
    if (!B.job) return false;
    const t = function () { return page("(document.getElementById('row') || {}).innerText || ''"); };
    // The row is drawn, Max tokens standing in it; only then is the lack of a model a finding.
    const shown = await until(async function () { return String(await t()).indexOf('Max tokens') !== -1; }, 8000);
    await new Promise(function (r) { setTimeout(r, 500); });
    const text = String(await t());
    const picker = await page("Array.prototype.filter.call(document.querySelectorAll('#row button'), function (x) { return /Pick a model/.test(x.textContent); }).length");
    return (!!shown && picker === 0 && !/Model/.test(text)) || false;
  }, test.limit.slow, { why: 'the page draws the row' });
}());
