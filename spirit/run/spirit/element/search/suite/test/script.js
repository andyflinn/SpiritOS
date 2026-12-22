'use strict';


const S = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, until, providedPage, findChrome, standInOn, publisher } = S.requireScript('spirit/testicle/headLessChrome/script.js');


const MODULE = path.join(RUN, 'spirit', 'element', 'search', 'suite', 'script.js');
const Z = 'spirit/zzSuiteSel/';
const A = Z + 'alpha.js';
const B = Z + 'beta.js';
const AS = Z + 'test/alpha.js';
const BS = Z + 'test/beta.js';
const APP = 'spirit.app.testicle';
const suiteRow = function (script, suite) { return { key: script + '|' + suite, script: script, suite: suite, test: true, status: 'green', deleted: false, outcome: 'green', reason: '', changed: 1, ms: 0 }; };
const item = function (row) { return { key: row.key, label: JSON.stringify(row) }; };
const ANSWERS = { 'suite.search': { items: [item(suiteRow(A, AS)), item(suiteRow(B, BS))], more: false } };

let N = null, faked = null, c = null, made = '';
const notMounted = function () { return !N || !N.up || !faked || !faked.up || !c || !!c.error || !c.evaluate || made !== 'made'; };
const view = function (id) {
  return c.evaluate('(function () { var b = document.getElementById(' + JSON.stringify(id) + '); if (!b) return null; var root = b.firstElementChild;' +
    ' return { children: b.children.length, isRoot: !!root && root === window[' + JSON.stringify(id) + '], className: root ? root.className : "",' +
    ' field: (b.querySelector("button[id$=\\"field\\"]") || {}).innerText || null,' +
    ' keys: Array.prototype.map.call(b.querySelectorAll("tr[data-key]"), function (r) { return r.getAttribute("data-key"); }) }; }())');
};
const mount = function (id, opts) {
  return c.evaluate('(function () { var E = ((((window.spirit || {}).element || {}).search || {}).suite); if (!E || typeof E.create !== "function") return false;' +
    ' var b = document.createElement("div"); b.id = ' + JSON.stringify(id) + '; b.style.cssText = "width:1200px;height:400px;display:flex;"; document.body.appendChild(b); window.__picked = window.__picked || [];' +
    ' var o = ' + JSON.stringify(opts) + '; o.pick = function (row, key) { window.__picked.push(key); };' +
    ' window[' + JSON.stringify(id) + '] = E.create(b, o); return window[' + JSON.stringify(id) + '] && typeof window[' + JSON.stringify(id) + '].destroy === "function" ? "made" : false; }())');
};

test.after(async function () {
  try { if (c && c.sock) c.sock.close(); } catch (e) {  }
});

test.run('spirit/element/search/suite/script.js is there', 0.2, function () {
  return fs.existsSync(MODULE) || false;
}, test.limit.quick);
test.run('the provided node is up, and testicle on it is a stand-in answering fixed suites of alpha and beta at once', 0.2, async function () {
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
  const loaded = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/element/search/suite/script.js"); }).then(function () { return "loaded"; }, function () { return false; })');
  if (loaded !== 'loaded') return false;
  made = await mount('zzBox', { script: A });
  return made === 'made' || false;
}, test.limit.slow, { why: 'it loads the element in the page and mounts it' });

test.run('create appends its own root to the container and answers it', 0.2, async function () {
  if (notMounted()) return false;
  const v = await view('zzBox');
  return (!!v && v.children === 1 && v.isRoot && /\bsuite-selector\b/.test(v.className)) || false;
}, test.limit.quick);
test.run('it loads its own list, spirit/element/search/suite/list/script.js', 0.2, async function () {
  if (notMounted()) return false;
  const ok = await until(function () { return c.evaluate('!!((((((window.spirit || {}).element || {}).search || {}).suite || {}).list || {}).create)'); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for its list to load' });
test.run('its list in its root shows the suites of the script it is given, and of no other, though testicle answers both', 0.2, async function () {
  if (notMounted()) return false;
  const ok = await until(function () { return view('zzBox').then(function (v) { return !!v && v.keys.indexOf(A + '|' + AS) !== -1; }); }, 15000);
  const k = ((await view('zzBox')) || {}).keys || [];
  return (!!ok && k.every(function (x) { return x.indexOf(A + '|') === 0; })) || false;
}, test.limit.slow, { why: 'it waits for the rows to be drawn' });
test.run('as a dropdown, its placeholder is handed on: the field shows it', 0.2, async function () {
  if (notMounted()) return false;
  const m = await mount('zzDrop', { script: A, face: 'dropdown', placeholder: 'pick a suite' });
  if (m !== 'made') return false;
  const ok = await until(function () { return view('zzDrop').then(function (v) { return !!v && /pick a suite/.test(v.field || ''); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it mounts a dropdown and waits for its field' });
test.run('as a dropdown, its all words are handed on: the field shows them', 0.2, async function () {
  if (notMounted()) return false;
  const m = await mount('zzAll', { script: A, face: 'dropdown', placeholder: 'pick a suite', all: 'every suite there is' });
  if (m !== 'made') return false;
  const ok = await until(function () { return view('zzAll').then(function (v) { return !!v && /every suite there is/.test(v.field || ''); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it mounts a dropdown and waits for its field' });
test.run('its pick is handed on: a row chosen in the dropdown is handed to it, by its key', 0.2, async function () {
  if (notMounted()) return false;
  const k = A + '|' + AS;
  await c.evaluate('(function () { var f = document.querySelector("#zzDrop button[id$=\\"field\\"]"); if (f) f.click(); }())');
  await until(function () { return view('zzDrop').then(function (v) { return !!v && v.keys.indexOf(k) !== -1; }); }, 10000);
  const pressed = await c.evaluate('(function () { var r = Array.prototype.filter.call(document.querySelectorAll("#zzDrop [id$=\\"popup\\"] tr[data-key]"), function (r) { return r.getAttribute("data-key") === ' + JSON.stringify(k) + '; })[0]; if (!r) return false; r.click(); return true; }())');
  if (!pressed) return false;
  return !!(await until(function () { return c.evaluate('window.__picked').then(function (got) { return Array.isArray(got) && got.indexOf(k) !== -1; }); }, 5000)) || false;
}, test.limit.slow, { why: 'it opens the dropdown and presses a row' });

test.run('destroy takes its root out of the container', 0.2, async function () {
  if (notMounted()) return false;
  const after = await c.evaluate('(function () { window.zzBox.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : null; }())');
  return after === '' || false;
}, test.limit.quick);
test.run('destroy lets its list go: a suite row testicle pushes after, which a live selector draws, draws nothing in it', 0.2, async function () {
  if (notMounted()) return false;
  if ((await mount('zzLive', { script: A })) !== 'made') return false;
  const before = await c.evaluate('(function () { var r = window.zzBox; return r.innerHTML; }())');
  const later = suiteRow(A, Z + 'test/later.js');
  const sent = await publisher(N, APP).send({ testicle: { table: 'suite', row: later, change: 'added' } });
  if (!sent) return false;
  const live = await until(function () { return view('zzLive').then(function (v) { return !!v && v.keys.indexOf(later.key) !== -1; }); }, 10000);
  const after = await c.evaluate('(function () { var r = window.zzBox; return r.innerHTML; }())');
  return (before === '' && !!live && after === '') || false;
}, test.limit.slow, { why: 'it pushes a row on testicle\'s stream and waits until a live selector draws it' });
