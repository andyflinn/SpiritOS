'use strict';


const SPIRIT = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { until, providedPage, providedNode, findChrome } = LABH;
const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

const MODULE = path.join(RUN, 'spirit', 'element', 'search', 'testicle', 'list', 'script.js');
const Z = 'spirit/zzTlist/';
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
const PASSES = 'alpha passes';
const FAILS = 'beta fails';
const FLIPS = 'alpha flips';
const GREENS = 150;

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
let P = null, found = [], zHad = true;
async function provided() {
  const n = await providedNode({});
  if (!n.up || !n.run || !(await n.stop())) return n;
  P = planter(n.run, test);
  zHad = fs.existsSync(path.join(n.run, Z));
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
  '  cells: function () { return main().map(function (r) { return { key: r.getAttribute("data-key"), cells: Array.prototype.slice.call(r.querySelectorAll("td")).filter(seen).map(function (td) { return { field: td.getAttribute("data-field") || "", text: String(td.innerText || "").trim(), tip: tipOf(td) }; }) }; }); },' +
  '  heads: function () { return all("th").filter(function (h) { return !inSel(h) && seen(h); }).map(function (h) { return { text: String(h.innerText || "").trim(), sort: h.getAttribute("data-sort") }; }); },' +
  '  filter: function (word) { var re = new RegExp(word, "i"); var b = all("button[data-filter][data-value]").filter(function (x) { return !inSel(x) && seen(x) && (re.test(x.getAttribute("data-value")) || re.test(x.innerText)); })[0]; return b ? { on: Number(getComputedStyle(b).fontWeight) >= 600 } : null; },' +
  '  press: function (word) { var re = new RegExp(word, "i"); var b = all("button[data-filter][data-value]").filter(function (x) { return !inSel(x) && seen(x) && (re.test(x.getAttribute("data-value")) || re.test(x.innerText)); })[0]; if (!b) return false; b.click(); return true; },' +
  '  selectors: function () { return [0, 1].map(function (i) { var s = sel(i); return s ? { field: s.querySelector("button[id$=\\"field\\"]") ? String(s.querySelector("button[id$=\\"field\\"]").innerText || "").trim() : null } : null; }); },' +
  '  openSel: function (i) { var s = sel(i); var f = s ? s.querySelector("button[id$=\\"field\\"]") : null; if (!f) return false; f.click(); return true; },' +
  '  typeSel: function (i, w) { var s = sel(i); var t = s ? s.querySelector("input[id$=\\"text\\"]") : null; if (!t) return false; t.value = w; t.dispatchEvent(new Event("input", { bubbles: true })); return true; },' +
  '  selRows: function (i) { var s = sel(i); return s ? Array.prototype.slice.call(s.querySelectorAll("[id$=\\"popup\\"] tr[data-key]")).map(function (r) { return r.getAttribute("data-key"); }) : []; },' +
  '  pickSel: function (i, k) { var s = sel(i); var r = s ? Array.prototype.slice.call(s.querySelectorAll("[id$=\\"popup\\"] tr[data-key]")).filter(function (r) { return r.getAttribute("data-key") === k; })[0] : null; if (!r) return false; r.click(); return true; },' +
  '  noneSel: function (i) { var s = sel(i); var n = s ? s.querySelector("button[id$=\\"none\\"]") : null; if (!n) return false; n.click(); return true; },' +
  '  click: function (k) { var r = main().filter(function (r) { return r.getAttribute("data-key") === k; })[0]; if (!r) return false; var td = r.querySelector("td"); (td || r).click(); return true; },' +
  '}; return "hands"; }())';

let N = null, c = null, made = '', GEN = '', planted = false;
const current = {};
const T = function (expr) { return c.evaluate('window.__t.' + expr); };
const waitFor = function (expr, ms) { return until(function () { return c.evaluate('(function () { with (window.__t) { return !!(' + expr + '); } }())'); }, ms || 10000); };
const mounted = function () { return !!(N && N.up && c && !c.error && c.evaluate && made === 'made' && planted); };
const titleOf = function (row) { const t = row && row.cells ? row.cells.filter(function (cl) { return cl.field === 'test'; })[0] || row.cells[2] : null; return t ? t.text : ''; };
const planted0 = function () { return T('cells()').then(function (rows) { return (rows || []).filter(function (r) { return String(r.key).indexOf(Z) === 0; }); }); };
const column = function (i) { return planted0().then(function (rows) { return rows.map(function (r) { return (r.cells[i] || {}).text; }); }); };

test.after(async function () {
  try { if (c && c.kid) c.kid.kill(); } catch (e) {  }
  if (!P || !N || !N.stop) return;
  await N.stop();
  if (!zHad) fs.rmSync(path.join(N.run, Z), { recursive: true, force: true });
  pathsIn(path.join(N.run, STATE)).reverse().filter(function (f) { return found.indexOf(path.relative(N.run, f)) === -1; }).forEach(function (f) { fs.rmSync(f, { recursive: true, force: true }); });
  P.restore();
  await N.start();
});

test.run('spirit/element/search/testicle/list/script.js is there', 0.2, function () {
  return fs.existsSync(MODULE) || false;
}, test.limit.quick);
test.run('the provided node comes up again for this suite with testicle on and its data set aside', 0.2, async function () {
  N = await provided();
  return N.up || false;
}, test.limit.long, { why: 'it restarts the provided node and waits for testicle' });
const settle = async function (script, suite, success) { return call(N.base, 'spirit.app.testicle.suite.set', { script: script, suite: suite, success: success }); };
test.run('tests of the planted scripts are set on the node, alpha\'s flipping test set twice', 0.2, async function () {
  if (!N || !N.up) return false;
  GEN = N.gen;
  if (!GEN) return false;
  const sets = [
    { script: A, suite: AS, test: PASSES, verified: true, severity: 0 },
    { script: B, suite: BS, test: FAILS, verified: false, severity: 1 },
    { script: A, suite: GEN, test: FLIPS, verified: true, severity: 0.2 },
    { script: A, suite: GEN, test: FLIPS, verified: false, severity: 0.2 },
  ];
  const out = [];
  for (const a of sets) { out.push(await call(N.base, 'spirit.app.testicle.testicle.result', a)); }
  out.push(await settle(A, AS, true), await settle(B, BS, false), await settle(A, GEN, false));
  planted = out.every(function (r) { return r.status === 200; });
  [PASSES, FAILS, 'replaced', FLIPS].forEach(function (t, i) { if (out[i].body && out[i].body.key) current[t] = out[i].body; });
  return planted || false;
}, test.limit.slow, { why: 'it sets four test rows on the node' });
test.run('the face page opens in Chrome with its spirit ready', 0.2, async function () {
  if (!N || !N.up) return false;
  const where = findChrome();
  if (!where) return false;
  c = await providedPage(where);
  if (c.error) return false;
  await c.send('Page.navigate', { url: N.base + '/' });
  return !!(await until(function () { return c.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
}, test.limit.long, { why: 'it opens the face page in Chrome' });

test.run('it loads alone through spirit.requireScript and mounts with create(container, { pick }), answering destroy', 0.2, async function () {
  if (!N || !N.up) return false;
  if (!c || c.error || !c.evaluate) return false;
  await c.evaluate(HANDS);
  made = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/element/search/testicle/list/script.js"); }).then(function () {' +
    ' var E = (((((window.spirit || {}).element || {}).search || {}).testicle || {}).list); if (!E || typeof E.create !== "function") return null;' +
    ' var b = document.createElement("div"); b.id = "zzBox"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:1400px;height:800px;display:flex;"; document.body.appendChild(b);' +
    ' window.__picked = []; window.__made = E.create(b, { pick: function (row, key) { window.__picked.push(key); } }); return window.__made && typeof window.__made.destroy === "function" ? "made" : null; }, function () { return null; })');
  return made === 'made' || false;
}, test.limit.slow, { why: 'it loads the list in the page and mounts it' });

test.run('opened, red is on and green is off', 0.2, async function () {
  if (!mounted()) return false;
  await waitFor('filter("red") && filter("green")', 10000);
  const red = await T('filter("red")'), green = await T('filter("green")');
  return (!!red && !!green && red.on && !green.on) || false;
}, test.limit.slow, { why: 'it waits for the filters to be drawn' });
test.run('opened, it shows the reds of every script, the most severe first, and no success', 0.2, async function () {
  if (!mounted()) return false;
  const ok = await until(function () { return column(2).then(function (l) { return l.indexOf(FAILS) !== -1 && l.indexOf(FLIPS) !== -1; }); }, 15000);
  const icons = await column(0), sev = await column(1), titles = await column(2);
  const down = sev.every(function (v, i) { return i === 0 || Number(sev[i - 1]) >= Number(v); });
  return (!!ok && icons.every(function (v) { return v === '❌'; }) && down && titles[0] === FAILS) || false;
}, test.limit.slow, { why: 'it waits for the reds to be drawn' });
test.run('pressing green turns both filters on', 0.2, async function () {
  if (!mounted()) return false;
  await T('press("green")');
  const ok = await waitFor('filter("green").on && filter("red").on', 5000);
  await until(function () { return column(2).then(function (l) { return l.indexOf(PASSES) !== -1; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses green and waits for the successes' });

test.run('it lists each test once, by its current row alone', 0.2, async function () {
  if (!mounted()) return false;
  const keys = ((await T('keys()')) || []).filter(function (k) { return k.indexOf(Z) === 0; }).sort();
  const want = [current[PASSES], current[FAILS], current[FLIPS]].map(function (r) { return r && r.key; }).sort();
  return JSON.stringify(keys) === JSON.stringify(want) || false;
}, test.limit.quick);

test.run('it has five columns in the order result, severity, title, script and suite, every one a sort trigger', 0.2, async function () {
  if (!mounted()) return false;
  const heads = (await T('heads()')) || [];
  const fields = heads.map(function (h) { return h.sort; });
  return JSON.stringify(fields) === JSON.stringify(['verified', 'severity', 'test', 'script', 'suite']) || false;
}, test.limit.quick);
test.run('a row shows its result as an icon, its title, and its script and suite as testicleWords names them', 0.2, async function () {
  if (!mounted()) return false;
  const row = ((await planted0()) || []).filter(function (r) { return titleOf(r) === FAILS; })[0];
  const t = row ? row.cells.map(function (cl) { return cl.text; }) : [];
  return JSON.stringify(t) === JSON.stringify(['❌', '1.00', FAILS, base(B), base(BS)]) || false;
}, test.limit.quick);

test.run('with red off and green on, only the successes show', 0.2, async function () {
  if (!mounted()) return false;
  await T('press("red")');
  const ok = await until(function () { return column(0).then(function (l) { return l.length > 0 && l.every(function (v) { return v === '✅'; }); }); }, 5000);
  return (!!ok && !(await T('filter("red")')).on) || false;
}, test.limit.slow, { why: 'it presses red and waits for the rows' });
test.run('with red off, a press on green leaves it on: both off is refused', 0.2, async function () {
  if (!mounted()) return false;
  await T('press("green")');
  const shown = await until(function () { return column(0).then(function (l) { return l.length > 0 && l.every(function (v) { return v === '✅'; }); }); }, 5000);
  const green = await T('filter("green")');
  return (!!shown && !!green && green.on) || false;
}, test.limit.slow, { why: 'it presses green and waits for the rows' });
test.run('pressing red again turns both filters on again', 0.2, async function () {
  if (!mounted()) return false;
  await T('press("red")');
  const ok = await waitFor('filter("red").on && filter("green").on', 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses red and waits for both filters on' });

test.run('it has two selectors, the script selector first, the suite selector second, each a dropdown showing all', 0.2, async function () {
  if (!mounted()) return false;
  const sels = (await T('selectors()')) || [];
  return (sels.length === 2 && !!sels[0] && !!sels[1] && /all scripts/.test(sels[0].field || '') && /all suites/.test(sels[1].field || '')) || false;
}, test.limit.quick);
test.run('the script selector lists production scripts only: no test, no other kind of file', 0.2, async function () {
  if (!mounted()) return false;
  await T('openSel(0)');
  await T('typeSel(0, "zzTlist")');
  await waitFor('selRows(0).length > 0', 10000);
  const keys = ((await T('selRows(0)')) || []).filter(function (k) { return String(k).indexOf(Z) !== -1; });
  return (keys.indexOf(A) !== -1 && keys.every(function (k) { return /\.js$/.test(k) && k.split('/').indexOf('test') === -1; })) || false;
}, test.limit.slow, { why: 'it types in the selector and waits for its rows' });
test.run('the script selector leaves out vendored files and runners: codeMirror shows only the loader, testicle/run no runner', 0.2, async function () {
  if (!mounted()) return false;
  const rowsOnceShown = async function (words, shown) {
    await T('typeSel(0, ' + JSON.stringify(words) + ')');
    const came = await waitFor('selRows(0).indexOf(' + JSON.stringify(shown) + ') !== -1', 10000);
    return came ? ((await T('selRows(0)')) || []) : null;
  };
  const mirror = await rowsOnceShown('codeMirror', 'spirit/element/codeEditor/script.js');
  const run = await rowsOnceShown('testicle/run', 'spirit/app/testicle/runLimit/script.js');
  if (!mirror || !run) return false;
  const vendored = mirror.filter(function (k) { return String(k).indexOf('spirit/element/codeMirror/') === 0; });
  const runners = run.filter(function (k) { return /^spirit\/testicle\/run\/[^/]+\/script\.js$/.test(String(k)); });
  const back = await rowsOnceShown('zzTlist', A);
  return (vendored.length === 0 && runners.length === 0 && !!back) || false;
}, test.limit.slow, { why: 'it types three times in the selector and waits for its rows each time' });
test.run('a script chosen narrows the rows to that script\'s tests', 0.2, async function () {
  if (!mounted()) return false;
  if (!(await T('pickSel(0, ' + JSON.stringify(A) + ')'))) return false;
  const ok = await until(function () { return column(3).then(function (l) { return l.length > 0 && l.every(function (v) { return v === base(A); }); }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it picks a script and waits for the rows' });
test.run('with a script chosen, the suite selector lists that script\'s suites alone', 0.2, async function () {
  if (!mounted()) return false;
  await T('openSel(1)');
  await waitFor('selRows(1).filter(function (k) { return k === ' + JSON.stringify(A + '|' + AS) + ' || k === ' + JSON.stringify(A + '|' + GEN) + '; }).length >= 2', 15000);
  const keys = (await T('selRows(1)')) || [];
  return (keys.indexOf(A + '|' + AS) !== -1 && keys.indexOf(A + '|' + GEN) !== -1 && !keys.some(function (k) { return String(k).indexOf(BS) !== -1; })) || false;
}, test.limit.slow, { why: 'it opens the suite selector and waits for its rows' });
test.run('with the script unselected again, every script\'s tests show', 0.2, async function () {
  if (!mounted()) return false;
  await T('openSel(1)');
  await T('openSel(0)');
  if (!(await T('noneSel(0)'))) return false;
  const ok = await until(function () { return column(3).then(function (l) { return l.indexOf(base(A)) !== -1 && l.indexOf(base(B)) !== -1; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it unselects the script and waits for the rows' });
test.run('with no script chosen, a suite chosen shows that suite\'s tests of every script', 0.2, async function () {
  if (!mounted()) return false;
  const r = await call(N.base, 'spirit.app.testicle.testicle.result', { script: B, suite: GEN, test: 'beta holds the general rule', verified: true, severity: 0.2 });
  if (r.status !== 200) return false;
  await T('openSel(1)');
  await T('typeSel(1, ' + JSON.stringify(path.posix.basename(path.posix.dirname(GEN))) + ')');
  await waitFor('selRows(1).filter(function (k) { return String(k).slice(-' + GEN.length + ') === ' + JSON.stringify(GEN) + '; }).length > 0', 10000);
  const keys = ((await T('selRows(1)')) || []).filter(function (k) { return String(k).slice(-GEN.length) === GEN; });
  if (keys.length !== 1) return false;
  if (!(await T('pickSel(1, ' + JSON.stringify(keys[0]) + ')'))) return false;
  const ok = await until(function () {
    return Promise.all([column(3), column(4)]).then(function (l) { return l[1].length > 0 && l[1].every(function (v) { return v === base(GEN); }) && l[0].indexOf(base(A)) !== -1 && l[0].indexOf(base(B)) !== -1; });
  }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it sets a row, picks a suite, waits for the rows' });
test.run('with the suite unselected again, every suite shows', 0.2, async function () {
  if (!mounted()) return false;
  await T('openSel(1)');
  if (!(await T('noneSel(1)'))) return false;
  const ok = await until(function () { return column(4).then(function (l) { return l.indexOf(base(AS)) !== -1 && l.indexOf(base(BS)) !== -1; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it unselects the suite and waits for the rows' });

test.run('a row pressed is handed to pick, by its key', 0.2, async function () {
  if (!mounted()) return false;
  const k = current[FAILS] && current[FAILS].key;
  if (!k || !(await T('click(' + JSON.stringify(k) + ')'))) return false;
  const ok = await until(function () { return c.evaluate('window.__picked').then(function (got) { return Array.isArray(got) && got.indexOf(k) !== -1; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses a row and waits for pick' });

test.run('a test set on the node shows in the list with no press', 0.2, async function () {
  if (!mounted()) return false;
  const r = await call(N.base, 'spirit.app.testicle.testicle.result', { script: B, suite: BS, test: 'beta answers later', verified: true, severity: 0.4 });
  if (r.status !== 200) return false;
  const ok = await until(function () { return column(2).then(function (l) { return l.indexOf('beta answers later') !== -1; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it sets a row on the node and waits for the draw' });

test.run('a test flipped on the node while the list is open shows once, by its new current row', 0.2, async function () {
  if (!mounted()) return false;
  const r = await call(N.base, 'spirit.app.testicle.testicle.result', { script: B, suite: BS, test: FAILS, verified: true, severity: 1 });
  if (r.status !== 200 || !r.body || !r.body.key) return false;
  const ok = await until(function () { return T('keys()').then(function (k) { return (k || []).indexOf(r.body.key) !== -1 && k.filter(function (x) { return x.indexOf(B + '|' + BS + '|' + FAILS + '|') === 0; }).length === 1; }); }, 10000);
  const ks = ((await T('keys()')) || []).filter(function (k) { return k.indexOf(B + '|' + BS + '|' + FAILS + '|') === 0; });
  return (!!ok && ks.length === 1 && ks[0] === r.body.key) || false;
}, test.limit.slow, { why: 'it flips a row on the node and waits for the draw' });

test.run('150 more passing tests of beta are set on the node', 0.2, async function () {
  if (!mounted()) return false;
  const bad = [];
  for (let i = 1; i <= GREENS; i++) {
    const r = await call(N.base, 'spirit.app.testicle.testicle.result', { script: B, suite: BS, test: 'beta passes, number ' + i, verified: true, severity: 0.5 });
    if (r.status !== 200) bad.push(true);
  }
  return !bad.length || false;
}, test.limit.long, { why: 'it sets 150 rows on the node one by one' });
test.run('with green alone and words typed, it asks the search with no from, so no answer comes in parts', 0.2, async function () {
  if (!mounted()) return false;
  const hooked = await c.evaluate('(function () { var T = window.spirit.app.testicle; var f = T && T["testicle.search"]; if (typeof f !== "function") return false; window.__asks = []; T["testicle.search"] = function (a) { if (a) window.__asks.push(a); return f.apply(this, arguments); }; return true; }())');
  if (!hooked) return false;
  await T('press("red")');
  await until(function () { return column(0).then(function (l) { return l.length > 0 && l.every(function (v) { return v === '✅'; }); }); }, 10000);
  await c.evaluate('window.__asks = []');
  const typed = await c.evaluate('(function () { var t = Array.prototype.slice.call(document.querySelectorAll("#zzBox input[id$=\\"text\\"]")).filter(function (x) { return !(x.closest && x.closest("[id$=\\"selectors\\"]")); })[0]; if (!t) return false; t.value = "beta passes"; t.dispatchEvent(new Event("input", { bubbles: true })); return true; }())');
  if (!typed) return false;
  await until(async function () { const l = await column(2); const n = ((await c.evaluate('window.__asks')) || []).length; return n > 0 && l.some(function (t) { return t.indexOf('beta passes, number') === 0; }); }, 10000);
  const asks = ((await c.evaluate('window.__asks')) || []).filter(function (a) { return a && a.text === 'beta passes'; });
  return (asks.length > 0 && asks.every(function (a) { return a.result === 'green' && a.from === undefined; })) || false;
}, test.limit.slow, { why: 'it types and waits for the asks to settle' });

test.run('destroy leaves its container empty', 0.2, async function () {
  if (!mounted()) return false;
  const after = await c.evaluate('(function () { window.__made.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : null; }())');
  return after === '' || false;
}, test.limit.quick);
