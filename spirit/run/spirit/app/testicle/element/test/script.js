'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const SPIRIT = spirit;
const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
const fs = require('fs');
const os = require('os');
const path = require('path');
const RUN = spirit.runRoot;
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, until, sleep, providedPage, findChrome, labCall } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const pageTurns = function () { return c.evaluate('new Promise(function (r) { setTimeout(function () { setTimeout(function () { r(true); }, 0); }, 0); })'); };
const IOTA_ROUTE = 'spirit/app/testicle/element/test/iota';
const IOTA_RELEASE = path.join(SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder(IOTA_ROUTE), 'release');
const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');

function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); } catch (e) { return ''; } }

const APP = path.join(RUN, 'spirit', 'app', 'testicle');
const FACE = path.join(APP, 'element', 'script.js');
const T_SPIRIT = 'spirit/app/testicle/temp/spirit/';
const Z = T_SPIRIT + 'zzTesticle/';
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const DEBUG_SCOPE = 'spirit/app/testicle/';
const CLASSIFIER_STANDIN = T_SPIRIT + 'testicle/scriptClassify/script.js';
const GENERALS = ['none', 'node', 'browser'].map(function (k) { return T_SPIRIT + 'testicle/run/' + k + '/script.js'; });
const MICRO_GENERAL = "'use strict';\nconst S = require(require('path').join(__dirname, '..', '..', '..', '..', '..', '..', '..', 'script.js'));\nconst test = S.requireScript('spirit/testicle/testReport/script.js');\n" +
  "const GIVEN = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; });\n" +
  "GIVEN.forEach(function (rel) { test.forScript(rel, function () { test.run('it holds', 0.2, function () { return true; }, test.limit.quick); }); });\n";
const FAKE_CLASSIFIER = "'use strict';\nconst S = require('../../../../../../script.js');\nconst test = S.requireScript('spirit/testicle/testReport/script.js');\n" +
  "const GIVEN = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; });\n" +
  "GIVEN.forEach(function (rel) { test.run('it loads, so it can be classified', 0.8, async function () { const f = await Promise.resolve(S.requireScript('spirit/app/testicle/script.js')); await f['script.set']({ script: rel, browserOnly: false, nodeOnly: false }); return true; }, test.limit.quick, { script: rel }); });\n";
const PLANT = {
  [Z + 'shown.js']: '// a production script\n',
  [Z + 'inner/alsoShown.js']: '// a production script, deeper\n',
  [Z + 'notes.md']: '# no script\n',
  [Z + 'data.json']: '{}\n',
  [Z + 'test/shown.js']: '// a test, in a test/ folder\n',
  [Z + 'eta.js']: '\'use strict\';\n// eta, no test of its own yet\n',
  [Z + 'gone.js']: '\'use strict\';\n// gone, removed as it is clicked\n',
  [Z + 'iota.js']: '\'use strict\';\n// iota\n',
  [Z + 'test/iota.js']: '\'use strict\';\nconst S = require(\'../../../../../../script.js\');\nconst test = S.requireScript(\'spirit/testicle/testReport/script.js\');\n' + [
    "test.run('iota waits until its test lets it go', 0.2, function () { return new Promise(function (r) { (function poll() { if (require('fs').existsSync(" + JSON.stringify(IOTA_RELEASE) + ")) r(true); else setTimeout(poll, 20); }()); }); }, test.limit.slow, { why: 'it holds its suite running until the test that ran it lets it go' });",
    "test.run('iota answers when its suite is run', 0.2, function () { return true; }, test.limit.quick);",
  ].join('\n') + '\n',
};
const SHOWN = [Z + 'shown.js', Z + 'inner/alsoShown.js'];
const HIDDEN = [Z + 'notes.md', Z + 'data.json', Z + 'test/shown.js'];

const filesIn = function (dir, keep) {
  const out = [];
  (function walk(d) {
    let l = [];
    try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    l.forEach(function (e) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!isVendored(f) && e.name !== '.git') walk(f); } else if (!keep || keep(f)) out.push(f); });
  }(dir));
  return out;
};
async function provided() {
  const n = await providedNode({ servers: ['spirit.app.testicle'] });
  if (!n.up || !n.run) return { up: false };
  P = planter(n.run, test);
  Object.keys(PLANT).forEach(function (f) { P.plant(f, PLANT[f]); });
  P.plant(T_SPIRIT + 'script.js', '\'use strict\';\n// the module the general stand-ins stand beside\n');
  P.plant(CLASSIFIER_STANDIN, FAKE_CLASSIFIER);
  GENERALS.forEach(function (g) { P.plant(g, MICRO_GENERAL); });
  const last = GENERALS[GENERALS.length - 1];
  const seen = await until(function () {
    return call(n.base, 'spirit.fs.stat', { path: last }).then(function (r) { return !!(r.body && Number(r.body.size) > 0); });
  }, 4000);
  const quick = seen && await until(function () {
    const t = Date.now();
    return call(n.base, 'spirit.branch', {}).then(function (r) { return r.status === 200 && Date.now() - t < 100; });
  }, 4000);
  return quick ? n : { up: false };
}
async function call(base, verb, args) {
  return labCall(new URL(base).port, verb, args);
}
function concerning(run, name) {
  const lines = childNode.output({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/testModule/script.js'), cwd: run }).split('\n').filter(Boolean);
  const own = path.posix.join(path.posix.dirname(name), 'test', path.posix.basename(name));
  const out = [];
  if (fs.existsSync(path.join(run, own))) out.push(own);
  lines.forEach(function (l) { const p = l.split(' '); if (p[1] === name && out.indexOf(p[0]) === -1) out.push(p[0]); });
  return out.sort();
}

const HANDS = '(function () {' +
  'function box() { return document.getElementById("zzBox"); }' +
  'function seen(e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; }' +
  'function all(sel, from) { var b = from || box(); return b ? Array.prototype.slice.call(b.querySelectorAll(sel)).filter(seen) : []; }' +
  'window.__t = {' +
  '  icons: function (side) { return all("button[data-side=\\"" + side + "\\"][data-tool]").map(function (i) { return String(i.textContent || "").trim() || String(i.getAttribute("title") || ""); }); },' +
  '  pressIcon: function (g) { var b = all("button[data-side=\\"left\\"][data-tool]").filter(function (i) { return String(i.textContent || "").indexOf(g) !== -1 || String(i.getAttribute("title") || "").indexOf(g) !== -1; })[0]; if (!b) return false; b.click(); return true; },' +
  '  leftForms: function () { var l = window.__t.left(); return l ? all(".shell-row-form", l).length : 0; },' +
  '  leftKeys: function () { var l = window.__t.left(); return l ? all("tr[data-key]", l).map(function (t) { return t.getAttribute("data-key"); }) : []; },' +
  '  typeLeft: function (w) { var l = window.__t.left(); var i = l ? all("input[id$=text]", l)[0] : null; if (!i) return false; i.value = w; i.dispatchEvent(new Event("input", { bubbles: true })); return true; },' +
  '  left: function () { var b = box(); return b ? b.querySelector("[id$=\\"pane-left\\"]") : null; },' +
  '  rows: function () { var l = window.__t.left(); return l ? all("tr[data-key]", l).map(function (t) { return t.getAttribute("data-key"); }) : []; },' +
  '  rowText: function (k) { var l = window.__t.left(); var r = l ? all("tr[data-key]", l).filter(function (t) { return t.getAttribute("data-key") === k; })[0] : null; return r ? String(r.innerText || "") : null; },' +
  '  inLeft: function (sel) { var l = window.__t.left(); return l ? all(sel, l).length : 0; },' +
  '  leftSays: function () { var l = window.__t.left(); return l ? { shown: seen(l) } : {}; },' +
  '  type: function (w) { var l = window.__t.left(); var i = l ? all("input[id$=text]", l)[0] : null; if (!i) return false; i.value = w; i.dispatchEvent(new Event("input", { bubbles: true })); return true; },' +
  '  center: function () { var b = box(); return b ? b.querySelector("[id$=\\"center\\"]") : null; },' +
  '  tabs: function () { var c = window.__t.center(); return c ? all("button[data-tab]", c).map(function (t) { return { name: t.getAttribute("data-tab"), label: String((t.firstChild && t.firstChild.textContent) || t.textContent || "").replace("✕", "").trim(), selected: t.getAttribute("aria-selected") === "true", closable: !!t.querySelector("[data-tab-close]") }; }) : []; },' +
  '  shown: function () { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; if (!t) return null; var kids = Array.prototype.slice.call(t.querySelectorAll("*")).filter(seen); return { text: String(t.innerText || "").trim(), first: String(t.innerText || "").trim().split("\\n")[0].trim(), rows: all("tr[data-key]", t).map(function (r) { return { key: r.getAttribute("data-key"), text: String(r.innerText || "") }; }) }; },' +
  '  click: function (k) { var l = window.__t.left(); var r = l ? all("tr[data-key]", l).filter(function (t) { return t.getAttribute("data-key") === k; })[0] : null; if (!r) return false; r.click(); return true; },' +
  '  closeTab: function (n) { var c = window.__t.center(); var x = c ? all("[data-tab-close]", c).filter(function (e) { return e.getAttribute("data-tab-close") === n; })[0] : null; if (!x) return false; x.click(); return true; },' +
  '  inCenter: function (sel) { var c = window.__t.center(); return c ? all(sel, c).length : 0; },' +
  '  pressCenter: function (k) { var c = window.__t.center(); var r = c ? all("tr[data-key]", c).filter(function (t) { return t.getAttribute("data-key") === k; })[0] : null; if (!r) return false; r.click(); return true; },' +
  '  shownKeys: function () { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; return t ? all("[data-key]", t).map(function (e) { return e.getAttribute("data-key"); }) : []; },' +
  '  filterOn: function (v) { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; var b = t ? all("button[data-filter][data-value]", t).filter(function (x) { return x.getAttribute("data-value") === v; })[0] : null; if (!b) return false; if (Number(getComputedStyle(b).fontWeight) < 600) b.click(); return true; },' +
  '  typeCenter: function (w) { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; var i = t ? all("input[id$=text]", t)[0] : null; if (!i) return false; i.value = w; i.dispatchEvent(new Event("input", { bubbles: true })); return true; },' +
  '  selectTab: function (n) { var c = window.__t.center(); var b = c ? all("button[data-tab]", c).filter(function (e) { return e.getAttribute("data-tab") === n; })[0] : null; if (!b) return false; b.click(); return true; },' +
  '  runCell: function (k) { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; var r = t ? all("tr[data-key]", t).filter(function (x) { return x.getAttribute("data-key") === k; })[0] : null; var td = r ? r.querySelector("td") : null; var b = td ? td.querySelector("button") : null; return r ? { first: td ? String(td.innerText || "").trim() : null, button: !!b, glyph: b ? String(b.innerText || "").trim() : null, disabled: b ? !!b.disabled : null } : null; },' +
  '  runPress: function (k) { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; var r = t ? all("tr[data-key]", t).filter(function (x) { return x.getAttribute("data-key") === k; })[0] : null; var b = r && r.querySelector("td") ? r.querySelector("td").querySelector("button") : null; if (!b) return false; b.click(); return true; },' +
  '  underTitle: function () { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; if (!t) return null; var first = String(t.innerText || "").trim().split("\\n")[0].trim(); var els = Array.prototype.slice.call(t.querySelectorAll("*")).filter(seen); var head = els.filter(function (e) { return String(e.innerText || "").trim() === first; }).pop(); if (!head) return null; var after = els.filter(function (e) { return !head.contains(e) && !e.contains(head) && (head.compareDocumentPosition(e) & 4) && String(e.innerText || "").trim(); })[0]; if (!after) return { text: "", red: false }; while (after.firstElementChild && seen(after.firstElementChild) && String(after.firstElementChild.innerText || "").trim() === String(after.innerText || "").trim()) after = after.firstElementChild; var m = String(getComputedStyle(after).color).match(/\\d+/g) || [0, 0, 0]; return { text: String(after.innerText || "").trim(), red: +m[0] > +m[1] + 60 && +m[0] > +m[2] + 60 }; },' +
  '  monitor: function () { var b = box(); var l = window.__t.left(); if (!b) return null; var re = /^(?:(🤖|🖖)\\s*)?(?:⏳\\s*\\d+\\s*)?(🛌|🚶‍➡️)/; var cands = all("*").filter(function (e) { return re.test(String(e.innerText || "").trim()) && !(l && e.contains(l)); }); if (!cands.length) return null; var row = cands.sort(function (a, c) { return String(c.innerText).length - String(a.innerText).length; })[0]; var text = String(row.innerText || "").trim(); var hit = text.match(re); var mode = hit[1] || null; var icon = hit[2]; var msg = text.slice(hit[0].length).trim(); var me = row; Array.prototype.slice.call(row.querySelectorAll("*")).forEach(function (e) { if (msg && String(e.textContent || "").trim() === msg) me = e; }); var cs = getComputedStyle(me); var r = row.getBoundingClientRect(); return { mode: mode, icon: icon, message: msg, height: r.height, bottom: r.bottom, benchTop: l ? l.getBoundingClientRect().top : null, nowrap: cs.whiteSpace === "nowrap" || cs.whiteSpace === "pre", ellipsis: cs.textOverflow === "ellipsis", hidden: cs.overflow === "hidden" || cs.overflowX === "hidden", overflows: me.scrollWidth > me.clientWidth }; },' +
  '  recordIcons: function () { window.__icons = []; var last = null; var note = function () { var m = window.__t.monitor(); var i = m ? m.icon : null; if (i && i !== last) { window.__icons.push(i); last = i; } }; note(); new MutationObserver(note).observe(box(), { subtree: true, childList: true, characterData: true }); return true; },' +
  '  icons_seen: function () { return window.__icons || []; },' +
  '  table: function () { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; return t ? all("table tr", t).map(function (r) { return Array.prototype.slice.call(r.querySelectorAll("td")).map(function (d) { return String(d.innerText || "").trim(); }); }).filter(function (x) { return x.length; }) : []; },' +
  '  centerText: function () { var b = box(); var c = b ? b.querySelector("[id$=\\"center\\"]") : null; return c ? String(c.innerText || "").trim() : null; },' +
  '}; return "hands"; }())';

let own = null, id = {}, src = '', s = null, N = null, c = null, made = '', bare = [], rows = [], files = [], want1 = [], d1 = { rows: [] }, t1 = {}, two = [], etaBefore = null, clicked = false, goneShown = null, before = 0;
let P = null;
const T = function (expr) { return c.evaluate('window.__t.' + expr); };
const waitFor = function (expr, ms) {
  const test = '(function () { try { with (window.__t) { return !!(' + expr + '); } } catch (e) { return false; } })';
  return Promise.resolve(c.evaluate('new Promise(function (done) { var end = Date.now() + ' + (ms || 10000) + '; var is = ' + test + '; var look = function () { if (is()) { stop(); done(true); } else if (Date.now() > end) { stop(); done(false); } }; var seen = new MutationObserver(look); var every = setInterval(look, 10); var stop = function () { seen.disconnect(); clearInterval(every); }; seen.observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); look(); })')).then(function (r) { return r === true; }, function () { return false; });
};
const named = function (rows, suite) { return rows.some(function (r) { return r.key === suite || r.key === SHOWN[0] + '|' + suite || String(r.text).indexOf(suite) !== -1; }); };
const F1 = SHOWN[0];
const F2 = SHOWN[1];
const F3 = Z + 'eta.js';
const F4 = Z + 'gone.js';
const etaOwn = Z + 'test/eta.js';
const face = function () { return !!(N && N.up && c && !c.error && c.evaluate && made === 'made'); };

test.after(function () { try { fs.rmSync(SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder.path(IOTA_ROUTE), { recursive: true, force: true }); } catch (e) { } });
test.after(async function () {
  try { if (c && c.sock) c.sock.close(); } catch (e) {  }
  if (P) P.restore();
});

let handedOut = null;
function handOut() { if (!handedOut) handedOut = provided().then(function (n) { N = n; s = { run: n.run }; return n; }, function () { N = { up: false }; return N; }); return handedOut; }
let pageOpened = null;
function openFace() {
  if (!pageOpened) pageOpened = handOut().then(async function () {
    if (!N || !N.up) return false;
    const where = findChrome();
    if (!where) return false;
    c = await providedPage(where);
    if (c.error) return false;
    await c.send('Page.navigate', { url: N.base + '/' });
    return !!(await until(function () { return c.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
  });
  return pageOpened;
}
let mountDone = null;
function mountFace() {
  if (!mountDone) mountDone = openFace().then(async function () {
    if (!N || !N.up) return false;
    if (!c || c.error || !c.evaluate) return false;
    await c.evaluate(HANDS);
    made = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/app/testicle/element/script.js"); }).then(function () {' +
      ' var E = (((window.spirit || {}).app || {}).testicle || {}).element; if (!E || typeof E.create !== "function") return null;' +
      ' var b = document.createElement("div"); b.id = "zzBox"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:1200px;height:800px;display:flex;"; document.body.appendChild(b);' +
      ' window.__made = E.create(b, {}); return window.__made && typeof window.__made.destroy === "function" ? "made" : null; }, function () { return null; })');
    return made === 'made' || false;
  });
  return mountDone;
}
test.run('the provided node is handed to this suite as it stands, its plants written into its tree', 0.2, async function () {
  mountFace();
  await handOut();
  return N.up || false;
}, test.limit.quick);
test.run('spirit/app/testicle/manifest.json is there and is JSON', 0.2, function () {
  own = readJson(path.join(APP, 'manifest.json'));
  id = own || {};
  return !!own || false;
}, test.limit.quick);
test.run('it names an icon and a label', 0.2, function () {
  return (typeof id.icon === 'string' && !!id.icon && typeof id.label === 'string' && !!id.label) || false;
}, test.limit.quick);
test.run('it is intrinsic', 0.2, function () {
  return id.intrinsic === true || false;
}, test.limit.quick);
test.run('it has a face, its element/script.js', 0.2, function () {
  return fs.existsSync(FACE) || false;
}, test.limit.quick);
test.run('it has a server beside the face, its server/script.js', 0.2, function () {
  return fs.existsSync(path.join(APP, 'server', 'script.js')) || false;
}, test.limit.quick);
const PART_NAMES = ['testicleSetting', 'statusBox'];
test.run('spirit/app/test/ stays the app branch\'s test folder and is no app', 0.2, function () {
  return (fs.existsSync(path.join(RUN, 'spirit', 'app', 'test')) && !fs.existsSync(path.join(RUN, 'spirit', 'app', 'test', 'test.json'))) || false;
}, test.limit.quick);

test.run('spirit/app/testicle/element/script.js is there', 0.2, function () {
  src = code(FACE);
  return src !== '' || false;
}, test.limit.quick);
test.run('it draws with the workBench element, spirit/element/workBench/script.js', 0.2, function () {
  return (/['"]spirit\/element\/workBench\/script\.js['"]/).test(src) || false;
}, test.limit.quick);
test.run('its file viewer is the script search, spirit/element/search/script/script.js, itself the file list with its production filter', 0.2, function () {
  return (/['"]spirit\/element\/search\/script\/script\.js['"]/).test(src) || false;
}, test.limit.quick);
test.run('it makes no list of its own', 0.2, function () {
  return (src !== '' && !/\.element\.search\.create\(|createElement\(['"](tr|li|table)['"]\)/.test(src)) || false;
}, test.limit.quick);
test.run('it asks the node only through spirit: no peerPost, no fetch', 0.2, function () {
  return (src !== '' && !/\.peerPost\(|\bfetch\(|XMLHttpRequest/.test(src)) || false;
}, test.limit.quick);
test.run('it draws the script search in its left pane, by create', 0.2, function () {
  return (/spirit\.requireScript\('spirit\/element\/search\/script\/script\.js'\)\.create\(/).test(src) || false;
}, test.limit.quick);

test.run('the node\'s face page opens in Chrome and has its spirit', 0.2, async function () {
  return (await openFace()) || false;
}, test.limit.long, { why: 'it opens the face page in Chrome' });

test.run('it loads through spirit.requireScript and mounts with create(container), answering { destroy }', 0.2, async function () {
  return (await mountFace()) || false;
}, test.limit.slow, { why: 'it loads the face in the page and mounts it' });

test.run('once the face is mounted, each part stands at spirit.element.<name> with a create', 0.4, async function () {
  await mountFace();
  if (!face()) return false;
  const got = await c.evaluate('(function () { var n = ' + JSON.stringify(PART_NAMES) + '; var at = (((window.spirit || {}).element) || {}); return n.filter(function (k) { return !(at[k] && typeof at[k].create === "function"); }); }())');
  return (Array.isArray(got) && !got.length) || false;
}, test.limit.quick);

test.run('the workBench\'s left strip is drawn', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('icons("left") && icons("left").length > 0')) || false;
}, test.limit.slow, { why: 'it waits for the left strip to be drawn' });
test.run('its left strip holds four icons, the files, the run, the doc and the configuration icon, each once', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const left = await T('icons("left")');
  const once = function (g) { return Array.isArray(left) && left.filter(function (i) { return i.indexOf(g) !== -1; }).length === 1; };
  return (Array.isArray(left) && left.length === 4 && ['📁', '🏃‍♂️', '📖', '⚙'].every(once)) || false;
}, test.limit.quick);
test.run('its right strip holds none', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const right = await T('icons("right")');
  return (!right || right.length === 0) || false;
}, test.limit.quick);

test.run('the leftmost pane shows the file list, its search field there', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('inLeft("input[id$=text]") > 0', 15000)) || false;
}, test.limit.slow, { why: 'it waits for the file list to be drawn' });
test.run('at the start the centre holds three tabs, the testicle search, 🔵Cognitive and 🕵 status, and none is closable', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  await waitFor('tabs().length > 1', 10000);
  const tabs0 = (await T('tabs()')) || [];
  return (tabs0.length === 3 && tabs0[0].closable === false && tabs0[1].closable === false && tabs0[2].closable === false && tabs0[1].name === 'cognitive' && /^\u{1F535}\s*Cognitive$/u.test(tabs0[1].label) && /^\u{1F575}\uFE0F?\s*status$/iu.test(tabs0[2].label)) || false;
}, test.limit.slow, { why: 'it waits for the first tab to be drawn' });
test.run('its tab shows the testicle search, spirit/element/search/testicle/script.js, which the face loads', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const loaded = /['"]spirit\/element\/search\/testicle\/script\.js['"]/.test(code(FACE));
  const there = await c.evaluate('!!((((window.spirit || {}).element || {}).search || {}).testicle)');
  return (loaded && there && !!(await waitFor('shown() !== null && inCenter("input[id$=text]") > 0', 10000))) || false;
}, test.limit.slow, { why: 'it waits for the search to be drawn in its tab' });

test.run('with the field empty the list draws rows', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('rows().length > 0', 15000)) || false;
}, test.limit.slow, { why: 'it waits for the list to draw rows' });
test.run('with the field empty no folder row shows', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  bare = (await T('rows()')) || [];
  const folders = bare.filter(function (k) { return !/\.[a-z0-9]+$/i.test(k); });
  return folders.length === 0 || false;
}, test.limit.quick);
test.run('with the field empty files deep in the tree show, no folder opened', 0.2, function () {
  const deep = bare.filter(function (k) { return k.split('/').length >= 3; });
  return deep.length > 0 || false;
}, test.limit.quick);
test.run('with the field empty each row shows its path', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const one = bare.filter(function (k) { return k.split('/').length >= 3; })[0] || '';
  const said = one ? await T('rowText(' + JSON.stringify(one) + ')') : null;
  return (!!one && typeof said === 'string' && said.indexOf(one.slice(0, one.lastIndexOf('/') + 1)) !== -1) || false;
}, test.limit.quick);

test.run('a planted production script is found by its word', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  await T('type("zzTesticle")');
  return !!(await waitFor('rows().indexOf("' + SHOWN[0] + '") !== -1', 15000)) || false;
}, test.limit.slow, { why: 'it types a word and waits for the rows' });
test.run('every planted production *.js file shows', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  rows = (await T('rows()')) || [];
  files = rows.filter(function (k) { return /\.[a-z0-9]+$/i.test(k); });
  return SHOWN.every(function (f) { return rows.indexOf(f) !== -1; }) || false;
}, test.limit.quick);
test.run('no other file shows: not a .md, not a .json, not a test in a test/ folder', 0.2, function () {
  return !HIDDEN.some(function (f) { return rows.indexOf(f) !== -1; }) || false;
}, test.limit.quick);
test.run('with words typed no folder row shows', 0.2, function () {
  return (rows.indexOf(Z.slice(0, -1)) === -1 && rows.indexOf(Z + 'inner') === -1 && rows.indexOf(Z + 'test') === -1) || false;
}, test.limit.quick);
test.run('every file it lists is a .js outside any test/ folder', 0.2, function () {
  return (files.length > 0 && files.every(function (k) { return /\.js$/.test(k) && k.split('/').indexOf('test') === -1; })) || false;
}, test.limit.quick);
test.run('shown.js is concerned by its own test and by general tests', 0.2, function () {
  if (!N || !N.up) return false;
  want1 = concerning(s.run, F1).filter(function (t) { return t.indexOf(DEBUG_SCOPE) === 0 && t.indexOf(DEBUG_SCOPE + 'test/') !== 0; }).concat([CLASSIFIER_STANDIN]).sort();
  return (want1.indexOf(Z + 'test/shown.js') !== -1 && want1.length > 1) || false;
}, test.limit.quick);
test.run('a production file in the left pane is clicked', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await T('click(' + JSON.stringify(F1) + ')')) || false;
}, test.limit.quick);
test.run('a click on a production file opens one tab in the centre, after the testicle search\'s', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('tabs().length === 4 && tabs()[0].closable === false && tabs()[1].closable === false && tabs()[2].closable === false', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the second tab to open' });
test.run('the new tab is the active one', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  t1 = ((await T('tabs()')) || [])[3] || {};
  return t1.selected === true || false;
}, test.limit.quick);
test.run('its header shows the file name without its path', 0.2, function () {
  return /^(📜\s*)?shown\.js$/.test(t1.label) || false;
}, test.limit.quick);
test.run('its tab is closable', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return t1.closable === true || false;
}, test.limit.quick);
test.run('the detail\'s title row is the full file name', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F1), 10000)) || false;
}, test.limit.slow, { why: 'it waits for the detail title to be drawn' });
test.run('below the title the suite search draws rows', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().rows.length >= ' + want1.length, 15000)) || false;
}, test.limit.slow, { why: 'it waits for the suite rows to be drawn' });
test.run('below the title it lists every suite that concerns the file', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  d1 = (await T('shown()')) || { rows: [] };
  const lacking = want1.filter(function (w) { return !named(d1.rows, w); });
  return !lacking.length || false;
}, test.limit.quick);
test.run('it lists no other suite, and each suite only once', 0.2, function () {
  return d1.rows.length === want1.length || false;
}, test.limit.quick);
test.run('the click made the script\'s rows, so script.get ran for it', 0.2, async function () {
  if (!N || !N.up) return false;
  const rowsMade = await call(N.base, 'spirit.app.testicle.suite.search', { script: F1, text: '' });
  return (rowsMade.status === 200 && rowsMade.body && Array.isArray(rowsMade.body.items) && rowsMade.body.items.length === want1.length) || false;
}, test.limit.quick);
test.run('the suite search is spirit/element/search/suite/script.js, which the face loads', 0.2, function () {
  const srcNow = code(FACE);
  return (/['"]spirit\/element\/search\/suite\/script\.js['"]/.test(srcNow) && fs.existsSync(path.join(RUN, 'spirit', 'element', 'search', 'suite', 'script.js'))) || false;
}, test.limit.quick);

test.run('a second click on the same file opens no second tab: its tab is made active', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return (await T('click(' + JSON.stringify(F1) + ')') && !!(await waitFor('tabs().length === 4 && tabs()[3].selected', 3000))) || false;
}, test.limit.slow, { why: 'it clicks the file and waits for its tab' });
test.run('a click on another file opens a second tab', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return (await T('click(' + JSON.stringify(F2) + ')') && !!(await waitFor('tabs().length === 5', 10000))) || false;
}, test.limit.slow, { why: 'it clicks another file and waits for its tab' });
test.run('the newest tab is the active one, and only it', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  two = ((await T('tabs()')) || []).slice(3);
  return (two.length === 2 && two.filter(function (t) { return t.selected; }).length === 1 && /^(📜\s*)?alsoShown\.js$/.test((two.filter(function (t) { return t.selected; })[0] || {}).label)) || false;
}, test.limit.quick);
test.run('every script tab is closable', 0.2, function () {
  return (two.length === 2 && two.every(function (t) { return t.closable; })) || false;
}, test.limit.quick);
test.run('the testicle search\'s tab stays first, and not closable', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const first = ((await T('tabs()')) || [])[0] || {};
  return first.closable === false || false;
}, test.limit.quick);
const COG_DIR = Z + 'cogfolder/';
const COG_STATE = COG_DIR + 'test/script.json';
const cogGap = function (sentence, severity, confidence, quote) { return { sentence: sentence, severity: severity, confidence: confidence, quote: quote }; };
const cogRows = async function () { const x = await T('shown()'); return (x && x.rows) || []; };
let cogWas = '', cogTab = null;
test.run('the Cognitive tab is a file search panel showing scripts\' records, test/<name>.json, and no other file, and none of their gaps', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  P.plant(COG_DIR + 'script.js', "'use strict';\nmodule.exports = {};\n");
  P.plant(COG_DIR + 'test/script.js', "'use strict';\n");
  P.plant(COG_DIR + 'test/script.md', '# it\n');
  P.plant(COG_STATE, JSON.stringify({ cognitive: { job: 'spirit.app.testicle.cognitive.job.gaps', head: {}, gaps: [cogGap('cogtab gap high', 0.9, 0.7, 'cogquote high'), cogGap('cogtab gap low', 0.2, 0.3, 'cogquote low')] } }));
  cogWas = (((await T('tabs()')) || []).filter(function (t) { return t.selected; })[0] || {}).name;
  if (!(await T('selectTab("cognitive")'))) return false;
  if (!(await waitFor('typeCenter("cogfolder")', 10000))) return false;
  const found = await until(async function () { return (await cogRows()).some(function (r) { return r.key === COG_STATE; }); }, 15000);
  const keys = (await cogRows()).map(function (r) { return r.key; });
  const text = String(((await T('shown()')) || {}).text || '');
  return (!!found && keys.every(function (k) { return !/\.(js|md)$/.test(k); }) && keys.every(function (k) { return !/\.json$/.test(k) || /(^|\/)test\/[^/]+\.json$/.test(k); }) && text.indexOf('cogtab gap') === -1) || false;
}, test.limit.slow, { why: 'it plants a judged script and waits for the file panel to list it' });
test.run('a click on one opens another tab named \u{1F9E0} and the script\'s folder, active and closable', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('pressCenter(' + JSON.stringify(COG_STATE) + ')'))) return false;
  const opened = await until(async function () { return ((await T('tabs()')) || []).some(function (t) { return /^\u{1F9E0}\s*cogfolder$/u.test(t.label); }); }, 10000);
  cogTab = ((await T('tabs()')) || []).filter(function (t) { return /^\u{1F9E0}\s*cogfolder$/u.test(t.label); })[0] || null;
  return (!!opened && !!cogTab && cogTab.selected === true && cogTab.closable === true) || false;
}, test.limit.slow, { why: 'it waits for the tab to open' });
const PANEFILL = '(function () { var b = document.getElementById("zzBox"); var c = b ? b.querySelector("[id$=\\"center\\"]") : null; if (!c) return null; var seen = function (e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; };' +
  ' var t = Array.prototype.slice.call(c.querySelectorAll(".tab-content")).filter(seen)[0]; if (!t) return null;' +
  ' var box = Array.prototype.slice.call(t.children).filter(seen)[0]; if (!box) return null; var p = t.getBoundingClientRect(), q = box.getBoundingClientRect(), st = getComputedStyle(t);' +
  ' return { pane: Math.round(p.height), below: Math.round(p.bottom - parseFloat(st.paddingBottom) - q.bottom), right: Math.round(p.right - parseFloat(st.paddingRight) - q.right) }; }())';
const paneFills = async function () { const f = await c.evaluate(PANEFILL); return !!f && f.pane > 50 && Math.abs(f.below) <= 2 && Math.abs(f.right) <= 2; };
test.run('the 🧠 folder tab fills its pane: what it shows reaches the pane\'s bottom and right edge', 0.6, async function () {
  if (!cogTab) return false;
  if (!(await T('selectTab(' + JSON.stringify(cogTab.name) + ')'))) return false;
  return !!(await until(paneFills, 5000));
}, test.limit.slow, { why: 'it selects the tab and measures it' });
const gapRows = async function () { return (await T('table()')) || []; };
const rowOf = function (rows, sentence) { return rows.filter(function (r) { return String(r[2] || '').indexOf('gap: ' + sentence) !== -1; })[0] || []; };
const judged = function (gaps) { P.plant(COG_STATE, JSON.stringify({ cognitive: { job: 'spirit.app.testicle.cognitive.job.gaps', head: {}, gaps: gaps } })); };
const GAPS = '(function () { var c = window.__t.center(); var t = c ? Array.prototype.slice.call(c.querySelectorAll(".tab-content")).filter(function (e) { return e.offsetParent !== null; })[0] : null; return t ? Array.prototype.filter.call(t.querySelectorAll("table"), function (x) { return x.getClientRects().length > 0; })[0] || null : null; }())';
const press = function (word) { return c.evaluate('(function () { var t = ' + GAPS + '; if (!t) return false; var h = Array.prototype.filter.call(t.querySelectorAll("th"), function (x) { return String(x.innerText || "").indexOf(' + JSON.stringify(word) + ') !== -1; })[0]; if (!h) return false; (h.querySelector("button") || h).click(); return true; }())'); };
const column = async function (i) { return (await gapRows()).map(function (r) { return Number(r[i]); }); };
const arrowOf = function (word) { return c.evaluate('(function () { var t = ' + GAPS + '; if (!t) return ""; var h = Array.prototype.filter.call(t.querySelectorAll("th"), function (x) { return String(x.innerText || "").indexOf(' + JSON.stringify(word) + ') !== -1; })[0]; var m = h ? /[▲▼]/.exec(String(h.innerText || "")) : null; return m ? m[0] : ""; }())'); };
const sortsBy = async function (word, i) {
  const was = await arrowOf(word);
  if (!(await press(word))) return false;
  if (!(await until(function () { return arrowOf(word).then(function (a) { return !!a && a !== was; }); }, 3000))) return false;
  const turned = await arrowOf(word);
  const first = await column(i);
  if (!(await press(word))) return false;
  if (!(await until(function () { return arrowOf(word).then(function (a) { return !!a && a !== turned; }); }, 3000))) return false;
  const second = await column(i);
  const up = first.slice().sort(function (a, b) { return a - b; });
  const down = up.slice().reverse();
  const is = function (a, b) { return a.join() === b.join(); };
  return first.length === 3 && ((is(first, up) && is(second, down)) || (is(first, down) && is(second, up)));
};
test.run('that tab holds a table of three columns, one row per gap of the newest run: severity, confidence, and "quote: <text>" above "gap: <text>"', 0.8, async function () {
  if (!face() || !cogTab) return false;
  await until(async function () { return (await gapRows()).length >= 2; }, 15000);
  const rows = await gapRows();
  const high = rowOf(rows, 'cogtab gap high'), low = rowOf(rows, 'cogtab gap low');
  const two = function (r, quote, sentence) { return String(r[2] || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).join('|') === 'quote: ' + quote + '|gap: ' + sentence; };
  return (rows.length === 2 && high.length === 3 && Number(high[0]) === 0.9 && Number(high[1]) === 0.7 && Number(low[0]) === 0.2 && Number(low[1]) === 0.3 && two(high, 'cogquote high', 'cogtab gap high') && two(low, 'cogquote low', 'cogtab gap low')) || false;
}, test.limit.slow, { why: 'it waits for the table to be drawn' });
test.run('the open gap tab follows its file: written anew, the table shows the new gaps by itself', 0.8, async function () {
  if (!face() || !cogTab) return false;
  judged([cogGap('cogtab gap one', 0.123456, 0.987654, 'q one'), cogGap('cogtab gap two', 0.8, 0.1, 'q two'), cogGap('cogtab gap three', 0.45, 0.5, 'q three')]);
  return !!(await until(async function () { const rows = await gapRows(); return rows.length === 3 && rowOf(rows, 'cogtab gap three').length > 0; }, 15000)) || false;
}, test.limit.slow, { why: 'it rewrites the file and waits for the table' });
test.run('severity and confidence show at most two decimal digits', 0.6, async function () {
  if (!face() || !cogTab) return false;
  const rows = await gapRows();
  const one = rowOf(rows, 'cogtab gap one');
  return (rows.length === 3 && Number(one[0]) === 0.12 && Number(one[1]) === 0.99 && rows.every(function (r) { return /^\d+(\.\d{1,2})?$/.test(r[0]) && /^\d+(\.\d{1,2})?$/.test(r[1]); })) || false;
}, test.limit.quick);
test.run('the severity and confidence columns are narrow and the third fills the rest of the width', 0.6, async function () {
  if (!face() || !cogTab) return false;
  const w = await c.evaluate('(function () { var t = ' + GAPS + '; if (!t) return null; var r = Array.prototype.filter.call(t.querySelectorAll("tr"), function (x) { return x.querySelector("td"); })[0]; if (!r) return null; var td = r.querySelectorAll("td"); var px = parseFloat(getComputedStyle(t).fontSize); return { a: td[0].getBoundingClientRect().width / px, b: td[1].getBoundingClientRect().width / px, c: td[2].getBoundingClientRect().width, table: t.getBoundingClientRect().width, box: t.parentElement.clientWidth }; }())');
  return (!!w && w.a <= 9 && w.b <= 9 && w.table >= w.box - 4 && w.c > w.table / 2) || false;
}, test.limit.quick);
test.run('the rows sort by severity at a press of its header, and the other way at the next', 0.8, async function () {
  if (!face() || !cogTab) return false;
  return (await sortsBy('Severity', 0)) || false;
}, test.limit.slow, { why: 'it presses the header twice' });
test.run('the rows sort by confidence at a press of its header, and the other way at the next', 0.8, async function () {
  if (!face() || !cogTab) return false;
  return (await sortsBy('Confidence', 1)) || false;
}, test.limit.slow, { why: 'it presses the header twice' });
test.run('above the table, outside it, stands the last run: model, provider, mode, when, how long, tokens in and out, and the job', 0.8, async function () {
  if (!face() || !cogTab) return false;
  const head = { job: 'zzjudging', model: 'zz-model-9', provider: 'zzprovider', mode: 'answered', startTime: Date.UTC(2031, 4, 17, 12, 0), executionTime: 118780, tokensIn: 69266, tokensOut: 16717 };
  P.plant(COG_STATE, JSON.stringify({ cognitive: { job: 'spirit.app.testicle.cognitive.job.gaps', head: head, gaps: [cogGap('cogtab gap one', 0.5, 0.5, 'q one')] } }));
  const read = function () { return c.evaluate('(function () { var t = ' + GAPS + '; var r = t && t.parentElement.querySelector(".cognitive-run"); if (!r) return null; return { text: String(r.innerText || ""), above: r.getBoundingClientRect().bottom <= t.getBoundingClientRect().top + 1, inside: !!r.closest("table") }; }())'); };
  const there = await until(async function () { const x = await read(); return !!x && x.text.indexOf('zz-model-9') !== -1; }, 15000);
  const x = await read();
  if (!there || !x) return false;
  const said = x.text.replace(/[,.   ']/g, '');
  return (x.above && !x.inside && ['zz-model-9', 'zzprovider', 'answered', '2031', 'zzjudging'].every(function (w) { return x.text.indexOf(w) !== -1; }) && /118[.,]8/.test(x.text) && said.indexOf('69266') !== -1 && said.indexOf('16717') !== -1) || false;
}, test.limit.slow, { why: 'it rewrites the file and waits for the run lines' });
test.run('the tab shows the gaps of the cognitive object, then it is closed and the tab before it selected again', 0.6, async function () {
  await mountFace();
  if (!face()) return false;
  const text = String(((await T('shown()')) || {}).text || '');
  if (cogTab) await T('closeTab(' + JSON.stringify(cogTab.name) + ')');
  if (cogWas) await T('selectTab(' + JSON.stringify(cogWas) + ')');
  return (!!cogTab && text.indexOf('cogtab gap one') !== -1) || false;
}, test.limit.quick);
const sureCell = function () { return c.evaluate('(function () { var c = window.__t.center(); var r = c ? Array.prototype.filter.call(c.querySelectorAll("tr[data-key]"), function (t) { return t.getAttribute("data-key") === ' + JSON.stringify(COG_STATE) + '; })[0] : null; var x = r ? r.querySelector(".cognitive-sure") : null; if (!x) return null; var px = parseFloat(getComputedStyle(x).fontSize); return { text: String(x.textContent || "").trim(), width: (x.closest("td") || x).getBoundingClientRect().width / px, title: x.title || "", pane: String((x.closest(".cognitive-tab") || c).innerText || "") }; }())'); };
const sureIs = async function (n) { return !!(await until(async function () { const x = await sureCell(); return !!x && x.text === n; }, 15000)); };
test.run('a file row of the Cognitive tab holds a narrow column "> 75%": the gaps of the latest run with a confidence above 0.75, and no other', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  judged([cogGap('s1', 0.5, 0.9, 'q'), cogGap('s2', 0.5, 0.76, 'q'), cogGap('s3', 0.5, 0.75, 'q'), cogGap('s4', 0.9, 0.2, 'q')]);
  if (!(await T('selectTab("cognitive")'))) return false;
  if (!(await sureIs('2'))) return false;
  const x = await sureCell();
  return (x.width <= 9 && (x.title.indexOf('> 75%') !== -1 || x.pane.indexOf('> 75%') !== -1)) || false;
}, test.limit.slow, { why: 'it rewrites the file and waits for its row' });
test.run('the row follows its file: with one sure gap more the number rises by itself', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  judged([cogGap('s1', 0.5, 0.9, 'q'), cogGap('s2', 0.5, 0.76, 'q'), cogGap('s3', 0.5, 0.8, 'q')]);
  return (await sureIs('3')) || false;
}, test.limit.slow, { why: 'it rewrites the file and waits for its row' });
test.run('a run with no gap that sure shows 0, and a file with no run shows nothing', 0.6, async function () {
  await mountFace();
  if (!face()) return false;
  judged([cogGap('s1', 0.5, 0.5, 'q')]);
  const zero = await sureIs('0');
  P.plant(COG_STATE, JSON.stringify({}));
  const blank = await sureIs('');
  if (cogWas) await T('selectTab(' + JSON.stringify(cogWas) + ')');
  return (zero && blank) || false;
}, test.limit.slow, { why: 'it rewrites the file twice and waits for its row' });
test.run('the Cognitive tab is the second tab and stays first-class: a script tab opened later does not take its place, and it cannot be closed', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const tabs = (await T('tabs()')) || [];
  return (tabs.length > 3 && tabs[1].name === 'cognitive' && tabs[1].closable === false && tabs.slice(3).every(function (t) { return t.name !== 'cognitive'; })) || false;
}, test.limit.quick);
test.run('the active tab shows its own file\'s detail', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F2), 10000)) || false;
}, test.limit.slow, { why: 'it waits for the detail to be drawn' });

const alsoOwn = Z + 'inner/test/alsoShown.js';
test.run('a script with no own test shows that test\'s name in red, right under its title line', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F2) + ' && underTitle() && underTitle().text === ' + JSON.stringify(alsoOwn) + ' && underTitle().red', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the red name to be drawn' });
test.run('a script with its own test shows no red name under its title line', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('click(' + JSON.stringify(F1) + ')')) || !(await waitFor('shown() && shown().first === ' + JSON.stringify(F1) + ' && shown().rows.length > 0', 10000))) return false;
  await until(function () { return T('underTitle()').then(function (u0) { return !!u0; }); }, 5000);
  const u = await T('underTitle()');
  return (!!u && !u.red) || false;
}, test.limit.slow, { why: 'it clicks a file, waits for its rows and 500 ms' });

test.run('eta.js\'s detail lists its suites', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return (await T('click(' + JSON.stringify(F3) + ')') && !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F3) + ' && shown().rows.length > 0', 15000))) || false;
}, test.limit.slow, { why: 'it clicks eta.js and waits for its rows' });
test.run('before its own test is written, eta.js does not list it', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  etaBefore = await T('shown()');
  return (!!etaBefore && etaBefore.first === F3 && !named(etaBefore.rows, etaOwn)) || false;
}, test.limit.quick);
test.run('before its own test is written, eta.js shows that test\'s name in red', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('underTitle() && underTitle().text === ' + JSON.stringify(etaOwn) + ' && underTitle().red', 5000)) || false;
}, test.limit.slow, { why: 'it waits for the red name to be drawn' });
test.run("a suite written for the file reaches testicle's client on the page, its row kept under script|suite", 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  P.plant(etaOwn, '\'use strict\';\n// the new test of eta\n');
  const probe = '(function () { var D = window.spirit && window.spirit.client; var V = D && D.viewAt ? D.viewAt("spirit.app.testicle") : null; var b = V && V.branch ? (V.branch("suite") || {}) : {}; var r = b[' + JSON.stringify(F3 + '|' + etaOwn) + ']; return !!r && !r.deleted; }())';
  return !!(await until(function () { return c.evaluate(probe); }, 5000)) || false;
}, test.limit.slow, { why: 'it writes a suite and waits for the client row' });
test.run('a suite written for the file shows in its open detail, with no click: the detail listens, the server publishes', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  P.plant(etaOwn, '\'use strict\';\n// the new test of eta\n');
  return !!(await until(function () { return T('shown()').then(function (d) { return !!d && d.rows.some(liveEta); }); }, 10000)) || false;
}, test.limit.slow, { why: 'it writes a suite and waits for the detail' });
test.run('once its own test is written, the red name goes by itself', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F3) + ' && underTitle() && !underTitle().red && underTitle().text !== ' + JSON.stringify(etaOwn), 10000)) || false;
}, test.limit.slow, { why: 'it waits for the red name to go' });
function liveEta(r) { return (r.key === etaOwn || r.key === F3 + '|' + etaOwn || String(r.text).indexOf(etaOwn) !== -1) && !/deleted/i.test(String(r.text)); }
test.run('a suite removed from disc shows so in the open detail by itself: the deleted row streamed is drawn', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const before = await T('shown()');
  if (!before || !before.rows.some(liveEta)) return false;
  P.remove(etaOwn);
  return !!(await until(function () { return T('shown()').then(function (d) { return !!d && d.first === F3 && d.rows.length > 0 && !d.rows.some(liveEta); }); }, 10000)) || false;
}, test.limit.slow, { why: 'it removes a suite and waits for the detail' });
test.run('eta\'s own test, written again, is listed again', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  P.plant(etaOwn, '\'use strict\';\n// the test of eta, again\n');
  return !!(await until(function () { return T('shown()').then(function (d) { return !!d && d.rows.some(liveEta); }); }, 10000)) || false;
}, test.limit.slow, { why: 'it writes the suite again and waits for the row' });

test.run('gone.js is listed in the left pane', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return ((await T('rows()')) || []).indexOf(F4) !== -1 || false;
}, test.limit.quick);
test.run('gone.js, once removed, is still there to click', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  P.remove(F4);
  clicked = await T('click(' + JSON.stringify(F4) + ')');
  return !!clicked || false;
}, test.limit.quick);
test.run('its tab opens and is the active one, though script.get will refuse', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('tabs().some(function (t) { return /^(📜\\s*)?gone\\.js$/.test(t.label) && t.selected; })', 5000)) || false;
}, test.limit.slow, { why: 'it waits for the tab to open' });
test.run('below the title line it shows the error script.get gives: no such file', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F4) + ' && /no such file/.test(shown().text)', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the error to be drawn' });
test.run('the removed script\'s tab shows no suite search', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  goneShown = await T('shown()');
  return (!!goneShown && goneShown.first === F4 && goneShown.rows.length === 0) || false;
}, test.limit.quick);

test.run('a tab\'s close button takes it away', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  before = ((await T('tabs()')) || []).length;
  return (await T('closeTab(' + JSON.stringify(F4) + ')') && !!(await waitFor('tabs().length === ' + (before - 1) + ' && !tabs().some(function (t) { return /^(📜\\s*)?gone\\.js$/.test(t.label); })', 3000))) || false;
}, test.limit.slow, { why: 'it closes a tab and waits for it to go' });

const ETA_TEST = 'eta answers its question';
const pageTests = function () {
  return c.evaluate('Promise.resolve(window.spirit.requireScript("spirit/app/testicle/script.js")).then(function (br) { var R = br && br.client; if (!R || typeof R.rows !== "function") return null; ' +
    'var b = R.rows("testicle") || {}; return Object.keys(b).map(function (k) { return { key: k, row: b[k] }; }); }, function () { return null; })');
};
const etaRows = function (all) { return (all || []).filter(function (e) { return e.row && e.row.script === F3 && e.row.suite === etaOwn && e.row.test === ETA_TEST; }); };
let flipSet = null, kept = null;
test.run('a test of eta.js is set passing, then failing, which is a flip', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const one = await call(N.base, 'spirit.app.testicle.testicle.result', { script: F3, suite: etaOwn, test: ETA_TEST, verified: true, severity: 0.2 });
  await sleep(20);
  flipSet = await call(N.base, 'spirit.app.testicle.testicle.result', { script: F3, suite: etaOwn, test: ETA_TEST, verified: false, severity: 0.2 });
  return (one.status === 200 && flipSet.status === 200) || false;
}, test.limit.quick);
test.run('on a flip the replaced row reaches the page too, current false, beside the new current row', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!flipSet || flipSet.status !== 200) return false;
  await until(function () { return pageTests().then(function (a) { const e = etaRows(a); return e.some(function (x) { return x.row.current === false; }) && e.some(function (x) { return x.row.current === true; }); }); }, 10000);
  kept = etaRows(await pageTests());
  const old = kept.filter(function (x) { return x.row.current === false; });
  const cur = kept.filter(function (x) { return x.row.current === true; });
  return (old.length === 1 && cur.length === 1 && old[0].row.verified === true && cur[0].row.verified === false) || false;
}, test.limit.slow, { why: 'it waits for both rows to reach the page' });
test.run('the page keeps every test row by its full key, script|suite|test|id', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const all = (await pageTests()) || [];
  if (!all.length) return false;
  const wrong = all.filter(function (e) { return !e.row || e.row.id === undefined || e.key !== e.row.script + '|' + e.row.suite + '|' + e.row.test + '|' + e.row.id; });
  return wrong.length === 0 || false;
}, test.limit.quick);
test.run('the flipped test keeps both its rows, the replaced one and the current one, each under its own key', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const keys = (kept || []).map(function (e) { return e.key; });
  return (keys.length === 2 && keys[0] !== keys[1]) || false;
}, test.limit.quick);

let histKeys = [];
test.run('the testicle search\'s tab is shown again, and it lists eta\'s test', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const first = ((await T('tabs()')) || [])[0] || {};
  if (!first.name || !(await T('selectTab(' + JSON.stringify(first.name) + ')'))) return false;
  const cur = (kept || []).filter(function (x) { return x.row.current === true; })[0];
  if (!cur) return false;
  return !!(await waitFor('shown() && shown().rows.some(function (r) { return r.key === ' + JSON.stringify(cur.key) + '; })', 10000)) || false;
}, test.limit.slow, { why: 'it selects the tab and waits for its rows' });
test.run('a click on a test row opens a new tab, active and closable', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const cur = (kept || []).filter(function (x) { return x.row.current === true; })[0];
  before = ((await T('tabs()')) || []).length;
  if (!cur || !(await T('pressCenter(' + JSON.stringify(cur.key) + ')'))) return false;
  const ok = await waitFor('tabs().length === ' + (before + 1) + ' && tabs()[tabs().length - 1].selected && tabs()[tabs().length - 1].closable', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses a row and waits for its tab' });
test.run('the detail is the test\'s history of flips: both its rows, the newest first', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const old = (kept || []).filter(function (x) { return x.row.current === false; })[0];
  const cur = (kept || []).filter(function (x) { return x.row.current === true; })[0];
  if (!old || !cur) return false;
  await waitFor('shownKeys().indexOf(' + JSON.stringify(old.key) + ') !== -1', 10000);
  histKeys = ((await T('shownKeys()')) || []).filter(function (k) { return k === old.key || k === cur.key; });
  return (histKeys.length === 2 && histKeys[0] === cur.key && histKeys[1] === old.key) || false;
}, test.limit.slow, { why: 'it waits for the history rows to be drawn' });

const F5 = Z + 'iota.js';
const iotaOwn = Z + 'test/iota.js';
test.run('a monitor row stands above the workbench, a busy icon in it, the sleeper or the walker', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const ok = await waitFor('monitor() && monitor().benchTop !== null && monitor().bottom <= monitor().benchTop + 0.5', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the monitor row to be drawn' });
test.run('the monitor row\'s first icon is the mode, 🖖 interactive at the start, ahead of the busy icon', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const ok = await waitFor('monitor() && monitor().mode === "🖖"', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the mode icon to be drawn' });
test.run('the face never asks testicle.busy: the icon is what the server streams', 0.2, function () {
  const files = ['spirit/app/testicle/element/script.js', 'spirit/app/testicle/client/script.js'];
  const asks = files.filter(function (f) { return /testicle\s*(\.\s*busy\b|\[\s*['"]busy['"]\s*\])/.test(code(path.join(RUN, f))); });
  return !asks.length || false;
}, test.limit.quick);
test.run('the monitor\'s icons are recorded from here on', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return (await T('recordIcons()')) === true || false;
}, test.limit.quick);

test.run('testicle has brought its tables up to date, classified its scope and is idle', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const idle = await until(function () { return call(N.base, 'spirit.app.testicle.busy', {}).then(function (r) { return r.status === 200 && r.body === false; }); }, 55000);
  return !!idle || false;
}, test.limit.slow, { why: 'it waits for testicle to classify its scope' });
let iotaRows = [], iotaKey = '', searchBefore = 0;
const searchRows = function () { return T('shown()').then(function (d) { return ((d && d.rows) || []).map(function (r) { return r.key; }); }); };
test.run('iota.js\'s tab is opened and lists its suites', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const had = await call(N.base, 'spirit.app.testicle.testicle.search', { script: F5, text: '' });
  searchBefore = ((had.body && had.body.items) || []).filter(function (i) { return String(i.key).indexOf(F5 + '|' + iotaOwn + '|') === 0; }).length;
  if (!(await T('click(' + JSON.stringify(F5) + ')'))) return false;
  const ok = await waitFor('shown() && shown().first === ' + JSON.stringify(F5) + ' && shown().rows.length > 0', 15000);
  iotaRows = ok ? ((await T('shown()')) || { rows: [] }).rows : [];
  return iotaRows.length > 0 || false;
}, test.limit.slow, { why: 'it asks the node and waits for the suite rows' });
test.run('every suite row of the script detail has a run button in its first column', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const cells = [];
  for (const r of iotaRows) cells.push(await T('runCell(' + JSON.stringify(r.key) + ')'));
  const bad = cells.filter(function (x) { return !x || !x.button || !/🏃/.test(String(x.glyph || x.first)); });
  return (cells.length > 0 && !bad.length) || false;
}, test.limit.quick);
test.run('the run button is the busy button, spirit/element/busyButton/script.js, which the suite list loads', 0.2, function () {
  const files = ['spirit/element/search/suite/script.js', 'spirit/element/search/suite/list/script.js', 'spirit/element/search/suite/row/script.js', 'spirit/app/testicle/element/script.js'];
  return files.some(function (f) { return /['"]spirit\/element\/busyButton\/script\.js['"]/.test(code(path.join(RUN, f))); }) || false;
}, test.limit.quick);
test.run('a press on iota\'s own suite\'s run button is answered at once: the button is no longer busy while the suite still runs', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const row = iotaRows.filter(function (r) { return r.key === iotaOwn || r.key === F5 + '|' + iotaOwn || String(r.text).indexOf('iota.js') !== -1 && String(r.text).indexOf('sibling') === -1; })[0];
  iotaKey = row ? row.key : '';
  if (!iotaKey || !(await T('runPress(' + JSON.stringify(iotaKey) + ')'))) return false;
  const back = await until(function () { return T('runCell(' + JSON.stringify(iotaKey) + ')').then(function (x) { return !!x && x.disabled === false; }); }, 2500);
  return !!back || false;
}, test.limit.slow, { why: 'it presses run and waits for the button' });
test.run('before any test of the suite reports, the suite running alone shows the walker', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const ok = await waitFor('monitor() && monitor().icon === "🚶‍➡️"', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the walker icon while iota holds its suite running' });
test.run('while the suite runs, the permanent testicle search tab shows iota\'s tests by itself', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  fs.writeFileSync(IOTA_RELEASE, '');
  const first = ((await T('tabs()')) || [])[0] || {};
  if (!first.name || !(await T('selectTab(' + JSON.stringify(first.name) + ')'))) return false;
  if (!(await T('filterOn("green")'))) return false;
  if (!(await T('typeCenter("zzTesticle/test/iota")'))) return false;
  const ok = await until(function () { return searchRows().then(function (k) { return (k || []).filter(function (x) { return x.indexOf(F5 + '|' + iotaOwn + '|') === 0; }).length >= 2; }); }, 40000);
  return (!!ok && searchBefore === 0) || false;
}, test.limit.slow, { why: 'it selects the tab and waits for the rows' });

test.run('while a suite the server started runs, the monitor shows the walker', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  return ((await T('icons_seen()')) || []).indexOf('🚶‍➡️') !== -1 || false;
}, test.limit.quick);
test.run('once the server is back to listening, the monitor shows 🛌', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const ok = await waitFor('monitor() && monitor().icon === "🛌" && icons_seen().indexOf("🚶‍➡️") !== -1', 20000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the run to end and the icon' });
const LONGFILE = Z + 'zzMonitor' + 'Long'.repeat(60) + '.js';
const PUB = function () { return LABH.publisher(N, 'spirit.app.testicle'); };
const RUNNING = function (o) { return JSON.stringify(o); };
let monitorBefore = null, barLong = null;

const GEAR = '(function () { var b = document.getElementById("zzBox"); var t = b ? Array.prototype.slice.call(b.querySelectorAll("button[data-side=\\"left\\"][data-tool]")).filter(function (i) { return /⚙/.test(String(i.textContent || "") + String(i.getAttribute("title") || "")); })[0] : null; if (!t) return false; t.click(); return true; }())';
const TOGGLE = '(function () { var l = window.__t.left(); if (!l) return { none: true };' +
  ' var seen = function (e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; };' +
  ' var buttons = Array.prototype.slice.call(l.querySelectorAll("button")).filter(seen);' +
  ' var txt = function (e) { return String(e.innerText || e.textContent || "").trim(); };' +
  ' var tb = buttons.filter(function (x) { return /🟢|🔴/.test(txt(x)); });' +
  ' var all = txt(l); var bt = tb.length ? txt(tb[0]) : "";' +
  ' var own = tb.length ? tb[0] : null; while (own && own.parentElement && own.parentElement !== l && Array.prototype.filter.call(own.parentElement.querySelectorAll("button"), function (x) { return /🟢|🔴/.test(txt(x)); }).length === 1) own = own.parentElement;' +
  ' var mine = own && own !== tb[0] ? txt(own) : all;' +
  ' var rest = all.replace(bt, ""); var state = (function () { var r = mine.replace(bt, ""); return /🟢/.test(r) ? "🟢" : /🔴/.test(r) ? "🔴" : null; }());' +
  ' return { toggles: tb.length, state: state, button: bt, save: buttons.some(function (x) { return /^save$/i.test(txt(x)); }), selects: l.querySelectorAll("select").length, words: rest.replace("⚙ Configuration", "").replace(/🟢|🔴/g, "").trim().toLowerCase() }; }())';
const PRESS = '(function () { var l = window.__t.left(); var b = l ? Array.prototype.slice.call(l.querySelectorAll("button")).filter(function (x) { return /🟢|🔴/.test(String(x.innerText || x.textContent || "")); })[0] : null; if (!b) return false; b.click(); return true; }())';
const prefsNow = async function () { const r = await call(N.base, 'spirit.app.testicle.preferences', {}); const b = r && r.body; return (b && typeof b.preferences === 'object' && b.preferences) || b || {}; };
let gear = false;
test.run('⚙ on the left strip is pressed', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  gear = !!(await c.evaluate(GEAR));
  return gear || false;
}, test.limit.quick);
test.run('it opens a panel in the left pane, titled "⚙ Configuration"', 0.2, async function () {
  if (!gear) return false;
  return !!(await waitFor('leftSays().shown && left().innerText.indexOf("⚙ Configuration") !== -1', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the panel to open' });
test.run('its switches are the app\'s toggle form: two toggles, interactive and scriptJson, no Save button, no select', 0.2, async function () {
  if (!gear) return false;
  await waitFor('left().innerText.indexOf("🟢") !== -1 || left().innerText.indexOf("🔴") !== -1', 10000);
  const t = await c.evaluate(TOGGLE);
  return (!!t && t.toggles === 2 && t.save === false && t.selects === 0) || false;
}, test.limit.slow, { why: 'it waits for the toggle to be drawn' });
test.run('its words say what it switches: interactive or auto', 0.2, async function () {
  if (!gear) return false;
  const t = await c.evaluate(TOGGLE);
  return (!!t && /interactive|auto/.test(t.words || '')) || false;
}, test.limit.quick);
test.run('it shows interactive at the start, the default: the toggle on, 🟢', 0.2, async function () {
  if (!gear) return false;
  const t = await c.evaluate(TOGGLE);
  return (!!t && t.state === '🟢') || false;
}, test.limit.quick);
let pressed = false;
test.run('one press of the toggle sends it at once: the node\'s preference interactive is false, nothing else pressed', 0.2, async function () {
  if (!gear) return false;
  pressed = !!(await c.evaluate(PRESS));
  if (!pressed) return false;
  const ok = await until(function () { return prefsNow().then(function (p) { return p.interactive === false; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses the toggle and waits for the node' });
test.run('the stream sets the switch, the toggle drawn off, 🔴', 0.2, async function () {
  if (!pressed) return false;
  const ok = await until(function () { return c.evaluate(TOGGLE).then(function (t) { return !!t && t.state === '🔴'; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the stream to set the toggle' });
test.run('the monitor row\'s first icon follows the switch to 🤖 auto', 0.2, async function () {
  if (!pressed) return false;
  return !!(await waitFor('monitor() && monitor().mode === "🤖"', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the mode icon to follow' });
test.run('a set by the verb elsewhere is followed: interactive true shows the toggle on, 🟢, and the monitor 🖖', 0.2, async function () {
  if (!gear) return false;
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: true } });
  const ok = await until(function () { return c.evaluate(TOGGLE).then(function (t) { return !!t && t.state === '🟢'; }); }, 10000);
  const m = await waitFor('monitor() && monitor().mode === "🖖"', 10000);
  return (!!ok && !!m) || false;
}, test.limit.slow, { why: 'it sets the node and waits for the toggle' });

const PRESS2 = '(function () { var l = window.__t.left(); var bs = l ? Array.prototype.slice.call(l.querySelectorAll("button")).filter(function (x) { return /🟢|🔴/.test(String(x.innerText || x.textContent || "")); }) : []; if (bs.length < 2) return false; bs[1].click(); return true; }())';
const WORDS2 = '(function () { var l = window.__t.left(); return l ? String(l.innerText || "").toLowerCase() : ""; }())';
test.run('the panel names the second switch, scriptJson: the words script and json stand in it', 0.2, async function () {
  if (!gear) return false;
  const w = String(await c.evaluate(WORDS2));
  return (/script/.test(w) && /json/.test(w)) || false;
}, test.limit.quick);
test.run('scriptJson is off at the start, the default: the node answers scriptJson false', 0.2, async function () {
  if (!gear) return false;
  const p = await prefsNow();
  return (p.scriptJson === false) || false;
}, test.limit.quick);
let pressed2 = false;
test.run('one press of the second toggle sets scriptJson true at the node, and interactive stays as it was', 0.2, async function () {
  if (!gear) return false;
  const was = await prefsNow();
  pressed2 = !!(await c.evaluate(PRESS2));
  if (!pressed2) return false;
  const ok = await until(function () { return prefsNow().then(function (p) { return p.scriptJson === true && p.interactive === was.interactive; }); }, 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses the second toggle and waits for the node' });

const PANEL_PLANT = {
  [Z + 'doc.js']: '\'use strict\';\n// doc, with its test and its md\n',
  [Z + 'test/doc.js']: '\'use strict\';\n// the own test of doc\n',
  [Z + 'test/doc.md']: '# Zz doc heading\n\nSome zz doc words.\n',
  [T_SPIRIT + 'zzPanel/panel/script.js']: '\'use strict\';\n// panel, a script.js named by its folder\n',
  [T_SPIRIT + 'zzPanel/panel/test/script.js']: '\'use strict\';\n// the own test of panel\n',
  [T_SPIRIT + 'zzPanel/panel/test/script.md']: '# Zz panel heading\n',
};
const DOC = Z + 'doc.js', DOC_TEST = Z + 'test/doc.js', DOC_MD = Z + 'test/doc.md';
const PANEL_BUTTON = function (word) {
  return '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; var bs = t ? Array.prototype.slice.call(t.querySelectorAll("button")).filter(function (b) { return b.getClientRects().length > 0 && String(b.textContent || "").indexOf(' + JSON.stringify(word) + ') !== -1; }) : []; return bs; }())';
};
const PANEL_PRESS = function (word) {
  return '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; var b = t ? Array.prototype.slice.call(t.querySelectorAll("button")).filter(function (x) { return x.getClientRects().length > 0 && String(x.textContent || "").indexOf(' + JSON.stringify(word) + ') !== -1; })[0] : null; if (!b) return false; b.click(); return true; }())';
};
const PANEL_CM = '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; var e = t ? Array.prototype.slice.call(t.querySelectorAll(".CodeMirror")).filter(function (x) { return x.getClientRects().length > 0; })[0] : null; return e && e.CodeMirror ? { text: e.CodeMirror.getValue(), readOnly: !!e.CodeMirror.getOption("readOnly") } : null; }())';
const PANEL_H1 = '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; var h = t ? Array.prototype.slice.call(t.querySelectorAll("h1")).filter(function (x) { return x.getClientRects().length > 0; })[0] : null; return h ? String(h.textContent || "").trim() : null; }())';
const PANEL_TEXT = '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; return t ? String(t.innerText || "") : null; }())';
const PANEL_LOCAL = function (ms) { return 'Promise.resolve(window.spirit.requireScript("spirit/time/script.js")).then(function (T) { return T.local(' + Number(ms) + '); })'; };
let docTabs = 0;
test.run('the script panel: doc.js is clicked, and its tab opens with its title, the full script name', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  Object.keys(PANEL_PLANT).forEach(function (f) { P.plant(f, PANEL_PLANT[f]); });
  await c.evaluate('(function () { var b = document.querySelector("#zzBox button[data-side=\\"left\\"][data-tool=\\"files\\"]"); var l = b ? document.querySelector("#zzBox [id$=\\"pane-left\\"]") : null; if (b && !(l && l.querySelector(\"input[id$=text]\") && l.querySelector(\"input[id$=text]\").getClientRects().length)) b.click(); return !!b; }())');
  await until(function () { return T('type("zzTesticle")'); }, 5000);
  await waitFor('rows().indexOf(' + JSON.stringify(DOC) + ') !== -1', 10000);
  const clk = await T('click(' + JSON.stringify(DOC) + ')');
  if (!clk) return false;
  const okc = await waitFor('shown() && shown().first === ' + JSON.stringify(DOC), 10000);
  return !!okc || false;
}, test.limit.slow, { why: 'it clicks the file and waits for its tab' });
test.run('the script panel shows three buttons, Script, Test and Document, above its list of suites', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const have = await Promise.all(['Script', 'Test', '📖Document'].map(function (w) { return c.evaluate(PANEL_BUTTON(w)).then(function (b) { return Array.isArray(b) ? b.length : 0; }); }));
  const order = await c.evaluate('(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; if (!t) return false; var b = Array.prototype.slice.call(t.querySelectorAll("button")).filter(function (x) { return /Script|Test|Document/.test(x.textContent) && x.getClientRects().length > 0; })[0]; var row = Array.prototype.slice.call(t.querySelectorAll("tr[data-key]")).filter(function (x) { return x.getClientRects().length > 0; })[0]; return !!b && (!row || !!(b.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING)); }())');
  return (have.every(function (n) { return n >= 1; }) && order === true) || false;
}, test.limit.quick);
test.run('the script panel shows script last modified, own suite last modified and own md file last modified, each the modified time of its file as the shared painter paints it', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const mtime = function (rel) { return fs.statSync(path.join(s.run, rel)).mtimeMs; };
  const wants = await Promise.all([DOC, DOC_TEST, DOC_MD].map(function (f) { return c.evaluate(PANEL_LOCAL(mtime(f))); }));
  if (!wants.every(function (w) { return typeof w === 'string' && w.length > 0; })) return false;
  const ok = await waitFor('true', 100);
  const text = await c.evaluate(PANEL_TEXT);
  return (!!ok && /script last modified/i.test(text) && /own suite last modified/i.test(text) && /own md file last modified/i.test(text) && wants.every(function (w) { return text.indexOf(w) !== -1; })) || false;
}, test.limit.quick);
test.run('a press on Test opens one more tab, the active one, named by the own test\'s full path', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  docTabs = ((await T('tabs()')) || []).length;
  if (!(await c.evaluate(PANEL_PRESS('Test')))) return false;
  const ok = await waitFor('tabs().length === ' + (docTabs + 1) + ' && tabs().some(function (t) { return t.name === ' + JSON.stringify(DOC_TEST) + ' && t.selected && t.closable; })', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });
test.run('the Test tab shows the own test\'s text in the CodeMirror element, read only', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const want = fs.readFileSync(path.join(s.run, DOC_TEST), 'utf8');
  const ok = await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r && r.text === want; }); }, 10000);
  const r = await c.evaluate(PANEL_CM);
  return (!!ok && !!r && r.readOnly === true) || false;
}, test.limit.slow, { why: 'it waits for CodeMirror to show the text' });
test.run('a second press on Test, from the script\'s tab, opens no second tab: the one it opened is made active', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(DOC) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(DOC), 5000);
  if (!(await c.evaluate(PANEL_PRESS('Test')))) return false;
  const ok = await waitFor('tabs().length === ' + (docTabs + 1) + ' && tabs().filter(function (t) { return t.selected; }).length === 1 && tabs().filter(function (t) { return t.selected; })[0].name === ' + JSON.stringify(DOC_TEST), 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses again and waits for the tab' });
test.run('a press on Document opens one more tab, the active one, named by the own md file\'s full path', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(DOC) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(DOC), 5000);
  if (!(await c.evaluate(PANEL_PRESS('Document')))) return false;
  const ok = await waitFor('tabs().length === ' + (docTabs + 2) + ' && tabs().some(function (t) { return t.name === ' + JSON.stringify(DOC_MD) + ' && t.selected && t.closable; })', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });
test.run('the Document tab shows the md file in the mdViewer element: its heading drawn as a heading', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const ok = await until(function () { return c.evaluate(PANEL_H1).then(function (h) { return h === 'Zz doc heading'; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the md to be drawn' });
test.run('the Document tab shows the same header info: the three dates', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const text = await c.evaluate(PANEL_TEXT);
  return (/script last modified/i.test(text) && /own suite last modified/i.test(text) && /own md file last modified/i.test(text)) || false;
}, test.limit.quick);
test.run('a press on Script opens one more tab, the active one, showing the script\'s text in the CodeMirror element, read only', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(DOC) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(DOC), 5000);
  const before = ((await T('tabs()')) || []).length;
  if (!(await c.evaluate(PANEL_PRESS('Script')))) return false;
  if (!(await waitFor('tabs().length === ' + (before + 1) + ' && tabs().filter(function (t) { return t.selected; }).length === 1', 10000))) return false;
  const want = fs.readFileSync(path.join(s.run, DOC), 'utf8');
  const ok = await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r && r.text === want; }); }, 10000);
  const r = await c.evaluate(PANEL_CM);
  return (!!ok && !!r && r.readOnly === true) || false;
}, test.limit.slow, { why: 'it presses the button and waits for CodeMirror' });

const PANEL = T_SPIRIT + 'zzPanel/panel/script.js', PANEL_TEST = T_SPIRIT + 'zzPanel/panel/test/script.js', PANEL_MD = T_SPIRIT + 'zzPanel/panel/test/script.md';
const LABELS = function () { return T('tabs()').then(function (t) { return (t || []).map(function (x) { return x.label; }); }); };
test.run('the original script tab of a script.js is labelled 📜 and the containing folder\'s name', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab("testicle search")'))) return false;
  await T('type("zzPanel")');
  await waitFor('rows().indexOf(' + JSON.stringify(PANEL) + ') !== -1', 10000);
  if (!(await T('click(' + JSON.stringify(PANEL) + ')'))) return false;
  const ok = await waitFor('tabs().some(function (t) { return t.name === ' + JSON.stringify(PANEL) + ' && t.selected && /^📜\\s*panel$/.test(t.label); })', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it clicks the file and waits for its tab' });
test.run('the test script tab is labelled 🔴 and the containing folder\'s name', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await c.evaluate(PANEL_PRESS('Test')))) return false;
  const ok = await waitFor('tabs().some(function (t) { return t.name === ' + JSON.stringify(PANEL_TEST) + ' && t.selected; })', 10000);
  const t = ((await T('tabs()')) || []).filter(function (x) { return x.name === PANEL_TEST; })[0] || {};
  return (!!ok && /^🔴\s*panel$/.test(t.label)) || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });
test.run('the document tab is labelled 📖 and the containing folder\'s name', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(PANEL), 5000);
  if (!(await c.evaluate(PANEL_PRESS('Document')))) return false;
  const ok = await waitFor('tabs().some(function (t) { return t.name === ' + JSON.stringify(PANEL_MD) + ' && t.selected; })', 10000);
  const t = ((await T('tabs()')) || []).filter(function (x) { return x.name === PANEL_MD; })[0] || {};
  return (!!ok && /^📖\s*panel$/.test(t.label)) || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });
test.run('the script source tab is labelled ✏️ and the containing folder\'s name', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(PANEL), 5000);
  const before = ((await T('tabs()')) || []).length;
  if (!(await c.evaluate(PANEL_PRESS('Script')))) return false;
  const ok = await waitFor('tabs().length === ' + (before + 1) + ' && tabs().some(function (t) { return t.selected && /^✏️\\s*panel$/.test(t.label); })', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });

const FILLS = '(function () { var b = document.getElementById("zzBox"); var c = b ? b.querySelector("[id$=\\"center\\"]") : null; if (!c) return null; var seen = function (e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; };' +
  ' var t = Array.prototype.slice.call(c.querySelectorAll(".tab-content")).filter(seen)[0]; if (!t) return null;' +
  ' var box = Array.prototype.slice.call(t.children).filter(seen)[0]; if (!box) return null; var q = box.getBoundingClientRect();' +
  ' var cm = Array.prototype.slice.call(box.querySelectorAll(".CodeMirror")).filter(seen)[0]; var h = Array.prototype.slice.call(box.querySelectorAll("h1")).filter(seen)[0]; var what = cm || (h ? h.parentElement : null); if (!what) return null; var w = what.getBoundingClientRect();' +
  ' return { pane: Math.round(q.height), below: Math.round(q.bottom - w.bottom), right: Math.round(q.right - w.right) }; }())';
const fills = async function () { const f = await c.evaluate(FILLS); return !!f && f.pane > 50 && Math.abs(f.below) <= 2 && Math.abs(f.right) <= 2; };
test.run('the three buttons that open the script, test and document tabs each carry their tab\'s icon: ✏️ Script, 🔴 Test, 📖 Document', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(PANEL), 5000);
  const have = await Promise.all(['✏️', '🔴', '📖'].map(function (w, i) { return c.evaluate(PANEL_BUTTON(w)).then(function (b) { return Array.isArray(b) ? b.length : 0; }); }));
  const named = await c.evaluate('(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call(c.querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0; })[0] : null; return t ? Array.prototype.slice.call(t.querySelectorAll("button")).filter(function (b) { return b.getClientRects().length > 0; }).map(function (b) { return String(b.textContent || "").replace(/\\s+/g, ""); }) : []; }())');
  return (have.every(function (n) { return n >= 1; }) && Array.isArray(named) && ['✏️Script', '🔴Test', '📖Document'].every(function (w) { return named.indexOf(w) !== -1; })) || false;
}, test.limit.quick);
test.run('the Test tab fills its pane: what it shows reaches the pane\'s bottom and right edge', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL_TEST) + ')'))) return false;
  await waitFor('shown() && shown().first !== undefined', 3000);
  await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r; }); }, 10000);
  return await fills();
}, test.limit.slow, { why: 'it selects the tab and measures it' });
test.run('the Document tab fills its pane: what it shows reaches the pane\'s bottom and right edge', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL_MD) + ')'))) return false;
  await until(function () { return c.evaluate(PANEL_H1).then(function (r) { return !!r; }); }, 10000);
  return await fills();
}, test.limit.slow, { why: 'it selects the tab and measures it' });
test.run('the Source tab fills its pane: what it shows reaches the pane\'s bottom and right edge', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const tabs = (await T('tabs()')) || [];
  const src = tabs.filter(function (x) { return /^✏️\s*panel$/.test(x.label); })[0];
  if (!src || !(await T('selectTab(' + JSON.stringify(src.name) + ')'))) return false;
  await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r; }); }, 10000);
  return await fills();
}, test.limit.slow, { why: 'it selects the tab and measures it' });

const CONTRAST = '(function () { var b = document.getElementById("zzBox"); var seen = function (e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; };' +
  ' var v = Array.prototype.slice.call(b.querySelectorAll("h1")).filter(seen)[0]; if (!v) return null; v = v.parentElement;' +
  ' var rgba = function (s) { var m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) return [0, 0, 0, 0]; var p = m[1].split(",").map(function (x) { return parseFloat(x); }); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };' +
  ' var ground = function (e) { var layers = []; while (e) { var c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) break; e = e.parentElement; } var out = [0, 0, 0]; if (!layers.length || layers[layers.length - 1][3] < 1) out = [255, 255, 255]; for (var i = layers.length - 1; i >= 0; i--) { var l = layers[i]; out = [0, 1, 2].map(function (k) { return l[k] * l[3] + out[k] * (1 - l[3]); }); } return out; };' +
  ' var lum = function (c) { var f = c.map(function (x) { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };' +
  ' var ratio = function (e) { var t = rgba(getComputedStyle(e).color); var g = ground(e); var a = lum(t), c = lum(g); return (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05); };' +
  ' var kids = [v].concat(Array.prototype.slice.call(v.querySelectorAll("h1, p, li, a, code")).filter(seen)); return kids.map(function (e) { return { tag: e.tagName, ratio: Math.round(ratio(e) * 100) / 100 }; }); }())';
test.run('the Document tab\'s markdown is readable: its text, headings and links keep a contrast of at least 4.5 with the ground they stand on', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL_MD) + ')'))) return false;
  await until(function () { return c.evaluate(PANEL_H1).then(function (r) { return !!r; }); }, 10000);
  const r = await c.evaluate(CONTRAST);
  return (Array.isArray(r) && r.length >= 1 && r.every(function (x) { return x.ratio >= 4.5; })) || false;
}, test.limit.slow, { why: 'it selects the tab and measures the colours as drawn' });

async function openRunPanel() {
  if (((await T('leftForms()')) || 0) > 0) return true;
  return !!(await T('pressIcon("🏃‍♂️")'));
}
test.run('pressing the run icon opens a panel in the left pane in auto holding four row forms, one to start runAll, one to run the red pairs again, one to start the cognitive tests and one to publish data', 0.4, async function () {
  await mountFace();
  if (!face()) return false;
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: false } });
  if (!(await openRunPanel())) return false;
  return !!(await waitFor('leftForms() === 4', 10000)) || false;
}, test.limit.slow, { why: 'it presses the icon and waits for the panel' });
test.run('the run panel as drawn: the rows Run All Suites, Run Red, Publish Data and Identify Gaps as buttons, and no dropdown, no select, no field to choose a job or a script (Andy: "A BUTTON TO RUN A SPECIFIC JOB")', 0.9, async function () {
  await mountFace();
  if (!face()) return false;
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: false } });
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() === 4', 10000))) return false;
  const r = await c.evaluate('(function () { var l = window.__t.left(); if (!l) return null; var seen = function (e) { return e.getClientRects().length > 0; }; var q = function (sel) { return Array.prototype.slice.call(l.querySelectorAll(sel)).filter(seen); }; var words = q("button").map(function (b) { return String(b.innerText || b.textContent || "").trim(); }); return { fields: q("select, input, textarea, [role=combobox], [role=listbox], [class*=dropdown], [class*=search]").length, words: words, text: String(l.innerText || "") }; }())');
  return (!!r && r.fields === 0 && r.words.indexOf('Run All Suites') !== -1 && r.words.indexOf('Run Red') !== -1 && r.words.indexOf('Publish Data') !== -1 && r.words.indexOf('Identify Gaps') !== -1 && r.text.indexOf('Doc staleness') === -1 && r.text.indexOf('choose a script') === -1) || false;
}, test.limit.slow, { why: 'it presses the icon and reads the panel' });
const PUBBTN = '(function () { var l = window.__t.left(); if (!l) return null; var seen = function (e) { return !!e && e.getClientRects().length > 0; }; var bs = Array.prototype.slice.call(l.querySelectorAll("button")).filter(seen); var b = bs.filter(function (x) { return /publish/i.test(String(x.innerText || x.textContent || "")); })[0]; if (!b) return null; window.__zzPub = b; return String(b.innerText || b.textContent || "").trim(); }())';
test.run('the run panel holds a button Publish Data in a row form beside Run All Suites: an icon and the button, and no line of words while idle', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: false } });
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() === 4', 10000))) return false;
  const ok = await until(function () { return c.evaluate(PUBBTN).then(function (r) { return !!r; }); }, 10000);
  if (!ok) return false;
  const r = await c.evaluate('(function () { var b = window.__zzPub; if (!b || !b.isConnected) return null; var f = b.closest(".shell-row-form"); if (!f) return { form: false }; var span = f.querySelector(".shell-row-form-span"); var l = window.__t.left(); return { form: true, words: String((span && span.textContent) || "").trim().length, icon: !!f.querySelector(".shell-icon, [class*=icon]"), name: String(b.innerText || b.textContent || "").trim() }; }())');
  return (!!r && r.form === true && r.words === 0 && r.icon === true && r.name === 'Publish Data') || false;
}, test.limit.slow, { why: 'it opens the run panel and reads the form' });
test.run('one press of Publish data calls the publishdata run verb once, with no arguments, and the page shows no field to fill first', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() >= 3', 10000))) return false;
  await c.evaluate('(function () { window.__pubCalls = []; window.__pubReady = false; var p = window.spirit.requireScript("spirit/app/testicle/job/publishdata/script.js"); Promise.resolve(p).then(function (m) { m.run = function (a) { window.__pubCalls.push(a === undefined ? "none" : JSON.stringify(a)); return Promise.resolve({ started: true }); }; window.__pubReady = true; }); return true; }())');
  if (!(await until(function () { return c.evaluate('window.__pubReady === true'); }, 10000))) return false;
  const named = await c.evaluate(PUBBTN);
  if (!named) return false;
  await c.evaluate('(function () { var b = window.__zzPub; if (b && b.isConnected) b.click(); return true; }())');
  await until(function () { return c.evaluate('window.__pubCalls.length > 0'); }, 10000);
  await pageTurns();
  const calls = await c.evaluate('window.__pubCalls');
  return (Array.isArray(calls) && calls.length === 1 && (calls[0] === 'none' || calls[0] === '{}')) || false;
}, test.limit.slow, { why: 'it presses the button and counts the calls' });
const PUBJOB = 'spirit.app.testicle.job.publishdata';
const PUBROW = '(function () { var l = window.__t.left(); if (!l) return null; var f = Array.prototype.slice.call(l.querySelectorAll(".shell-row-form")).filter(function (x) { return String(x.textContent || "").indexOf("\ud83d\udcdd") !== -1; })[0]; if (!f) return null; var span = f.querySelector(".shell-row-form-span"); var seen = function (e) { return e.getClientRects().length > 0; }; return { text: String((span && span.textContent) || ""), buttons: Array.prototype.slice.call(f.querySelectorAll("button")).filter(seen).map(function (b) { return String(b.innerText || b.textContent || "").trim(); }) }; }())';
const PUBTEXT = '(function () { var r = ' + PUBROW + '; return r ? r.text : null; }())';
async function pubRowSays(job, want) {
  await mountFace();
  if (!face()) return false;
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() >= 3', 10000))) return false;
  if (!(await until(function () { return c.evaluate(PUBROW).then(function (r) { return !!r; }); }, 10000))) return false;
  await c.evaluate('(function () { var D = window.spirit.requireScript("spirit/client/script.js"); Promise.resolve(D).then(function (m) { m.takeJob(' + JSON.stringify(job) + '); window.__pubFed = true; }); window.__pubFed = false; return true; }())');
  if (!(await until(function () { return c.evaluate('window.__pubFed === true'); }, 10000))) return false;
  return await until(function () { return c.evaluate(PUBTEXT).then(function (t) { return typeof t === 'string' && t.indexOf(want) !== -1; }); }, 10000) || false;
}
test.run('the Publish Data row says failed when the publishdata job fails', 0.8, async function () {
  return pubRowSays({ id: PUBJOB, status: 'failed', updatedAt: Date.now() + 1, error: 'zzpush refused', app: { job: { state: 'progress', done: 3, total: 4, text: 'zzpush refused' } } }, 'failed');
}, test.limit.slow, { why: 'it feeds the job to the page and reads the row' });
test.run('the Publish data row says cancelled, and no step of 3 of 4, when the publishdata job is cancelled', 0.8, async function () {
  const ok = await pubRowSays({ id: PUBJOB, status: 'cancelled', updatedAt: Date.now() + 3, app: { job: { state: 'progress', done: 3, total: 4, text: 'zzmid push' } } }, 'cancelled');
  if (!ok) return false;
  const t = await c.evaluate(PUBTEXT);
  return (typeof t === 'string' && t.indexOf('step 3 of 4') === -1) || false;
}, test.limit.slow, { why: 'it feeds the job to the page and reads the row' });
test.run('the Publish data row says cancelled when the publishdata job is stopped', 0.8, async function () {
  return pubRowSays({ id: PUBJOB, status: 'stopped', updatedAt: Date.now() + 4, app: { job: { state: 'progress', done: 2, total: 4, text: 'zzstopped' } } }, 'cancelled');
}, test.limit.slow, { why: 'it feeds the job to the page and reads the row' });
const feedPub = async function (job) {
  await c.evaluate('(function () { window.__pubFed = false; Promise.resolve(window.spirit.requireScript("spirit/client/script.js")).then(function (m) { m.takeJob(' + JSON.stringify(job) + '); ' + (job.status === 'running' ? 'm.takeJob(' + JSON.stringify({ id: job.id, alive: true }) + '); ' : '') + 'window.__pubFed = true; }); return true; }())');
  return !!(await until(function () { return c.evaluate('window.__pubFed === true'); }, 10000));
};
const pubRow = function () { return c.evaluate(PUBROW); };
const runningPub = function (text) { return { id: PUBJOB, status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: 1, total: 4, text: text || 'zzrunning' } } }; };
const CANCELLING = /^(cancel|abort)/i;
async function startedPub() {
  await mountFace();
  if (!face()) return false;
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() >= 3', 10000))) return false;
  if (!(await until(function () { return pubRow().then(function (r) { return !!r; }); }, 10000))) return false;
  return await feedPub(runningPub()) || false;
}
test.run('while the publishdata job reports progress, the Publish Data row shows no step and no progress words, only its Cancel', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() >= 3', 10000))) return false;
  if (!(await until(function () { return pubRow().then(function (r) { return !!r; }); }, 10000))) return false;
  if (!(await feedPub({ id: PUBJOB, status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: 2, total: 4, text: 'zzMeasuring this platform' } } }))) return false;
  if (!(await until(function () { return pubRow().then(function (r) { return !!r && r.buttons.some(function (b) { return CANCELLING.test(b); }); }); }, 10000))) return false;
  const r = await pubRow();
  return (!!r && r.text.trim() === '' && r.buttons.length === 1 && CANCELLING.test(r.buttons[0])) || false;
}, test.limit.slow, { why: 'it feeds the job to the page and reads the row' });
test.run('while the publishdata job runs, its row form offers a Cancel button', 0.8, async function () {
  if (!(await startedPub())) return false;
  return await until(function () { return pubRow().then(function (r) { return !!r && r.buttons.some(function (b) { return CANCELLING.test(b); }); }); }, 10000) || false;
}, test.limit.slow, { why: 'it feeds a running job to the page and reads the row' });
test.run('while the publishdata job runs, the row form shows no start button beside its Cancel', 0.8, async function () {
  if (!(await startedPub())) return false;
  if (!(await until(function () { return pubRow().then(function (r) { return !!r && r.buttons.some(function (b) { return CANCELLING.test(b); }); }); }, 10000))) return false;
  const r = await pubRow();
  return (!!r && r.buttons.every(function (b) { return !/^publish/i.test(b); })) || false;
}, test.limit.slow, { why: 'it feeds a running job to the page and reads the row' });
test.run('one press of that Cancel calls spirit.job.cancel once, with the publishdata job\'s id', 0.8, async function () {
  if (!(await startedPub())) return false;
  await c.evaluate('(function () { window.__cancels = []; window.__cancelReady = false; Promise.resolve(window.spirit.requireScript("spirit/job/script.js")).then(function (m) { m.cancel = function (a) { window.__cancels.push(JSON.stringify(a)); return Promise.resolve({}); }; window.__cancelReady = true; }); return true; }())');
  if (!(await until(function () { return c.evaluate('window.__cancelReady === true'); }, 10000))) return false;
  if (!(await until(function () { return pubRow().then(function (r) { return !!r && r.buttons.some(function (b) { return CANCELLING.test(b); }); }); }, 10000))) return false;
  await c.evaluate('(function () { var l = window.__t.left(); var f = Array.prototype.slice.call(l.querySelectorAll(".shell-row-form")).filter(function (x) { return String(x.textContent || "").indexOf("\ud83d\udcdd") !== -1; })[0]; var b = Array.prototype.slice.call(f.querySelectorAll("button")).filter(function (x) { return /^(cancel|abort)/i.test(String(x.innerText || x.textContent || "").trim()); })[0]; b.click(); return true; }())');
  await until(function () { return c.evaluate('window.__cancels.length > 0'); }, 10000);
  await pageTurns();
  const calls = await c.evaluate('window.__cancels');
  return (Array.isArray(calls) && calls.length === 1 && JSON.parse(calls[0]).id === PUBJOB) || false;
}, test.limit.slow, { why: 'it presses the Cancel and counts the calls' });
async function endsAfterFive(job, want) {
  if (!(await startedPub())) return false;
  if (!(await feedPub(job))) return false;
  const began = Date.now();
  if (!(await until(function () { return pubRow().then(function (r) { return !!r && r.text.indexOf(want) !== -1; }); }, 10000))) return false;
  const shownAt = Date.now() - began;
  const gone = await until(function () { return pubRow().then(function (r) { return !!r && r.text.indexOf(want) === -1; }); }, 10000);
  const total = Date.now() - began;
  const back = await pubRow();
  return (!!gone && total >= 4000 && total <= 8000 && !!back && back.text.trim() === '' && back.buttons.some(function (b) { return /^publish data/i.test(b); }) && !back.buttons.some(function (b) { return CANCELLING.test(b); })) || false;
}
test.run('a finished publishdata job shows finished for five seconds, then the row form is as it was before the run', 0.8, function () {
  return endsAfterFive({ id: PUBJOB, status: 'completed', updatedAt: Date.now() + 10, app: { job: { state: 'progress', done: 4, total: 4, text: 'zzdone' } } }, 'finished');
}, test.limit.slow, { why: 'it waits out the five seconds' });
test.run('a cancelled publishdata job shows cancelled for five seconds, then the row form is as it was before the run', 0.8, function () {
  return endsAfterFive({ id: PUBJOB, status: 'cancelled', updatedAt: Date.now() + 20, app: { job: { state: 'progress', done: 2, total: 4, text: 'zzcut' } } }, 'cancelled');
}, test.limit.slow, { why: 'it waits out the five seconds' });
test.run('a failed publishdata job shows failed for five seconds, then the row form is as it was before the run', 0.8, function () {
  return endsAfterFive({ id: PUBJOB, status: 'failed', updatedAt: Date.now() + 30, error: 'zzbroke', app: { job: { state: 'progress', done: 3, total: 4, text: 'zzbroke' } } }, 'failed');
}, test.limit.slow, { why: 'it waits out the five seconds' });
test.run('the Publish data row says finished when the publishdata job completes', 0.8, async function () {
  return pubRowSays({ id: PUBJOB, status: 'completed', updatedAt: Date.now() + 2, app: { job: { state: 'progress', done: 4, total: 4, text: 'zzdone' } } }, 'finished');
}, test.limit.slow, { why: 'it feeds the job to the page and reads the row' });
const RUNJOB = 'spirit.app.testicle.job.run';
const RUNROW = '(function () { var l = window.__t.left(); if (!l) return null; var f = Array.prototype.slice.call(l.querySelectorAll(".shell-row-form")).filter(function (x) { return String(x.textContent || "").indexOf("\ud83c\udfc3") !== -1; })[0]; if (!f) return null; var span = f.querySelector(".shell-row-form-span"); var seen = function (e) { return e.getClientRects().length > 0; }; return { text: String((span && span.textContent) || ""), buttons: Array.prototype.slice.call(f.querySelectorAll("button")).filter(seen).map(function (b) { return String(b.innerText || b.textContent || "").trim(); }) }; }())';
const runRow = function () { return c.evaluate(RUNROW); };
const runningRun = function (text) { return { id: RUNJOB, status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: 1, total: 4, text: text || 'zzsuite' } } }; };
async function startedRun() {
  await mountFace();
  if (!face()) return false;
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() >= 3', 10000))) return false;
  if (!(await until(function () { return runRow().then(function (r) { return !!r; }); }, 10000))) return false;
  return await feedPub(runningRun()) || false;
}
test.run('the run panel holds the rows Run All Suites, Run Red, Publish Data, Identify Gaps and Erase All Data in that order, in manual', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: true } });
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() >= 5', 10000))) return false;
  const words = await c.evaluate('(function () { var l = window.__t.left(); var seen = function (e) { return e.getClientRects().length > 0; }; return Array.prototype.slice.call(l.querySelectorAll("button")).filter(seen).map(function (b) { return String(b.innerText || b.textContent || "").trim(); }); }())');
  const at = ['Run All Suites', 'Run Red', 'Publish Data', 'Identify Gaps', 'Erase All Data'].map(function (w) { return (words || []).indexOf(w); });
  return (at.every(function (n) { return n !== -1; }) && at.every(function (n, i) { return i === 0 || n > at[i - 1]; })) || false;
}, test.limit.slow, { why: 'it presses the icon and reads the panel' });
test.run('no row of the run panel shows a line of words while idle, and no row says Run all, Clear generated info or Gaps', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: true } });
  if (!(await openRunPanel())) return false;
  if (!(await waitFor('leftForms() >= 5', 10000))) return false;
  const READ = '(function () { var l = window.__t.left(); var names = ["Run All Suites", "Run Red", "Publish Data", "Identify Gaps", "Erase All Data"]; var forms = Array.prototype.slice.call(l.querySelectorAll(".shell-row-form")).filter(function (f) { return Array.prototype.slice.call(f.querySelectorAll("button")).some(function (b) { return names.indexOf(String(b.innerText || b.textContent || "").trim()) !== -1; }); }); return { rows: forms.length, spans: forms.map(function (f) { var x = f.querySelector(".shell-row-form-span"); return String((x && x.textContent) || "").trim(); }), text: String(l.innerText || "") }; }())';
  await until(function () { return c.evaluate(READ).then(function (r) { return !!r && r.rows >= 5 && r.spans.every(function (t) { return t === ''; }); }); }, 10000);
  const r = await c.evaluate(READ);
  return (!!r && r.rows >= 5 && r.spans.every(function (t) { return t === ''; }) && !/Run all\b|Clear generated info|Every suite|Measures this platform|Wipes what/.test(r.text)) || false;
}, test.limit.slow, { why: 'it presses the icon and reads the panel' });
test.run('while the suite run job runs, the Run All Suites row offers only Cancel, with no words', 0.8, async function () {
  if (!(await startedRun())) return false;
  if (!(await until(function () { return runRow().then(function (r) { return !!r && r.buttons.some(function (b) { return CANCELLING.test(b); }); }); }, 10000))) return false;
  const r = await runRow();
  return (!!r && r.buttons.length === 1 && r.text.trim() === '') || false;
}, test.limit.slow, { why: 'it feeds a running job to the page and reads the row' });
test.run('one press of that Cancel calls the testicle verb run.all.cancel once with no arguments, and not spirit.job.cancel', 0.8, async function () {
  if (!(await startedRun())) return false;
  await c.evaluate('(function () { window.__rc = []; window.__jc = []; window.__rcReady = false; Promise.resolve(window.spirit.requireScript("spirit/app/testicle/script.js")).then(function (m) { m["run.all.cancel"] = function (a) { window.__rc.push(a === undefined ? "none" : JSON.stringify(a)); return Promise.resolve({ cancelled: true }); }; return Promise.resolve(window.spirit.requireScript("spirit/job/script.js")); }).then(function (j) { j.cancel = function (a) { window.__jc.push(JSON.stringify(a)); return Promise.resolve({}); }; window.__rcReady = true; }); return true; }())');
  if (!(await until(function () { return c.evaluate('window.__rcReady === true'); }, 10000))) return false;
  if (!(await until(function () { return runRow().then(function (r) { return !!r && r.buttons.some(function (b) { return CANCELLING.test(b); }); }); }, 10000))) return false;
  await c.evaluate('(function () { var l = window.__t.left(); var f = Array.prototype.slice.call(l.querySelectorAll(".shell-row-form")).filter(function (x) { return String(x.textContent || "").indexOf("\ud83c\udfc3") !== -1; })[0]; var b = Array.prototype.slice.call(f.querySelectorAll("button")).filter(function (x) { return /^(cancel|abort)/i.test(String(x.innerText || x.textContent || "").trim()); })[0]; b.click(); return true; }())');
  await until(function () { return c.evaluate('window.__rc.length > 0'); }, 10000);
  await pageTurns();
  const rc = await c.evaluate('window.__rc'), jc = await c.evaluate('window.__jc');
  return (Array.isArray(rc) && rc.length === 1 && (rc[0] === 'none' || rc[0] === '{}') && Array.isArray(jc) && jc.length === 0) || false;
}, test.limit.slow, { why: 'it presses the Cancel and counts the calls' });
async function runEndsAfterFive(job, want) {
  if (!(await startedRun())) return false;
  if (!(await feedPub(job))) return false;
  const began = Date.now();
  if (!(await until(function () { return runRow().then(function (r) { return !!r && r.text.indexOf(want) !== -1; }); }, 10000))) return false;
  const gone = await until(function () { return runRow().then(function (r) { return !!r && r.text.indexOf(want) === -1; }); }, 10000);
  const total = Date.now() - began;
  const back = await runRow();
  return (!!gone && total >= 4000 && total <= 8000 && !!back && back.text.trim() === '' && back.buttons.some(function (b) { return /^run all suites/i.test(b); }) && !back.buttons.some(function (b) { return CANCELLING.test(b); })) || false;
}
test.run('a finished suite run shows finished in the Run All Suites row for five seconds, then the button is back', 0.8, function () {
  return runEndsAfterFive({ id: RUNJOB, status: 'completed', updatedAt: Date.now() + 10, app: { job: { state: 'progress', done: 4, total: 4, text: 'zzdone' } } }, 'finished');
}, test.limit.slow, { why: 'it waits out the five seconds' });
test.run('a cancelled suite run shows cancelled in the Run All Suites row for five seconds, then the button is back', 0.8, function () {
  return runEndsAfterFive({ id: RUNJOB, status: 'cancelled', updatedAt: Date.now() + 20, app: { job: { state: 'progress', done: 2, total: 4, text: 'zzcut' } } }, 'cancelled');
}, test.limit.slow, { why: 'it waits out the five seconds' });
test.run('a failed suite run shows failed in the Run All Suites row for five seconds, then the button is back', 0.8, function () {
  return runEndsAfterFive({ id: RUNJOB, status: 'failed', updatedAt: Date.now() + 30, error: 'zzbroke', app: { job: { state: 'progress', done: 3, total: 4, text: 'zzbroke' } } }, 'failed');
}, test.limit.slow, { why: 'it waits out the five seconds' });
test.run('pressing 📖 opens a left-pane panel with a search field, its rows every script\'s record, test/<name>.json, no other file', 0.4, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await T('pressIcon("📖")'))) return false;
  if (!(await waitFor('inLeft("input[id$=text]") > 0 && leftKeys().length > 0', 15000))) return false;
  const keys = (await T('leftKeys()')) || [];
  return (keys.length > 0 && keys.every(function (k) { return /\/test\/[^/]+\.json$/.test(k); })) || false;
}, test.limit.slow, { why: 'it presses the icon and waits for the folder list' });
test.run('typing spirit/search/string in the 📖 panel finds its test/script.json: a script with no client and no branch of its own is findable', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  const KEY = 'spirit/search/string/test/script.json';
  if (!fs.existsSync(path.join(s.run, KEY))) return false;
  await T('typeLeft("spirit/search/string")');
  const ok = await waitFor('leftKeys().some(function (k) { return k === ' + JSON.stringify(KEY) + '; })', 15000);
  return !!ok || false;
}, test.limit.slow, { why: 'it types the name into the panel and waits for the row' });
test.run('a script.json pressed in that panel opens a tab 📖 with its folder\'s dotted path, showing the file in CodeMirror', 0.6, async function () {
  await mountFace();
  if (!face()) return false;
  const BRANCH = 'spirit/fs';
  const WANT = fs.readFileSync(path.join(s.run, BRANCH, 'test', 'script.json'), 'utf8').replace(/\r\n/g, '\n');
  await T('typeLeft("spirit/fs")');
  if (!(await waitFor('leftKeys().some(function (k) { return k === ' + JSON.stringify(BRANCH + '/test/script.json') + '; })', 15000))) return false;
  const key = ((await T('leftKeys()')) || []).filter(function (k) { return k === BRANCH + '/test/script.json'; })[0];
  if (!(await T('click(' + JSON.stringify(key) + ')'))) return false;
  if (!(await waitFor('tabs().some(function (t) { return /^📖\\s*spirit\\.fs$/.test(t.label) && t.selected; })', 10000))) return false;
  const ok = await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r && r.text === WANT; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it searches the panel, presses the folder and waits for CodeMirror' });
test.run('the 📖 tab of a script.json fills its pane: the CodeMirror of test/script.json reaches the pane\'s bottom and right edge', 0.6, async function () {
  await mountFace();
  if (!face()) return false;
  if (!(await waitFor('tabs().some(function (t) { return /^📖\\s*spirit\\.fs$/.test(t.label) && t.selected; })', 5000))) return false;
  await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r; }); }, 10000);
  return (await fills()) && (await paneFills());
}, test.limit.slow, { why: 'it waits for CodeMirror and measures it' });
const CLEARBTN = '(function () { var l = window.__t.left(); if (!l) return null; var seen = function (e) { return !!e && e.getClientRects().length > 0; }; var bs = Array.prototype.slice.call(l.querySelectorAll("button")).filter(seen); var b = bs.filter(function (x) { return /erase all data/i.test(String(x.innerText || x.textContent || "")); })[0]; if (!b) return null; window.__zzClear = b; return String(b.innerText || b.textContent || "").trim(); }())';
const CLEARCLICK = '(function () { var b = window.__zzClear; var l = window.__t.left(); if (!b || !b.isConnected) { b = l ? Array.prototype.slice.call(l.querySelectorAll("button")).filter(function (x) { return /clear/i.test(String(x.innerText || x.textContent || "")); })[0] : null; } if (!b) return false; b.click(); return true; }())';
let keptJsons = false;
const keepScriptJsons = function () {
  if (keptJsons) return;
  keptJsons = true;
  filesIn(path.join(s.run, 'spirit'), function (f) { return path.basename(f) === 'script.json' && path.basename(path.dirname(f)) === 'test'; }).forEach(function (f) { P.plant(path.relative(s.run, f), fs.readFileSync(f)); });
};
const clearFile = function () { return path.join(s.run, 'spirit', 'fs', 'test', 'script.json'); };
const plantFile = function () { keepScriptJsons(); P.plant('spirit/fs/test/script.json', JSON.stringify({ spec: { title: 'zz spec' }, fact: { exposed: ['zz'] }, cognitive: { job: 'j' } })); };
const fileNow = function () { try { return fs.readFileSync(clearFile(), 'utf8'); } catch (e) { return null; } };
let runPanel = false;
test.run('in manual, the run panel holds a button Erase All Data beside the runAll form, in the same panel', 0.6, async function () {
  await mountFace();
  if (!face()) return false;
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: true } });
  if (!(await openRunPanel())) return false;
  runPanel = !!(await waitFor('leftForms() === 5', 10000));
  if (!runPanel) return false;
  const ok = await until(function () { return c.evaluate(CLEARBTN).then(function (r) { return !!r; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it opens the run panel and waits for the button' });
test.run('Erase All Data is a rowForm like the Run rows: an icon and the button in one shell-row-form, and no line of words', 0.8, async function () {
  if (!runPanel) return false;
  const r = await c.evaluate('(function () { var b = window.__zzClear; if (!b || !b.isConnected) return null; var f = b.closest(".shell-row-form"); if (!f) return { form: false }; var span = f.querySelector(".shell-row-form-span"); return { form: true, words: String((span && span.textContent) || "").trim().length, icon: !!f.querySelector(".shell-icon, [class*=icon]") }; }())');
  return (!!r && r.form === true && r.words === 0 && r.icon === true) || false;
}, test.limit.quick);
let armedText = null;
test.run('one press of Erase All Data clears nothing: the files are as they were, and the button says it is armed, its words changed', 0.6, async function () {
  if (!runPanel) return false;
  plantFile();
  const was = fileNow();
  const before = await c.evaluate(CLEARBTN);
  if (!(await c.evaluate(CLEARCLICK))) return false;
  await until(function () { return c.evaluate('(function () { var b = window.__zzClear; return b ? String(b.innerText || b.textContent || "").trim() : null; }())').then(function (t) { return !!t && t !== before; }); }, 5000);
  armedText = await c.evaluate('(function () { var b = window.__zzClear; return b ? String(b.innerText || b.textContent || "").trim() : null; }())');
  return (fileNow() === was && !!armedText && armedText !== before) || false;
}, test.limit.slow, { why: 'it presses once and looks at the files and the button' });
test.run('a second press within the ten seconds clears: the file keeps only its spec root', 0.6, async function () {
  if (!armedText) return false;
  if (!(await c.evaluate(CLEARCLICK))) return false;
  const ok = await until(function () { return Promise.resolve(fileNow() === JSON.stringify({ spec: { title: 'zz spec' } })); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses again and waits for the node to clear' });
test.run('the first press disarms after ten seconds: a press after them only arms again and clears nothing', 0.6, async function () {
  if (!runPanel) return false;
  if (!(await until(function () { return c.evaluate(CLEARBTN).then(function (r) { return !!r; }).then(function (r) { return r && c.evaluate('!!window.__zzClear && !window.__zzClear.disabled'); }); }, 10000))) return false;
  plantFile();
  const was = fileNow();
  const before = await c.evaluate(CLEARBTN);
  await c.evaluate(CLEARCLICK);
  if (!(await until(function () { return c.evaluate('(function () { var b = window.__zzClear; return b ? String(b.innerText || b.textContent || "").trim() : null; }())').then(function (t) { return !!t && t !== before; }); }, 5000))) return false;
  await until(function () { return c.evaluate('(function () { var b = window.__zzClear; return b ? String(b.innerText || b.textContent || "").trim() : null; }())').then(function (t) { return t === before; }); }, 15000);
  const back = await c.evaluate('(function () { var b = window.__zzClear; return b ? String(b.innerText || b.textContent || "").trim() : null; }())');
  const hooked = await c.evaluate('(function () { var T = window.spirit.app.testicle; var f = T && T["script.json.clear"]; if (typeof f !== "function") return false; window.__clearAsks = 0; window.__clearWas = f; T["script.json.clear"] = function () { window.__clearAsks += 1; return f.apply(this, arguments); }; return true; }())');
  if (!hooked) return false;
  await c.evaluate(CLEARCLICK);
  const armed = await until(function () { return c.evaluate('(function () { var b = window.__zzClear; return b ? String(b.innerText || b.textContent || "").trim() : null; }())').then(function (t) { return !!t && t !== before; }); }, 5000);
  await pageTurns();
  const asks = await c.evaluate('(function () { var n = window.__clearAsks; window.spirit.app.testicle["script.json.clear"] = window.__clearWas; return n; }())');
  return (!!before && back === before && !!armed && asks === 0 && fileNow() === was) || false;
}, test.limit.long, { why: 'it arms, waits out the ten seconds and presses once more' });
test.run('in auto the run panel shows no Erase All Data button, and in manual it is back', 0.6, async function () {
  if (!runPanel) return false;
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: false } });
  const gone = await until(function () { return c.evaluate(CLEARBTN).then(function (r) { return r === null; }); }, 10000);
  await call(N.base, 'spirit.app.testicle.preferences', { preferences: { interactive: true } });
  const back = await until(function () { return c.evaluate(CLEARBTN).then(function (r) { return !!r; }); }, 10000);
  return (!!gone && !!back) || false;
}, test.limit.slow, { why: 'it switches to auto and back and looks at the panel' });
const STATUS_TAB = function () { return T('tabs()').then(function (ts) { return (ts || []).filter(function (x) { return /\ud83d\udd75/.test(x.label) && /status/i.test(x.label); })[0] || null; }); };
const TILES = '(function () { var c = window.__t.center(); if (!c) return null; var seen = function (e) { return e.getClientRects().length > 0; }; var tab = Array.prototype.slice.call(c.querySelectorAll(".tab-content")).filter(seen)[0]; if (!tab) return null; var tiles = Array.prototype.slice.call(tab.querySelectorAll("[data-tile]")).filter(seen).map(function (e) { var v = e.querySelector(".value"); return { label: e.getAttribute("data-tile"), value: v ? String(v.textContent || "").trim() : "", text: String(e.innerText || e.textContent || "") }; }); return { tiles: tiles, text: String(tab.innerText || "") }; }())';
const ENDED_WORDS = ['completed', 'failed', 'cancelled', 'stopped'];
const feedNode = function (job, tick) { const ticks = tick === undefined ? ENDED_WORDS.indexOf(String(job.status)) === -1 : tick === true; return c.evaluate('(function () { window.__nodeFed = false; Promise.resolve(window.spirit.requireScript("spirit/client/script.js")).then(function (m) { m.takeJob(' + JSON.stringify(job) + '); ' + (ticks ? 'm.takeJob(' + JSON.stringify({ id: job.id, alive: true }) + '); ' : '') + 'window.__nodeFed = true; }); return true; }())').then(function () { return until(function () { return c.evaluate('window.__nodeFed === true'); }, 10000); }); };
const monitorRow = function (owed, reds, blues) { return { id: 'spirit.app.testicle', module: 'spirit.app.testicle', kind: 'server', status: 'running', updatedAt: Date.now(), data: { owed: owed, reds: reds, blues: blues }, app: { testicle: { busy: false, running: '' } } }; };
async function openStatusTab() {
  await mountFace();
  if (!face()) return false;
  const tab = await STATUS_TAB();
  if (!tab) return false;
  if (!tab.selected && !(await T('selectTab(' + JSON.stringify(tab.name) + ')'))) return false;
  return !!(await until(function () { return c.evaluate(TILES).then(function (r) { return !!r && r.tiles.length > 0; }); }, 10000));
}
const tileValue = function (label) { return c.evaluate(TILES).then(function (r) { const x = r && r.tiles.filter(function (y) { return y.label === label; })[0]; return x ? x.value : null; }); };
test.run('the workbench holds a fixed tab with the 🕵 icon and the word status, there at the start, with no close button', 0.8, async function () {
  await mountFace();
  if (!face()) return false;
  const tab = await until(function () { return STATUS_TAB().then(function (x) { return x || null; }); }, 15000);
  const x = await STATUS_TAB();
  return (!!tab && !!x && x.closable === false) || false;
}, test.limit.slow, { why: 'it reads the tabs of the workbench' });
test.run('the status tab shows four tiles, Unclassified ⚪, Red 🔴, Blue 🔵 and Need running 🟢 (as the status bar shows it), each a monitor value tile with its icon, and no other tile while no job runs', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  if (!(await feedNode(monitorRow({ suites: 0, classifications: 0 }, 0, 0)))) return false;
  const want = { Unclassified: '\u26aa', Red: '\ud83d\udd34', Blue: '\ud83d\udd35', 'Need running': '\ud83d\udfe2' };
  const fits = function (r) { return !!r && JSON.stringify(r.tiles.map(function (x) { return x.label; }).sort()) === JSON.stringify(Object.keys(want).sort()) && r.tiles.every(function (x) { return x.text.indexOf(want[x.label]) !== -1; }); };
  return !!(await until(function () { return c.evaluate(TILES).then(fits); }, 5000)) || false;
}, test.limit.slow, { why: 'it selects the tab and reads its tiles' });
test.run('the four tiles show the monitor row: unclassified the classifications owed, need running the suites owed, red the reds and blue the blues, and a new row writes them again at once', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  if (!(await feedNode(monitorRow({ suites: 3, classifications: 7 }, 4, 5)))) return false;
  const first = await until(function () { return Promise.all([tileValue('Unclassified'), tileValue('Red'), tileValue('Blue'), tileValue('Need running')]).then(function (v) { return v.join(',') === '7,4,5,3'; }); }, 10000);
  if (!first) return false;
  if (!(await feedNode(monitorRow({ suites: 0, classifications: 12 }, 0, 9)))) return false;
  return !!(await until(function () { return Promise.all([tileValue('Unclassified'), tileValue('Red'), tileValue('Blue'), tileValue('Need running')]).then(function (v) { return v.join(',') === '12,0,9,0'; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds the monitor row twice and reads the tiles' });
test.run('while testicle\'s stream says its world is broken, the status tab shows one row, Paused, with the stream\'s words, and a row with broken empty takes it away (box v40)', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const broken = monitorRow({ suites: 0, classifications: 0 }, 0, 0);
  broken.updatedAt = Date.now() + 2;
  broken.app.testicle.broken = 'the world is broken after spirit/zz/test/script.js: its lab node did not come back from the reset or the repair';
  if (!(await feedNode(broken))) return false;
  const shown = await until(function () { return c.evaluate(TILES).then(function (r) { return !!r && r.text.indexOf('Paused, the world is broken after spirit/zz/test/script.js') !== -1; }); }, 5000);
  const mended = monitorRow({ suites: 0, classifications: 0 }, 0, 0);
  mended.updatedAt = Date.now() + 3;
  mended.app.testicle.broken = '';
  if (!(await feedNode(mended))) return false;
  const gone = await until(function () { return c.evaluate(TILES).then(function (r) { return !!r && r.text.indexOf('Paused,') === -1; }); }, 5000);
  return (!!shown && !!gone) || false;
}, test.limit.slow, { why: 'it feeds the monitor row twice and reads the tab' });
test.run('with no job running the status tab holds no job row: neither Publish data nor Gaps is named in it', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const r = await c.evaluate(TILES);
  return (!!r && !/publish data/i.test(r.text) && !/\bgaps\b/i.test(r.text)) || false;
}, test.limit.slow, { why: 'it reads the tab' });
test.run('while the publishdata job runs the status tab holds a row with its label and its latest words as the run panel shows them: step n of m and its text', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  if (!(await feedNode({ id: 'spirit.app.testicle.job.publishdata', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: 2, total: 4, text: 'zzstatusrow' } } }))) return false;
  return !!(await until(function () { return c.evaluate(TILES).then(function (r) { return !!r && /publish data/i.test(r.text) && r.text.indexOf('step 2 of 4: zzstatusrow') !== -1; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds a running job and reads the tab' });
test.run('while the gaps job runs the status tab holds a row with its label and its text as the job gives it, the position and the time left inside the words', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  if (!(await feedNode({ id: 'spirit.app.testicle.cognitive.job.gaps', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', text: 'spirit/zz/script.js (3 of 40), about 12 min left' } } }))) return false;
  return !!(await until(function () { return c.evaluate(TILES).then(function (r) { return !!r && /\bgaps\b/i.test(r.text) && r.text.indexOf('spirit/zz/script.js (3 of 40), about 12 min left') !== -1; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds a running job and reads the tab' });
const BUBBLE = 'Array.prototype.slice.call(window.__t.center().querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0; }).reduce(function (found, tab) { return found || Array.prototype.slice.call(tab.querySelectorAll(".shell-bubble")).filter(function (b) { return /publish data/i.test(b.textContent); })[0] || null; }, null)';
test.run('a row of the status tab is drawn once and kept: an update of another job and a tick of this one redraw nothing, the very same element stays in the tab', 0.9, async function () {
  if (!(await openStatusTab())) return false;
  if (!(await feedNode({ id: 'spirit.app.testicle.job.publishdata', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: 2, total: 4, text: 'zzkeptrow' } } }))) return false;
  if (!(await until(function () { return c.evaluate('(function () { var b = ' + BUBBLE + '; if (!b) return false; window.__keptBubble = b; return true; }())'); }, 10000))) return false;
  for (let i = 0; i < 3; i++) {
    await feedNode({ id: 'spirit.zzother' + i, status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: i, total: 9, text: 'zzother' } } });
    await feedNode({ id: 'spirit.app.testicle.job.publishdata', alive: true });
  }
  return !!(await c.evaluate('(function () { var b = window.__keptBubble; return !!b && b.isConnected && b === ' + BUBBLE + ' && /zzkeptrow/.test(b.textContent); }())')) || false;
}, test.limit.slow, { why: 'it feeds a running job, then other rows and ticks, and looks at the same element' });
test.run('a change of the words of the job writes into the same element: the row is not replaced', 0.9, async function () {
  if (!(await openStatusTab())) return false;
  await feedNode({ id: 'spirit.app.testicle.job.publishdata', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: 3, total: 4, text: 'zzchangedwords' } } });
  return !!(await until(function () { return c.evaluate('(function () { var b = window.__keptBubble; var now = ' + BUBBLE + '; return !!b && b.isConnected && b === now && /zzchangedwords/.test(now.textContent); }())'); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds new words and looks at the same element' });
const ETAJOBS = [['ETA gaps', 'spirit.app.testicle.cognitive.job.gaps'], ['ETA publish', 'spirit.app.testicle.job.publishdata']];
const etaJob = function (id, eta, status, at) { const job = { state: 'progress', done: 1, total: 4, text: 'zzeta' }; if (eta !== undefined) job.eta = eta; return { id: id, status: status || 'running', updatedAt: at || Date.now(), app: { job: job } }; };
const aliveLeft = function (id) { return c.evaluate('window.spirit.requireScript("spirit/job/script.js").client.aliveFor(' + JSON.stringify(id) + ')'); };
const etaTile = function (label) { return c.evaluate(TILES).then(function (r) { return (r && r.tiles.filter(function (x) { return x.label === label; })[0]) || null; }); };
const formatted = function (ms) { return c.evaluate('window.spirit.formatTime(' + ms + ')'); };
const RUNNING_SUITE = JSON.stringify({ suite: 'spirit/zz/test/script.js', scripts: ['spirit/zz/script.js'], started: 1, tested: 0, script: 'spirit/zz/script.js' });
const RUNNING_CLASSIFY = JSON.stringify({ classifier: 'classify', total: 5, classified: 1, script: 'spirit/zz/script.js' });
const monitorTtl = function (running, ttl) { const row = monitorRow({ suites: 0, classifications: 0 }, 0, 0); row.updatedAt = Date.now() + 1; row.app.testicle.running = running; if (ttl !== undefined) row.app.testicle.ttl = ttl; return row; };
const etaShown = function (j, i) { return async function () {
    if (!(await openStatusTab())) return false;
    const eta = 192000 + i * 61000;
    const want = await formatted(eta);
    if (!want) return false;
    if (!(await feedNode(etaJob(j[1], eta)))) return false;
    return !!(await until(function () { return etaTile(j[0]).then(function (t) { return !!t && t.value === want && t.text.indexOf('\u23f3') !== -1; }); }, 10000)) || false;
  }; };
const etaHeld = function (j, i) { return async function () {
    if (!(await openStatusTab())) return false;
    const first = await formatted(120000);
    if (!first) return false;
    if (!(await feedNode(etaJob(j[1], 120000, 'running', Date.now() + 60)))) return false;
    if (!(await until(function () { return etaTile(j[0]).then(function (t) { return !!t && t.value === first; }); }, 10000))) return false;
    if (!(await feedNode({ id: j[1], alive: true }, false))) return false;
    await pageTurns();
    const t = await etaTile(j[0]);
    const ok = !!t && t.value === first;
    await feedNode(etaJob(j[1], 120000, 'completed', Date.now() + 90));
    return ok || false;
  }; };
const etaWholeRun = function (j, i) { return async function () {
    if (!(await openStatusTab())) return false;
    const fig = await formatted(90000);
    if (!fig) return false;
    if (!(await until(function () { return etaTile(j[0]).then(function (t) { return !t; }); }, 10000))) return false;
    if (!(await feedNode(etaJob(j[1], undefined, 'running', Date.now() + 100)))) return false;
    const dash = await until(function () { return etaTile(j[0]).then(function (t) { return !!t && t.value === '\u2013'; }); }, 10000);
    if (!(await feedNode(etaJob(j[1], 90000, 'running', Date.now() + 200)))) return false;
    const figure = await until(function () { return etaTile(j[0]).then(function (t) { return !!t && t.value === fig; }); }, 10000);
    if (!(await feedNode(etaJob(j[1], undefined, 'running', Date.now() + 300)))) return false;
    await pageTurns();
    const kept = await etaTile(j[0]);
    await feedNode(etaJob(j[1], 90000, 'completed', Date.now() + 400));
    const gone = await until(function () { return etaTile(j[0]).then(function (t) { return !t; }); }, 10000);
    return (!!dash && !!figure && !!kept && kept.value === fig && !!gone) || false;
  }; };
const etaByTicks = function (j, i) { return async function () {
    if (!(await openStatusTab())) return false;
    if (!(await feedNode(etaJob(j[1], 90000, 'running', Date.now() + 100)))) return false;
    if (!(await until(function () { return etaTile(j[0]).then(function (t) { return !!t; }); }, 10000))) return false;
    for (let k = 0; k < 4; k += 1) { if (!(await feedNode(etaJob(j[1], 90000, 'completed', Date.now() + 200 + k), true))) return false; await pageTurns(); if (!(await etaTile(j[0])) || !((await aliveLeft(j[1])) > 4000)) return false; }
    const kept = await etaTile(j[0]);
    const gone = await until(function () { return etaTile(j[0]).then(function (t) { return !t; }); }, 8000);
    return (!!kept && !!gone) || false;
  }; };
const etaGoesQuiet = function (j, i) { return async function () {
    if (!(await openStatusTab())) return false;
    if (!(await feedNode(etaJob(j[1], 90000, 'running', Date.now() + 1000)))) return false;
    const was = await until(function () { return etaTile(j[0]).then(function (t) { return !!t; }); }, 10000);
    const gone = await until(function () { return etaTile(j[0]).then(function (t) { return !t; }); }, 8000);
    return (!!was && !!gone) || false;
  }; };
const ROWJOBS = [['Publish data', /publish data/i, 'spirit.app.testicle.job.publishdata'], ['Gaps', /\bgaps\b/i, 'spirit.app.testicle.cognitive.job.gaps']];
const rowShown = function (j) { return c.evaluate(TILES).then(function (r) { return !!r && j[1].test(r.text); }); };
const rowByTicks = function (j) { return async function () {
    if (!(await openStatusTab())) return false;
    if (!(await feedNode(etaJob(j[2], 90000, 'running', Date.now() + 500)))) return false;
    if (!(await until(function () { return rowShown(j); }, 10000))) return false;
    for (let k = 0; k < 4; k += 1) { if (!(await feedNode({ id: j[2], alive: true }, false))) return false; await pageTurns(); if (!(await rowShown(j)) || !((await aliveLeft(j[2])) > 4000)) return false; }
    const kept = await rowShown(j);
    const gone = await until(function () { return rowShown(j).then(function (s) { return !s; }); }, 8000);
    return (!!kept && !!gone) || false;
  }; };
const ttlShown = function (k, i) { return async function () {
    if (!(await openStatusTab())) return false;
    const ttl = 125000 + i * 73000;
    const want = await formatted(ttl);
    if (!want) return false;
    if (!(await feedNode(monitorTtl(k[1], ttl)))) return false;
    if (!(await until(function () { return etaTile(k[0]).then(function (t) { return !!t && t.value === want && t.text.indexOf('\u23f3') !== -1; }); }, 10000))) return false;
    return true;
  }; };
test.run('while the job spirit.app.testicle.cognitive.job.gaps runs with app.job.eta in its row, the status tab shows a tile ETA gaps with ⏳ and the eta as spirit.formatTime writes it', 0.8, etaShown(ETAJOBS[0], 0), test.limit.slow, { why: 'it feeds a running job with an eta and reads the tile' });
test.run('while the job spirit.app.testicle.job.publishdata runs with app.job.eta in its row, the status tab shows a tile ETA publish with ⏳ and the eta as spirit.formatTime writes it', 0.8, etaShown(ETAJOBS[1], 1), test.limit.slow, { why: 'it feeds a running job with an eta and reads the tile' });
test.run('while the job spirit.app.testicle.cognitive.job.gaps runs and reports no new row, its tile ETA gaps holds the job\'s own figure: after the eta 120 s was fed and a tick with no new row, it still reads 2m', 0.9, etaHeld(ETAJOBS[0], 0), test.limit.slow, { why: 'it feeds a running job with an eta, then a tick with no new row, and reads the tile' });
test.run('while the job spirit.app.testicle.job.publishdata runs and reports no new row, its tile ETA publish holds the job\'s own figure: after the eta 120 s was fed and a tick with no new row, it still reads 2m', 0.9, etaHeld(ETAJOBS[1], 1), test.limit.slow, { why: 'it feeds a running job with an eta, then a tick with no new row, and reads the tile' });
test.run('the tile ETA gaps stays for the whole run of spirit.app.testicle.cognitive.job.gaps: a dash while the running job has no figure yet, the figure once it has one, and none once the job is over', 0.9, etaWholeRun(ETAJOBS[0], 0), test.limit.slow, { why: 'it feeds a running job without and with a figure, then a completed one, and reads the tile each time' });
test.run('the tile ETA publish stays for the whole run of spirit.app.testicle.job.publishdata: a dash while the running job has no figure yet, the figure once it has one, and none once the job is over', 0.9, etaWholeRun(ETAJOBS[1], 1), test.limit.slow, { why: 'it feeds a running job without and with a figure, then a completed one, and reads the tile each time' });
test.run('the tile ETA gaps of spirit.app.testicle.cognitive.job.gaps lives by the node\'s ticks of the job and by nothing else: each update of the job, even one saying completed, keeps it and renews its five seconds, and it is gone within eight seconds after the last one', 0.9, etaByTicks(ETAJOBS[0], 0), test.limit.long, { why: 'it feeds four updates of a job saying completed, reads the tile after each, then stops and waits up to eight seconds for the tile to go' });
test.run('the tile ETA publish of spirit.app.testicle.job.publishdata lives by the node\'s ticks of the job and by nothing else: each update of the job, even one saying completed, keeps it and renews its five seconds, and it is gone within eight seconds after the last one', 0.9, etaByTicks(ETAJOBS[1], 1), test.limit.long, { why: 'it feeds four updates of a job saying completed, reads the tile after each, then stops and waits up to eight seconds for the tile to go' });
test.run('the tile ETA gaps of spirit.app.testicle.cognitive.job.gaps goes within eight seconds when its job reports nothing more, with no end signal ever sent', 0.9, etaGoesQuiet(ETAJOBS[0], 0), test.limit.slow, { why: 'it feeds one running update and waits for the tile to go' });
test.run('the tile ETA publish of spirit.app.testicle.job.publishdata goes within eight seconds when its job reports nothing more, with no end signal ever sent', 0.9, etaGoesQuiet(ETAJOBS[1], 1), test.limit.slow, { why: 'it feeds one running update and waits for the tile to go' });
test.run('the Publish data row of the status tab lives by the node\'s ticks of its job: with no new row each tick keeps it and renews its five seconds, and it goes within eight seconds once they stop, with no end signal ever sent', 0.9, rowByTicks(ROWJOBS[0]), test.limit.long, { why: 'it feeds a running job, then four ticks alone, reading the tab after each, then nothing' });
test.run('the Gaps row of the status tab lives by the node\'s ticks of its job: with no new row each tick keeps it and renews its five seconds, and it goes within eight seconds once they stop, with no end signal ever sent', 0.9, rowByTicks(ROWJOBS[1]), test.limit.long, { why: 'it feeds a running job, then four ticks alone, reading the tab after each, then nothing' });
test.run('while the monitor row says a suite run runs and carries ttl, the status tab shows the one tile ETA with \u23f3 and the ttl as spirit.formatTime writes it', 0.8, ttlShown(['ETA', RUNNING_SUITE, 'a suite run'], 0), test.limit.slow, { why: 'it feeds the monitor row with a run and a ttl and reads the tile' });
test.run('while the monitor row says a classify run runs and carries ttl, the status tab shows the one tile ETA with \u23f3 and the ttl as spirit.formatTime writes it', 0.8, ttlShown(['ETA', RUNNING_CLASSIFY, 'a classify run'], 1), test.limit.slow, { why: 'it feeds the monitor row with a run and a ttl and reads the tile' });
test.run('a new ttl in the monitor row writes the ETA tile again at once', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const first = await formatted(300000), second = await formatted(45000);
  if (!first || !second || first === second) return false;
  if (!(await feedNode(monitorTtl(RUNNING_SUITE, 300000)))) return false;
  if (!(await until(function () { return etaTile('ETA').then(function (t) { return !!t && t.value === first; }); }, 10000))) return false;
  if (!(await feedNode(monitorTtl(RUNNING_SUITE, 45000)))) return false;
  return !!(await until(function () { return etaTile('ETA').then(function (t) { return !!t && t.value === second; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds two ttls and reads the tile after each' });
test.run('a monitor row with a run and no ttl gives no ETA tile, and a row with no run takes the tile away', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  if (!(await feedNode(monitorTtl(RUNNING_CLASSIFY, 90000)))) return false;
  if (!(await until(function () { return etaTile('ETA').then(function (t) { return !!t; }); }, 10000))) return false;
  if (!(await feedNode(monitorTtl(RUNNING_CLASSIFY)))) return false;
  if (!(await until(function () { return etaTile('ETA').then(function (t) { return !t; }); }, 10000))) return false;
  if (!(await feedNode(monitorTtl(RUNNING_SUITE, 90000)))) return false;
  if (!(await until(function () { return etaTile('ETA').then(function (t) { return !!t; }); }, 10000))) return false;
  if (!(await feedNode(monitorTtl('')))) return false;
  return !!(await until(function () { return etaTile('ETA').then(function (t) { return !t; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds runs with and without ttl and reads the tab' });
const testRowFed = function (n, ms, tested) { const row = monitorRow({ suites: 0, classifications: 0 }, 0, 0); row.updatedAt = Date.now() + 1; row.app.testicle = { table: 'testicle', change: 'updated', row: { key: 'zz-' + n, id: 900 + n, script: 'spirit/zz/script.js', suite: 'spirit/zz/test/script.js', test: 'zz ' + n, ms: ms, tested: tested, current: true, verified: true, severity: 0.2 } }; return row; };
test.run('the status tab shows a tile time/test with the average ms of the 128 test rows most recently tested, it changes with each new test row, and it stays while ttl is above 0 and goes at ttl 0', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const base = Date.now();
  if (!(await feedNode(monitorTtl(RUNNING_SUITE, 90000)))) return false;
  for (let n = 1; n <= 129; n++) if (!(await feedNode(testRowFed(n, n === 1 ? 1000000 : 10000, base + n)))) return false;
  const want = await formatted(10000);
  if (!want || !(await until(function () { return etaTile('time/test').then(function (t) { return !!t && t.value === want; }); }, 10000))) return false;
  if (!(await feedNode(testRowFed(130, 138000, base + 130)))) return false;
  const next = await formatted(11000);
  if (!next || next === want || !(await until(function () { return etaTile('time/test').then(function (t) { return !!t && t.value === next; }); }, 10000))) return false;
  if (!(await feedNode(monitorTtl('', 60000)))) return false;
  await pageTurns();
  if (!(await etaTile('time/test'))) return false;
  if (!(await feedNode(monitorTtl('', 0)))) return false;
  return !!(await until(function () { return etaTile('time/test').then(function (t) { return !t; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds a run, 129 test rows with tested times and one more, then a gap with ttl and an end, and reads the tile after each' });
test.run('a test row with no ms, as a search serves it, leaves time/test the average of the rows that carry one', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const base = Date.now() + 100000;
  if (!(await feedNode(monitorTtl(RUNNING_SUITE, 90000)))) return false;
  for (let n = 201; n <= 330; n++) if (!(await feedNode(testRowFed(n, 20000, base + n)))) return false;
  const want = await formatted(20000);
  if (!want || !(await until(function () { return etaTile('time/test').then(function (t) { return !!t && t.value === want; }); }, 10000))) return false;
  for (let n = 331; n <= 340; n++) { const row = testRowFed(n, 0, base + n); delete row.app.testicle.row.ms; if (!(await feedNode(row))) return false; }
  await pageTurns();
  const t = await etaTile('time/test');
  if (!(await feedNode(monitorTtl('', 0)))) return false;
  return (!!t && t.value === want) || false;
}, test.limit.slow, { why: 'it feeds a run, 130 test rows with ms and ten without, and reads the tile' });
const nowRow = function () { return c.evaluate('(function () { var b = Array.prototype.slice.call(window.__t.center().querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0; }).reduce(function (found, tab) { return found || Array.prototype.slice.call(tab.querySelectorAll(".shell-bubble")).filter(function (b) { return /^(Running|Classifying): /.test(b.textContent); })[0] || null; }, null); return b ? b.textContent : null; }())'); };
const secondsOf = function (text) { const m = /(\d+) s$/.exec(String(text || '')); return m ? Number(m[1]) : -1; };
test.run('while a suite runs, the status tab shows one row Running: with the suite\'s whole file and the seconds since the suite started, counting up each second, and the row goes when nothing runs', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const running = JSON.stringify({ suite: 'spirit/zz/test/script.js', scripts: ['spirit/zz/script.js'], started: Date.now() - 5000, tested: 0, script: 'spirit/zz/script.js' });
  if (!(await feedNode(monitorTtl(running, 90000)))) return false;
  if (!(await until(function () { return nowRow().then(function (t) { return !!t && t.indexOf('Running: spirit/zz/test/script.js ') === 0 && t.indexOf(' on ') === -1 && secondsOf(t) >= 5; }); }, 10000))) return false;
  const first = secondsOf(await nowRow());
  await until(function () { return nowRow().then(function (t0) { return secondsOf(t0) >= first + 2; }); }, 5000);
  const later = secondsOf(await nowRow());
  if (!(later >= first + 2)) return false;
  if (!(await feedNode(monitorTtl('', 0)))) return false;
  return !!(await until(function () { return nowRow().then(function (t) { return t === null; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds a running suite started five seconds ago, reads the row twice two seconds apart, then feeds an end' });
test.run('while a rule suite runs on a script, the running row lists the rule suite\'s whole file and the script\'s whole file: Running: spirit/testicle/run/lab/script.js on spirit/zz/script.js', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const running = JSON.stringify({ suite: 'spirit/testicle/run/lab/script.js', scripts: ['spirit/zz/script.js'], started: Date.now() - 3000, tested: 0, script: 'spirit/zz/script.js' });
  if (!(await feedNode(monitorTtl(running, 90000)))) return false;
  if (!(await until(function () { return nowRow().then(function (t) { return !!t && t.indexOf('Running: spirit/testicle/run/lab/script.js on spirit/zz/script.js ') === 0 && secondsOf(t) >= 3; }); }, 10000))) return false;
  if (!(await feedNode(monitorTtl('', 0)))) return false;
  return !!(await until(function () { return nowRow().then(function (t) { return t === null; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds a rule suite running on a script and reads the row, then feeds an end' });
test.run('while the classifier runs, the status tab shows one row Classifying: with the whole file of the script being classified and the seconds since the classifier started, counting up', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const running = JSON.stringify({ classifier: 'classify', total: 5, classified: 1, script: 'spirit/zz/script.js', started: Date.now() - 4000 });
  if (!(await feedNode(monitorTtl(running, 90000)))) return false;
  if (!(await until(function () { return nowRow().then(function (t) { return !!t && t.indexOf('Classifying: spirit/zz/script.js ') === 0 && secondsOf(t) >= 4; }); }, 10000))) return false;
  const first = secondsOf(await nowRow());
  await until(function () { return nowRow().then(function (t0) { return secondsOf(t0) >= first + 2; }); }, 5000);
  if (!(secondsOf(await nowRow()) >= first + 2)) return false;
  if (!(await feedNode(monitorTtl('', 0)))) return false;
  return !!(await until(function () { return nowRow().then(function (t) { return t === null; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds a classify run and reads the row, then feeds an end' });
test.run('when the job ends its ETA tile goes', 0.8, async function () {
  if (!(await openStatusTab())) return false;
  const id = ETAJOBS[1][1];
  if (!(await feedNode(etaJob(id, 120000, 'running', Date.now() + 20)))) return false;
  if (!(await until(function () { return etaTile('ETA publish').then(function (t) { return !!t; }); }, 10000))) return false;
  if (!(await feedNode(etaJob(id, 120000, 'completed', Date.now() + 40)))) return false;
  return !!(await until(function () { return etaTile('ETA publish').then(function (t) { return !t; }); }, 10000)) || false;
}, test.limit.slow, { why: 'it feeds a running job, then its end, and reads the tab' });
test.run('destroy leaves its container empty', 0.2, async function () {
  await mountFace();
  if (!face()) return false;
  const after = await c.evaluate('(function () { window.__made.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : "gone"; }())');
  return (after === '' || after === 'gone') || false;
}, test.limit.quick);

const EL_ROOT = path.join(RUN, 'spirit', 'element');
const isFileAt = function (p) { try { return fs.statSync(p).isFile(); } catch (e) { return false; } };
const elementFolders = function () {
  const out = [];
  (function walk(dir, rel) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    if (rel && isFileAt(path.join(dir, 'script.js'))) out.push(rel);
    names.forEach(function (d) { if (d.isDirectory() && d.name !== 'test') walk(path.join(dir, d.name), rel ? rel + '/' + d.name : d.name); });
  })(EL_ROOT, '');
  return out;
};
const folderNamed = function (name) { return elementFolders().filter(function (rel) { return rel.split('/').pop() === name; }); };
const withTest = function (rel) { return isFileAt(path.join(EL_ROOT, rel, 'test', 'script.js')) && isFileAt(path.join(EL_ROOT, rel, 'test', 'script.md')); };
test.run('testicle holds no element but its face: nothing under element/ but element/script.js and its test', 0.4, function () {
  const left = [];
  (function walk(dir, rel) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      const r = rel ? rel + '/' + d.name : d.name;
      if (d.isDirectory()) walk(path.join(dir, d.name), r); else left.push(r);
    });
  })(path.join(APP, 'element'), '');
  return (left.indexOf('script.js') !== -1 && left.every(function (r) { return r === 'script.js' || r === 'test/script.js' || r === 'test/script.md' || r === 'test/script.json'; })) || false;
}, test.limit.quick);
test.run('the script search stands under spirit/element/search/script with its row and its detail, each with its test, and no scriptDetail folder is left', 0.4, function () {
  const base = 'search/script';
  return (isFileAt(path.join(EL_ROOT, base, 'script.js')) && withTest(base) && ['row', 'detail'].every(function (p) { return isFileAt(path.join(EL_ROOT, base, p, 'script.js')) && withTest(base + '/' + p); }) && folderNamed('scriptDetail').length === 0) || false;
}, test.limit.quick);
test.run('testicleSetting stands under spirit/element, its test with it, and no settingsPanel folder is left', 0.4, function () {
  const at = folderNamed('testicleSetting');
  return (at.length === 1 && withTest(at[0]) && folderNamed('settingsPanel').length === 0) || false;
}, test.limit.quick);
test.run('statusBox stands under spirit/element, its test with it', 0.4, function () {
  const at = folderNamed('statusBox');
  return (at.length === 1 && withTest(at[0])) || false;
}, test.limit.quick);
test.run('the suite search stands under spirit/element with its list and its row, each with its test', 0.4, function () {
  const at = folderNamed('suite');
  return (at.length === 1 && withTest(at[0]) && ['list', 'row'].every(function (p) { return isFileAt(path.join(EL_ROOT, at[0], p, 'script.js')) && withTest(at[0] + '/' + p); })) || false;
}, test.limit.quick);
test.run('the test search stands under spirit/element with its list, its row and its detail, each with its test', 0.4, function () {
  const at = folderNamed('testicle').filter(function (rel) { return ['list', 'row', 'detail'].every(function (p) { return isFileAt(path.join(EL_ROOT, rel, p, 'script.js')); }); });
  return (at.length === 1 && withTest(at[0]) && ['list', 'row', 'detail'].every(function (p) { return withTest(at[0] + '/' + p); })) || false;
}, test.limit.quick);
test.run('the status words stand under spirit/element, not at the app root, their test with them', 0.4, function () {
  const at = elementFolders().filter(function (rel) { return /words$/i.test(rel.split('/').pop()); });
  return (!isFileAt(path.join(APP, 'words.js')) && !isFileAt(path.join(APP, 'test', 'words.js')) && at.length === 1 && withTest(at[0])) || false;
}, test.limit.quick);
test.run("no production file of the tree names testicle's old element paths or words.js", 0.4, function () {
  let files = [];
  try { files = jobRun.output({ command: 'git', args: ['ls-files', '--cached', '--others', '--exclude-standard'], cwd: RUN }).split('\n').filter(Boolean).map(function (x) { return x.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  const olds = ['spirit/app/testicle/element/scriptDetail.js', 'spirit/app/testicle/element/statusBox.js', 'spirit/app/testicle/element/settingsPanel.js', 'spirit/app/testicle/element/search/', 'spirit/app/testicle/words.js'];
  return files.filter(function (x) { return /\.(js|json|html|md)$/.test(x) && !/(^|\/)test\//.test(x) && fs.existsSync(path.join(RUN, x)); }).every(function (x) {
    let t = ''; try { t = fs.readFileSync(path.join(RUN, x), 'utf8'); } catch (e) { return true; }
    return olds.every(function (o) { return t.indexOf(o) === -1; });
  }) || false;
}, test.limit.slow, { why: 'it reads every file of the tree' });
