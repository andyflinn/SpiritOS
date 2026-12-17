'use strict';


const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { until, providedPage, providedNode, findChrome } = LABH;
const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); } catch (e) { return ''; } }

const MODULE = path.join(RUN, 'spirit', 'element', 'search', 'testicle', 'script.js');
const FOLDER = path.join(RUN, 'spirit', 'element', 'search', 'testicle');
const Z = 'spirit/zzTsearch/';
const A = Z + 'alpha.js';
const B = Z + 'beta.js';
const AS = Z + 'test/alpha.js';
const BS = Z + 'test/beta.js';
const PLANT = {};
PLANT[A] = '\'use strict\';\n// alpha\n';
PLANT[B] = '\'use strict\';\n// beta\n';
PLANT[AS] = '\'use strict\';\n// the test of alpha\n';
PLANT[BS] = '\'use strict\';\n// the test of beta\n';
PLANT[Z + 'notes.md'] = '# no script\n';
const Z2 = 'spirit/zzTsearchRed/';
const G = Z2 + 'gamma.js';
const GS = Z2 + 'test/gamma.js';
const GAMMA_REDS = 2;
PLANT[G] = '\'use strict\';\n// gamma\n';
PLANT[GS] = '\'use strict\';\n// the test of gamma\n';
const LONG = 'alpha answers every question it is asked, however long the question, and this title is shown in full';
const FAILS = 'beta fails';
const FLIPS = 'alpha flips';

const STATE = 'spirit/state/app/testicle';
const DBS = ['testicle.db', 'testicle.db-wal', 'testicle.db-shm'].map(function (f) { return STATE + '/data/' + f; });
const STUB = '\'use strict\';\n';
function pathsIn(dir) {
  const out = [];
  (function walk(d) {
    let l = [];
    try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    l.forEach(function (e) { const f = path.join(d, e.name); out.push(f); if (e.isDirectory()) walk(f); });
  }(dir));
  return out;
}
let P = null, found = [], zHad = [true, true];
async function provided() {
  const n = await providedNode({});
  if (!n.up || !n.run || !(await n.stop())) return n;
  P = planter(n.run, test);
  zHad = [Z, Z2].map(function (z) { return fs.existsSync(path.join(n.run, z)); });
  found = pathsIn(path.join(n.run, STATE)).map(function (f) { return path.relative(n.run, f); });
  found.filter(function (r) { return !fs.statSync(path.join(n.run, r)).isDirectory(); }).concat(DBS).forEach(function (r) { P.remove(r); });
  Object.keys(PLANT).forEach(function (f) { P.plant(f, PLANT[f]); });
  P.plant(STATE + '/node.json', JSON.stringify({ active: true }));
  n.gen = generalFor(n.run, A);
  execSync('git ls-files -- spirit/run', { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean)
    .filter(function (f) { return /(^|\/)test\/[^/]*-(sibling|child)-[^/]*\.js$/.test(f) || /spirit\/testicle\/run\/(none|node|browser)\/script\.js$/.test(f); })
    .map(function (f) { return f.slice('spirit/run/'.length); })
    .filter(function (r) { return fs.existsSync(path.join(n.run, r)); })
    .forEach(function (r) { P.plant(r, STUB); });
  if (!(await n.start())) return n;
  n.up = !!(await until(function () { return call(n.base, 'spirit.app.testicle.busy', {}).then(function (r) { return r.status === 200; }); }, 60000));
  return n;
}
async function call(base, verb, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
}
function generalFor(run, name) {
  const rel = 'spirit/testicle/run/none/script.js';
  return name && fs.existsSync(path.join(run, rel)) ? rel : '';
}
const WORDS = require(path.join(RUN, 'spirit', 'element', 'testicleWords', 'script.js'));
function base(p) { return String(WORDS.name(p)); }

const HANDS = '(function () {' +
  'function box() { return document.getElementById("zzBox"); }' +
  'function seen(e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; }' +
  'function all(sel, from) { var b = from || box(); return b ? Array.prototype.slice.call(b.querySelectorAll(sel)) : []; }' +
  'function inSel(e) { return !!(e.closest && e.closest("[id$=\\"selectors\\"]")); }' +
  'function main() { return all("tr[data-key]").filter(function (r) { return !inSel(r) && seen(r); }); }' +
  'function tipOf(td) { if (td.getAttribute("title")) return td.getAttribute("title"); var t = td.querySelector("[title]"); return t ? t.getAttribute("title") : ""; }' +
  'function sel(i) { return all("[id$=\\"selector" + i + "\\"]")[0] || null; }' +
  'window.__t = {' +
  '  keys: function () { return main().map(function (r) { return r.getAttribute("data-key"); }); },' +
  '  cells: function () { return main().map(function (r) { return { key: r.getAttribute("data-key"), cells: Array.prototype.slice.call(r.querySelectorAll("td")).filter(seen).map(function (td) { return { field: td.getAttribute("data-field") || "", text: String(td.innerText || "").trim(), tip: tipOf(td), clipped: td.scrollWidth > td.clientWidth + 1 }; }) }; }); },' +
  '  heads: function () { return all("th").filter(function (h) { return !inSel(h) && seen(h); }).map(function (h) { return { text: String(h.innerText || "").trim(), sort: h.getAttribute("data-sort") }; }); },' +
  '  sortBy: function (i) { var h = all("th[data-sort]").filter(function (h) { return !inSel(h) && seen(h); })[i]; if (!h) return false; h.click(); return true; },' +
  '  filter: function (word) { var re = new RegExp(word, "i"); var b = all("button[data-filter][data-value]").filter(function (x) { return !inSel(x) && seen(x) && (re.test(x.getAttribute("data-value")) || re.test(x.innerText)); })[0]; return b ? { on: Number(getComputedStyle(b).fontWeight) >= 600 } : null; },' +
  '  press: function (word) { var re = new RegExp(word, "i"); var b = all("button[data-filter][data-value]").filter(function (x) { return !inSel(x) && seen(x) && (re.test(x.getAttribute("data-value")) || re.test(x.innerText)); })[0]; if (!b) return false; b.click(); return true; },' +
  '  selectors: function () { return [0, 1].map(function (i) { var s = sel(i); return s ? { field: s.querySelector("button[id$=\\"field\\"]") ? String(s.querySelector("button[id$=\\"field\\"]").innerText || "").trim() : null } : null; }); },' +
  '  openSel: function (i) { var s = sel(i); var f = s ? s.querySelector("button[id$=\\"field\\"]") : null; if (!f) return false; f.click(); return true; },' +
  '  typeSel: function (i, w) { var s = sel(i); var t = s ? s.querySelector("input[id$=\\"text\\"]") : null; if (!t) return false; t.value = w; t.dispatchEvent(new Event("input", { bubbles: true })); return true; },' +
  '  selRows: function (i) { var s = sel(i); return s ? Array.prototype.slice.call(s.querySelectorAll("[id$=\\"popup\\"] tr[data-key]")).map(function (r) { return r.getAttribute("data-key"); }) : []; },' +
  '  pickSel: function (i, k) { var s = sel(i); var r = s ? Array.prototype.slice.call(s.querySelectorAll("[id$=\\"popup\\"] tr[data-key]")).filter(function (r) { return r.getAttribute("data-key") === k; })[0] : null; if (!r) return false; r.click(); return true; },' +
  '  typeMain: function (w) { var t = all("input[id$=\\"text\\"]").filter(function (x) { return !inSel(x); })[0]; if (!t) return false; t.value = w; t.dispatchEvent(new Event("input", { bubbles: true })); return true; },' +
  '  noneSel: function (i) { var s = sel(i); var n = s ? s.querySelector("button[id$=\\"none\\"]") : null; if (!n) return false; n.click(); return true; },' +
  '}; return "hands"; }())';

let N = null, c = null, made = '', GEN = '', planted = false, drawn = [], cols = [], byTitle = {};
const T = function (expr) { return c.evaluate('window.__t.' + expr); };
const waitFor = function (expr, ms) { return until(function () { return c.evaluate('(function () { with (window.__t) { return !!(' + expr + '); } }())'); }, ms || 10000); };
const mounted = function () { return !N || !N.up || !c || !!c.error || !c.evaluate || made !== 'made' || !planted; };
const titleOf = function (row) { const t = row && row.cells ? row.cells.filter(function (cl) { return cl.field === 'test'; })[0] || row.cells[2] : null; return t ? t.text : ''; };
let current = {};

test.after(async function () {
  try { if (c && c.kid) c.kid.kill(); } catch (e) {  }
  if (!P || !N || !N.stop) return;
  await N.stop();
  [Z, Z2].forEach(function (z, i) { if (!zHad[i]) fs.rmSync(path.join(N.run, z), { recursive: true, force: true }); });
  pathsIn(path.join(N.run, STATE)).reverse().filter(function (f) { return found.indexOf(path.relative(N.run, f)) === -1; }).forEach(function (f) { fs.rmSync(f, { recursive: true, force: true }); });
  P.restore();
  await N.start();
});

test.run('spirit/element/search/testicle/script.js is there', 0.2, function () {
  return fs.existsSync(MODULE) || false;
}, test.limit.quick);
test.run('its folder spirit/element/search/testicle/ holds its row and its detail, each its own script.js', 0.2, function () {
  return (fs.existsSync(path.join(FOLDER, 'row', 'script.js')) && fs.existsSync(path.join(FOLDER, 'detail', 'script.js'))) || false;
}, test.limit.quick);
test.run('its script selector is the file search, spirit/element/search/file/script.js, which it loads', 0.2, function () {
  const parts = fs.existsSync(FOLDER) ? fs.readdirSync(FOLDER).filter(function (d) { return d !== 'test'; }).map(function (d) { return path.join(FOLDER, d, 'script.js'); }).filter(function (p) { return fs.existsSync(p); }) : [];
  const src = [MODULE].concat(parts).map(code).join('\n');
  return /['"]spirit\/element\/search\/file\/script\.js['"]/.test(src) || false;
}, test.limit.quick);

test.run('the provided node comes up again with testicle on and its data set aside', 0.2, async function () {
  N = await provided();
  return N.up || false;
}, test.limit.long, { why: 'it restarts the provided node and waits for testicle' });
test.run('tests of the planted scripts are set on the node', 0.2, async function () {
  if (!N || !N.up) return false;
  GEN = N.gen;
  if (!GEN) return false;
  const sets = [
    { script: A, suite: AS, test: LONG, verified: true, severity: 1 },
    { script: B, suite: BS, test: FAILS, verified: false, severity: 1 },
    { script: A, suite: GEN, test: FLIPS, verified: true, severity: 0 },
  ];
  const out = [];
  let first = null;
  await until(function () { return plant(sets[0]).then(function (r) { first = r; return r.status !== 503; }); }, 30000);
  out.push(first);
  for (const a of sets.slice(1)) out.push(await plant(a));
  out.push(await plant({ script: A, suite: GEN, test: FLIPS, verified: false, severity: 0 }));
  out.push(await settle(A, AS, true), await settle(B, BS, false), await settle(A, GEN, false));
  planted = out.every(function (r) { return r.status === 200; });
  out.forEach(function (r, i) { const b = r.body || {}; if (r.status === 200 && b.key) current[i === 3 ? FLIPS : i === 0 ? LONG : i === 1 ? FAILS : 'replaced'] = b; });
  return planted || false;
}, test.limit.slow, { why: 'it waits for testicle, then sets four rows' });
const plant = async function (args) { let r = null; await until(async function () { r = await call(N.base, 'spirit.app.testicle.testicle.result', args); return r.status !== 503; }, 30000); return r; };
const settle = async function (script, suite, success) { return call(N.base, 'spirit.app.testicle.suite.set', { script: script, suite: suite, success: success }); };
let gammaPlanted = false;
test.run('gamma\'s 2 failed tests are set on the node before the page opens', 0.2, async function () {
  if (!N || !N.up) return false;
  let bad = 0;
  for (let i = 1; i <= GAMMA_REDS; i++) {
    const r = await plant({ script: G, suite: GS, test: 'gamma fails its question ' + i, verified: false, severity: 0.5 });
    if (r.status !== 200) bad += 1;
  }
  if ((await settle(G, GS, false)).status !== 200) bad += 1;
  gammaPlanted = !bad;
  return gammaPlanted || false;
}, test.limit.slow, { why: 'it sets gamma rows on the node' });
test.run('the face page has its spirit', 0.2, async function () {
  if (!N || !N.up) return false;
  const where = findChrome();
  if (!where) return false;
  c = await providedPage(where);
  if (c.error) return false;
  await c.send('Page.navigate', { url: N.base + '/' });
  return !!(await until(function () { return c.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
}, test.limit.long, { why: 'it opens the face page in Chrome' });

test.run('it loads through spirit.requireScript and mounts with create(container), answering destroy', 0.2, async function () {
  if (!N || !N.up) return false;
  if (!c || c.error || !c.evaluate) return false;
  await c.evaluate(HANDS);
  made = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/element/search/testicle/script.js"); }).then(function () {' +
    ' var E = ((((window.spirit || {}).element || {}).search || {}).testicle); if (!E || typeof E.create !== "function") return false;' +
    ' var b = document.createElement("div"); b.id = "zzBox"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:1400px;height:800px;display:flex;"; document.body.appendChild(b);' +
    ' window.__made = E.create(b, {}); return window.__made && typeof window.__made.destroy === "function" ? "made" : false; }, function () { return false; })');
  return made === 'made' || false;
}, test.limit.slow, { why: 'it loads the search in the page and mounts it' });

test.run('when opened, red is on and green is off', 0.2, async function () {
  if (mounted()) return false;
  await waitFor('filter("red") && filter("green")', 10000);
  const red = await T('filter("red")'), green = await T('filter("green")');
  return (!!red && !!green && red.on && !green.on) || false;
}, test.limit.slow, { why: 'it waits for the filters to be drawn' });
test.run('when opened, it shows the reds, every one of gamma\'s 2, in its one answer', 0.2, async function () {
  if (mounted()) return false;
  if (!gammaPlanted) return false;
  const ok = await waitFor('keys().filter(function (k) { return k.indexOf("' + Z2 + '") === 0; }).length >= ' + GAMMA_REDS, 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for gamma rows to be drawn' });
test.run('when opened, it shows reds only, the most severe first', 0.2, async function () {
  if (mounted()) return false;
  const sev = await columnNow(1);
  const icons = await columnNow(0);
  const down = sev.every(function (v, i) { return i === 0 || Number(sev[i - 1]) >= Number(v); });
  return (icons.length > 0 && icons.every(function (v) { return v === '❌'; }) && down) || false;
}, test.limit.quick);
test.run('green is pressed, and both filters are on', 0.2, async function () {
  if (mounted()) return false;
  await T('press("green")');
  const ok = await waitFor('filter("green").on && filter("red").on', 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses green and waits for the filters' });

test.run('the list draws the planted tests', 0.2, async function () {
  if (mounted()) return false;
  return !!(await waitFor('keys().filter(function (k) { return k.indexOf("' + Z + '") === 0; }).length >= 3', 15000)) || false;
}, test.limit.slow, { why: 'it waits for the planted tests to be drawn' });
test.run('it lists each test once, by its current row alone', 0.2, async function () {
  if (mounted()) return false;
  const keys = ((await T('keys()')) || []).filter(function (k) { return k.indexOf(Z) === 0; });
  const want = [current[LONG], current[FAILS], current[FLIPS]].map(function (r) { return r && r.key; }).sort();
  return JSON.stringify(keys.slice().sort()) === JSON.stringify(want) || false;
}, test.limit.quick);
test.run('the cells of each planted row can be read', 0.2, async function () {
  if (mounted()) return false;
  drawn = ((await T('cells()')) || []).filter(function (r) { return String(r.key).indexOf(Z) === 0; });
  byTitle = {};
  drawn.forEach(function (r) { [LONG, FAILS, FLIPS].forEach(function (t) { if (r.cells.some(function (cl) { return cl.text === t; })) byTitle[t] = r; }); });
  return Object.keys(byTitle).length === 3 || false;
}, test.limit.quick);

test.run('typed words show the tests they find, the best match first', 0.2, async function () {
  if (mounted()) return false;
  if (!gammaPlanted) return false;
  if (!(await T('typeMain(' + JSON.stringify('gamma fails its question ' + GAMMA_REDS) + ')'))) return false;
  const titled = function (row) { return !!row && row.cells.some(function (cl) { return cl.text === 'gamma fails its question ' + GAMMA_REDS; }); };
  const ok = await until(function () { return T('cells()').then(function (rows) { return !!rows && rows.length > 0 && titled(rows[0]); }); }, 10000);
  await T('typeMain("")');
  await waitFor('keys().filter(function (k) { return k.indexOf("' + Z + '") === 0; }).length >= 3', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it types words and waits for the matches' });

test.run('each row has five columns', 0.2, function () {
  if (mounted()) return false;
  const bad = drawn.filter(function (r) { return r.cells.length !== 5; });
  return (drawn.length > 0 && !bad.length) || false;
}, test.limit.quick);
test.run('the first column is the result as an icon: ❌ for a failure, ✅ for a success', 0.2, function () {
  if (mounted()) return false;
  const f = (byTitle[FAILS] || { cells: [] }).cells[0] || {};
  const p = (byTitle[LONG] || { cells: [] }).cells[0] || {};
  const fl = (byTitle[FLIPS] || { cells: [] }).cells[0] || {};
  return (f.text === '❌' && p.text === '✅' && fl.text === '❌') || false;
}, test.limit.quick);
test.run('the second column is the severity with two decimals, 0.00 and 1.00 too', 0.2, function () {
  if (mounted()) return false;
  const got = [LONG, FAILS, FLIPS].map(function (t) { return ((byTitle[t] || { cells: [] }).cells[1] || {}).text; });
  return JSON.stringify(got) === JSON.stringify(['1.00', '1.00', '0.00']) || false;
}, test.limit.quick);
test.run('the third column is the title, shown in full', 0.2, function () {
  if (mounted()) return false;
  const t = (byTitle[LONG] || { cells: [] }).cells[2] || {};
  return (t.text === LONG && !t.clipped) || false;
}, test.limit.quick);
test.run("the fourth column is the script as testicleWords names it", 0.2, function () {
  if (mounted()) return false;
  const got = [LONG, FAILS].map(function (t) { return ((byTitle[t] || { cells: [] }).cells[3] || {}).text; });
  return JSON.stringify(got) === JSON.stringify([base(A), base(B)]) || false;
}, test.limit.quick);
test.run("the fifth column is the suite as testicleWords names it", 0.2, function () {
  if (mounted()) return false;
  const got = [LONG, FLIPS].map(function (t) { return ((byTitle[t] || { cells: [] }).cells[4] || {}).text; });
  return JSON.stringify(got) === JSON.stringify([base(AS), base(GEN)]) || false;
}, test.limit.quick);
test.run('hovering over a script name shows its full name', 0.2, function () {
  if (mounted()) return false;
  const tip = ((byTitle[FAILS] || { cells: [] }).cells[3] || {}).tip;
  return tip === B || false;
}, test.limit.quick);
test.run('hovering over a suite name shows its full name', 0.2, function () {
  if (mounted()) return false;
  const tip = ((byTitle[FLIPS] || { cells: [] }).cells[4] || {}).tip;
  return tip === GEN || false;
}, test.limit.quick);

test.run('every one of its five column headers is a sort trigger', 0.2, async function () {
  if (mounted()) return false;
  cols = (await T('heads()')) || [];
  return (cols.length === 5 && cols.every(function (h) { return !!h.sort; })) || false;
}, test.limit.quick);
async function columnNow(i) {
  const rows = ((await T('cells()')) || []).filter(function (r) { return String(r.key).indexOf(Z) === 0; });
  return rows.map(function (r) { return (r.cells[i] || {}).text; });
};
const ordered = function (list, i, dir) {
  const val = function (v) { return i === 1 ? Number(v) : String(v); };
  for (let k = 1; k < list.length; k++) {
    const a = val(list[k - 1]), b = val(list[k]);
    const cmp = typeof a === 'number' ? a - b : String(a).localeCompare(String(b));
    if (dir === 'asc' ? cmp > 0 : cmp < 0) return false;
  }
  return true;
};
const sortsBy = async function (i) {
  if (mounted()) return false;
  if (!(await T('sortBy(' + i + ')'))) return false;
  await until(function () { return columnNow(i).then(function (l) { return ordered(l, i, 'asc') || ordered(l, i, 'desc'); }); }, 5000);
  const first = await columnNow(i);
  await T('sortBy(' + i + ')');
  await until(function () { return columnNow(i).then(function (l) { return JSON.stringify(l) !== JSON.stringify(first); }); }, 5000);
  const second = await columnNow(i);
  const one = ordered(first, i, 'asc') ? 'asc' : ordered(first, i, 'desc') ? 'desc' : '';
  const other = one === 'asc' ? 'desc' : 'asc';
  return (!!one && ordered(second, i, other) && JSON.stringify(first) !== JSON.stringify(second)) || false;
};
test.run('a press on the severity header sorts the rows by it, a second press the other way', 0.2, function () { return sortsBy(1); }, test.limit.slow, { why: 'it presses the header twice, waiting for each order' });
test.run('a press on the title header sorts the rows by it, a second press the other way', 0.2, function () { return sortsBy(2); }, test.limit.slow, { why: 'it presses the header twice, waiting for each order' });
test.run('a press on the script header sorts the rows by it, a second press the other way', 0.2, function () { return sortsBy(3); }, test.limit.slow, { why: 'it presses the header twice, waiting for each order' });
test.run('a press on the suite header sorts the rows by it, a second press the other way', 0.2, function () { return sortsBy(4); }, test.limit.slow, { why: 'it presses the header twice, waiting for each order' });
test.run('a press on the header of the result sorts the failures and the successes apart, a second press the other way', 0.2, async function () {
  if (mounted()) return false;
  const grouped = function (l) { const f = l.indexOf('✅'), x = l.indexOf('❌'); return f !== -1 && x !== -1 && (l.lastIndexOf('✅') < x || l.lastIndexOf('❌') < f); };
  if (!(await T('sortBy(0)'))) return false;
  await until(function () { return columnNow(0).then(grouped); }, 5000);
  const first = await columnNow(0);
  await T('sortBy(0)');
  await until(function () { return columnNow(0).then(function (l) { return grouped(l) && l[0] !== first[0]; }); }, 5000);
  const second = await columnNow(0);
  return (grouped(first) && grouped(second) && first[0] !== second[0]) || false;
}, test.limit.slow, { why: 'it presses the header twice, waiting for each order' });

test.run('it has the filters red and green, both on once green was pressed', 0.2, async function () {
  if (mounted()) return false;
  const red = await T('filter("red")'), green = await T('filter("green")');
  return (!!red && !!green && red.on && green.on) || false;
}, test.limit.quick);
test.run('with red off and green on, only the successes show', 0.2, async function () {
  if (mounted()) return false;
  await T('press("red")');
  const ok = await until(function () { return columnNow(0).then(function (l) { return l.length > 0 && l.every(function (v) { return v === '✅'; }); }); }, 5000);
  return (!!ok && !(await T('filter("red")')).on) || false;
}, test.limit.slow, { why: 'it presses red and waits for the rows' });
test.run('with red off, a press on green leaves it on: both off is refused', 0.2, async function () {
  if (mounted()) return false;
  await T('press("green")');
  await waitFor('filter("green").on', 5000);
  const green = await T('filter("green")');
  const shown = await columnNow(0);
  return (!!green && green.on && shown.length > 0 && shown.every(function (v) { return v === '✅'; })) || false;
}, test.limit.slow, { why: 'it presses green and reads the filter' });
test.run('with green off and red on, only the failures show', 0.2, async function () {
  if (mounted()) return false;
  await T('press("red")');
  await waitFor('filter("red").on && filter("green").on', 5000);
  await T('press("green")');
  const ok = await until(function () { return columnNow(0).then(function (l) { return l.length > 0 && l.every(function (v) { return v === '❌'; }); }); }, 5000);
  const red = await T('filter("red")'), green = await T('filter("green")');
  return (!!ok && red.on && !green.on) || false;
}, test.limit.slow, { why: 'it presses red and green and waits for the rows' });
test.run('with red off, a press on red leaves it on: both off is refused', 0.2, async function () {
  if (mounted()) return false;
  await T('press("red")');
  await until(function () { return columnNow(0).then(function (l) { return l.length > 0 && l.every(function (v) { return v === '❌'; }); }); }, 5000);
  const red = await T('filter("red")');
  return (!!red && red.on) || false;
}, test.limit.slow, { why: 'it presses red and reads the filter' });
test.run('both filters are on again', 0.2, async function () {
  if (mounted()) return false;
  await T('press("green")');
  const ok = await waitFor('filter("red").on && filter("green").on', 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses green and waits for both filters on' });

test.run('it has two selectors, the script selector first, the suite selector second, each a dropdown', 0.2, async function () {
  if (mounted()) return false;
  const sels = (await T('selectors()')) || [];
  return (sels.length === 2 && sels.every(function (x) { return x && x.field !== null; })) || false;
}, test.limit.quick);
test.run('with no script chosen, every script\'s tests show', 0.2, async function () {
  if (mounted()) return false;
  const shown = await columnNow(3);
  return (shown.indexOf(base(A)) !== -1 && shown.indexOf(base(B)) !== -1) || false;
}, test.limit.quick);
test.run('the script selector lists production scripts only: no test, no other kind of file', 0.2, async function () {
  if (mounted()) return false;
  await T('openSel(0)');
  await T('typeSel(0, "zzTsearch")');
  await waitFor('selRows(0).length > 0', 10000);
  const keys = (await T('selRows(0)')) || [];
  const planted0 = keys.filter(function (k) { return String(k).indexOf(Z) !== -1; });
  return (planted0.length > 0 && planted0.every(function (k) { return /\.js$/.test(k) && k.split('/').indexOf('test') === -1; }) && planted0.some(function (k) { return k === A; })) || false;
}, test.limit.slow, { why: 'it types in the selector and waits for its rows' });
test.run('a script chosen narrows the rows to that script\'s tests', 0.2, async function () {
  if (mounted()) return false;
  if (!(await T('pickSel(0, ' + JSON.stringify(A) + ')'))) return false;
  const ok = await until(function () { return columnNow(3).then(function (l) { return l.length > 0 && l.every(function (v) { return v === base(A); }); }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it picks a script and waits for the rows' });

test.run('with a script chosen, the suite selector lists that script\'s suites', 0.2, async function () {
  if (mounted()) return false;
  await T('openSel(1)');
  await waitFor('selRows(1).filter(function (k) { return k === ' + JSON.stringify(AS) + ' || k === ' + JSON.stringify(A + '|' + AS) + ' || k === ' + JSON.stringify(GEN) + ' || k === ' + JSON.stringify(A + '|' + GEN) + '; }).length >= 2', 15000);
  const keys = (await T('selRows(1)')) || [];
  const has = function (suite) { return keys.some(function (k) { return k === suite || k === A + '|' + suite; }); };
  return (has(AS) && has(GEN) && !has(BS)) || false;
}, test.limit.slow, { why: 'it opens the suite selector and waits for its rows' });
test.run('a suite chosen narrows the rows to that suite\'s tests', 0.2, async function () {
  if (mounted()) return false;
  const keys = (await T('selRows(1)')) || [];
  const k = keys.filter(function (x) { return x === GEN || x === A + '|' + GEN; })[0];
  if (!k || !(await T('pickSel(1, ' + JSON.stringify(k) + ')'))) return false;
  const ok = await until(function () { return columnNow(4).then(function (l) { return l.length > 0 && l.every(function (v) { return v === base(GEN); }); }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it picks a suite and waits for the rows' });
test.run('with the suite unselected again, every suite of the script shows', 0.2, async function () {
  if (mounted()) return false;
  await T('openSel(1)');
  if (!(await T('noneSel(1)'))) return false;
  const ok = await until(function () { return columnNow(4).then(function (l) { return l.indexOf(base(AS)) !== -1 && l.indexOf(base(GEN)) !== -1; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it unselects the suite and waits for the rows' });
test.run('with the script unselected again, every script\'s tests show', 0.2, async function () {
  if (mounted()) return false;
  await T('openSel(0)');
  if (!(await T('noneSel(0)'))) return false;
  const ok = await until(function () { return columnNow(3).then(function (l) { return l.indexOf(base(A)) !== -1 && l.indexOf(base(B)) !== -1; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it unselects the script and waits for the rows' });
function suiteKeysOf(keys, suite) { return keys.filter(function (k) { return k === suite || String(k).slice(-(suite.length + 1)) === '|' + suite; }); }
test.run('with no script chosen, the suite selector lists the suites of every script', 0.2, async function () {
  if (mounted()) return false;
  await T('openSel(1)');
  await T('typeSel(1, "zzTsearch")');
  const ok = await until(function () {
    return T('selRows(1)').then(function (keys) { return suiteKeysOf(keys || [], AS).length > 0 && suiteKeysOf(keys || [], BS).length > 0; });
  }, 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it types in the selector and waits for the suites' });
test.run('with no script chosen, a suite of two scripts is listed once', 0.2, async function () {
  if (mounted()) return false;
  await T('typeSel(1, ' + JSON.stringify(path.posix.basename(path.posix.dirname(GEN))) + ')');
  await until(function () { return T('selRows(1)').then(function (keys) { return suiteKeysOf(keys || [], GEN).length > 0; }); }, 10000);
  const keys = (await T('selRows(1)')) || [];
  return suiteKeysOf(keys, GEN).length === 1 || false;
}, test.limit.slow, { why: 'it types in the selector and waits for its rows' });
test.run('a suite chosen with no script shows that suite\'s tests of every script', 0.2, async function () {
  if (mounted()) return false;
  const r = await plant({ script: B, suite: GEN, test: 'beta holds the general rule', verified: true, severity: 0.2 });
  if (r.status !== 200) return false;
  const k = suiteKeysOf((await T('selRows(1)')) || [], GEN)[0];
  if (!k || !(await T('pickSel(1, ' + JSON.stringify(k) + ')'))) return false;
  const ok = await until(function () {
    return Promise.all([columnNow(3), columnNow(4)]).then(function (l) {
      return l[1].length > 0 && l[1].every(function (v) { return v === base(GEN); }) && l[0].indexOf(base(A)) !== -1 && l[0].indexOf(base(B)) !== -1;
    });
  }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it sets a row, picks a suite, waits for the rows' });
test.run('with the suite unselected and no script chosen, every script\'s tests show again', 0.2, async function () {
  if (mounted()) return false;
  await T('openSel(1)');
  if (!(await T('noneSel(1)'))) return false;
  const ok = await until(function () { return columnNow(4).then(function (l) { return l.indexOf(base(AS)) !== -1 && l.indexOf(base(BS)) !== -1; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it unselects the suite and waits for the rows' });

test.run('a test set on the node shows in the list with no press', 0.2, async function () {
  if (mounted()) return false;
  const r = await plant({ script: B, suite: BS, test: 'beta answers later', verified: true, severity: 1 });
  if (r.status !== 200) return false;
  const ok = await until(function () { return T('cells()').then(function (rows) { return (rows || []).some(function (x) { return titleOf(x) === 'beta answers later'; }); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it sets a row on the node and waits for the draw' });

test.run('destroy leaves its container empty', 0.2, async function () {
  if (mounted()) return false;
  const after = await c.evaluate('(function () { window.__made.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : "gone"; }())');
  return (after === '' || after === 'gone') || false;
}, test.limit.quick);

const LOUDB = function (i) { return 'beta passes loudly, number ' + i; };
const REDA = function (i) { return 'alpha fails, number ' + i; };
const QUOKKA = 'alpha passes quietly, the quokka';
const REDS = 27 + GAMMA_REDS;
const PLANTED = 'spirit/zzTsearch';
const plantedCells = function () { return T('cells()').then(function (rows) { return (rows || []).filter(function (r) { return String(r.key).indexOf(PLANTED) === 0; }); }); };
let many = false, opened = '';
const results = function () { return plantedCells().then(function (rows) { return rows.map(function (r) { return (r.cells[0] || {}).text; }); }); };
const titles = function () { return plantedCells().then(function (rows) { return rows.map(titleOf); }); };
const steady = function (ready) { let last = -1; return until(function () { return results().then(function (l) { const n = (l || []).length; const still = n === last && ready(l || []); last = n; return still; }); }, 30000); };
const reopened = function () { return !N || !N.up || !many || opened !== 'made'; };
test.run('the node holds 110 passing tests of beta at severity 1, 25 failing tests of alpha at 0.3, and alpha\'s quiet pass at 0', 0.2, async function () {
  if (!N || !N.up) return false;
  const out = [];
  for (let i = 0; i < 110; i++) out.push(await plant({ script: B, suite: BS, test: LOUDB(i), verified: true, severity: 1 }));
  for (let i = 0; i < 25; i++) out.push(await plant({ script: A, suite: AS, test: REDA(i), verified: false, severity: 0.3 }));
  out.push(await plant({ script: A, suite: AS, test: QUOKKA, verified: true, severity: 0 }));
  out.push(await settle(B, BS, true), await settle(A, AS, false));
  many = out.every(function (r) { return r.status === 200; });
  return many || false;
}, test.limit.long, { why: 'it sets 136 rows on the node one by one' });
test.run('a fresh page opens the search again with no words and no selector', 0.2, async function () {
  if (!many) return false;
  if (!c || c.error || !c.evaluate) return false;
  await c.send('Page.navigate', { url: N.base + '/' });
  if (!(await until(function () { return c.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000))) return false;
  await c.evaluate(HANDS);
  opened = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/element/search/testicle/script.js"); }).then(function () {' +
    ' var E = window.spirit.element.search.testicle;' +
    ' var b = document.createElement("div"); b.id = "zzBox"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:1400px;height:800px;display:flex;"; document.body.appendChild(b);' +
    ' window.__made = E.create(b, {}); return window.__made && typeof window.__made.destroy === "function" ? "made" : false; }, function () { return false; })');
  if (opened !== 'made') return false;
  return !!(await steady(function (l) { return l.length > 0; })) || false;
}, test.limit.long, { why: 'it reloads the page and mounts the search again' });
const severities = function () { return plantedCells().then(function (rows) { return rows.map(function (r) { return Number((r.cells[1] || {}).text); }); }); };
test.run('when opened with no words and no selector, the reds one answer holds show, and no success', 0.2, async function () {
  if (reopened()) return false;
  const got = (await results()) || [];
  return (got.length > 0 && got.length <= REDS && got.every(function (v) { return v === '❌'; })) || false;
}, test.limit.quick);
test.run('when opened, the reds show the most severe first', 0.2, async function () {
  if (reopened()) return false;
  const sev = (await severities()) || [];
  return (sev.length > 0 && sev.every(function (v, i) { return i === 0 || sev[i - 1] >= v; })) || false;
}, test.limit.quick);
test.run('green is pressed on the fresh page, and both filters are on', 0.2, async function () {
  if (reopened()) return false;
  await T('press("green")');
  const ok = await waitFor('filter("green").on && filter("red").on', 5000);
  if (!ok) return false;
  return !!(await steady(function (l) { return l.indexOf('✅') !== -1; })) || false;
}, test.limit.long, { why: 'it presses green and waits for the successes to be drawn' });
test.run('with both filters on, the reds show first', 0.2, async function () {
  if (reopened()) return false;
  const got = (await results()) || [];
  const firstPass = got.indexOf('✅');
  return (got[0] === '❌' && (firstPass === -1 || got.slice(firstPass).indexOf('❌') === -1)) || false;
}, test.limit.quick);
test.run('with both filters on, one answer shows, far fewer than the 171 tests, and the page asks for no more', 0.2, async function () {
  if (reopened()) return false;
  const n = ((await results()) || []).length;
  return (n > 0 && n < 171) || false;
}, test.limit.quick);
test.run('with green off, the failures one answer holds show, and no success', 0.2, async function () {
  if (reopened()) return false;
  await T('press("green")');
  const ok = await until(function () { return results().then(function (l) { return l.length > 0 && l.every(function (v) { return v === '❌'; }); }); }, 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses green and waits for the answer' });
test.run('with red off and green on, the successes one answer holds show, and no failure', 0.2, async function () {
  if (reopened()) return false;
  await T('press("green")');
  await waitFor('filter("green").on && filter("red").on', 5000);
  await T('press("red")');
  const ok = await until(function () { return results().then(function (l) { return l.length > 0 && l.every(function (v) { return v === '✅'; }); }); }, 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses green and red and waits for the answer' });
test.run('choosing a script asks the server again, so with alpha chosen and green alone, alpha\'s quiet pass shows', 0.2, async function () {
  if (reopened()) return false;
  await T('openSel(0)');
  await T('typeSel(0, "zzTsearch")');
  await waitFor('selRows(0).length > 0', 10000);
  if (!(await T('pickSel(0, ' + JSON.stringify(A) + ')'))) return false;
  const ok = await until(function () { return titles().then(function (t) { return t.indexOf(QUOKKA) !== -1; }); }, 15000);
  const shown = await columnNow(3);
  return (!!ok && shown.every(function (v) { return v === base(A); })) || false;
}, test.limit.slow, { why: 'it picks a script and waits for the server' });
test.run('with the script unselected, alpha\'s own suite chosen and green alone, alpha\'s quiet pass shows', 0.2, async function () {
  if (reopened()) return false;
  await T('openSel(0)');
  if (!(await T('noneSel(0)'))) return false;
  await until(function () { return columnNow(3).then(function (l) { return l.indexOf(base(B)) !== -1; }); }, 15000);
  await T('openSel(1)');
  await T('typeSel(1, "zzTsearch")');
  await until(function () { return T('selRows(1)').then(function (keys) { return suiteKeysOf(keys || [], AS).length > 0; }); }, 15000);
  const k = suiteKeysOf((await T('selRows(1)')) || [], AS)[0];
  if (!k || !(await T('pickSel(1, ' + JSON.stringify(k) + ')'))) return false;
  const ok = await until(function () { return titles().then(function (t) { return t.indexOf(QUOKKA) !== -1; }); }, 15000);
  const shown = await columnNow(4);
  return (!!ok && shown.every(function (v) { return v === base(AS); })) || false;
}, test.limit.slow, { why: 'it unselects, picks a suite, waits for the server' });
test.run('the suite is unselected, and red and green are both on', 0.2, async function () {
  if (reopened()) return false;
  await T('openSel(1)');
  if (!(await T('noneSel(1)'))) return false;
  await T('press("red")');
  const ok = await waitFor('filter("red").on && filter("green").on', 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it unselects the suite, presses red, waits for both filters on' });
test.run('typed words show the tests they find: "quokka" shows the quiet pass', 0.2, async function () {
  if (reopened()) return false;
  if (!(await T('typeMain("quokka")'))) return false;
  const ok = await until(function () { return titles().then(function (t) { return t.indexOf(QUOKKA) !== -1; }); }, 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it types words and waits for the matches' });
test.run('typed words show the tests they find: "fails" shows failures', 0.2, async function () {
  if (reopened()) return false;
  if (!(await T('typeMain("fails")'))) return false;
  const ok = await until(function () { return titles().then(function (t) { return t.some(function (x) { return /fails/.test(x); }); }); }, 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it types words and waits for the matches' });
test.run('with the words cleared, the reds show first again', 0.2, async function () {
  if (reopened()) return false;
  await T('typeMain("")');
  const ok = await until(function () { return results().then(function (l) { return l.length > 0 && l[0] === '❌'; }); }, 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it clears the words and waits for the rows' });
test.run('destroy leaves the fresh search\'s container empty', 0.2, async function () {
  if (reopened()) return false;
  const after = await c.evaluate('(function () { window.__made.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : "gone"; }())');
  return (after === '' || after === 'gone') || false;
}, test.limit.quick);
