'use strict';

// spirit/run/spirit/app/testicle/element/test/script.js
// The tests of spirit/app/testicle/element/script.js, testicle's face, and of no other module (spec: ./script.md; goal/G45.1). The
// box: "a first-cut face of testicle: a workBench with one 📁 icon, its file viewer showing production *.js files only",
// "testicle's face calls no verbs in this round: it shows a file pane in the leftmost workBench pane, and nothing else", "A
// face-only app is its manifest and its element.js, as contact and starter are", "The file viewer is the existing file list
// with a filter for production *.js files: no new list." A real node on a scratch copy of the tracked files, with planted files
// of every kind the filter must tell apart, and the face mounted in a real Chrome on / (spirit/shell/face.html). Neither Andy's node nor an
// agent's is touched.

const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
// Every node this test uses is one of lab's (goal/G47.3): its tree by scratchTree, its node by startNodeOn.
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { freePort, until, sleep, chromePage, findChrome } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); } catch (e) { return ''; } }

const APP = path.join(RUN, 'spirit', 'app', 'testicle');
// Its face in the new app shape (goal/G49.36): element/script.js.
const FACE = path.join(APP, 'element', 'script.js');
// ITS TESTICLE IN DEBUG MODE, ON A HANDFUL OF PLANTED SCRIPTS (goal/G49.40; Andy: "10 minutes for any one run is plenty"; this test
// hung on his Windows node): the minutes were a second testicle classifying the whole scratch tree, never the face. Its scratch
// testicle is set to debug mode before the node starts, as testicle's own engine test sets its own (spirit/app/testicle/engine/
// test/script.js): then it sees spirit/app/testicle/ alone (the engine's DEBUG_SCOPE), and its three general tests are micro-suites
// in the scratch tree, one quick test a script, since the face is judged here, never the general rules (Andy: "use suite x
// microbic-suite", goal/G49.8).
// IN DEBUG MODE THE CLASSIFIER AND THE GENERAL TESTS ARE STAND-INS (goal/G49.41, cw's 3c10aa123; Andy: "GO!"): testicle runs them
// from under its temp folder at their own paths, temp/spirit/testicle/scriptClassify/script.js and temp/spirit/test/script-sibling-*.js,
// and the tree's own never run. So the micro general tests stand there, a fake classifier beside them, and the planted scripts
// under temp/spirit/ with a temp/spirit/script.js, the module the general stand-ins stand beside, so their reach holds them.
const T_SPIRIT = 'spirit/app/testicle/temp/spirit/';
const Z = T_SPIRIT + 'zzTesticle/';
const DEBUG_SCOPE = 'spirit/app/testicle/';
const CLASSIFIER_STANDIN = T_SPIRIT + 'testicle/scriptClassify/script.js';
const GENERALS = ['general', 'node', 'browser'].map(function (k) { return T_SPIRIT + 'test/script-sibling-' + k + '.js'; });
const MICRO_GENERAL = "'use strict';\nconst S = require('../../../../../script.js');\nconst test = S.requireScript('spirit/testicle/testReport/script.js');\n" +
  "const GIVEN = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; });\n" +
  "GIVEN.forEach(function (rel) { test.forScript(rel, function () { test.run('it holds', 0.2, function () { return true; }, test.limit.quick); }); });\n";
// The fake classifier: each script handed classified neither browser nor node only, as the real one tells testicle (script.set).
const FAKE_CLASSIFIER = "'use strict';\nconst S = require('../../../../../../script.js');\nconst test = S.requireScript('spirit/testicle/testReport/script.js');\n" +
  "const GIVEN = process.argv.slice(2).filter(function (a, i, all) { return a.indexOf('--') !== 0 && all[i - 1] !== '--test'; });\n" +
  "GIVEN.forEach(function (rel) { test.run('it loads, so it can be classified', 0.8, async function () { const f = await Promise.resolve(S.requireScript('spirit/app/testicle/script.js')); await f['script.set']({ script: rel, browserOnly: false, nodeOnly: false }); return true; }, test.limit.quick, { script: rel }); });\n";
// THE PLANTED FILES: one of each kind the filter must tell apart, under one folder of its own, found by its word "zzTesticle".
// Production *.js shows; anything else never does: another type, a test in a test/ folder, a vendored library's script.
const PLANT = {
  [Z + 'shown.js']: '// a production script\n',
  [Z + 'inner/alsoShown.js']: '// a production script, deeper\n',
  [Z + 'notes.md']: '# no script\n',
  [Z + 'data.json']: '{}\n',
  [Z + 'test/shown.js']: '// a test, in a test/ folder\n',
  // goal/G47.1, the UI cycle: eta has no test of its own until this test writes one; gone is removed as it is clicked.
  [Z + 'eta.js']: '\'use strict\';\n// eta, no test of its own yet\n',
  [Z + 'gone.js']: '\'use strict\';\n// gone, removed as it is clicked\n',
  // goal/G47.1, the cycle "run a suite from the script tab": iota's own test really runs, waiting a moment, then two tests.
  [Z + 'iota.js']: '\'use strict\';\n// iota\n',
  // A planted suite reports as every suite does: spirit.js first, then the reporter at spirit/testicle/testReport/script.js.
  [Z + 'test/iota.js']: '\'use strict\';\nconst S = require(\'../../../../../../script.js\');\nconst test = S.requireScript(\'spirit/testicle/testReport/script.js\');\n' + [
    "test.run('iota waits a moment before it answers', 0.2, function () { return new Promise(function (r) { setTimeout(function () { r(true); }, 3000); }); }, test.limit.quick);",
    "test.run('iota answers when its suite is run', 0.2, function () { return true; }, test.limit.quick);",
  ].join('\n') + '\n',
};
const SHOWN = [Z + 'shown.js', Z + 'inner/alsoShown.js'];
const HIDDEN = [Z + 'notes.md', Z + 'data.json', Z + 'test/shown.js'];

function scratch() {
  const root = LABH.scratchTree().root;
  const run = path.join(root, 'spirit', 'run');
  Object.keys(PLANT).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(run, f)), { recursive: true }); fs.writeFileSync(path.join(run, f), PLANT[f]); });
  // testicle turned on there, as an owner turns a server on: intrinsic, it is off by default (goal/G49.36; spirit/testicle/headLessChrome/
  // script.js scratchNode; the server's test does the same).
  const on = path.join(run, 'spirit', 'state', 'app', 'testicle');
  fs.mkdirSync(on, { recursive: true });
  fs.writeFileSync(path.join(on, 'node.json'), JSON.stringify({ active: true }));
  // Debug mode, read once at its start: written before the node starts.
  fs.mkdirSync(path.join(on, 'data'), { recursive: true });
  fs.writeFileSync(path.join(on, 'data', 'preferences.json'), JSON.stringify({ debug: true }));
  [T_SPIRIT + 'script.js', CLASSIFIER_STANDIN].concat(GENERALS).forEach(function (g) { fs.mkdirSync(path.dirname(path.join(run, g)), { recursive: true }); });
  fs.writeFileSync(path.join(run, T_SPIRIT, 'script.js'), '\'use strict\';\n// the module the general stand-ins stand beside\n');
  fs.writeFileSync(path.join(run, CLASSIFIER_STANDIN), FAKE_CLASSIFIER);
  GENERALS.forEach(function (g) { fs.writeFileSync(path.join(run, g), MICRO_GENERAL); });
  return { root: root, run: run };
}
// A verb is called by the app's id (goal/G49.19): spirit.app.testicle.<verb>, never testicle.<verb>.
async function call(base, verb, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
}
async function boot(run) {
  const port = await freePort();
  const child = LABH.startNodeOn(run, port);
  const base = 'http://127.0.0.1:' + port;
  const up = await until(function () { return call(base, 'spirit.branch').then(function (r) { return r.status === 200; }); }, 60000);
  return { child: child, base: base, up: !!up };
}
function stop(c) { return new Promise(function (r) { if (!c || c.exitCode !== null) return r(); c.once('exit', function () { r(); }); c.kill(); setTimeout(r, 6000); }); }

// THE SUITES THAT CONCERN A FILE (goal/G47.1, the server cycle): its own test/<name>.js, and the general tests whose run
// with no file argument includes it, as the scratch tree's own testModule.js lists them, run as its own process.
function concerning(run, name) {
  const lines = require('child_process').execFileSync(process.execPath, [path.join(run, 'spirit', 'testicle', 'testModule', 'script.js')], { cwd: run, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean);
  const own = path.posix.join(path.posix.dirname(name), 'test', path.posix.basename(name));
  const out = [];
  if (fs.existsSync(path.join(run, own))) out.push(own);
  lines.forEach(function (l) { const p = l.split(' '); if (p[1] === name && out.indexOf(p[0]) === -1) out.push(p[0]); });
  return out.sort();
}

// THE PAGE'S HANDS: everything judged is what shows in #zzBox; a hidden layer never counts. The monitor row reads its mode, then
// the suites waiting when there are any (goal/G47.6: ⏳ and the count right after the mode), then the busy icon.
const HANDS = '(function () {' +
  'function box() { return document.getElementById("zzBox"); }' +
  'function seen(e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; }' +
  'function all(sel, from) { var b = from || box(); return b ? Array.prototype.slice.call(b.querySelectorAll(sel)).filter(seen) : []; }' +
  // The workBench's strips and panes (spirit/element/workBench/script.js): a strip's tools are its buttons, data-side its side and
  // data-tool its name, the glyph drawn in each; its panes are ids ending pane-left, center and pane-right.
  'window.__t = {' +
  '  icons: function (side) { return all("button[data-side=\\"" + side + "\\"][data-tool]").map(function (i) { return String(i.textContent || "").trim() || String(i.getAttribute("title") || ""); }); },' +
  '  left: function () { var b = box(); return b ? b.querySelector("[id$=\\"pane-left\\"]") : null; },' +
  '  rows: function () { var l = window.__t.left(); return l ? all("tr[data-key]", l).map(function (t) { return t.getAttribute("data-key"); }) : []; },' +
  // What a row shows, as read: a part hidden by the tree's look (its path) is not in it.
  '  rowText: function (k) { var l = window.__t.left(); var r = l ? all("tr[data-key]", l).filter(function (t) { return t.getAttribute("data-key") === k; })[0] : null; return r ? String(r.innerText || "") : null; },' +
  '  inLeft: function (sel) { var l = window.__t.left(); return l ? all(sel, l).length : 0; },' +
  // Whether the leftmost pane is there and shown.
  '  leftSays: function () { var l = window.__t.left(); return l ? { shown: seen(l) } : {}; },' +
  '  type: function (w) { var l = window.__t.left(); var i = l ? all("input[id$=text]", l)[0] : null; if (!i) return false; i.value = w; i.dispatchEvent(new Event("input", { bubbles: true })); return true; },' +
  // goal/G47.1, the UI cycle: the centre's tabs (spirit/element/tabContainer/script.js: button.tab-button[data-tab], aria-selected,
  // a close [data-tab-close]), the shown tab's content, and the rows a list draws there.
  '  center: function () { var b = box(); return b ? b.querySelector("[id$=\\"center\\"]") : null; },' +
  '  tabs: function () { var c = window.__t.center(); return c ? all("button[data-tab]", c).map(function (t) { return { name: t.getAttribute("data-tab"), label: String((t.firstChild && t.firstChild.textContent) || t.textContent || "").replace("✕", "").trim(), selected: t.getAttribute("aria-selected") === "true", closable: !!t.querySelector("[data-tab-close]") }; }) : []; },' +
  '  shown: function () { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; if (!t) return null; var kids = Array.prototype.slice.call(t.querySelectorAll("*")).filter(seen); return { text: String(t.innerText || "").trim(), first: String(t.innerText || "").trim().split("\\n")[0].trim(), rows: all("tr[data-key]", t).map(function (r) { return { key: r.getAttribute("data-key"), text: String(r.innerText || "") }; }) }; },' +
  '  click: function (k) { var l = window.__t.left(); var r = l ? all("tr[data-key]", l).filter(function (t) { return t.getAttribute("data-key") === k; })[0] : null; if (!r) return false; r.click(); return true; },' +
  '  closeTab: function (n) { var c = window.__t.center(); var x = c ? all("[data-tab-close]", c).filter(function (e) { return e.getAttribute("data-tab-close") === n; })[0] : null; if (!x) return false; x.click(); return true; },' +
  '  inCenter: function (sel) { var c = window.__t.center(); return c ? all(sel, c).length : 0; },' +
  // A row of the testicle search in the centre, pressed by its key; the [data-key] elements of the shown tab, in order.
  '  pressCenter: function (k) { var c = window.__t.center(); var r = c ? all("tr[data-key]", c).filter(function (t) { return t.getAttribute("data-key") === k; })[0] : null; if (!r) return false; r.click(); return true; },' +
  '  shownKeys: function () { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; return t ? all("[data-key]", t).map(function (e) { return e.getAttribute("data-key"); }) : []; },' +
  // A filter of the shown tab turned on: its button pressed when it is not bold (spirit/element/search/script.js draws a choice on bold).
  '  filterOn: function (v) { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; var b = t ? all("button[data-filter][data-value]", t).filter(function (x) { return x.getAttribute("data-value") === v; })[0] : null; if (!b) return false; if (Number(getComputedStyle(b).fontWeight) < 600) b.click(); return true; },' +
  // Words typed into the shown tab's own search field.
  '  typeCenter: function (w) { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; var i = t ? all("input[id$=text]", t)[0] : null; if (!i) return false; i.value = w; i.dispatchEvent(new Event("input", { bubbles: true })); return true; },' +
  '  selectTab: function (n) { var c = window.__t.center(); var b = c ? all("button[data-tab]", c).filter(function (e) { return e.getAttribute("data-tab") === n; })[0] : null; if (!b) return false; b.click(); return true; },' +
  // The 🏃‍♂️ of a suite row in the shown tab: whether the row's first cell holds it, a press on it, and whether it is busy.
  '  runCell: function (k) { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; var r = t ? all("tr[data-key]", t).filter(function (x) { return x.getAttribute("data-key") === k; })[0] : null; var td = r ? r.querySelector("td") : null; var b = td ? td.querySelector("button") : null; return r ? { first: td ? String(td.innerText || "").trim() : null, button: !!b, glyph: b ? String(b.innerText || "").trim() : null, disabled: b ? !!b.disabled : null } : null; },' +
  '  runPress: function (k) { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; var r = t ? all("tr[data-key]", t).filter(function (x) { return x.getAttribute("data-key") === k; })[0] : null; var b = r && r.querySelector("td") ? r.querySelector("td").querySelector("button") : null; if (!b) return false; b.click(); return true; },' +
  // goal/G47.1, the missing own test: the first shown element under the shown tab's title line, its text and whether it is
  // red (its colour's red well above its green and blue).
  '  underTitle: function () { var c = window.__t.center(); var t = c ? all(".tab-content", c)[0] : null; if (!t) return null; var first = String(t.innerText || "").trim().split("\\n")[0].trim(); var els = Array.prototype.slice.call(t.querySelectorAll("*")).filter(seen); var head = els.filter(function (e) { return String(e.innerText || "").trim() === first; }).pop(); if (!head) return null; var after = els.filter(function (e) { return !head.contains(e) && !e.contains(head) && (head.compareDocumentPosition(e) & 4) && String(e.innerText || "").trim(); })[0]; if (!after) return { text: "", red: false }; while (after.firstElementChild && seen(after.firstElementChild) && String(after.firstElementChild.innerText || "").trim() === String(after.innerText || "").trim()) after = after.firstElementChild; var m = String(getComputedStyle(after).color).match(/\\d+/g) || [0, 0, 0]; return { text: String(after.innerText || "").trim(), red: +m[0] > +m[1] + 60 && +m[0] > +m[2] + 60 }; },' +
  // goal/G47.1, the monitor row: the shown element of #zzBox whose text starts with a busy icon, the widest such that does
  // not hold the workBench's left pane; its icon, text, height and top, the left pane's top, and its message element: the
  // deepest element holding the message, with its overflow, wrap and ellipsis.
  '  monitor: function () { var b = box(); var l = window.__t.left(); if (!b) return null; var re = /^(?:(🤖|🖖)\\s*)?(?:⏳\\s*\\d+\\s*)?(🛌|🚶‍➡️)/; var cands = all("*").filter(function (e) { return re.test(String(e.innerText || "").trim()) && !(l && e.contains(l)); }); if (!cands.length) return null; var row = cands.sort(function (a, c) { return String(c.innerText).length - String(a.innerText).length; })[0]; var text = String(row.innerText || "").trim(); var hit = text.match(re); var mode = hit[1] || null; var icon = hit[2]; var msg = text.slice(hit[0].length).trim(); var me = row; Array.prototype.slice.call(row.querySelectorAll("*")).forEach(function (e) { if (msg && String(e.textContent || "").trim() === msg) me = e; }); var cs = getComputedStyle(me); var r = row.getBoundingClientRect(); return { mode: mode, icon: icon, message: msg, height: r.height, bottom: r.bottom, benchTop: l ? l.getBoundingClientRect().top : null, nowrap: cs.whiteSpace === "nowrap" || cs.whiteSpace === "pre", ellipsis: cs.textOverflow === "ellipsis", hidden: cs.overflow === "hidden" || cs.overflowX === "hidden", overflows: me.scrollWidth > me.clientWidth }; },' +
  // Every icon the monitor row shows, in order, from the moment this is called.
  '  recordIcons: function () { window.__icons = []; var last = null; var note = function () { var m = window.__t.monitor(); var i = m ? m.icon : null; if (i && i !== last) { window.__icons.push(i); last = i; } }; note(); new MutationObserver(note).observe(box(), { subtree: true, childList: true, characterData: true }); return true; },' +
  '  icons_seen: function () { return window.__icons || []; },' +
  // THE STATUS BAR'S TWO ROWS (goal/G47.4, the box, ### status bar: row 1 "<suites owed>: <suite file name>", row 2 "<tests
  // reported>: <script file name>", while classifying row 2 "<n> of <total>" and the script; it replaced the last-change line
  // and the doing text, spirit/element/statusBox/script.js): each row of the monitor as read, with how it holds its text,
  // and the monitor row's height. Every distinct pair of rows is recorded from the moment recordBar is called.
  '  bar: function () { var m = window.__t.monitor(); var b = box(); var rs = b ? Array.prototype.slice.call(b.querySelectorAll(".testicle-row")).filter(seen) : []; return { height: m ? m.height : null, rows: rs.map(function (r) { var cs = getComputedStyle(r); return { text: String(r.innerText || "").trim(), nowrap: cs.whiteSpace === "nowrap" || cs.whiteSpace === "pre", ellipsis: cs.textOverflow === "ellipsis", hidden: cs.overflow === "hidden" || cs.overflowX === "hidden", overflows: r.scrollWidth > r.clientWidth }; }) }; },' +
  '  recordBar: function () { window.__bars = []; window.__barLast = null; var note = function () { var x = window.__t.bar(); var k = JSON.stringify(x.rows.map(function (r) { return r.text; })); if (k !== window.__barLast) { window.__bars.push(x); window.__barLast = k; } }; note(); if (!window.__barObserved) { window.__barObserved = true; new MutationObserver(note).observe(box(), { subtree: true, childList: true, characterData: true }); } return true; },' +
  '  bars_seen: function () { return window.__bars || []; },' +
  '  centerText: function () { var b = box(); var c = b ? b.querySelector("[id$=\\"center\\"]") : null; return c ? String(c.innerText || "").trim() : null; },' +
  '}; return "hands"; }())';

// What the tests share, made by the tests in order: the scratch tree, its node, the Chrome page and what each step read.
let own = null, id = {}, src = '', s = null, N = null, c = null, made = '', bare = [], rows = [], files = [], want1 = [], d1 = { rows: [] }, t1 = {}, two = [], etaBefore = null, clicked = false, goneShown = null, before = 0;
const live = [];
const T = function (expr) { return c.evaluate('window.__t.' + expr); };
const waitFor = function (expr, ms) { return until(function () { return c.evaluate('(function () { with (window.__t) { return !!(' + expr + '); } }())'); }, ms || 10000); };
const named = function (rows, suite) { return rows.some(function (r) { return r.key === suite || r.key === SHOWN[0] + '|' + suite || String(r.text).indexOf(suite) !== -1; }); };
const F1 = SHOWN[0];
const F2 = SHOWN[1];
const F3 = Z + 'eta.js';
const F4 = Z + 'gone.js';
const etaOwn = Z + 'test/eta.js';
// Whether the face is mounted on its page.
const face = function () { return !!(N && N.up && c && !c.error && c.evaluate && made === 'made'); };

test.after(async function () {
  try { if (c && c.kid) c.kid.kill(); } catch (e) { /* gone */ }
  for (const k of live) await stop(k);
  try { if (s) LABH.freeTree(s); } catch (e) { /* scratch */ }
});

// ITS MANIFEST, THE NEW APP SHAPE (goal/G49.36, box v11: testicle turns intrinsic, "installed, not removable, off by default"): its
// manifest.json, flat, its face element/script.js and its server server/script.js beside it, as every app of the new shape.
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
// goal/G47.1, the server cycle: "The server mounts beside the face"; in the new shape its server/script.js.
test.run('it has a server beside the face, its server/script.js', 0.2, function () {
  return fs.existsSync(path.join(APP, 'server', 'script.js')) || false;
}, test.limit.quick);
// WHAT ITS FOLDERS HOLD IS THE APP RULES' TO JUDGE, FOR EVERY APP ALIKE, NOT A LIST BY HAND HERE (goal/G47.1, Andy: "how much of
// this shit belongs in app-child-general or app-child-node or app-child-browser!?!?!?!?!", "CLEAN THAT SHIT UP!!!!!!!!!!!!!"):
// the hand lists of its folder and of its element/ folder went; spirit/testicle/test/app/any/folderRules/script.js judges an app's folder.
// Its parts (box v134: "every part of testicle's face an element of its own ... with its own test") stand in spirit/element since
// goal/G49.36, judged below and by their own tests there.
const PART_NAMES = ['testicleSetting', 'statusBox'];
// The box: "spirit/app/test/ stays the app branch's test folder".
test.run('spirit/app/test/ stays the app branch\'s test folder and is no app', 0.2, function () {
  return (fs.existsSync(path.join(RUN, 'spirit', 'app', 'test')) && !fs.existsSync(path.join(RUN, 'spirit', 'app', 'test', 'test.json'))) || false;
}, test.limit.quick);

// the box: "calls no verbs in this round", "the existing file list ...: no new list"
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
// goal/G47.1, the UI cycle: the face asks testicle.script.get on a click, through spirit; never by itself.
test.run('it asks the node only through spirit: no peerPost, no fetch', 0.2, function () {
  return (src !== '' && !/\.peerPost\(|\bfetch\(|XMLHttpRequest/.test(src)) || false;
}, test.limit.quick);
// goal/G47.1, the box: "testicle turns flat on."
// The script search is a search over testicle's script table (spirit/element/search/script/script.js, its test), so the face draws the script search and no more.
test.run('it draws the script search in its left pane, by create', 0.2, function () {
  return (/ANSWER\['spirit\/element\/search\/script\/script\.js'\]\.create\(/).test(src) || false;
}, test.limit.quick);

test.run('a scratch node comes up for this suite', 0.2, async function () {
  s = scratch();
  N = await boot(s.run); live.push(N.child);
  return N.up || false;
}, test.limit.long, { why: 'it starts a scratch node' });
// Chrome, opened on the node's face page: its failures are this test's.
test.run('the node\'s face page opens in Chrome and has its spirit', 0.2, async function () {
  if (!N || !N.up) return false;
  const where = findChrome();
  if (!where) return false;
  c = await chromePage(where);
  if (c.error) return false;
  await c.send('Page.navigate', { url: N.base + '/' });
  return !!(await until(function () { return c.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
}, test.limit.long, { why: 'it opens the face page in Chrome' });

// its place: spirit.app.testicle.element, the face of the app, with a create
test.run('it loads through spirit.requireScript and mounts with create(container), answering { destroy }', 0.2, async function () {
  if (!N || !N.up) return false;
  if (!c || c.error || !c.evaluate) return false;
  await c.evaluate(HANDS);
  made = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/app/testicle/element/script.js"); }).then(function () {' +
    ' var E = (((window.spirit || {}).app || {}).testicle || {}).element; if (!E || typeof E.create !== "function") return null;' +
    ' var b = document.createElement("div"); b.id = "zzBox"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:1200px;height:800px;display:flex;"; document.body.appendChild(b);' +
    ' window.__made = E.create(b, {}); return window.__made && typeof window.__made.destroy === "function" ? "made" : null; }, function () { return null; })');
  return made === 'made' || false;
}, test.limit.slow, { why: 'it loads the face in the page and mounts it' });

// Box v134: each part loads its own and stands as an element of its own, so any app can mount it.
test.run('once the face is mounted, each part stands at spirit.element.<name> with a create', 0.4, async function () {
  if (!face()) return false;
  const got = await c.evaluate('(function () { var n = ' + JSON.stringify(PART_NAMES) + '; var at = (((window.spirit || {}).element) || {}); return n.filter(function (k) { return !(at[k] && typeof at[k].create === "function"); }); }())');
  return (Array.isArray(got) && !got.length) || false;
}, test.limit.quick);

// the box: "a workBench with one 📁 icon"
test.run('the workBench\'s left strip is drawn', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('icons("left") && icons("left").length > 0')) || false;
}, test.limit.slow, { why: 'it waits for the left strip to be drawn' });
// goal/G47.1, box v79, 2: "a new left-strip-icon in the UI: ⚙", "the second icon below the existing one".
test.run('its left strip holds two icons, 📁 then ⚙', 0.2, async function () {
  if (!face()) return false;
  const left = await T('icons("left")');
  return (Array.isArray(left) && left.length === 2 && /📁/.test(left[0]) && /⚙/.test(left[1])) || false;
}, test.limit.quick);
test.run('its right strip holds none', 0.2, async function () {
  if (!face()) return false;
  const right = await T('icons("right")');
  return (!right || right.length === 0) || false;
}, test.limit.quick);

// the box: "it shows a file pane in the leftmost workBench pane, and nothing else"
test.run('the leftmost pane shows the file list, its search field there', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('inLeft("input[id$=text]") > 0', 15000)) || false;
}, test.limit.slow, { why: 'it waits for the file list to be drawn' });
// goal/G47.1, the cycle "the testicle search", the box: "The UI gets its first non-closable tab in the workbench centre pane:
// the testicle search", "the tab is the tabContainer's, closable false, first in the centre, before any script's tab; the
// script tabs stay closable".
test.run('at the start the centre holds two tabs, the testicle search and Cognitive, and neither is closable', 0.2, async function () {
  if (!face()) return false;
  await waitFor('tabs().length > 1', 10000);
  const tabs0 = (await T('tabs()')) || [];
  return (tabs0.length === 2 && tabs0[0].closable === false && tabs0[1].closable === false && tabs0[1].name === 'cognitive' && /Cognitive/.test(tabs0[1].label)) || false;
}, test.limit.slow, { why: 'it waits for the first tab to be drawn' });
test.run('its tab shows the testicle search, spirit/element/search/testicle/script.js, which the face loads', 0.2, async function () {
  if (!face()) return false;
  const loaded = /['"]spirit\/element\/search\/testicle\/script\.js['"]/.test(code(FACE));
  const there = await c.evaluate('!!((((window.spirit || {}).element || {}).search || {}).testicle)');
  return (loaded && there && !!(await waitFor('shown() !== null && inCenter("input[id$=text]") > 0', 10000))) || false;
}, test.limit.slow, { why: 'it waits for the search to be drawn in its tab' });

// goal/G47.1, the box: "With flat on: no folder rows, never the indented tree; with an empty field every file the app
// accepts is listed, each with its path; typing narrows it."
test.run('with the field empty the list draws rows', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('rows().length > 0', 15000)) || false;
}, test.limit.slow, { why: 'it waits for the list to draw rows' });
// A folder's key has no extension; every production script's has .js.
test.run('with the field empty no folder row shows', 0.2, async function () {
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
  if (!face()) return false;
  const one = bare.filter(function (k) { return k.split('/').length >= 3; })[0] || '';
  const said = one ? await T('rowText(' + JSON.stringify(one) + ')') : null;
  return (!!one && typeof said === 'string' && said.indexOf(one.slice(0, one.lastIndexOf('/') + 1)) !== -1) || false;
}, test.limit.quick);

// the box: "its file viewer showing production *.js files only"
test.run('a planted production script is found by its word', 0.2, async function () {
  if (!face()) return false;
  await T('type("zzTesticle")');
  return !!(await waitFor('rows().indexOf("' + SHOWN[0] + '") !== -1', 15000)) || false;
}, test.limit.slow, { why: 'it types a word and waits for the rows' });
test.run('every planted production *.js file shows', 0.2, async function () {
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
// goal/G47.1, the UI cycle. The box: "When a user clicks on a production file in the left pane of the production file
// list", "A new tab is opened and activated in the center pane's tabContainer: the file detail", "The tab header shows
// the production file name without path", "The detail shows as title row the full file name, and below it a standard
// testicle.suite.search", "All tabs are closable", "The tab opens first, with its title line; then file.get runs, and
// below the title line it shows either the error file.get gives (\"not a production script\", \"no such file\") or
// the suite search for that file", "The UI must listen to changes on all tables it interacts with, and the server, of
// course, publishes changes", "the suite search is spirit/app/testicle/element/search/suite.js and its folder".
// the box: "A new tab is opened and activated in the center pane's tabContainer: the file detail"
test.run('shown.js is concerned by its own test and by general tests', 0.2, function () {
  if (!N || !N.up) return false;
  // And the classifier's row, which every production script has in its detail (Andy: "I LIKE SEING THAT TEST FUCKING LISTED
  // IN THE SCRIPT TAG AND SEEING IT GREEN"); testModule.js does not list it, testicle does.
  // In debug mode testicle knows only the pairs inside its scope (the engine: "only the pairs inside its scope"), so the general
  // tests outside spirit/app/testicle/ that testModule lists for the file are not testicle's here; nor are the tree's own three under
  // spirit/app/testicle/test/, paired with no script in debug mode since goal/G49.41 (cw's ab2cbd8a0), the stand-ins judging in
  // their place; and the classifier's row is its stand-in's.
  want1 = concerning(s.run, F1).filter(function (t) { return t.indexOf(DEBUG_SCOPE) === 0 && t.indexOf(DEBUG_SCOPE + 'test/') !== 0; }).concat([CLASSIFIER_STANDIN]).sort();
  return (want1.indexOf(Z + 'test/shown.js') !== -1 && want1.length > 1) || false;
}, test.limit.quick);
test.run('a production file in the left pane is clicked', 0.2, async function () {
  if (!face()) return false;
  return !!(await T('click(' + JSON.stringify(F1) + ')')) || false;
}, test.limit.quick);
test.run('a click on a production file opens one tab in the centre, after the testicle search\'s', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('tabs().length === 3 && tabs()[0].closable === false && tabs()[1].closable === false', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the second tab to open' });
test.run('the new tab is the active one', 0.2, async function () {
  if (!face()) return false;
  t1 = ((await T('tabs()')) || [])[2] || {};
  return t1.selected === true || false;
}, test.limit.quick);
test.run('its header shows the file name without its path', 0.2, function () {
  return /^(📜\s*)?shown\.js$/.test(t1.label) || false;
}, test.limit.quick);
test.run('its tab is closable', 0.2, async function () {
  if (!face()) return false;
  return t1.closable === true || false;
}, test.limit.quick);
// the box: "as title row the full file name, and below it a standard testicle.suite.search"
test.run('the detail\'s title row is the full file name', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F1), 10000)) || false;
}, test.limit.slow, { why: 'it waits for the detail title to be drawn' });
test.run('below the title the suite search draws rows', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().rows.length >= ' + want1.length, 15000)) || false;
}, test.limit.slow, { why: 'it waits for the suite rows to be drawn' });
test.run('below the title it lists every suite that concerns the file', 0.2, async function () {
  if (!face()) return false;
  d1 = (await T('shown()')) || { rows: [] };
  const lacking = want1.filter(function (w) { return !named(d1.rows, w); });
  return !lacking.length || false;
}, test.limit.quick);
test.run('it lists no other suite, and each suite only once', 0.2, function () {
  return d1.rows.length === want1.length || false;
}, test.limit.quick);
// shown.js was never changed: its rows exist only if the click's script.get made them. Asked by suite.search, which makes none.
test.run('the click made the script\'s rows, so script.get ran for it', 0.2, async function () {
  if (!N || !N.up) return false;
  const rowsMade = await call(N.base, 'spirit.app.testicle.suite.search', { script: F1, text: '' });
  return (rowsMade.status === 200 && rowsMade.body && Array.isArray(rowsMade.body.items) && rowsMade.body.items.length === want1.length) || false;
}, test.limit.quick);
test.run('the suite search is spirit/element/search/suite/script.js, which the face loads', 0.2, function () {
  const srcNow = code(FACE);
  return (/['"]spirit\/element\/search\/suite\/script\.js['"]/.test(srcNow) && fs.existsSync(path.join(RUN, 'spirit', 'element', 'search', 'suite', 'script.js'))) || false;
}, test.limit.quick);

// the box: a second click
test.run('a second click on the same file opens no second tab: its tab is made active', 0.2, async function () {
  if (!face()) return false;
  return (await T('click(' + JSON.stringify(F1) + ')') && !!(await waitFor('tabs().length === 3 && tabs()[2].selected', 3000))) || false;
}, test.limit.slow, { why: 'it clicks the file and waits for its tab' });
test.run('a click on another file opens a second tab', 0.2, async function () {
  if (!face()) return false;
  return (await T('click(' + JSON.stringify(F2) + ')') && !!(await waitFor('tabs().length === 4', 10000))) || false;
}, test.limit.slow, { why: 'it clicks another file and waits for its tab' });
test.run('the newest tab is the active one, and only it', 0.2, async function () {
  if (!face()) return false;
  two = ((await T('tabs()')) || []).slice(2);
  return (two.length === 2 && two.filter(function (t) { return t.selected; }).length === 1 && /^(📜\s*)?alsoShown\.js$/.test((two.filter(function (t) { return t.selected; })[0] || {}).label)) || false;
}, test.limit.quick);
test.run('every script tab is closable', 0.2, function () {
  return (two.length === 2 && two.every(function (t) { return t.closable; })) || false;
}, test.limit.quick);
test.run('the testicle search\'s tab stays first, and not closable', 0.2, async function () {
  if (!face()) return false;
  const first = ((await T('tabs()')) || [])[0] || {};
  return first.closable === false || false;
}, test.limit.quick);
// THE COGNITIVE TAB (goal/G49.65, box v23: "One FIXED testicle tab, always there like the search tab: a row per judged script read from the cognitive suite's rows (a search, not 370 file reads): gaps worst first, the hash, current or to be re-judged. It reads test/script.json with spirit.fs.load"): planted here, one script judged with two gaps under a hash that is no hash of its texts, and the two rows the cognitive suite filed for it.
const COG_SUITE = 'spirit/testicle/test/any/cognitiveRules/script.js';
const COG_HASH = 'ab12cd34' + '0'.repeat(56);
test.run('the Cognitive tab shows a judged script by its name, its gaps worst severity first, its hash and that it is to be re-judged', 0.2, async function () {
  if (!face()) return false;
  const dir = path.join(s.run, path.dirname(F1), 'test');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'script.json'), JSON.stringify({ documentationJudged: { hash: COG_HASH, gaps: [{ sentence: 'cogtab gap low', severity: 0.1 }, { sentence: 'cogtab gap high', severity: 0.9 }] } }));
  await call(N.base, 'spirit.app.testicle.testicle.result', { script: F1, suite: COG_SUITE, test: 'cognitive: cogtab gap low', verified: false, severity: 0.1 });
  await call(N.base, 'spirit.app.testicle.testicle.result', { script: F1, suite: COG_SUITE, test: 'cognitive: cogtab gap high', verified: false, severity: 0.9 });
  const was = (((await T('tabs()')) || []).filter(function (t) { return t.selected; })[0] || {}).name;
  if (!(await T('selectTab("cognitive")'))) return false;
  const shownText = async function () { const x = await T('shown()'); return String((x && x.text) || ''); };
  const got = await until(async function () { const t = await shownText(); return t.indexOf('cogtab gap high') !== -1 && t.indexOf('cogtab gap low') !== -1; }, 15000);
  const t = await shownText();
  if (was) await T('selectTab(' + JSON.stringify(was) + ')');
  return (!!got && t.indexOf('cogtab gap high') < t.indexOf('cogtab gap low') && t.indexOf('shown.js') !== -1 && t.indexOf(COG_HASH.slice(0, 8)) !== -1 && /to be re-judged/.test(t)) || false;
}, test.limit.slow, { why: 'it plants a judged script, files its rows and waits for the tab to draw them' });
test.run('the Cognitive tab is the second tab and stays first-class: a script tab opened later does not take its place, and it cannot be closed', 0.2, async function () {
  if (!face()) return false;
  const tabs = (await T('tabs()')) || [];
  return (tabs.length > 2 && tabs[1].name === 'cognitive' && tabs[1].closable === false && tabs.slice(2).every(function (t) { return t.name !== 'cognitive'; })) || false;
}, test.limit.quick);
test.run('the active tab shows its own file\'s detail', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F2), 10000)) || false;
}, test.limit.slow, { why: 'it waits for the detail to be drawn' });

// goal/G47.1, the box: "A script tab shows, right under its title line, the name of the script's own test in red when that
// test is missing on disc: the folder test/ beside the script, the same file name (for spirit/app/x/x.js,
// spirit/app/x/test/x.js) ... When the own test is there, nothing shows in that place. It follows the disc: once the test
// file is written, the red name goes by itself" (Andy: "the script tabs, right under the title line, must show A RED test
// file name, if the scripts "personal" test is missing."). alsoShown.js has no own test; shown.js has; eta.js gets one.
const alsoOwn = Z + 'inner/test/alsoShown.js';
test.run('a script with no own test shows that test\'s name in red, right under its title line', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F2) + ' && underTitle() && underTitle().text === ' + JSON.stringify(alsoOwn) + ' && underTitle().red', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the red name to be drawn' });
test.run('a script with its own test shows no red name under its title line', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('click(' + JSON.stringify(F1) + ')')) || !(await waitFor('shown() && shown().first === ' + JSON.stringify(F1) + ' && shown().rows.length > 0', 10000))) return false;
  await sleep(500);
  const u = await T('underTitle()');
  return (!!u && !u.red) || false;
}, test.limit.slow, { why: 'it clicks a file, waits for its rows and 500 ms' });

// the box: "The UI must listen to changes on all tables it interacts with"
test.run('eta.js\'s detail lists its suites', 0.2, async function () {
  if (!face()) return false;
  return (await T('click(' + JSON.stringify(F3) + ')') && !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F3) + ' && shown().rows.length > 0', 15000))) || false;
}, test.limit.slow, { why: 'it clicks eta.js and waits for its rows' });
test.run('before its own test is written, eta.js does not list it', 0.2, async function () {
  if (!face()) return false;
  etaBefore = await T('shown()');
  return (!!etaBefore && etaBefore.first === F3 && !named(etaBefore.rows, etaOwn)) || false;
}, test.limit.quick);
test.run('before its own test is written, eta.js shows that test\'s name in red', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('underTitle() && underTitle().text === ' + JSON.stringify(etaOwn) + ' && underTitle().red', 5000)) || false;
}, test.limit.slow, { why: 'it waits for the red name to be drawn' });
// WHERE A NEW SUITE ROW STOPS (cw's trace, goal/G49.41: the server writes and publishes eta's new suite row 0.3 s after the file
// lands): the page's testicle client holds it within 5 s. Green here and red below means the list misses a key it did not hold
// before; red here means the client drops it.
test.run("a suite written for the file reaches testicle's client on the page, its row kept under script|suite", 0.2, async function () {
  if (!face()) return false;
  fs.writeFileSync(path.join(s.run, etaOwn), '\'use strict\';\n// the new test of eta\n');
  const probe = '(function () { var D = window.spirit && window.spirit.client; var V = D && D.viewAt ? D.viewAt("spirit.app.testicle") : null; var b = V && V.branch ? (V.branch("suite") || {}) : {}; var r = b[' + JSON.stringify(F3 + '|' + etaOwn) + ']; return !!r && !r.deleted; }())';
  return !!(await until(function () { return c.evaluate(probe); }, 5000)) || false;
}, test.limit.slow, { why: 'it writes a suite and waits for the client row' });
test.run('a suite written for the file shows in its open detail, with no click: the detail listens, the server publishes', 0.2, async function () {
  if (!face()) return false;
  fs.mkdirSync(path.join(s.run, Z, 'test'), { recursive: true });
  fs.writeFileSync(path.join(s.run, etaOwn), '\'use strict\';\n// the new test of eta\n');
  // The list's row keys are the client's, script|suite (cw's find, goal/G49.41): the row is found by that key, as below.
  return !!(await until(function () { return T('shown()').then(function (d) { return !!d && d.rows.some(liveEta); }); }, 10000)) || false;
}, test.limit.slow, { why: 'it writes a suite and waits for the detail' });
test.run('once its own test is written, the red name goes by itself', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F3) + ' && underTitle() && !underTitle().red && underTitle().text !== ' + JSON.stringify(etaOwn), 10000)) || false;
}, test.limit.slow, { why: 'it waits for the red name to go' });
// goal/G47.1, the box: "Every element of testicle's face updates itself in response to the server stream: what the server
// streams, a row or busy, shows in every element drawing it, never asked again and never waiting for a reload" (Andy: "ADD to
// THIS cycle, EVERY element updates itself in response to the server stream."). eta's own test removed: the server marks its
// suite row deleted and streams it; the open detail drops it with no click.
// eta's own test as a live row of the open detail: named, and not marked deleted.
function liveEta(r) { return (r.key === etaOwn || r.key === F3 + '|' + etaOwn || String(r.text).indexOf(etaOwn) !== -1) && !/deleted/i.test(String(r.text)); }
test.run('a suite removed from disc shows so in the open detail by itself: the deleted row streamed is drawn', 0.2, async function () {
  if (!face()) return false;
  // NEVER A FALSE GREEN (cw's find on goal/G49.41): a row never drawn live cannot be seen dropped, so the row must have been there.
  const before = await T('shown()');
  if (!before || !before.rows.some(liveEta)) return false;
  fs.rmSync(path.join(s.run, etaOwn), { force: true });
  return !!(await until(function () { return T('shown()').then(function (d) { return !!d && d.first === F3 && d.rows.length > 0 && !d.rows.some(liveEta); }); }, 10000)) || false;
}, test.limit.slow, { why: 'it removes a suite and waits for the detail' });
test.run('eta\'s own test, written again, is listed again', 0.2, async function () {
  if (!face()) return false;
  fs.writeFileSync(path.join(s.run, etaOwn), '\'use strict\';\n// the test of eta, again\n');
  // A live row, never the deleted one it still holds (cw's find on goal/G49.41: it passed on the deleted row).
  return !!(await until(function () { return T('shown()').then(function (d) { return !!d && d.rows.some(liveEta); }); }, 10000)) || false;
}, test.limit.slow, { why: 'it writes the suite again and waits for the row' });

// the box: "The tab opens first ... or the error script.get gives"
test.run('gone.js is listed in the left pane', 0.2, async function () {
  if (!face()) return false;
  return ((await T('rows()')) || []).indexOf(F4) !== -1 || false;
}, test.limit.quick);
test.run('gone.js, once removed, is still there to click', 0.2, async function () {
  if (!face()) return false;
  fs.rmSync(path.join(s.run, F4));
  clicked = await T('click(' + JSON.stringify(F4) + ')');
  return !!clicked || false;
}, test.limit.quick);
test.run('its tab opens and is the active one, though script.get will refuse', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('tabs().some(function (t) { return /^(📜\\s*)?gone\\.js$/.test(t.label) && t.selected; })', 5000)) || false;
}, test.limit.slow, { why: 'it waits for the tab to open' });
test.run('below the title line it shows the error script.get gives: no such file', 0.2, async function () {
  if (!face()) return false;
  return !!(await waitFor('shown() && shown().first === ' + JSON.stringify(F4) + ' && /no such file/.test(shown().text)', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the error to be drawn' });
test.run('the removed script\'s tab shows no suite search', 0.2, async function () {
  if (!face()) return false;
  goneShown = await T('shown()');
  return (!!goneShown && goneShown.first === F4 && goneShown.rows.length === 0) || false;
}, test.limit.quick);

// the box: "All tabs are closable"
test.run('a tab\'s close button takes it away', 0.2, async function () {
  if (!face()) return false;
  before = ((await T('tabs()')) || []).length;
  return (await T('closeTab(' + JSON.stringify(F4) + ')') && !!(await waitFor('tabs().length === ' + (before - 1) + ' && !tabs().some(function (t) { return /^(📜\\s*)?gone\\.js$/.test(t.label); })', 3000))) || false;
}, test.limit.slow, { why: 'it closes a tab and waits for it to go' });

// goal/G47.1, the cycle "the test table streamed, and the page showing the current tests", the box: "The testicle server
// streams every update, to every table: on a flip, the replaced row turning current false is published too, beside the new
// current row", "The UI then sorts out the current tests from the old ones: the page keeps test rows by their full key,
// script|suite|test|flipped". What the page keeps is read from its own store, spirit.client, the test table's branch that
// spirit/app/testicle/client/script.js names; nothing is asked of the node for it.
const ETA_TEST = 'eta answers its question';
const pageTests = function () {
  // THE PAGE'S TEST ROWS FROM THE BRANCH THE REQUIRE HANDS BACK (goal/G49.23, cw: "spirit.requireScript('spirit/app/testicle/script.js')
  // hands back the branch, its data.rows('testicle') is key -> row"), never the store by a name; its client stands at .client since
  // goal/G49.36 (data.js became client/script.js).
  return c.evaluate('Promise.resolve(window.spirit.requireScript("spirit/app/testicle/script.js")).then(function (br) { var R = br && br.client; if (!R || typeof R.rows !== "function") return null; ' +
    'var b = R.rows("testicle") || {}; return Object.keys(b).map(function (k) { return { key: k, row: b[k] }; }); }, function () { return null; })');
};
const etaRows = function (all) { return (all || []).filter(function (e) { return e.row && e.row.script === F3 && e.row.suite === etaOwn && e.row.test === ETA_TEST; }); };
let flipSet = null, kept = null;
test.run('a test of eta.js is set passing, then failing, which is a flip', 0.2, async function () {
  if (!face()) return false;
  const one = await call(N.base, 'spirit.app.testicle.testicle.result', { script: F3, suite: etaOwn, test: ETA_TEST, verified: true, severity: 0.2 });
  await sleep(20);
  flipSet = await call(N.base, 'spirit.app.testicle.testicle.result', { script: F3, suite: etaOwn, test: ETA_TEST, verified: false, severity: 0.2 });
  return (one.status === 200 && flipSet.status === 200) || false;
}, test.limit.quick);
test.run('on a flip the replaced row reaches the page too, current false, beside the new current row', 0.2, async function () {
  if (!face()) return false;
  if (!flipSet || flipSet.status !== 200) return false;
  await until(function () { return pageTests().then(function (a) { const e = etaRows(a); return e.some(function (x) { return x.row.current === false; }) && e.some(function (x) { return x.row.current === true; }); }); }, 10000);
  kept = etaRows(await pageTests());
  const old = kept.filter(function (x) { return x.row.current === false; });
  const cur = kept.filter(function (x) { return x.row.current === true; });
  return (old.length === 1 && cur.length === 1 && old[0].row.verified === true && cur[0].row.verified === false) || false;
}, test.limit.slow, { why: 'it waits for both rows to reach the page' });
// goal/G48.4 (Andy: "FLIPPED IS KILLED NOW"): a row's key ends in its own number, id, in place of flipped (cw's 05f39a64).
test.run('the page keeps every test row by its full key, script|suite|test|id', 0.2, async function () {
  if (!face()) return false;
  const all = (await pageTests()) || [];
  if (!all.length) return false;
  const wrong = all.filter(function (e) { return !e.row || e.row.id === undefined || e.key !== e.row.script + '|' + e.row.suite + '|' + e.row.test + '|' + e.row.id; });
  return wrong.length === 0 || false;
}, test.limit.quick);
test.run('the flipped test keeps both its rows, the replaced one and the current one, each under its own key', 0.2, function () {
  if (!face()) return false;
  const keys = (kept || []).map(function (e) { return e.key; });
  return (keys.length === 2 && keys[0] !== keys[1]) || false;
}, test.limit.quick);

// goal/G47.1, the cycle "the testicle search", the box: "The testicle detail is a history of flips, and opens in a closable
// tab when a test row is clicked". eta's test was set passing, then failing: its history is two rows, the failing one newest.
let histKeys = [];
test.run('the testicle search\'s tab is shown again, and it lists eta\'s test', 0.2, async function () {
  if (!face()) return false;
  const first = ((await T('tabs()')) || [])[0] || {};
  if (!first.name || !(await T('selectTab(' + JSON.stringify(first.name) + ')'))) return false;
  const cur = (kept || []).filter(function (x) { return x.row.current === true; })[0];
  if (!cur) return false;
  return !!(await waitFor('shown() && shown().rows.some(function (r) { return r.key === ' + JSON.stringify(cur.key) + '; })', 10000)) || false;
}, test.limit.slow, { why: 'it selects the tab and waits for its rows' });
test.run('a click on a test row opens a new tab, active and closable', 0.2, async function () {
  if (!face()) return false;
  const cur = (kept || []).filter(function (x) { return x.row.current === true; })[0];
  before = ((await T('tabs()')) || []).length;
  if (!cur || !(await T('pressCenter(' + JSON.stringify(cur.key) + ')'))) return false;
  const ok = await waitFor('tabs().length === ' + (before + 1) + ' && tabs()[tabs().length - 1].selected && tabs()[tabs().length - 1].closable', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses a row and waits for its tab' });
test.run('the detail is the test\'s history of flips: both its rows, the newest first', 0.2, async function () {
  if (!face()) return false;
  const old = (kept || []).filter(function (x) { return x.row.current === false; })[0];
  const cur = (kept || []).filter(function (x) { return x.row.current === true; })[0];
  if (!old || !cur) return false;
  await waitFor('shownKeys().indexOf(' + JSON.stringify(old.key) + ') !== -1', 10000);
  histKeys = ((await T('shownKeys()')) || []).filter(function (k) { return k === old.key || k === cur.key; });
  return (histKeys.length === 2 && histKeys[0] === cur.key && histKeys[1] === old.key) || false;
}, test.limit.slow, { why: 'it waits for the history rows to be drawn' });

// goal/G47.1, the cycle "run a suite from the script tab", the box: "In the script detail's suite search, a 🏃‍♂️ run icon-button
// runs that suite, for the script that was the argument for that closable tab", "The 🏃‍♂️ column is on every row of the script
// detail tab, the first column", "The button is the busy button exactly as it is (spirit/element/busyButton/script.js) ... busy only
// for that answer, never for the suite's run", "the permanent testicle search tab shows more rows by itself as suites run".
const F5 = Z + 'iota.js';
const iotaOwn = Z + 'test/iota.js';
// goal/G47.1, the box: "testicle's face has a monitor row above the workbench. It shows first the busy status in icon form,
// 🛌 idle (sleeping), 🚶‍➡️ working, as the server streams it ... then the last change: a row added, deleted or updated in
// any of its three tables", "The row has a constant height, and the message is ellipsed, never wrapped", "busy is streamed by
// the server ... the page never asks testicle.busy". Its icons are recorded from here, so iota's run below is seen.
test.run('a monitor row stands above the workbench, a busy icon in it, the sleeper or the walker', 0.2, async function () {
  if (!face()) return false;
  const ok = await waitFor('monitor() && monitor().benchTop !== null && monitor().bottom <= monitor().benchTop + 0.5', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the monitor row to be drawn' });
// goal/G47.1, box v80, 2: "the status display has one extra icon at the beginning: 🤖 auto / 🖖 interactive, ahead of the
// 🛌/🚶‍➡️ icon, from the stream." The scratch node starts interactive, the default.
test.run('the monitor row\'s first icon is the mode, 🖖 interactive at the start, ahead of the busy icon', 0.2, async function () {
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
  if (!face()) return false;
  return (await T('recordIcons()')) === true || false;
}, test.limit.quick);

// THE FIRST START CLASSIFIES THE TREE (goal/G47.1, box v95, 5 and box v94, 1: at start every script of the scratch tree gets
// its row, and classifying comes before any run; Andy: "if the initial run takes long ... who gives a fuck!"): the press below
// waits for that, so the world waits for testicle to go idle first.
test.run('testicle has brought its tables up to date, classified its scope and is idle', 0.2, async function () {
  if (!face()) return false;
  const idle = await until(function () { return call(N.base, 'spirit.app.testicle.busy', {}).then(function (r) { return r.status === 200 && r.body === false; }); }, 55000);
  return !!idle || false;
}, test.limit.slow, { why: 'it waits for testicle to classify its scope' });
let iotaRows = [], iotaKey = '', searchBefore = 0;
// The rows the shown tab draws, by key.
const searchRows = function () { return T('shown()').then(function (d) { return ((d && d.rows) || []).map(function (r) { return r.key; }); }); };
test.run('iota.js\'s tab is opened and lists its suites', 0.2, async function () {
  if (!face()) return false;
  const had = await call(N.base, 'spirit.app.testicle.testicle.search', { script: F5, text: '' });
  // iota's own suite's tests alone: its classifier row (spirit/testicle/scriptClassify/script.js, classifyable) is there from the start
  // (goal/G47.1, box v94, 1).
  searchBefore = ((had.body && had.body.items) || []).filter(function (i) { return String(i.key).indexOf(F5 + '|' + iotaOwn + '|') === 0; }).length;
  if (!(await T('click(' + JSON.stringify(F5) + ')'))) return false;
  const ok = await waitFor('shown() && shown().first === ' + JSON.stringify(F5) + ' && shown().rows.length > 0', 15000);
  iotaRows = ok ? ((await T('shown()')) || { rows: [] }).rows : [];
  return iotaRows.length > 0 || false;
}, test.limit.slow, { why: 'it asks the node and waits for the suite rows' });
test.run('every suite row of the script detail has a run button in its first column', 0.2, async function () {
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
// Its title names the button by its words: the glyph holds a zero-width joiner, which the reporter's title rule refuses as an
// invisible character, so the test never ran (goal/G49.23; spirit/testicle/testReport/script.js, titleProblem).
test.run('a press on iota\'s own suite\'s run button is answered at once: the button is no longer busy while the suite still runs', 0.2, async function () {
  if (!face()) return false;
  const row = iotaRows.filter(function (r) { return r.key === iotaOwn || r.key === F5 + '|' + iotaOwn || String(r.text).indexOf('iota.js') !== -1 && String(r.text).indexOf('sibling') === -1; })[0];
  iotaKey = row ? row.key : '';
  if (!iotaKey || !(await T('runPress(' + JSON.stringify(iotaKey) + ')'))) return false;
  const back = await until(function () { return T('runCell(' + JSON.stringify(iotaKey) + ')').then(function (x) { return !!x && x.disabled === false; }); }, 2500);
  return !!back || false;
}, test.limit.slow, { why: 'it presses run and waits for the button' });
// the box: busy "stays the one answer it is today (a write, a wait, files pending, a script.get, a suite running)": iota's
// own suite waits three seconds before its first test reports, so in that time only the suite running makes the server work.
test.run('before any test of the suite reports, the suite running alone shows the walker', 0.2, async function () {
  if (!face()) return false;
  const ok = await waitFor('monitor() && monitor().icon === "🚶‍➡️"', 2000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the walker icon' });
test.run('while the suite runs, the permanent testicle search tab shows iota\'s tests by itself', 0.2, async function () {
  if (!face()) return false;
  const first = ((await T('tabs()')) || [])[0] || {};
  if (!first.name || !(await T('selectTab(' + JSON.stringify(first.name) + ')'))) return false;
  // iota's two tests pass, and the search opens on the reds alone (goal/G47.1, the box: "The testicle search's default
  // equals testicle.red: all scripts, all suites, reds only, most severe first"): green turned on, so they can show.
  if (!(await T('filterOn("green")'))) return false;
  // A scratch node's whole tree holds more green rows than one answer: the words narrow to iota's (testicle.search,
  // spirit/app/testicle/script.js: "the words narrowing them").
  if (!(await T('typeCenter("zzTesticle/test/iota")'))) return false;
  const ok = await until(function () { return searchRows().then(function (k) { return (k || []).filter(function (x) { return x.indexOf(F5 + '|' + iotaOwn + '|') === 0; }).length >= 2; }); }, 40000);
  return (!!ok && searchBefore === 0) || false;
}, test.limit.slow, { why: 'it selects the tab and waits for the rows' });

// The monitor row, after iota's run: the server worked while the suite it started ran (busy counts it), then slept.
test.run('while a suite the server started runs, the monitor shows the walker', 0.2, async function () {
  if (!face()) return false;
  return ((await T('icons_seen()')) || []).indexOf('🚶‍➡️') !== -1 || false;
}, test.limit.quick);
test.run('once the server is back to listening, the monitor shows 🛌', 0.2, async function () {
  if (!face()) return false;
  const ok = await waitFor('monitor() && monitor().icon === "🛌" && icons_seen().indexOf("🚶‍➡️") !== -1', 20000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the run to end and the icon' });
// THE LAST-CHANGE LINE WENT (goal/G47.4, the box, ### status bar: the two rows replace "the last-change line, the doing text";
// spirit/element/statusBox/script.js): its check "after the icon, the message shows the last change" with it. A script
// with a long name is classified by itself, so the bar's second row names it while it is.
const LONGFILE = Z + 'zzMonitor' + 'Long'.repeat(60) + '.js';
// THE BAR FED BY A FAKE PUBLISHER (goal/G49.41; Andy: "a test-owner publisher streams every scenario to browser elements you want
// tested"): what testicle streams while it works is published here in its own shape (spirit/app/testicle/client/script.js, onJob: the
// job's app.testicle), on the scratch node's testicle job, through spirit/testicle/headLessChrome/script.js publisher; no testicle
// classifies or runs anything for these checks, the face is judged on what lands. The classifier's file as testicle streams it.
const PUB = function () { return LABH.publisher(N, 'spirit.app.testicle'); };
const CLASSIFIER_FILE = 'spirit/testicle/scriptClassify/script.js';
const RUNNING = function (o) { return JSON.stringify(o); };
const IDLE = { app: { testicle: { busy: false, running: '', owed: { suites: 0, classifications: 0 } } } };
let monitorBefore = null, barLong = null;
test.run('a long script name in the status bar leaves the row\'s height as it was', 0.2, async function () {
  if (!face()) return false;
  monitorBefore = await T('monitor()');
  if (!monitorBefore || !(await T('recordBar()'))) return false;
  const long = function (b) { return (b.rows || []).some(function (r) { return r.text.indexOf('LongLongLong') !== -1; }); };
  await PUB().play([{ app: { testicle: { busy: true, owed: { suites: 0, classifications: 0 }, running: RUNNING({ classifier: CLASSIFIER_FILE, total: 1, classified: 1, script: LONGFILE }) } },
    landed: function () { return T('bars_seen()').then(function (all) { return (all || []).some(long); }); } }, IDLE]);
  // Read as it was drawn, while the long name showed: the bar is recorded on each change, so a short moment is caught too.
  barLong = ((await T('bars_seen()')) || []).filter(long)[0] || null;
  return (!!barLong && Math.abs(barLong.height - monitorBefore.height) < 0.5) || false;
}, test.limit.slow, { why: 'it publishes a step and waits for the bar' });
test.run('a long name in the status bar is ellipsed, never wrapped', 0.2, function () {
  if (!face()) return false;
  const r = barLong ? barLong.rows.filter(function (x) { return x.text.indexOf('LongLongLong') !== -1; })[0] : null;
  if (!r) return false;
  return (r.nowrap && r.ellipsis && r.hidden && r.overflows) || false;
}, test.limit.quick);

// ── goal/G47.1, box v79, 2 and 4: the ⚙ Configuration panel ──
// "this icon opens a panel in the left workbench pane, titled: \"⚙ Configuration\"", "the one switch it maintains in a
// rowForm is: interactive | auto, default \"interactive\"", "It is the preference interactive: true is interactive, false is
// auto." 4: "a set is published to testicle's subscribers, so the ⚙ panel and any other page follow it."
// The page's hands for it, markup-blind: the ⚙ button pressed; the left pane's text; the switch's two choices found by their
// words; the one shown as chosen (a select's selected option, a checked radio, or the pressed, checked or bold choice).
const GEAR = '(function () { var b = document.getElementById("zzBox"); var t = b ? Array.prototype.slice.call(b.querySelectorAll("button[data-side=\\"left\\"][data-tool]")).filter(function (i) { return /⚙/.test(String(i.textContent || "") + String(i.getAttribute("title") || "")); })[0] : null; if (!t) return false; t.click(); return true; }())';
// The toggle (spirit/element/search/app/rowFormToggle/script.js, as the app list's): its state drawn 🟢 on or 🔴 off, the button
// the other, its words beside. On is interactive (box: "true is interactive, false is auto").
const TOGGLE = '(function () { var l = window.__t.left(); if (!l) return { none: true };' +
  ' var seen = function (e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; };' +
  ' var buttons = Array.prototype.slice.call(l.querySelectorAll("button")).filter(seen);' +
  ' var txt = function (e) { return String(e.innerText || e.textContent || "").trim(); };' +
  ' var tb = buttons.filter(function (x) { return /🟢|🔴/.test(txt(x)); });' +
  ' var all = txt(l); var bt = tb.length ? txt(tb[0]) : "";' +
  ' var rest = all.replace(bt, ""); var state = /🟢/.test(rest) ? "🟢" : /🔴/.test(rest) ? "🔴" : null;' +
  ' return { toggles: tb.length, state: state, button: bt, save: buttons.some(function (x) { return /^save$/i.test(txt(x)); }), selects: l.querySelectorAll("select").length, words: rest.replace("⚙ Configuration", "").replace(/🟢|🔴/g, "").trim().toLowerCase() }; }())';
const PRESS = '(function () { var l = window.__t.left(); var b = l ? Array.prototype.slice.call(l.querySelectorAll("button")).filter(function (x) { return /🟢|🔴/.test(String(x.innerText || x.textContent || "")); })[0] : null; if (!b) return false; b.click(); return true; }())';
const prefsNow = async function () { const r = await call(N.base, 'spirit.app.testicle.preferences', {}); const b = r && r.body; return (b && typeof b.preferences === 'object' && b.preferences) || b || {}; };
let gear = false;
test.run('⚙ on the left strip is pressed', 0.2, async function () {
  if (!face()) return false;
  gear = !!(await c.evaluate(GEAR));
  return gear || false;
}, test.limit.quick);
test.run('it opens a panel in the left pane, titled "⚙ Configuration"', 0.2, async function () {
  if (!gear) return false;
  return !!(await waitFor('leftSays().shown && left().innerText.indexOf("⚙ Configuration") !== -1', 10000)) || false;
}, test.limit.slow, { why: 'it waits for the panel to open' });
test.run('its switch is the app\'s toggle form: one toggle, no Save button, no select', 0.2, async function () {
  if (!gear) return false;
  await waitFor('left().innerText.indexOf("🟢") !== -1 || left().innerText.indexOf("🔴") !== -1', 10000);
  const t = await c.evaluate(TOGGLE);
  return (!!t && t.toggles === 1 && t.save === false && t.selects === 0) || false;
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
  await call(N.base, 'spirit.app.testicle.preferences', { interactive: true });
  const ok = await until(function () { return c.evaluate(TOGGLE).then(function (t) { return !!t && t.state === '🟢'; }); }, 10000);
  const m = await waitFor('monitor() && monitor().mode === "🖖"', 10000);
  return (!!ok && !!m) || false;
}, test.limit.slow, { why: 'it sets the node and waits for the toggle' });

// ── WHAT TESTICLE IS DOING, SAID IN THE STATUS BAR (Andy, on cw's offer of "classifying 120 of 253" while it classifies,
// "running <suite>" while it tests: "cw, do that", "wsl, test that this is how it's done.") ──
const ZM = Z + 'zzMonitorRun.js', ZMS = Z + 'test/zzMonitorRun.js';
let msgsAt = false;
// The bar's words as the box words them now (goal/G47.4, ### status bar; statusBox.js): while classifying row 1 names the
// classifier's file and row 2 reads "<n> of <total>: <script>"; while a suite runs row 1 "<suites owed>: <suite>" and row 2
// "<tests reported>: <script>". The old wording, "classifying N of M" and "running <suite> for <script>", went with the doing text.
// The classifier as the bar names it: its full path, as published (goal/G49.41, a23ac7a25: the status box shows full names).
const CLASSIFIER = CLASSIFIER_FILE;
const rowsSeen = function () { return T('bars_seen()').then(function (all) { return (all || []).map(function (b) { return (b.rows || []).map(function (r) { return r.text; }); }); }); };
// THIRTY SCRIPTS PLANTED AT ONCE ARE CLASSIFIED AS ONE BATCH (goal/G49.40): in debug mode a live change of the classifier set off no
// classifying the bar could show (seen on WSL: no bar after it in 55 s), so the batch is made of new scripts, as statusBox's test
// makes its own; enough that it lasts seconds and the bar counts up.
test.run('the monitor row\'s messages are recorded', 0.2, async function () {
  if (!face()) return false;
  msgsAt = (await T('recordBar()')) === true;
  return msgsAt || false;
}, test.limit.quick);
test.run('while it classifies, the status bar names the classifier in row 1 and says "<n> of <total>: <script>" in row 2, n counting up', 0.2, async function () {
  if (!msgsAt) return false;
  const counting = function (rs) { return rs.length === 2 && rs[0].indexOf(CLASSIFIER) !== -1 && /^\d+ of \d+: \S/.test(rs[1]); };
  // Five scripts of thirty classified, each step published once the one before has shown, then idle.
  await PUB().play([1, 2, 3, 4, 5].map(function (n) {
    return { app: { testicle: { busy: true, owed: { suites: 0, classifications: 30 - n }, running: RUNNING({ classifier: CLASSIFIER_FILE, total: 30, classified: n, script: Z + 'zzC' + n + '.js' }) } },
      landed: function () { return rowsSeen().then(function (all) { return all.some(function (rs) { return rs.length === 2 && new RegExp('^' + n + ' of 30').test(rs[1]); }); }); } };
  }).concat([IDLE]));
  const seen = (await rowsSeen()).filter(counting);
  const ns = seen.map(function (rs) { return Number(/^(\d+) of/.exec(rs[1])[1]); });
  const up = ns.length >= 2 && ns.every(function (n, i) { return i === 0 || n >= ns[i - 1]; });
  return up || false;
}, test.limit.slow, { why: 'it publishes five steps and waits for each' });
test.run('while it runs a suite, the status bar names the suite in row 1 and its script in row 2', 0.2, async function () {
  if (!msgsAt) return false;
  // Its own suite running, as testicle streams a run: { suite, scripts, started, tested, script }.
  const sent = await PUB().send({ testicle: { busy: true, owed: { suites: 1, classifications: 0 }, running: RUNNING({ suite: ZMS, scripts: 1, started: Date.now(), tested: 0, script: ZM }) } });
  if (!sent) return false;
  // Its own test is run: row 1 its suite, row 2 its script, each after its number.
  // Each by its full path (goal/G49.41, a23ac7a25; Andy: "the status box show the fucking full names, the columns have limited
  // horizontal space"): only testicle's columns shorten to the last name.
  const after = function (t, file) { const m = /^(\d+:\s*)?(\S+)$/.exec(t); return !!m && m[2] === file; };
  const running = function (rs) { return rs.length === 2 && after(rs[0], ZMS) && after(rs[1], ZM); };
  const ok = await until(function () { return rowsSeen().then(function (all) { return all.some(running); }); }, 10000);
  await PUB().send(IDLE.app);
  return !!ok || false;
}, test.limit.slow, { why: 'it publishes a run and waits for the bar' });

// ── goal/G49.59 (box v21), THE SCRIPT PANEL: its title, its three dates and its three buttons ──────────────────────────────────────────
// Andy, 2026-12-09: "the script detail panel, above its list of suites, will show the full script name, as a title; script last modified, own
// suite last modified, own md file last modified dates: each the modified time of its file, taken from the file system", "three buttons, one for
// each thing it can open: [Script] the script.js, [Test] its own test/script.js, [📖Document] its test/script.md. Each opens a new tab in testicle
// named by the file's full path (a second click activates the tab it opened)". [Script] and [Test] show the file in the CodeMirror element, read
// only; [📖Document] shows the md in spirit.element.mdViewer. A time is painted by the one shared painter, spirit/time/script.js local(ms).
// NOT ASKED HERE, for the box to settle: the [Script] tab's name. The script's own detail tab is already named by that same path, so
// the box's "named by the file's full path" cannot hold for [Script] without a second name; only that it opens a tab and shows the file.
// THE PANEL'S SCRIPTS ARE PLANTED WHEN ITS TESTS COME, never at the start (the timing tests above wait on iota's run, and every script planted at
// the start is classified before it): doc has its own test and its own md file; panel is a script.js named by its folder.
const PANEL_PLANT = {
  [Z + 'doc.js']: '\'use strict\';\n// doc, with its test and its md\n',
  [Z + 'test/doc.js']: '\'use strict\';\n// the own test of doc\n',
  [Z + 'test/doc.md']: '# Zz doc heading\n\nSome zz doc words.\n',
  [T_SPIRIT + 'zzPanel/panel/script.js']: '\'use strict\';\n// panel, a script.js named by its folder\n',
  [T_SPIRIT + 'zzPanel/panel/test/script.js']: '\'use strict\';\n// the own test of panel\n',
  [T_SPIRIT + 'zzPanel/panel/test/script.md']: '# Zz panel heading\n',
};
const DOC = Z + 'doc.js', DOC_TEST = Z + 'test/doc.js', DOC_MD = Z + 'test/doc.md';
// The shown tab's visible button whose text holds the word; its press; and the shown tab's CodeMirror and its text.
const PANEL_BUTTON = function (word) {
  return '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; var bs = t ? Array.prototype.slice.call(t.querySelectorAll("button")).filter(function (b) { return b.getClientRects().length > 0 && String(b.textContent || "").indexOf(' + JSON.stringify(word) + ') !== -1; }) : []; return bs; }())';
};
const PANEL_PRESS = function (word) {
  return '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; var b = t ? Array.prototype.slice.call(t.querySelectorAll("button")).filter(function (x) { return x.getClientRects().length > 0 && String(x.textContent || "").indexOf(' + JSON.stringify(word) + ') !== -1; })[0] : null; if (!b) return false; b.click(); return true; }())';
};
// What the shown tab shows of CodeMirror: its text and whether it is read only; of mdViewer: its headings.
const PANEL_CM = '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; var e = t ? Array.prototype.slice.call(t.querySelectorAll(".CodeMirror")).filter(function (x) { return x.getClientRects().length > 0; })[0] : null; return e && e.CodeMirror ? { text: e.CodeMirror.getValue(), readOnly: !!e.CodeMirror.getOption("readOnly") } : null; }())';
const PANEL_H1 = '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; var h = t ? Array.prototype.slice.call(t.querySelectorAll("h1")).filter(function (x) { return x.getClientRects().length > 0; })[0] : null; return h ? String(h.textContent || "").trim() : null; }())';
const PANEL_TEXT = '(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; return t ? String(t.innerText || "") : null; }())';
// A date painted as spirit/time/script.js local(ms) paints it, asked of the page.
const PANEL_LOCAL = function (ms) { return 'window.spirit.requireScript("spirit/time/script.js").then(function (T) { return T.local(' + Number(ms) + '); })'; };
let docTabs = 0;
test.run('the script panel: doc.js is clicked, and its tab opens with its title, the full script name', 0.2, async function () {
  if (!face()) return false;
  Object.keys(PANEL_PLANT).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(s.run, f)), { recursive: true }); fs.writeFileSync(path.join(s.run, f), PANEL_PLANT[f]); });
  // The files pane, in case an earlier test left the configuration's open.
  await c.evaluate('(function () { var b = document.querySelector("#zzBox button[data-side=\\"left\\"][data-tool=\\"files\\"]"); var l = b ? document.querySelector("#zzBox [id$=\\"pane-left\\"]") : null; if (b && !(l && l.querySelector(\"input[id$=text]\") && l.querySelector(\"input[id$=text]\").getClientRects().length)) b.click(); return !!b; }())');
  await sleep(500);
  await T('type("zzTesticle")');
  await waitFor('rows().indexOf(' + JSON.stringify(DOC) + ') !== -1', 10000);
  const clk = await T('click(' + JSON.stringify(DOC) + ')');
  if (!clk) return false;
  const okc = await waitFor('shown() && shown().first === ' + JSON.stringify(DOC), 10000);
  return !!okc || false;
}, test.limit.slow, { why: 'it clicks the file and waits for its tab' });
test.run('the script panel shows three buttons, Script, Test and Document, above its list of suites', 0.2, async function () {
  if (!face()) return false;
  const have = await Promise.all(['Script', 'Test', '📖Document'].map(function (w) { return c.evaluate(PANEL_BUTTON(w)).then(function (b) { return Array.isArray(b) ? b.length : 0; }); }));
  const order = await c.evaluate('(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call((c.querySelector("[id$=\\"center\\"]") || c).querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; })[0] : null; if (!t) return false; var b = Array.prototype.slice.call(t.querySelectorAll("button")).filter(function (x) { return /Script|Test|Document/.test(x.textContent) && x.getClientRects().length > 0; })[0]; var row = Array.prototype.slice.call(t.querySelectorAll("tr[data-key]")).filter(function (x) { return x.getClientRects().length > 0; })[0]; return !!b && (!row || !!(b.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING)); }())');
  return (have.every(function (n) { return n >= 1; }) && order === true) || false;
}, test.limit.quick);
test.run('the script panel shows script last modified, own suite last modified and own md file last modified, each the modified time of its file as the shared painter paints it', 0.2, async function () {
  if (!face()) return false;
  const mtime = function (rel) { return fs.statSync(path.join(s.run, rel)).mtimeMs; };
  const wants = await Promise.all([DOC, DOC_TEST, DOC_MD].map(function (f) { return c.evaluate(PANEL_LOCAL(mtime(f))); }));
  if (!wants.every(function (w) { return typeof w === 'string' && w.length > 0; })) return false;
  const ok = await waitFor('true', 100);
  const text = await c.evaluate(PANEL_TEXT);
  return (!!ok && /script last modified/i.test(text) && /own suite last modified/i.test(text) && /own md file last modified/i.test(text) && wants.every(function (w) { return text.indexOf(w) !== -1; })) || false;
}, test.limit.quick);
test.run('a press on Test opens one more tab, the active one, named by the own test\'s full path', 0.2, async function () {
  if (!face()) return false;
  docTabs = ((await T('tabs()')) || []).length;
  if (!(await c.evaluate(PANEL_PRESS('Test')))) return false;
  const ok = await waitFor('tabs().length === ' + (docTabs + 1) + ' && tabs().some(function (t) { return t.name === ' + JSON.stringify(DOC_TEST) + ' && t.selected && t.closable; })', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });
test.run('the Test tab shows the own test\'s text in the CodeMirror element, read only', 0.2, async function () {
  if (!face()) return false;
  const want = fs.readFileSync(path.join(s.run, DOC_TEST), 'utf8');
  const ok = await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r && r.text === want; }); }, 10000);
  const r = await c.evaluate(PANEL_CM);
  return (!!ok && !!r && r.readOnly === true) || false;
}, test.limit.slow, { why: 'it waits for CodeMirror to show the text' });
test.run('a second press on Test, from the script\'s tab, opens no second tab: the one it opened is made active', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(DOC) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(DOC), 5000);
  if (!(await c.evaluate(PANEL_PRESS('Test')))) return false;
  const ok = await waitFor('tabs().length === ' + (docTabs + 1) + ' && tabs().filter(function (t) { return t.selected; }).length === 1 && tabs().filter(function (t) { return t.selected; })[0].name === ' + JSON.stringify(DOC_TEST), 5000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses again and waits for the tab' });
test.run('a press on Document opens one more tab, the active one, named by the own md file\'s full path', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(DOC) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(DOC), 5000);
  if (!(await c.evaluate(PANEL_PRESS('Document')))) return false;
  const ok = await waitFor('tabs().length === ' + (docTabs + 2) + ' && tabs().some(function (t) { return t.name === ' + JSON.stringify(DOC_MD) + ' && t.selected && t.closable; })', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });
test.run('the Document tab shows the md file in the mdViewer element: its heading drawn as a heading', 0.2, async function () {
  if (!face()) return false;
  const ok = await until(function () { return c.evaluate(PANEL_H1).then(function (h) { return h === 'Zz doc heading'; }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the md to be drawn' });
test.run('the Document tab shows the same header info: the three dates', 0.2, async function () {
  if (!face()) return false;
  const text = await c.evaluate(PANEL_TEXT);
  return (/script last modified/i.test(text) && /own suite last modified/i.test(text) && /own md file last modified/i.test(text)) || false;
}, test.limit.quick);
test.run('a press on Script opens one more tab, the active one, showing the script\'s text in the CodeMirror element, read only', 0.2, async function () {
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

// Andy, 2026-12-09 11:57 (after 11:53: "script tabs (4 types) should use the same labeling logic as the columns in testicle search: the scripts containing
// folder name"): "the original script tab: as is; the document tab (📖 + containing folder name); the test script tab (🔴 + containing folder name); the
// script source tab (✏️ + containing folder name)". Judged on a script.js, whose containing folder is panel.
const PANEL = T_SPIRIT + 'zzPanel/panel/script.js', PANEL_TEST = T_SPIRIT + 'zzPanel/panel/test/script.js', PANEL_MD = T_SPIRIT + 'zzPanel/panel/test/script.md';
const LABELS = function () { return T('tabs()').then(function (t) { return (t || []).map(function (x) { return x.label; }); }); };
test.run('the original script tab of a script.js is labelled 📜 and the containing folder\'s name', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab("testicle search")'))) return false;
  await T('type("zzPanel")');
  await waitFor('rows().indexOf(' + JSON.stringify(PANEL) + ') !== -1', 10000);
  if (!(await T('click(' + JSON.stringify(PANEL) + ')'))) return false;
  const ok = await waitFor('tabs().some(function (t) { return t.name === ' + JSON.stringify(PANEL) + ' && t.selected && /^📜\\s*panel$/.test(t.label); })', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it clicks the file and waits for its tab' });
test.run('the test script tab is labelled 🔴 and the containing folder\'s name', 0.2, async function () {
  if (!face()) return false;
  if (!(await c.evaluate(PANEL_PRESS('Test')))) return false;
  const ok = await waitFor('tabs().some(function (t) { return t.name === ' + JSON.stringify(PANEL_TEST) + ' && t.selected; })', 10000);
  const t = ((await T('tabs()')) || []).filter(function (x) { return x.name === PANEL_TEST; })[0] || {};
  return (!!ok && /^🔴\s*panel$/.test(t.label)) || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });
test.run('the document tab is labelled 📖 and the containing folder\'s name', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(PANEL), 5000);
  if (!(await c.evaluate(PANEL_PRESS('Document')))) return false;
  const ok = await waitFor('tabs().some(function (t) { return t.name === ' + JSON.stringify(PANEL_MD) + ' && t.selected; })', 10000);
  const t = ((await T('tabs()')) || []).filter(function (x) { return x.name === PANEL_MD; })[0] || {};
  return (!!ok && /^📖\s*panel$/.test(t.label)) || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });
test.run('the script source tab is labelled ✏️ and the containing folder\'s name', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(PANEL), 5000);
  const before = ((await T('tabs()')) || []).length;
  if (!(await c.evaluate(PANEL_PRESS('Script')))) return false;
  const ok = await waitFor('tabs().length === ' + (before + 1) + ' && tabs().some(function (t) { return t.selected && /^✏️\\s*panel$/.test(t.label); })', 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it presses the button and waits for the tab' });

// Andy, 2026-12-09 13:17: "the new tabs in testicle: they don't fill the remaining space in their pane. ie, they don't follow the rules for container bounding", and "the buttons opening the
// script, test and doc tabs should ALL feature the icon that is associated with the tab". What the shown tab shows (its CodeMirror, or the markdown view) reaches the bottom and right edge of the tab's box, to a pixel or two.
const FILLS = '(function () { var b = document.getElementById("zzBox"); var c = b ? b.querySelector("[id$=\\"center\\"]") : null; if (!c) return null; var seen = function (e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; };' +
  ' var t = Array.prototype.slice.call(c.querySelectorAll(".tab-content")).filter(seen)[0]; if (!t) return null;' +
  ' var box = Array.prototype.slice.call(t.children).filter(seen)[0]; if (!box) return null; var q = box.getBoundingClientRect();' +
  ' var cm = Array.prototype.slice.call(box.querySelectorAll(".CodeMirror")).filter(seen)[0]; var h = Array.prototype.slice.call(box.querySelectorAll("h1")).filter(seen)[0]; var what = cm || (h ? h.parentElement : null); if (!what) return null; var w = what.getBoundingClientRect();' +
  ' return { pane: Math.round(q.height), below: Math.round(q.bottom - w.bottom), right: Math.round(q.right - w.right) }; }())';
const fills = async function () { const f = await c.evaluate(FILLS); return !!f && f.pane > 50 && Math.abs(f.below) <= 2 && Math.abs(f.right) <= 2; };
test.run('the three buttons that open the script, test and document tabs each carry their tab\'s icon: ✏️ Script, 🔴 Test, 📖 Document', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL) + ')'))) return false;
  await waitFor('shown() && shown().first === ' + JSON.stringify(PANEL), 5000);
  const have = await Promise.all(['✏️', '🔴', '📖'].map(function (w, i) { return c.evaluate(PANEL_BUTTON(w)).then(function (b) { return Array.isArray(b) ? b.length : 0; }); }));
  const named = await c.evaluate('(function () { var c = document.getElementById("zzBox"); var t = c ? Array.prototype.slice.call(c.querySelectorAll(".tab-content")).filter(function (e) { return e.getClientRects().length > 0; })[0] : null; return t ? Array.prototype.slice.call(t.querySelectorAll("button")).filter(function (b) { return b.getClientRects().length > 0; }).map(function (b) { return String(b.textContent || "").replace(/\\s+/g, ""); }) : []; }())');
  return (have.every(function (n) { return n >= 1; }) && Array.isArray(named) && ['✏️Script', '🔴Test', '📖Document'].every(function (w) { return named.indexOf(w) !== -1; })) || false;
}, test.limit.quick);
test.run('the Test tab fills its pane: what it shows reaches the pane\'s bottom and right edge', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL_TEST) + ')'))) return false;
  await waitFor('shown() && shown().first !== undefined', 3000);
  await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r; }); }, 10000);
  return await fills();
}, test.limit.slow, { why: 'it selects the tab and measures it' });
test.run('the Document tab fills its pane: what it shows reaches the pane\'s bottom and right edge', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL_MD) + ')'))) return false;
  await until(function () { return c.evaluate(PANEL_H1).then(function (r) { return !!r; }); }, 10000);
  return await fills();
}, test.limit.slow, { why: 'it selects the tab and measures it' });
test.run('the Source tab fills its pane: what it shows reaches the pane\'s bottom and right edge', 0.2, async function () {
  if (!face()) return false;
  const tabs = (await T('tabs()')) || [];
  const src = tabs.filter(function (x) { return /^✏️\s*panel$/.test(x.label); })[0];
  if (!src || !(await T('selectTab(' + JSON.stringify(src.name) + ')'))) return false;
  await until(function () { return c.evaluate(PANEL_CM).then(function (r) { return !!r; }); }, 10000);
  return await fills();
}, test.limit.slow, { why: 'it selects the tab and measures it' });

// Andy, 2026-12-09 13:23: "with the current style sheets, the mdViewer appears only in a very ghostly fashion, almost invisible, I'm pretty pleased with the layout/decorating itself".
// Cause seen: the viewer's sheet colours its text var(--spirit-text, #24292f), a name no sheet defines, so it falls back to a dark ink on the shell's dark ground. Judged by what is drawn:
// the contrast of the text with the ground it stands on, WCAG's ratio, at least 4.5 (a body text's AA).
const CONTRAST = '(function () { var b = document.getElementById("zzBox"); var seen = function (e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; };' +
  ' var v = Array.prototype.slice.call(b.querySelectorAll("h1")).filter(seen)[0]; if (!v) return null; v = v.parentElement;' +
  ' var rgba = function (s) { var m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) return [0, 0, 0, 0]; var p = m[1].split(",").map(function (x) { return parseFloat(x); }); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };' +
  ' var ground = function (e) { var layers = []; while (e) { var c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) break; e = e.parentElement; } var out = [0, 0, 0]; if (!layers.length || layers[layers.length - 1][3] < 1) out = [255, 255, 255]; for (var i = layers.length - 1; i >= 0; i--) { var l = layers[i]; out = [0, 1, 2].map(function (k) { return l[k] * l[3] + out[k] * (1 - l[3]); }); } return out; };' +
  ' var lum = function (c) { var f = c.map(function (x) { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };' +
  ' var ratio = function (e) { var t = rgba(getComputedStyle(e).color); var g = ground(e); var a = lum(t), c = lum(g); return (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05); };' +
  ' var kids = [v].concat(Array.prototype.slice.call(v.querySelectorAll("h1, p, li, a, code")).filter(seen)); return kids.map(function (e) { return { tag: e.tagName, ratio: Math.round(ratio(e) * 100) / 100 }; }); }())';
test.run('the Document tab\'s markdown is readable: its text, headings and links keep a contrast of at least 4.5 with the ground they stand on', 0.2, async function () {
  if (!face()) return false;
  if (!(await T('selectTab(' + JSON.stringify(PANEL_MD) + ')'))) return false;
  await until(function () { return c.evaluate(PANEL_H1).then(function (r) { return !!r; }); }, 10000);
  const r = await c.evaluate(CONTRAST);
  return (Array.isArray(r) && r.length >= 1 && r.every(function (x) { return x.ratio >= 4.5; })) || false;
}, test.limit.slow, { why: 'it selects the tab and measures the colours as drawn' });

// destroy
test.run('destroy leaves its container empty', 0.2, async function () {
  if (!face()) return false;
  const after = await c.evaluate('(function () { window.__made.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : "gone"; }())');
  return (after === '' || after === 'gone') || false;
}, test.limit.quick);

// ── TESTICLE'S ELEMENTS MOVE TO spirit.element (goal/G49.36, box v11: "testicle's elements and searches move to spirit.element
// (scriptDetail, settingsPanel, statusBox, the suite and the test searches with their lists, rows and detail)"; "the shared status
// words, words.js, go with the elements that show them, into spirit.element"; testicle turns intrinsic, and an intrinsic app holds
// no element but its face, element/script.js) ── The box names no exact paths: each is looked for by its name anywhere under
// spirit/element/, a folder holding its script.js, and its test with it (one test file per module). Read from the run folder, so
// this suite judges the same wherever it stands: test/element.js moves to element/test/script.js.
const EL_ROOT = path.join(RUN, 'spirit', 'element');
const isFileAt = function (p) { try { return fs.statSync(p).isFile(); } catch (e) { return false; } };
// Every folder under spirit/element/ holding a script.js, by its path from spirit/element/.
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
  return (left.indexOf('script.js') !== -1 && left.every(function (r) { return r === 'script.js' || r === 'test/script.js' || r === 'test/script.md'; })) || false;
}, test.limit.quick);
// Andy, 13:04, "yes": spirit/element/search/script/detail/script.js, the script a search of its own with its list beside the detail (cw: selector, list, row, detail).
test.run('the script search stands under spirit/element/search/script with its row and its detail, each with its test, and no scriptDetail folder is left', 0.4, function () {
  const base = 'search/script';
  return (isFileAt(path.join(EL_ROOT, base, 'script.js')) && withTest(base) && ['row', 'detail'].every(function (p) { return isFileAt(path.join(EL_ROOT, base, p, 'script.js')) && withTest(base + '/' + p); }) && folderNamed('scriptDetail').length === 0) || false;
}, test.limit.quick);
// Andy, 12:25: "it probably should be spirit/element/testicleSetting/script.js so it's clear which settings it paints" (then "go!", 12:26).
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
  try { files = execSync('git ls-files --cached --others --exclude-standard', { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean).map(function (x) { return x.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  // The old paths themselves (the move rewrote this list to the new ones once, which made the check forbid what it wants).
  const olds = ['spirit/app/testicle/element/scriptDetail.js', 'spirit/app/testicle/element/statusBox.js', 'spirit/app/testicle/element/settingsPanel.js', 'spirit/app/testicle/element/search/', 'spirit/app/testicle/words.js'];
  return files.filter(function (x) { return /\.(js|json|html|md)$/.test(x) && !/(^|\/)test\//.test(x) && fs.existsSync(path.join(RUN, x)); }).every(function (x) {
    let t = ''; try { t = fs.readFileSync(path.join(RUN, x), 'utf8'); } catch (e) { return true; }
    return olds.every(function (o) { return t.indexOf(o) === -1; });
  }) || false;
}, test.limit.slow, { why: 'it reads every file of the tree' });
