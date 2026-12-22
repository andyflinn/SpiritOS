'use strict';


const S = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const LABH = S.requireScript('spirit/testicle/headLessChrome/script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { until, providedPage, providedNode, findChrome, standInOn, publisher } = LABH;


const MODULE = path.join(RUN, 'spirit', 'element', 'search', 'testicle', 'detail', 'script.js');
const Z = 'spirit/zzTdetail/';
const A = Z + 'alpha.js';
const AS = Z + 'test/alpha.js';
const FLIPS = 'alpha flips between passing and failing, and this long title of it is shown in full above its history';
const OTHER = 'alpha does something else';
const APP = 'spirit.app.testicle';
const T0 = Date.UTC(2026, 11, 1, 9, 0, 0);
const testRow = function (id, title, verified, current, severity) { return { key: A + '|' + AS + '|' + title + '|' + id, id: id, script: A, suite: AS, test: title, current: current, verified: verified, tested: T0 + id * 60000, judged: 'zz', suiteHash: 'zz', severity: severity, ms: 0, limitMs: 0 }; };
const FLIP_ROWS = [testRow(1, FLIPS, true, false, 0.3), testRow(2, FLIPS, false, false, 0.3), testRow(3, FLIPS, true, true, 0.3)];
const ANSWERS = { 'testicle.search': { items: FLIP_ROWS.concat([testRow(4, OTHER, false, true, 0.5)]).map(function (r) { return { key: r.key, label: JSON.stringify(r) }; }), more: false } };
const pushFlip = async function (id, verified, was) {
  const pub = publisher(N, APP);
  const row = testRow(id, FLIPS, verified, true, 0.3);
  const old = Object.assign({}, was, { current: false });
  const ok = (await pub.send({ testicle: { table: 'testicle', row: old, change: 'updated' } })) && (await pub.send({ testicle: { table: 'testicle', row: row, change: 'added' } }));
  return ok ? row : null;
};
function base(p) { return p.slice(p.lastIndexOf('/') + 1); }

let N = null, faked = null, c = null, made = '';
const keys = FLIP_ROWS.map(function (r) { return r.key; });
const mounted = function () { return !N || !N.up || !faked || !faked.up || !c || !!c.error || !c.evaluate || made !== 'made'; };
const view = function (id) {
  return c.evaluate('(function () { var b = document.getElementById(' + JSON.stringify(id) + '); if (!b) return null; var t = b.querySelector("[data-history=\\"title\\"]");' +
    ' return { html: b.innerHTML, title: t ? t.textContent : null, heads: Array.prototype.map.call(b.querySelectorAll("th"), function (h) { return String(h.textContent || "").trim(); }),' +
    ' rows: Array.prototype.map.call(b.querySelectorAll("tbody tr"), function (r) { return { key: r.getAttribute("data-key"), cells: Array.prototype.map.call(r.querySelectorAll("td"), function (td) { return String(td.innerText || "").trim(); }) }; }) }; }())');
};
const mount = function (id, opts) {
  return c.evaluate('(function () { var E = (((((window.spirit || {}).element || {}).search || {}).testicle || {}).detail); if (!E || typeof E.create !== "function") return false;' +
    ' var b = document.createElement("div"); b.id = ' + JSON.stringify(id) + '; document.body.appendChild(b); window[' + JSON.stringify(id) + '] = E.create(b, ' + JSON.stringify(opts) + ');' +
    ' return window[' + JSON.stringify(id) + '] && typeof window[' + JSON.stringify(id) + '].destroy === "function" ? "made" : false; }())');
};

test.after(async function () {
  try { if (c && c.kid) c.kid.kill(); } catch (e) {  }
});

test.run('spirit/element/search/testicle/detail/script.js is there', 0.2, function () {
  return fs.existsSync(MODULE) || false;
}, test.limit.quick);
test.run('the provided node is up, and testicle on it is a stand-in answering the test\'s three flips and another test of its suite at once', 0.2, async function () {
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
test.run('the test detail loads on its own and mounts for a given script, suite and test, answering destroy', 0.2, async function () {
  if (!faked || !faked.up || !c || c.error || !c.evaluate) return false;
  const loaded = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/element/search/testicle/detail/script.js"); }).then(function () { return "loaded"; }, function () { return false; })');
  if (loaded !== 'loaded') return false;
  made = await mount('zzBox', { script: A, suite: AS, test: FLIPS });
  return made === 'made' || false;
}, test.limit.slow, { why: 'it loads the detail in the page and mounts it' });

test.run('the detail\'s title line is the test\'s title in full', 0.2, async function () {
  if (mounted()) return false;
  const ok = await until(function () { return view('zzBox').then(function (v) { return !!v && v.title === FLIPS; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the title to be drawn' });
test.run('row 1 is a row form holding the title, with its run button on the right', 0.4, async function () {
  if (mounted()) return false;
  const ok = await c.evaluate('(function () { var b = document.getElementById("zzBox"); var top = b && b.firstElementChild && b.firstElementChild.firstElementChild; var f = top && top.querySelector(".shell-row-form"); var t = f && f.querySelector("[data-history=title]"); var bs = f ? f.querySelectorAll("button") : []; var last = bs.length ? bs[bs.length - 1] : null; return !!t && t.textContent === ' + JSON.stringify(FLIPS) + ' && !!last && last.textContent === "run" && !f.querySelector("input"); }())');
  return ok === true || false;
}, test.limit.quick);
test.run('the detail\'s columns are Last run, then the test row\'s Result and Severity, with no Title, Script or Suite', 0.4, async function () {
  if (mounted()) return false;
  const v = await view('zzBox');
  return (!!v && JSON.stringify(v.heads) === JSON.stringify(['Last run', 'Result', 'Severity'])) || false;
}, test.limit.quick);
test.run('below the title, every row of the test shows, current or not, the newest flip first', 0.2, async function () {
  if (mounted()) return false;
  const want = keys.slice().reverse();
  const ok = await until(function () { return view('zzBox').then(function (v) { return !!v && JSON.stringify(v.rows.map(function (r) { return r.key; })) === JSON.stringify(want); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for every row to be drawn' });
test.run('each column heading is aligned as the cells of its column', 0.4, async function () {
  if (mounted()) return false;
  const v = await c.evaluate('(function () { function a(e) { var s = getComputedStyle(e).textAlign; return s === "start" ? "left" : s === "end" ? "right" : s; } var t = document.querySelector("#zzBox table[data-history=rows]"); if (!t) return ""; var hs = t.querySelectorAll("thead th"); var rs = t.querySelectorAll("tbody tr"); if (!hs.length || !rs.length) return ""; var bad = 0; Array.prototype.forEach.call(rs, function (r) { Array.prototype.forEach.call(hs, function (h, i) { var d = r.children[i]; if (!d || a(d) !== a(h)) bad++; }); }); return JSON.stringify({ n: hs.length, bad: bad }); }())');
  const o = v ? JSON.parse(v) : null;
  return (!!o && o.n === 3 && o.bad === 0) || false;
}, test.limit.quick);
const BOLDS = '(function () { return Array.prototype.map.call(document.querySelectorAll("#zzBox tbody tr"), function (r) { var d = r.querySelectorAll("td"); var b = Array.prototype.filter.call(d, function (x) { return Number(getComputedStyle(x).fontWeight) >= 600; }).length; return d.length && b === d.length ? "bold" : b === 0 ? "plain" : "mixed"; }); }())';
test.run('the current row, the newest flip, is drawn bold, and no older row is', 0.4, async function () {
  if (mounted()) return false;
  const b = await c.evaluate(BOLDS);
  return (Array.isArray(b) && b.length === 3 && b[0] === 'bold' && b.slice(1).every(function (x) { return x === 'plain'; })) || false;
}, test.limit.quick);
test.run('no row of another test of the same suite shows', 0.2, async function () {
  if (mounted()) return false;
  const v = await view('zzBox');
  return (!!v && v.rows.length > 0 && !v.rows.some(function (r) { return r.cells.indexOf(OTHER) !== -1; })) || false;
}, test.limit.quick);
test.run('each row is drawn by the test row, with its result as an icon and its severity, and no title or file names', 0.4, async function () {
  if (mounted()) return false;
  const v = await view('zzBox');
  const tail = (v && v.rows || []).map(function (r) { return r.cells.slice(1).join(' | '); });
  const want = ['✅', '❌', '✅'].map(function (i) { return [i, '0.30'].join(' | '); });
  return JSON.stringify(tail) === JSON.stringify(want) || false;
}, test.limit.quick);
test.run('each row shows the date it last ran', 0.2, async function () {
  if (mounted()) return false;
  const v = await view('zzBox');
  const ran = {};
  FLIP_ROWS.forEach(function (r) { ran[r.key] = r.tested; });
  const bad = (v && v.rows || []).filter(function (r) { return !ran[r.key] || r.cells[0] !== S.requireScript('spirit/time/script.js').local(ran[r.key]); });
  return (!!v && v.rows.length === 3 && !bad.length) || false;
}, test.limit.quick);
let FLIPPED = null;
test.run('a flip testicle pushes shows at the top with no press', 0.2, async function () {
  if (mounted()) return false;
  FLIPPED = await pushFlip(5, false, FLIP_ROWS[2]);
  if (!FLIPPED) return false;
  const ok = await until(function () { return view('zzBox').then(function (v) { return !!v && v.rows.length === 4 && v.rows[0].key === FLIPPED.key && v.rows[0].cells[1] === '❌'; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it pushes a flip on testicle\'s stream and waits for the draw' });
test.run('after that flip, its row is the bold one, and the row it replaced is no longer bold', 0.4, async function () {
  if (mounted()) return false;
  const ok = await until(function () { return c.evaluate(BOLDS).then(function (b) { return Array.isArray(b) && b.length === 4 && b[0] === 'bold' && b.slice(1).every(function (x) { return x === 'plain'; }); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the bold row to move' });
test.run('the detail shows its full script path and its full suite path', 0.4, async function () {
  if (mounted()) return false;
  const text = await c.evaluate('String((document.getElementById("zzBox") || {}).innerText || "")');
  return (text.indexOf(A) !== -1 && text.indexOf(AS) !== -1) || false;
}, test.limit.quick);
test.run('the full script path and then the full suite path come right under the rename form, and the detail has no limit form', 0.4, async function () {
  if (mounted()) return false;
  const v = await c.evaluate('(function () { var b = document.getElementById("zzBox"); var f = b.querySelector("[data-history=titleForm]"); var s = f && f.nextElementSibling; var u = s && s.nextElementSibling; return JSON.stringify([!!b.querySelector("[data-history=limitForm]"), !!b.querySelector("[data-history=newLimit]"), s ? s.getAttribute("data-history") + "=" + s.textContent : "", u ? u.getAttribute("data-history") + "=" + u.textContent : ""]); }())');
  return v === JSON.stringify([false, false, 'script=' + A, 'suite=' + AS]) || false;
}, test.limit.quick);
test.run('the detail has a 🏃 run form with a run button for its script and suite', 0.4, async function () {
  if (mounted()) return false;
  const n = await c.evaluate('Array.prototype.filter.call(document.getElementById("zzBox").querySelectorAll(".shell-row-form"), function (f) { var b = f.querySelector("button"); return /🏃/.test(f.textContent || "") && !!b && b.textContent === "run"; }).length');
  return n === 1 || false;
}, test.limit.quick);
test.run('a press of the detail\'s run button asks spirit.app.testicle.run for its script and suite', 0.4, async function () {
  if (mounted()) return false;
  await c.evaluate('(function () { window.zzAsked = []; var f = window.fetch; window.fetch = function (u, o) { try { window.zzAsked.push(String(o && o.body || "")); } catch (e) {} return f.apply(this, arguments); };' +
    ' var s = XMLHttpRequest.prototype.send; XMLHttpRequest.prototype.send = function (b) { try { window.zzAsked.push(String(b || "")); } catch (e) {} return s.apply(this, arguments); };' +
    ' var b = Array.prototype.filter.call(document.getElementById("zzBox").querySelectorAll("button"), function (x) { return (x.textContent || "") === "run"; })[0]; if (b) b.click(); }())');
  const ok = await until(function () { return c.evaluate('window.zzAsked.some(function (x) { return /"spirit\\.app\\.testicle\\.run"/.test(x); })'); }, 5000);
  const asked = await c.evaluate('JSON.stringify(window.zzAsked.filter(function (x) { return /testicle\\.run/.test(x); }))');
  let body = null; try { body = JSON.parse(JSON.parse(asked)[0]); } catch (e) { body = null; }
  return (!!ok && !!body && body.args && body.args.script === A && body.args.suite === AS) || false;
}, test.limit.slow, { why: 'it presses run and waits for the ask' });
test.run('row 2, right under the title\'s run form, is the row form holding the title input, and it is the last row form: there is no limit form', 0.4, async function () {
  if (mounted()) return false;
  const f = await c.evaluate('(function () { var b = document.getElementById("zzBox"); var r = b.querySelector("[data-history=runForm]"); var fs = b.querySelectorAll(".shell-row-form"); return JSON.stringify({ next: !!(r && r.nextElementSibling && r.nextElementSibling.querySelector("input[data-history=newTitle]")), forms: Array.prototype.map.call(fs, function (x) { return { run: /🏃/.test(x.textContent || "") && Array.prototype.some.call(x.querySelectorAll("button"), function (b) { return b.textContent === "run"; }), input: !!x.querySelector("input[data-history=newTitle]") }; }) }); }())');
  let o = null; try { o = JSON.parse(f); } catch (e) { o = null; }
  const forms = (o && o.forms) || [];
  return (!!o && o.next && forms.length === 2 && forms[0].run && !forms[0].input && forms[1].input && !forms[1].run) || false;
}, test.limit.quick);
test.run('row 2 reads ✏️, the word Title, the input, then its Change button', 0.4, async function () {
  if (mounted()) return false;
  const v = await c.evaluate('(function () { var f = document.querySelector("#zzBox [data-history=titleForm] .shell-row-form"); if (!f) return ""; var k = f.children; var span = f.querySelector(".shell-row-form-span"); var parts = span ? Array.prototype.map.call(span.childNodes, function (n) { return n.nodeType === 3 ? String(n.textContent).trim() : n.tagName.toLowerCase(); }).filter(Boolean) : []; return JSON.stringify({ icon: k[0] ? String(k[0].textContent).trim() : "", parts: parts, button: k.length ? k[k.length - 1].tagName.toLowerCase() + "=" + k[k.length - 1].textContent : "" }); }())');
  return v === JSON.stringify({ icon: '✏️', parts: ['Title', 'input'], button: 'button=Change' }) || false;
}, test.limit.quick);
test.run('the title input holds the test\'s title and takes no more than 128 bytes', 0.4, async function () {
  if (mounted()) return false;
  const v = await c.evaluate('(function () { var i = document.querySelector("#zzBox input[data-history=newTitle]"); return i ? JSON.stringify({ value: i.value, max: i.getAttribute("maxlength") }) : ""; }())');
  let o = null; try { o = JSON.parse(v); } catch (e) { o = null; }
  return (!!o && o.value === FLIPS && o.max === '128') || false;
}, test.limit.quick);
test.run('a press of Change asks spirit.app.testicle.testicle.rename with the script, the suite, the old title and the typed one', 0.4, async function () {
  if (mounted()) return false;
  await c.evaluate('(function () { window.zzAsked = []; var i = document.querySelector("#zzBox input[data-history=newTitle]"); if (i) i.value = "alpha has a new name";' +
    ' var b = Array.prototype.filter.call(document.getElementById("zzBox").querySelectorAll("button"), function (x) { return (x.textContent || "") === "Change"; })[0]; if (b) b.click(); }())');
  const ok = await until(function () { return c.evaluate('window.zzAsked.some(function (x) { return /"spirit\\.app\\.testicle\\.testicle\\.rename"/.test(x); })'); }, 5000);
  const asked = await c.evaluate('JSON.stringify(window.zzAsked.filter(function (x) { return /"spirit\\.app\\.testicle\\.testicle\\.rename"/.test(x); }))');
  let body = null; try { body = JSON.parse(JSON.parse(asked)[0]); } catch (e) { body = null; }
  const a = (body && body.args) || {};
  return (!!ok && !('op' in a) && a.script === A && a.suite === AS && a.oldTitle === FLIPS && a.title === 'alpha has a new name') || false;
}, test.limit.slow, { why: 'it presses Change and waits for the ask' });
test.run('a refused rename says why below the forms, and the title line stays', 0.4, async function () {
  if (mounted()) return false;
  const ok = await until(function () { return c.evaluate('String((document.querySelector("#zzBox [data-history=said]") || {}).textContent || "").length > 0'); }, 10000);
  const v = await view('zzBox');
  return (!!ok && !!v && v.title === FLIPS) || false;
}, test.limit.slow, { why: 'it waits for the refusal to show' });
test.run('a test with no row says so', 0.2, async function () {
  if (mounted()) return false;
  const m = await mount('zzNone', { script: A, suite: AS, test: 'alpha never ran this' });
  if (m !== 'made') return false;
  const ok = await until(function () { return view('zzNone').then(function (v) { return !!v && /No row of this test\./.test(v.html); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it mounts a detail and waits for its words' });
test.run('destroy leaves its container empty', 0.2, async function () {
  if (mounted()) return false;
  const after = await c.evaluate('(function () { window.zzBox.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : null; }())');
  return after === '' || false;
}, test.limit.quick);
test.run('once the detail is destroyed, a flip testicle pushes draws nothing in its container', 0.2, async function () {
  if (mounted() || !FLIPPED) return false;
  const r = { body: await pushFlip(6, true, FLIPPED) };
  if (!r.body) return false;
  if ((await mount('zzLater', { script: A, suite: AS, test: FLIPS })) !== 'made') return false;
  const drawn = await until(function () { return view('zzLater').then(function (v) { return !!v && v.rows.length > 0 && v.rows[0].key === r.body.key; }); }, 10000);
  const after = await c.evaluate('(function () { var b = document.getElementById("zzBox"); return b ? b.innerHTML : null; }())');
  return (!!drawn && after === '') || false;
}, test.limit.slow, { why: 'it pushes a flip and waits until a new detail draws it' });
