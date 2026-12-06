'use strict';

// spirit/run/spirit/app/agent/element/table/model/list/test/script.js
// The tests of spirit/app/agent/element/table/model/list/script.js, and of no other module (spec: ../list/script.md). Its
// own test, owed since the rule "every production script has its own test" (goal/G47.1, box v72).
// The model table in the page (goal/G41.4): its rows in the tables' shared element (../list/script.js, tested in its own
// folder), a row picked opening in its editor (../row/script.js), and the row ? [provider dropdown] [Ask] that fills it
// from the providers (goal/G49.48, box point 11). The browser file runs in node on a window of its own; the shared element and the row editor are
// stand-ins that keep what they were handed, placed as their own files place them.
// One test.run per test (goal/G47.2).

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
const SHARED = 'spirit/app/agent/element/table/list/script.js';
const ROW = 'spirit/app/agent/element/table/model/row/script.js';
const AGENT = 'spirit/app/agent/script.js';
const ROWFORM = 'spirit/element/rowForm/script.js';
const PROVIDER = 'spirit/element/search/provider/script.js';
function load(file) { PAGE_LOAD.runAsPage(file); }
const tick = function () { return new Promise(function (r) { setImmediate(r); }); };
const settle = async function () { for (let i = 0; i < 10; i++) await tick(); };
// A place on the spirit object itself, spirit.<its path> (goal/G49.23: no spirit.required; its first key spirit the object).
const at = function (place) { return String(place).split('.').slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, global.window.spirit); };

// ── the world ──
// W.tables: each shared table made { container, o, said, refreshed, destroyed }; W.rows: each row editor made; W.asks: each
// call of a table verb; W.answer: what it answers (a promise or a value).
const W = { required: [], tables: [], rows: [], asks: [], answer: null, held: null, forms: [], picks: [], notes: [] };
function world() {
  global.window = { spirit: { elements: {}, get element() { return this.elements; }, set element(v) { this.elements = v; }, isBrowser: function () { return false; } } };
  global.spirit = global.window.spirit;
  global.document = { createElement: function () { const n = { style: {}, textContent: '', className: '' }; W.notes.push(n); return n; } };
  // ITS STAND-INS ARE requireScript's ANSWERS (goal/G49.9, box v5): each part for its path, any other {}.
  const STANDS = {};
  STANDS[SHARED] = {
    create: function (container, o) {
      const t = { container: container, o: o, said: [], refreshed: 0, destroyed: false, say: function (s) { t.said.push(String(s)); }, refresh: function () { t.refreshed += 1; }, destroy: function () { t.destroyed = true; } };
      W.tables.push(t); return t;
    },
    // As the shared element's call answers: the verb's body, a refusal as { refused: why }.
    // Kept as the verb asked, <table>.<action>, and its arguments, however the call is handed them.
    call: function () { const a = Array.prototype.slice.call(arguments); W.asks.push([a.filter(function (x) { return typeof x === 'string'; }).join('.'), a.filter(function (x) { return x && typeof x === 'object'; })[0] || {}]); return Promise.resolve(W.answer); },
  };
  STANDS[ROW] = { create: function (box, id, added, detail) { const r = { box: box, id: id, added: added, detail: detail }; W.rows.push(r); return r; } };
  STANDS[ROWFORM] = { create: function (host, o) { const f = { host: host, o: o, span: {} }; W.forms.push(f); return f; } };
  STANDS[PROVIDER] = { create: function (host, o) { const p = { host: host, o: o || {}, value: '', destroyed: false, destroy: function () { p.destroyed = true; } }; W.picks.push(p); return p; } };
  global.window.spirit.requireScript = function (p) {
    W.required.push(String(p));
    const answer = Object.prototype.hasOwnProperty.call(STANDS, p) ? STANDS[p] : {};
    if (W.held) return W.held.promise.then(function () { return answer; });
    return Promise.resolve(answer);
  };
  S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
}
// A container whose title row the shared table drew; what is put after it is kept.
const box = function () { const put = []; return { innerHTML: '', put: put, querySelector: function (s) { return s === '.agent-title' ? { nextSibling: null, parentNode: { insertBefore: function (n) { put.push(n); } } } : null; } }; };
const detail = { look: function (t) { return { icon: '🧠', name: t }; } };
const E = {};
const form = function () { return E.form; };
const press = function () { return E.form.o.press(); };
// What stands under the row: the words of the note the list made.
const said = function () { return E.note ? E.note.textContent : undefined; };

test.run('the file runs on a window of its own, with stand-ins for its parts placed as the page places them', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  world();
  W.up = true;
  return true;
}, test.limit.quick);
test.run('before it runs, the page has no model table element', 0.2, function () {
  if (!W.up) return false;
  return at('spirit.app.agent.element.table.model.list') === undefined || false;
}, test.limit.quick);
test.run('it places spirit.app.agent.element.table.model.list, with create', 0.2, async function () {
  if (!W.up) return false;
  load(FILE);
  await settle();
  E.table = at('spirit.app.agent.element.table.model.list');
  return (!!E.table && typeof E.table.create === 'function') || false;
}, test.limit.quick);

// ── create(container, detail) ──
test.run('create, handed a container and the detail pane, makes the tables\' shared element in it', 0.2, async function () {
  if (!E.table) return false;
  E.box = box();
  const had = W.notes.length;
  E.made = E.table.create(E.box, detail);
  await settle();
  E.t = W.tables[W.tables.length - 1];
  E.form = W.forms[W.forms.length - 1];
  E.pick = W.picks[W.picks.length - 1];
  E.note = W.notes[had];
  return (!!E.t && E.t.container === E.box) || false;
}, test.limit.quick);
// "WHAT IT USES, IT LOADS ITSELF (rule/26)".
test.run('it loads what it uses itself: the shared element, its row editor, the row form and the provider search', 0.2, function () {
  if (!W.up) return false;
  return [SHARED, ROW, ROWFORM, PROVIDER].every(function (p) { return W.required.indexOf(p) !== -1; }) || false;
}, test.limit.quick);
test.run('the shared element is told its table, model, and the page\'s detail pane', 0.2, function () {
  if (!E.t) return false;
  return (E.t.o.table === 'model' && E.t.o.detail === detail) || false;
}, test.limit.quick);
// Andy, on G41.18: "get RID of [Add a Model] button in the left panes model mode. NOT required."
test.run('it has no Add, since a model comes from its provider\'s list', 0.2, function () {
  if (!E.t) return false;
  return E.t.o.add === false || false;
}, test.limit.quick);
// Which columns a model row shows (offerIcon, then the name) is the shared table's, tested in its folder.
test.run('it names no columns of its own, so the shared table\'s columns for model stand', 0.2, function () {
  return (!!E.t && E.t.o.columns === undefined) || false;
}, test.limit.quick);
test.run('picking a row opens the model row editor in the detail pane, made for that row\'s box, id and added flag', 0.2, function () {
  if (!E.t) return false;
  if (typeof E.t.o.row !== 'function') return false;
  const b = { id: 'detail-box' };
  const got = E.t.o.row(b, 'M7', false);
  const r = W.rows[W.rows.length - 1];
  return (!!r && got === r && r.box === b && r.id === 'M7' && r.added === false && r.detail === detail) || false;
}, test.limit.quick);

// ── filling (goal/G49.48, box point 11; Andy: "a rowForm: ? [provider:dropdown] [ask]") ──
test.run('under its title stands a row form with a question mark and an Ask button', 0.2, function () {
  const f = form();
  return (!!f && /[?❓]/.test(String(f.o.icon)) && f.o.button === 'Ask' && typeof f.o.press === 'function' && E.box.put.indexOf(f.host) !== -1) || false;
}, test.limit.quick);
test.run('in the row is the provider dropdown, its chat api filter set by this screen', 0.2, function () {
  return (!!E.pick && !!form() && E.pick.host === form().span && E.pick.o.ofApi === 'spirit/api/openaiChat' && E.pick.o.face !== 'pane') || false;
}, test.limit.quick);
test.run('the shared table is given no button of its own', 0.2, function () {
  return (!!E.t && !(E.t.o.buttons && E.t.o.buttons.length)) || false;
}, test.limit.quick);
test.run('making the list asks nothing', 0.2, function () {
  return (!!E.t && W.asks.length === 0) || false;
}, test.limit.quick);
test.run('Ask with nothing picked asks the verb model.fill with no provider, and is held until the answer comes', 0.2, async function () {
  if (!form()) return false;
  let open = null, done = false;
  W.answer = new Promise(function (r) { open = r; });
  const held = press();
  Promise.resolve(held).then(function () { done = true; });
  await settle();
  E.waiting = said();
  const early = done;
  open({ added: 3, removed: 1, failed: [] });
  await settle();
  return (!!held && typeof held.then === 'function' && early === false && done === true && JSON.stringify(W.asks) === JSON.stringify([['model.fill', {}]])) || false;
}, test.limit.quick);
test.run('while it waits it says it is asking, and after it how many were added and removed', 0.2, function () {
  return (!!E.waiting && /asking/i.test(E.waiting) && /\b3\b/.test(said()) && /\b1\b/.test(said())) || false;
}, test.limit.quick);
test.run('Ask with a provider picked asks the fill for that provider', 0.2, async function () {
  if (!form() || !E.pick) return false;
  E.pick.value = 'P1';
  W.answer = { added: 0, removed: 0, failed: [] };
  await press();
  await settle();
  return JSON.stringify(W.asks[W.asks.length - 1]) === JSON.stringify(['model.fill', { provider: 'P1' }]) || false;
}, test.limit.quick);
test.run('a provider that did not answer is named under the row, beside what was added', 0.2, async function () {
  if (!form()) return false;
  W.answer = { added: 2, removed: 0, failed: ['zalpha: it is down'] };
  await press();
  await settle();
  return (/\b2\b/.test(said()) && said().indexOf('zalpha: it is down') !== -1) || false;
}, test.limit.quick);
test.run('a refusal is said with its reason', 0.2, async function () {
  if (!form()) return false;
  W.answer = { refused: 'the provider is down' };
  await press();
  await settle();
  return /the provider is down/.test(said()) || false;
}, test.limit.quick);

// ── refresh and destroy ──
test.run('its refresh refreshes the shared table', 0.2, function () {
  if (!E.made || !E.t) return false;
  E.made.refresh();
  return E.t.refreshed === 1 || false;
}, test.limit.quick);
test.run('its destroy destroys the shared table and the dropdown and empties its container, and an ask answered late says nothing', 0.2, async function () {
  if (!E.made || !form()) return false;
  let open = null;
  W.answer = new Promise(function (r) { open = r; });
  press();
  await settle();
  E.box.innerHTML = 'drawn';
  E.made.destroy();
  const was = said();
  open({ added: 1, removed: 0, failed: [] });
  await settle();
  return (E.t.destroyed === true && E.pick.destroyed === true && E.box.innerHTML === '' && said() === was) || false;
}, test.limit.quick);
test.run('before its parts have loaded, refresh throws nothing; destroyed then, it makes no table', 0.2, async function () {
  if (!E.table) return false;
  let open = null;
  W.held = { promise: new Promise(function (r) { open = r; }) };
  const n = W.tables.length;
  const early = E.table.create(box(), detail);
  try { early.refresh(); } catch (e) { W.held = null; return false; }
  early.destroy();
  open(true); W.held = null;
  await settle();
  return W.tables.length === n || false;
}, test.limit.quick);

// ── the provider filter in a real page (goal/G49.54; Andy: "model-search needs a provider:dropdown filter so can easily find gemma from
// google, openrouter, unsloth etc"): a scratch node with the agent and two providers, each with models, and the list mounted in Chrome ──
const R = { node: null, chrome: null, server: null };
test.after(async function () {
  try { if (R.chrome && R.chrome.kid) R.chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (R.server) R.server.close(); } catch (e) { /* gone */ }
  try { if (R.node) await R.node.release(); } catch (e) { /* gone */ }
});
const rCall = async function (name, args) {
  try { const r = await fetch(R.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) }); return r.status === 200 ? await r.json() : null; } catch (e) { return null; }
};
const rPage = function (code) { return R.chrome.evaluate(code); };
// The models the list shows, in the words of its rows.
const rShown = async function () { return String(await rPage("(document.getElementById('ml').innerText.match(/gemma-[ab]|other-a/g) || []).sort().join(',')")); };
// A provider picked in the dropdown of the search's 🪣 row: it is the second dropdown of the page, the first being Ask's.
const rPick = async function (words) {
  const H = PAGE_LOAD;
  await rPage("(function () { var f = Array.from(document.querySelectorAll('#ml button')).filter(function (b) { return /^probsearch-\\d+-field$/.test(b.id); }); (f[1] || {click: function () {}}).click(); })()");
  await H.sleep(700);
  await rPage("(function () { var all = Array.from(document.querySelectorAll('*')).filter(function (e) { return e.getClientRects().length > 0 && String(e.textContent).trim() === " + JSON.stringify(words) + " && !Array.from(e.children).some(function (k) { return String(k.textContent).trim() === " + JSON.stringify(words) + "; }); }); if (all.length) all[all.length - 1].click(); })()");
  await H.sleep(1200);
};
const rNone = async function () {
  await rPage("(function () { var f = Array.from(document.querySelectorAll('#ml button')).filter(function (b) { return /^probsearch-\\d+-field$/.test(b.id); }); (f[1] || {click: function () {}}).click(); })()");
  await PAGE_LOAD.sleep(500);
  await rPage("(function () { var n = Array.from(document.querySelectorAll('#ml button')).filter(function (b) { return /^probsearch-\\d+-none$/.test(b.id); })[0]; if (n) n.click(); })()");
  await PAGE_LOAD.sleep(1200);
};

test.run('a scratch node with the agent holds two providers with models, and the model list is mounted in Chrome', 0.2, async function () {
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
  R.chrome = await PAGE_LOAD.chromePage(PAGE_LOAD.findChrome());
  if (!filled || filled.added !== 3 || !R.chrome || R.chrome.error) return false;
  await R.chrome.send('Page.navigate', { url: R.node.base + '/' });
  await PAGE_LOAD.until(function () { return rPage('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  const mounted = await rPage("window.spirit.readyPromise.then(function (s) { return s.requireScript('spirit/app/agent/element/table/model/list/script.js'); }).then(function (M) { var d = document.createElement('div'); d.id = 'ml'; d.style.cssText = 'position:fixed;top:0;left:0;width:900px;height:700px;background:#fff;z-index:99999;overflow:auto'; document.body.appendChild(d); M.create(d, { look: function (t) { return { icon: '🧠', name: t }; } }); return true; }, function () { return false; })");
  await PAGE_LOAD.sleep(2500);
  return (mounted === true) || false;
}, test.limit.long, { why: 'a node, the agent server and a browser are started' });
test.run('the list shows every model with no provider picked, and the search\'s 🪣 row has a provider dropdown beside Ask\'s', 0.2, async function () {
  const fields = await rPage("Array.from(document.querySelectorAll('#ml button')).filter(function (b) { return /^probsearch-\\d+-field$/.test(b.id); }).length");
  return (await rShown() === 'gemma-a,gemma-b,other-a' && fields === 2 && /🪣/.test(String(await rPage("document.getElementById('ml').innerText")))) || false;
}, test.limit.slow, { why: 'a page is read' });
test.run('with Aprov picked the list shows only its models', 0.2, async function () {
  await rPick('Aprov');
  return (await rShown() === 'gemma-a,other-a') || false;
}, test.limit.slow, { why: 'a page is driven' });
test.run('with Bprov picked the list shows only gemma-b', 0.2, async function () {
  await rPick('Bprov');
  return (await rShown() === 'gemma-b') || false;
}, test.limit.slow, { why: 'a page is driven' });
test.run('with none picked again the list shows every model', 0.2, async function () {
  await rNone();
  return (await rShown() === 'gemma-a,gemma-b,other-a') || false;
}, test.limit.slow, { why: 'a page is driven' });
// The default order (goal/G49.54; Andy: "it be super-usefull if the default sort order for models would be my rating, which would pin them to the top"):
// the higher use probability first while no words are typed and no column is sorted; unrated ones after the rated, in the order they came.
const rOrder = async function () { return String(await rPage("(document.getElementById('ml').innerText.match(/gemma-[ab]|other-a/g) || []).join(',')")); };
test.run('with ratings set, the list with no words and no sorted column puts the higher rating first and the unrated last', 0.2, async function () {
  await rNone();
  const found = await rCall('spirit.app.agent.model.search', { text: '' });
  const idOf = function (name) { const it = ((found || {}).items || []).filter(function (i) { try { return JSON.parse(i.label).label === name; } catch (e) { return false; } })[0]; return it ? it.key : ''; };
  const b = idOf('gemma-b'), o = idOf('other-a');
  if (!b || !o) return false;
  await rCall('spirit.app.agent.model.set', { id: o, useProbability: 0.5 });
  await rCall('spirit.app.agent.model.set', { id: b, useProbability: 0.9 });
  await PAGE_LOAD.sleep(2500);
  return (await rOrder() === 'gemma-b,other-a,gemma-a') || false;
}, test.limit.slow, { why: 'a page is driven' });
// The mark (goal/G49.54; Andy: "this mark: 🟢"): a model with a rating above 0 shows 🟢 in its row, an unrated one none.
const rMarked = async function (name) { return rPage("(function () { var e = Array.from(document.querySelectorAll('#ml *')).filter(function (x) { return String(x.textContent).trim() === " + JSON.stringify(name) + " && !Array.from(x.children).some(function (k) { return String(k.textContent).trim() === " + JSON.stringify(name) + "; }); })[0]; var row = e ? (e.closest('tr') || e.parentElement) : null; return row ? row.innerText.indexOf('🟢') !== -1 : null; }())"); };
test.run('a model with a rating shows 🟢 in its row', 0.2, async function () {
  return (await rMarked('gemma-b') === true && await rMarked('other-a') === true) || false;
}, test.limit.slow, { why: 'a page is read' });
test.run('a model with no rating shows no 🟢 in its row', 0.2, async function () {
  return (await rMarked('gemma-a') === false) || false;
}, test.limit.slow, { why: 'a page is read' });
