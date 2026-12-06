'use strict';

// spirit/run/spirit/app/agent/element/table/persona/row/test/script.js
// The tests of spirit/app/agent/element/table/persona/row/script.js, and of no other module (spec: ../row/script.md). Its own
// test, owed since the rule "every production script has its own test" (goal/G47.1, box v72).
// One persona row in the page (goal/G41.4): the fields the persona table names, handed to the tables' row element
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
test.run('before it runs, the page has no persona row element', 0.2, function () {
  if (!W.up) return false;
  return at('spirit.app.agent.element.table.persona.row') === undefined || false;
}, test.limit.quick);
test.run('it places spirit.app.agent.element.table.persona.row, with create', 0.2, async function () {
  if (!W.up) return false;
  // What this file requires is what is asked from here on; the runner's own asks come before it.
  W.from = W.required.length;
  load(FILE);
  await settle();
  E.row = at('spirit.app.agent.element.table.persona.row');
  return (!!E.row && typeof E.row.create === 'function') || false;
}, test.limit.quick);
// "Its table's rows are the agent branch's cache (goal/G41.28) ... it is loaded here, with this element."
test.run('as it loads, it requires the agent branch\'s interface, spirit/app/agent/script.js, and no data.js', 0.2, function () {
  if (!W.up) return false;
  const own = W.required.slice(W.from);
  return (own.indexOf('spirit/app/agent/script.js') !== -1 && !own.some(function (p) { return /data\.js$/.test(p); })) || false;
}, test.limit.quick);

// ── create(container, id, added, detail): the row element, handed the persona table's fields ──
test.run('create, given a container, an id, added as true and the detail pane, makes the tables\' row element in that container', 0.2, async function () {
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
test.run('the row element is told its table, persona, and the row\'s id', 0.2, function () {
  if (!E.m) return false;
  return (E.m.o.table === 'persona' && E.m.o.id === 'ID1') || false;
}, test.limit.quick);
test.run('a row just made by Add is told to the row element as added, true', 0.2, function () {
  if (!E.m) return false;
  return E.m.o.added === true || false;
}, test.limit.quick);
test.run('the title row\'s look is the detail pane\'s look of the persona table', 0.2, function () {
  if (!E.m) return false;
  return (looks.indexOf('persona') !== -1 && !!E.m.o.look && E.m.o.look.name === 'the persona look') || false;
}, test.limit.quick);
// NO BUNDLE (goal/G49.39, box v12: "the agent's persona and job bundle field is dropped").
test.run('its fields are the persona table\'s label, persona and model, and no bundle', 0.2, function () {
  if (!E.m) return false;
  return JSON.stringify(plain(E.m.o.fields).filter(function (f) { return f.field !== 'temperature'; })) === JSON.stringify([{'field':'label','kind':'name'},{'field':'persona','kind':'code'},{'field':'model','kind':'pick','pick':'model'}]) || false;
}, test.limit.quick);
// goal/G49.48, box v7: "A persona is configured with a model where it had a provider."
test.run('its model is chosen by the same model pick the job\'s detail has', 0.2, function () {
  if (!E.m) return false;
  const m = fieldOf('model');
  return (!!m && m.kind === 'pick' && m.pick === 'model' && !fieldOf('provider')) || false;
}, test.limit.quick);
// goal/G49.51, box v18, point 12: "It is edited in the job row's and the persona row's editor" (temperature, the optional field of point 11).
test.run('it has a field Temperature, for temperature', 0.2, function () {
  if (!E.m) return false;
  const f = fieldOf('temperature');
  return (!!f && /temperature/i.test(String(f.label || ''))) || false;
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
test.run('an added flag that is anything but true is told as false, and with no detail pane there is no look', 0.2, async function () {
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

// ITS MODEL DROPDOWN, ASKED OF A REAL BROWSER (goal/G49.48, box v13, point 14: "A persona's model dropdown leaves out every
// model with any task named; a job's offers all"). A scratch node with the agent on, models asked from a stand-in provider.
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
  test.run('in a real browser, a persona row is drawn on a node holding a model with a task and one without', 0.2, async function () {
    B.server = require('http').createServer(function (q, s) { s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify({ object: 'list', data: [{ id: 'm-plain' }, { id: 'm-painter', task: 'text-to-image' }] })); });
    await new Promise(function (r) { B.server.listen(0, '127.0.0.1', r); });
    B.node = await scratchNode({ servers: ['spirit.app.agent'] });
    if (!B.node || !B.node.up) return false;
    await until(async function () { return !!(await call('spirit.app.agent.DEBUG', {})); }, 30000);
    const p = await call('spirit.provider.add', { icon: '🦙', label: 'local', url: 'http://127.0.0.1:' + B.server.address().port + '/v1' });
    await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: (p || {}).id, icon: '🅰', label: 'one', default: true });
    await call('spirit.app.agent.model.fill', {});
    const made = await call('spirit.app.agent.persona.add', { icon: '🧰', label: 'red persona' });
    B.persona = (made || {}).id || '';
    B.chrome = await chromePage(findChrome());
    if (!made || !B.chrome || B.chrome.error) return false;
    await B.chrome.send('Page.navigate', { url: B.node.base + '/' });
    await until(function () { return page('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
    const drawn = await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/table/persona/row/script.js'); }).then(function (R) { var d = document.createElement('div'); d.id = 'row'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;overflow:auto'; document.body.appendChild(d); R.create(d, '" + made.id + "', false, { look: function (t) { return { icon: '•', name: t }; } }); return true; }, function () { return false; })");
    const opened = await until(function () { return page("(function () { var b = Array.prototype.filter.call(document.querySelectorAll('#row button'), function (x) { return /Pick a model/.test(x.textContent); })[0]; if (!b) return false; b.click(); return true; })()"); }, 8000);
    return (drawn === true && !!opened) || false;
  }, test.limit.long, { why: 'a node, the agent server and a browser are started' });
  test.run('its model dropdown leaves out a model with a task named', 0.2, async function () {
    const t = function () { return page("(document.getElementById('row') || {}).innerText || ''"); };
    const shown = await until(async function () { return String(await t()).indexOf('m-plain') !== -1; }, 8000);
    await new Promise(function (r) { setTimeout(r, 500); });
    return (!!shown && String(await t()).indexOf('m-painter') === -1) || false;
  }, test.limit.slow, { why: 'the page draws the dropdown' });

  // TEMPERATURE, ASKED OF A REAL BROWSER (goal/G49.51, box v18, points 11 and 12 and test 12: "The job row's and the persona row's
  // editors show temperature on the slider, \"model default\" while unset; set it, leave the field: it saves, and shows the same
  // after a reload; reset: it is unset again."). THE BOX NAMES NO CONTROL FOR THE RESET: assumed here, in this one place, to be a
  // button of the row whose text, title or aria-label says "reset" (point 12: "a reset to the default"). Unset is -1 (point 11).
  const SLIDER = "document.querySelector('#row input[type=range]')";
  const draw = function () {
    return page("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/table/persona/row/script.js'); }).then(function (R) { var o = document.getElementById('row'); if (o) o.remove(); var d = document.createElement('div'); d.id = 'row'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;overflow:auto'; document.body.appendChild(d); R.create(d, '" + B.persona + "', false, { look: function (t) { return { icon: '•', name: t }; } }); return true; }, function () { return false; })");
  };
  const slider = function () {
    return page("(function () { var i = " + SLIDER + "; if (!i) return null; return JSON.stringify({ min: Number(i.min), max: Number(i.max), value: Number(i.value), text: (document.getElementById('row').innerText || '').replace(/\\s+/g, ' ') }); })()").then(function (s) { try { return JSON.parse(s); } catch (e) { return null; } });
  };
  const slid = function (v) {
    return page('(function () { var i = ' + SLIDER + '; if (!i) return false; i.focus(); i.value = ' + JSON.stringify(String(v)) + "; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true; })()");
  };
  const reset = function () {
    return page("(function () { var b = Array.prototype.filter.call(document.querySelectorAll('#row button'), function (x) { return /reset/i.test((x.textContent || '') + ' ' + (x.title || '') + ' ' + (x.getAttribute('aria-label') || '')); })[0]; if (!b) return false; b.click(); return true; })()");
  };
  const held = function (n) { return until(async function () { const r = await call('spirit.app.agent.persona.get', { id: B.persona }); return !!r && r.temperature === n; }, 8000); };
  test.run('in the editor, Temperature stands on one slider from 0 to 2, saying "model default" while unset, and a new persona holds -1', 0.2, async function () {
    if (!B.persona || (await draw()) !== true) return false;
    const shown = await until(async function () { const s = await slider(); return !!s && /Temperature/.test(s.text); }, 8000);
    const s = await slider();
    const r = await call('spirit.app.agent.persona.get', { id: B.persona });
    return (!!shown && !!s && s.min === 0 && s.max === 2 && /model default/.test(s.text) && !!r && r.temperature === -1) || false;
  }, test.limit.slow, { why: 'the page draws the row' });
  // Point 12: "a blue to red gradient".
  test.run('the slider\'s track runs from blue to red', 0.2, async function () {
    if (!B.persona) return false;
    const ok = await page("(function () { var all = document.querySelectorAll('#row, #row *'); for (var k = 0; k < all.length; k++) { var g = getComputedStyle(all[k]).backgroundImage || ''; if (g.indexOf('gradient') === -1) continue; var c = g.match(/rgba?\\(\\s*\\d+\\s*,\\s*\\d+\\s*,\\s*\\d+/g) || []; if (c.length < 2) continue; var n = function (t) { return t.match(/\\d+/g).map(Number); }; var a = n(c[0]), z = n(c[c.length - 1]); if (a[2] > a[0] && z[0] > z[2]) return true; } return false; })()");
    return ok === true || false;
  }, test.limit.slow, { why: 'the page draws the row' });
  test.run('moved to 1.2 and left, it shows 1.2 in place of "model default", and the persona holds 1.2', 0.2, async function () {
    if (!B.persona || (await slid(1.2)) !== true) return false;
    const s = await slider();
    return (!!s && s.value === 1.2 && /1\.2/.test(s.text) && s.text.indexOf('model default') === -1 && !!(await held(1.2))) || false;
  }, test.limit.slow, { why: 'the page saves the row' });
  test.run('drawn again, the slider stands on 1.2 and does not say "model default"', 0.2, async function () {
    if (!B.persona || !(await held(1.2)) || (await draw()) !== true) return false;
    const shown = await until(async function () { const s = await slider(); return !!s && /Temperature/.test(s.text); }, 8000);
    const s = await slider();
    return (!!shown && !!s && s.value === 1.2 && /1\.2/.test(s.text) && s.text.indexOf('model default') === -1) || false;
  }, test.limit.slow, { why: 'the page draws the row' });
  test.run('reset makes it unset again: the slider says "model default" and the persona holds -1', 0.2, async function () {
    if (!B.persona || !(await held(1.2)) || (await reset()) !== true) return false;
    const back = await held(-1);
    const s = await slider();
    return (!!back && !!s && /model default/.test(s.text)) || false;
  }, test.limit.slow, { why: 'the page saves the row' });
}());

// ── the provider filter in the persona's Model picker, in a real page (goal/G49.54; Andy: "I'm still missing a provider filter in the model
// search everywhere, i have 3 different providers offering gemma-4-26B-A4B-it"): two providers with models, a persona, the editor in Chrome ──
(function () {
  const R = { node: null, chrome: null, server: null, persona: '' };
  test.after(async function () {
    try { if (R.chrome && R.chrome.kid) R.chrome.kid.kill(); } catch (e) { /* gone */ }
    try { if (R.server) R.server.close(); } catch (e) { /* gone */ }
    try { if (R.node) await R.node.release(); } catch (e) { /* gone */ }
  });
  const rCall = async function (name, args) {
    try { const r = await fetch(R.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return r.status === 200 ? await r.json() : null; } catch (e) { return null; }
  };
  const rPage = function (code) { return R.chrome.evaluate(code); };
  const sleep = function (ms) { return PAGE_LOAD.sleep(ms); };
  // The model names the open Model picker lists: what is seen of the page between its heading and the end.
  const offered = async function () { return String(await rPage("(function () { var t = document.getElementById('pr').innerText; return (t.match(/gemma-[ab]|other-a/g) || []).sort().join(','); }())")); };
  // The picker's own field is the one saying Pick a model; every other dropdown field of the picker is a provider filter.
  const open = function () { return rPage("(function () { var b = Array.from(document.querySelectorAll('#pr button')).filter(function (x) { return /Pick a model|gemma|other-a/.test(x.innerText) && /field$/.test(x.id); })[0]; if (b) b.click(); return !!b; }())"); };
  const providerFields = function () { return rPage("Array.from(document.querySelectorAll('#pr button')).filter(function (b) { return /field$/.test(b.id) && /all providers/.test(b.innerText); }).length"); };
  const pressWords = function (words) { return rPage("(function () { var all = Array.from(document.querySelectorAll('*')).filter(function (e) { return e.getClientRects().length > 0 && String(e.textContent).trim() === " + JSON.stringify(words) + " && !Array.from(e.children).some(function (k) { return String(k.textContent).trim() === " + JSON.stringify(words) + "; }); }); if (all.length) all[all.length - 1].click(); return all.length; }())"); };
  const openFilter = function () { return rPage("(function () { var b = Array.from(document.querySelectorAll('#pr button')).filter(function (x) { return /field$/.test(x.id) && /all providers|Aprov|Bprov/.test(x.innerText); })[0]; if (b) b.click(); return !!b; }())"); };

  test.run('a scratch node holds two providers with models and a persona, and its editor is mounted in Chrome', 0.2, async function () {
    const lists = { '/a/v1/models': ['gemma-a', 'other-a'], '/b/v1/models': ['gemma-b'] };
    R.server = require('http').createServer(function (q, s) { q.resume(); q.on('end', function () { s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify({ data: (lists[q.url] || []).map(function (id) { return { id: id }; }) })); }); });
    await new Promise(function (r) { R.server.listen(0, '127.0.0.1', r); });
    const at = 'http://127.0.0.1:' + R.server.address().port;
    R.node = await PAGE_LOAD.scratchNode({ servers: ['spirit.app.agent'] });
    if (!R.node || !R.node.up) return false;
    await PAGE_LOAD.until(async function () { return !!(await rCall('spirit.app.agent.DEBUG', {})); }, 30000);
    const a = await rCall('spirit.provider.add', { icon: '🅰', label: 'Aprov', url: at + '/a/v1' });
    const b = await rCall('spirit.provider.add', { icon: '🅱', label: 'Bprov', url: at + '/b/v1' });
    await rCall('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: (a || {}).id, icon: '💬', label: 'a', default: true });
    await rCall('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: (b || {}).id, icon: '💬', label: 'b' });
    const filled = await rCall('spirit.app.agent.model.fill', {});
    const made = await rCall('spirit.app.agent.persona.add', { icon: '🧙', label: 'Ada', persona: 'x' });
    R.persona = (made || {}).id || '';
    R.chrome = await PAGE_LOAD.chromePage(PAGE_LOAD.findChrome());
    if (!filled || filled.added !== 3 || !R.persona || !R.chrome || R.chrome.error) return false;
    await R.chrome.send('Page.navigate', { url: R.node.base + '/' });
    await PAGE_LOAD.until(function () { return rPage('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
    const mounted = await rPage("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/table/persona/row/script.js'); }).then(function (M) { var d = document.createElement('div'); d.id = 'pr'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;overflow:auto'; document.body.appendChild(d); M.create(d, " + JSON.stringify(R.persona) + ", false, { look: function (t) { return { icon: '🧠', name: t }; } }); return true; }, function () { return false; })");
    await sleep(2500);
    return (mounted === true) || false;
  }, test.limit.long, { why: 'a node, the agent server and a browser are started' });
  test.run('the opened Model picker has a provider dropdown, and lists every model', 0.2, async function () {
    await open();
    await sleep(900);
    return (await providerFields() === 1 && await offered() === 'gemma-a,gemma-b,other-a') || false;
  }, test.limit.slow, { why: 'a page is driven' });
  test.run('with Bprov picked in it the picker lists only gemma-b', 0.2, async function () {
    await openFilter();
    await sleep(600);
    await pressWords('Bprov');
    await sleep(1200);
    return (await offered() === 'gemma-b') || false;
  }, test.limit.slow, { why: 'a page is driven' });
  test.run('with Aprov picked in it the picker lists gemma-a and other-a', 0.2, async function () {
    await openFilter();
    await sleep(600);
    await pressWords('Aprov');
    await sleep(1200);
    return (await offered() === 'gemma-a,other-a') || false;
  }, test.limit.slow, { why: 'a page is driven' });
  test.run('in the opened Model picker a rated model carries 🟢 and an unrated one none (the two of Aprov are listed, gemma-a rated)', 0.2, async function () {
    const found = await rCall('spirit.app.agent.model.search', { text: '' });
    const it = ((found || {}).items || []).filter(function (i) { try { return JSON.parse(i.label).label === 'gemma-a'; } catch (e) { return false; } })[0];
    if (!it) return false;
    await rCall('spirit.app.agent.model.set', { id: it.key, useProbability: 0.9 });
    await sleep(1500);
    const marked = function (name) { return rPage("(function () { var e = Array.from(document.querySelectorAll('#pr *')).filter(function (x) { return String(x.textContent).trim() === " + JSON.stringify(name) + " && !Array.from(x.children).some(function (k) { return String(k.textContent).trim() === " + JSON.stringify(name) + "; }); })[0]; var row = e ? (e.closest('tr') || e.parentElement) : null; return row ? row.innerText.indexOf('🟢') !== -1 : null; }())"); };
    return (await marked('gemma-a') === true && await marked('other-a') === false) || false;
  }, test.limit.slow, { why: 'a page is read' });
}());
