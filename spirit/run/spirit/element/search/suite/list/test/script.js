'use strict';


const S = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, until, providedPage, findChrome, standInOn, publisher } = S.requireScript('spirit/testicle/headLessChrome/script.js');


const MODULE = path.join(RUN, 'spirit', 'element', 'search', 'suite', 'list', 'script.js');
const Z = 'spirit/zzsuitelist/';
const A = Z + 'alpha.js';
const B = Z + 'beta.js';
const C = Z + 'gamma.js';
const AS = Z + 'test/alpha.js';
const BS = Z + 'test/beta.js';
const CS = Z + 'test/gamma.js';
const D = Z + 'delta.js';
const GEN = 'spirit/testicle/run/none/script.js';
const APP = 'spirit.app.testicle';
const suiteRow = function (script, suite, status) { return { key: script + '|' + suite, script: script, suite: suite, test: true, status: status || 'green', deleted: false, outcome: status === 'still red' ? 'red' : 'green', reason: '', changed: 1, ms: 0 }; };
const item = function (row) { return { key: row.key, label: JSON.stringify(row) }; };
const ANSWERS = { 'suite.search': { items: [[A, AS], [A, GEN], [B, BS], [B, GEN], ['', AS], ['', BS], ['', GEN]].map(function (p) { return item(suiteRow(p[0], p[1])); }), more: false } };
const push = function (row, change) { return publisher(N, APP).send({ testicle: { table: 'suite', row: row, change: change } }); };
const WORDS = require(path.join(RUN, 'spirit', 'element', 'testicleWords', 'script.js'));
function base(p) { return String(WORDS.name(p)); }

let N = null, faked = null, c = null, made = '';
const notMounted = function () { return !N || !N.up || !faked || !faked.up || !c || !!c.error || !c.evaluate || made !== 'made'; };
const view = function (id) {
  return c.evaluate('(function () { var b = document.getElementById(' + JSON.stringify(id) + '); if (!b) return null;' +
    ' function seen(e) { return !!e && e.getClientRects().length > 0; }' +
    ' return { text: String(b.innerText || ""), heads: Array.prototype.filter.call(b.querySelectorAll("th"), seen).map(function (h) { return { text: String(h.textContent || "").trim(), sort: h.getAttribute("data-sort") }; }),' +
    ' field: (b.querySelector("button[id$=\\"field\\"]") || {}).innerText || null,' +
    ' rows: Array.prototype.filter.call(b.querySelectorAll("tr[data-key]"), seen).map(function (r) { return { key: r.getAttribute("data-key"), cells: Array.prototype.map.call(r.querySelectorAll("td"), function (td) { return String(td.innerText || "").trim(); }) }; }) }; }())');
};
const mount = function (id, opts) {
  return c.evaluate('(function () { var E = (((((window.spirit || {}).element || {}).search || {}).suite || {}).list); if (!E || typeof E.create !== "function") return false;' +
    ' var b = document.createElement("div"); b.id = ' + JSON.stringify(id) + '; b.style.cssText = "width:1200px;height:500px;display:flex;"; document.body.appendChild(b); window.__picked = window.__picked || [];' +
    ' var o = ' + JSON.stringify(opts) + '; o.pick = function (row, key) { window.__picked.push(key); };' +
    ' window[' + JSON.stringify(id) + '] = E.create(b, o); return window[' + JSON.stringify(id) + '] && typeof window[' + JSON.stringify(id) + '].destroy === "function" ? "made" : false; }())');
};
const keysOf = function (v) { return ((v && v.rows) || []).map(function (r) { return r.key; }); };

test.after(async function () {
  try { if (c && c.sock) c.sock.close(); } catch (e) {  }
});

test.run('spirit/element/search/suite/list/script.js is there', 0.2, function () {
  return fs.existsSync(MODULE) || false;
}, test.limit.quick);
test.run('the provided node is up, and testicle on it is a stand-in answering fixed suite rows at once', 0.2, async function () {
  N = await providedNode({});
  if (!N || !N.up) return false;
  faked = await standInOn(N, APP, ANSWERS, test);
  return faked.up || false;
}, test.limit.slow, { why: 'it stands testicle in on the provided node and waits for its answer' });
test.run('the face page has its spirit', 0.2, async function () {
  if (!N || !N.up) return false;
  const where = findChrome();
  if (!where) return false;
  c = await providedPage(where);
  if (c.error) return false;
  await c.send('Page.navigate', { url: N.base + '/' });
  return !!(await until(function () { return c.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
}, test.limit.long, { why: 'it opens the face page in Chrome' });
test.run('it loads alone through spirit.requireScript and mounts with create, handed a container, a script and a pick, answering destroy', 0.2, async function () {
  if (!faked || !faked.up || !c || c.error || !c.evaluate) return false;
  const loaded = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/element/search/suite/list/script.js"); }).then(function () { return "loaded"; }, function () { return false; })');
  if (loaded !== 'loaded') return false;
  made = await mount('zzBox', { script: A });
  return made === 'made' || false;
}, test.limit.slow, { why: 'it loads the list in the page and mounts it' });

test.run('it lists the script\'s own suite rows: its own test and the general suite', 0.2, async function () {
  if (notMounted()) return false;
  const want = [A + '|' + AS, A + '|' + GEN];
  const ok = await until(function () { return view('zzBox').then(function (v) { const k = keysOf(v); return want.every(function (x) { return k.indexOf(x) !== -1; }); }); }, 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the rows to be drawn' });
test.run('it lists no suite row of another script', 0.2, async function () {
  if (notMounted()) return false;
  const k = keysOf(await view('zzBox'));
  return (k.length > 0 && k.every(function (x) { return x.indexOf(A + '|') === 0; })) || false;
}, test.limit.quick);
test.run('it lists each suite once', 0.2, async function () {
  if (notMounted()) return false;
  const k = keysOf(await view('zzBox'));
  return (k.length > 0 && new Set(k).size === k.length) || false;
}, test.limit.quick);
test.run('its columns are the run button first with no sort, then Suite and Status, each a sort trigger', 0.2, async function () {
  if (notMounted()) return false;
  const h = ((await view('zzBox')) || {}).heads || [];
  return (h.length === 3 && h[0].text === '🏃‍♂️' && !h[0].sort && /^Suite\b/.test(h[1].text) && h[1].sort === 'suite' && h[2].text === 'Status' && h[2].sort === 'status') || false;
}, test.limit.quick);
test.run('its rows are sorted by suite, ascending', 0.2, async function () {
  if (notMounted()) return false;
  const suites = (((await view('zzBox')) || {}).rows || []).map(function (r) { return String(r.key || '').split('|')[1] || ''; });
  const sorted = suites.slice().sort(function (a, b) { return a.localeCompare(b); });
  return (suites.length > 1 && JSON.stringify(suites) === JSON.stringify(sorted)) || false;
}, test.limit.quick);
test.run("each row shows its suite as testicleWords names it and its status, the server's word", 0.2, async function () {
  if (notMounted()) return false;
  const row = (((await view('zzBox')) || {}).rows || []).filter(function (r) { return r.key === A + '|' + AS; })[0];
  return (!!row && row.cells[1] === base(AS) && ['needs running', 'still red', 'green'].indexOf(row.cells[2]) !== -1) || false;
}, test.limit.quick);
test.run('a row pressed is handed to pick, by its key', 0.2, async function () {
  if (notMounted()) return false;
  const k = A + '|' + AS;
  const pressed = await c.evaluate('(function () { var r = Array.prototype.filter.call(document.querySelectorAll("#zzBox tr[data-key]"), function (r) { return r.getAttribute("data-key") === ' + JSON.stringify(k) + '; })[0]; if (!r) return false; var td = r.querySelectorAll("td")[1] || r; td.click(); return true; }())');
  if (!pressed) return false;
  return !!(await until(function () { return c.evaluate('window.__picked').then(function (got) { return Array.isArray(got) && got.indexOf(k) !== -1; }); }, 5000)) || false;
}, test.limit.slow, { why: 'it presses a row and waits for its pick' });

test.run('with no script, it lists every suite, each once: the general suite of both scripts once', 0.2, async function () {
  if (notMounted()) return false;
  const m = await mount('zzAll', { script: '' });
  if (m !== 'made') return false;
  await until(function () { return view('zzAll').then(function (v) { return keysOf(v).length > 0; }); }, 15000);
  const shown = keysOf(await view('zzAll'));
  const type = function (w) { return c.evaluate('(function () { var t = document.querySelector("#zzAll input[id$=\\"text\\"]"); if (!t) return false; t.value = ' + JSON.stringify(w) + '; t.dispatchEvent(new Event("input", { bubbles: true })); return true; }())'); };
  const shows = function (want) { return until(function () { return view('zzAll').then(function (v) { const k = keysOf(v); return want.every(function (x) { return k.indexOf(x) !== -1; }); }); }, 15000); };
  if ((await type('zzsuitelist')) !== true) return false;
  const own = await shows(['|' + AS, '|' + BS]);
  const k1 = keysOf(await view('zzAll'));
  await type(base(GEN));
  const gen = await shows(['|' + GEN]);
  const k2 = keysOf(await view('zzAll'));
  const gens = k2.filter(function (x) { return x === '|' + GEN; });
  return (shown.length > 0 && new Set(shown).size === shown.length && !!own && new Set(k1).size === k1.length && !!gen && gens.length === 1) || false;
}, test.limit.slow, { why: 'it mounts a second list and waits for its rows' });

test.run('a script no suite row concerns, delta, says no suite concerns it', 0.2, async function () {
  if (notMounted()) return false;
  const m = await mount('zzDelta', { script: D });
  if (m !== 'made') return false;
  const ok = await until(function () { return view('zzDelta').then(function (v) { return !!v && /No suite concerns this file\./.test(v.text) && !keysOf(v).length; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it mounts a list and waits for its words' });
test.run('a suite row testicle pushes for the script shows by itself', 0.2, async function () {
  if (notMounted()) return false;
  if ((await mount('zzGamma', { script: C })) !== 'made') return false;
  if (!(await push(suiteRow(C, CS, 'needs running'), 'added'))) return false;
  const ok = await until(function () { return view('zzGamma').then(function (v) { return keysOf(v).indexOf(C + '|' + CS) !== -1; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it pushes a row on testicle\'s stream and waits for the draw' });
const statusIn = function (id, key) { return view(id).then(function (v) { const r = ((v && v.rows) || []).filter(function (x) { return x.key === key; })[0]; return r ? r.cells[2] : null; }); };
test.run('a drawn row follows its suite row: when testicle pushes it green, the row shows "green" by itself', 0.4, async function () {
  if (notMounted()) return false;
  if (!(await push(suiteRow(C, CS, 'green'), 'updated'))) return false;
  const ok = await until(function () { return statusIn('zzGamma', C + '|' + CS).then(function (t) { return t === 'green'; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it pushes the row green and waits for the draw' });
test.run('when testicle pushes it still red after that, the same row shows "still red" by itself', 0.4, async function () {
  if (notMounted()) return false;
  if (!(await push(suiteRow(C, CS, 'still red'), 'updated'))) return false;
  const ok = await until(function () { return statusIn('zzGamma', C + '|' + CS).then(function (t) { return t === 'still red'; }); }, 10000);
  const k = keysOf(await view('zzGamma')).filter(function (x) { return x === C + '|' + CS; });
  return (!!ok && k.length === 1) || false;
}, test.limit.slow, { why: 'it pushes the row still red and waits for the draw' });

test.run('as a dropdown, it shows its placeholder in its field', 0.2, async function () {
  if (notMounted()) return false;
  const m = await mount('zzDrop', { script: A, face: 'dropdown', placeholder: 'pick a suite' });
  if (m !== 'made') return false;
  const ok = await until(function () { return view('zzDrop').then(function (v) { return !!v && /pick a suite/.test(v.field || ''); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it mounts a dropdown and waits for its field' });

test.run('destroy leaves its container empty', 0.2, async function () {
  if (notMounted()) return false;
  const after = await c.evaluate('(function () { window.zzBox.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : null; }())');
  return after === '' || false;
}, test.limit.quick);
