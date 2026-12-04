'use strict';

// spirit/run/spirit/app/grants/element/test/script.js
// The tests of spirit/app/grants/element/script.js, and of no other module (spec: ./grants.md; goal/G41.5, G41.13, G41.14, G41.16,
// G41.32, G43.24). Since G43.24 the app is a wrapper mounted the new shell's way: its Grants tab is the grants panel
// (spirit/element/search/grant/grantsPanel/script.js) configured with the contacts and the panel's own grantsPanel.nodeGrants, both tested in
// spirit/element/search/grant/grantsPanel/test/script.js; its Bundles tab is the bundle editor. The browser file runs in node on a BARE window
// (rule/26): each element is put on the page only once the app requires it, a stand-in that keeps what the app handed it.
// Then the bundle lines of goal/G41.32, judged by real clicks in the Grants app as the shell app opens it, on / (spirit/shell/face.html) of
// a real node on a scratch copy of the tree's files. Neither Andy's node nor an agent's is touched.
// This is the one test file of its script (spirit/test/TEST_SYSTEM.md): the wrapper part, once a file of its own, is a
// section at its end, run after the checks above and counted with them. One test.run per test (goal/G47.2).

const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');
const { spawn, execSync } = require('child_process');
// spirit/app/grants/element/test/ -> the run root, five up.
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
// Every node this test uses is one of lab's (goal/G47.3): its tree by scratchTree, its node by startNodeOn.
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SRC = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const CODE = SRC.replace(/\/\/.*$/gm, '');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

function node(tag) {
  let html = '';
  const n = { tag: tag || '', kids: [], textContent: '',
    get innerHTML() { return html; },
    set innerHTML(v) { html = String(v); n.kids = []; },
    appendChild: function (c) { n.kids.push(c); return c; },
  };
  return n;
}

function world(o) {
  const opt = o || {};
  const w = { required: [], tabs: [], editors: [], panels: [] };
  const NODE_GRANTS = { branch: 'the node\'s grants', key: 'key', label: 'label' };
  const E = {
    tabContainer: { create: function (host, x) { const t = { host: host, opts: x || {}, destroyed: 0, destroy: function () { t.destroyed += 1; } }; w.tabs.push(t); return t; } },
    bundleEditor: { create: function (host, x) { const e = { host: host, opts: x, args: arguments.length }; w.editors.push(e); return e; } },
    grantsPanel: { nodeGrants: NODE_GRANTS, create: function (host, cfg) { const p = { host: host, cfg: cfg || {}, args: arguments.length }; w.panels.push(p); return p; } },
  };
  const FILES = { 'spirit/element/tabContainer/script.js': 'tabContainer', 'spirit/element/bundleEditor/script.js': 'bundleEditor', 'spirit/element/search/grant/grantsPanel/script.js': 'grantsPanel' };
  // goal/G43.32: the parts are requireScript's answers below; a page's spirit (spirit/testicle/headLessChrome/script.js pageSpirit), so
  // grants.js is placed at spirit.app.grants.element as it runs (goal/G49.23: on the spirit object itself, no spirit.required).
  const page = {};
  const win = {
    document: { createElement: function (t) { return node('<' + t + '>'); } },
    setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String,
    console: { log: function () {}, error: function () {} },
  };
  win.window = win;
  vm.createContext(win);
  win.spirit = { element: page, app: {},
    requireScript: function (p) {
      w.required.push(String(p));
      if (opt.refuse && opt.refuse.indexOf(p) !== -1) return Promise.reject(new Error());
      // EACH PART IS requireScript's ANSWER (goal/G49.9, box v5: "a test hands its stand-ins as requireScript's answers ... never by
      // writing them into spirit.required"; Andy: "spirit.requireScript must allways return either an object or a function... or
      // fail/throw"): the stand-in of the file asked, any other an empty object.
      const put = function () { const n = FILES[p]; return n ? E[n] : {}; };
      return opt.held ? opt.held.then(put) : Promise.resolve(put());
    } };
  SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit);
  if (SRC) PAGE_LOAD.runAsPage(FILE, win, SRC);
  w.win = win; w.els = { grants: (win.spirit.app.grants || {}).element }; w.NODE_GRANTS = NODE_GRANTS;
  return w;
}

// THE REAL NODE: the tree's files, the tracked ones and the new ones not ignored, as they are on the disk.
function treeFiles() {
  return execSync('git ls-files --cached --others --exclude-standard -- spirit/run', { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 })
    .split('\n').filter(Boolean).filter(function (f) { return fs.existsSync(path.join(REPO, f)) && fs.statSync(path.join(REPO, f)).isFile(); });
}
function scratch() {
  const root = LABH.scratchTree().root;
  return { root: root, run: path.join(root, 'spirit', 'run') };
}
function stop(c) { return new Promise(function (r) { if (!c || c.exitCode !== null) return r(); c.once('exit', function () { r(); }); c.kill(); setTimeout(r, 6000); }); }


// grants.js: the Grants app, a wrapper of the grants panel and the bundle editor.
// What each test made, for the tests after it: U on the bare window, B in the browser.
const U = {};

test.run('spirit/app/grants/element/script.js is there', 0.2, function () {
  return !!SRC || false;
}, test.limit.quick);

// mounted the new shell's way (goal/G43.24, requirement 7)
test.run('it sets spirit.app.grants.element to an object with create', 0.2, function () {
  if (!SRC) return false;
  U.w = world();
  U.G = U.w.els.grants;
  return !!U.G && typeof U.G.create === 'function' ? true : false;
}, test.limit.quick);
test.run('it uses no spirit.shell.activateApp, the old shell\'s way', 0.2, function () {
  if (!SRC) return false;
  return !/\bactivateApp\b|\bspirit\.shell\b/.test(CODE) || false;
}, test.limit.quick);
test.run('it holds nothing of the old shell: no shellCreateListSearch, no api.ui.elements and no apiBranchSelector', 0.2, function () {
  if (!SRC) return false;
  return !/shellCreateListSearch|api\.ui\.elements|apiBranchSelector/.test(CODE) || false;
}, test.limit.quick);

// a wrapper: it loads the panel, the tabs and the bundle editor, and nothing of its own (requirement 6)
test.run('it requires spirit/element/search/grant/grantsPanel/script.js', 0.2, function () {
  if (!U.w) return false;
  return U.w.required.indexOf('spirit/element/search/grant/grantsPanel/script.js') !== -1 || false;
}, test.limit.quick);
test.run('it requires spirit/element/tabContainer/script.js', 0.2, function () {
  if (!U.w) return false;
  return U.w.required.indexOf('spirit/element/tabContainer/script.js') !== -1 || false;
}, test.limit.quick);
test.run('it requires spirit/element/bundleEditor/script.js', 0.2, function () {
  if (!U.w) return false;
  return U.w.required.indexOf('spirit/element/bundleEditor/script.js') !== -1 || false;
}, test.limit.quick);
test.run('it requires nothing else', 0.2, function () {
  if (!U.w) return false;
  // Its three paths and no other: it keeps each answer as it loads and asks the same three again when it mounts (goal/G49.9).
  return new Set(U.w.required).size === 3 || false;
}, test.limit.quick);
// goal/G43.24: "Still its own: the panel's data source, auth.search and auth.grant / auth.revoke over the auth cache
// (GR_GRANTS). It moves into grantsPanel."
test.run('it asks nothing itself: no verb, no api, no auth verb, no cache of its own', 0.2, function () {
  if (!SRC) return false;
  // goal/G49.21, goal/G49.39: the auth verbs are the branches spirit.grant, spirit.bundle and spirit.bundle.entry.
  return !/\.verb\s*\(|\bapi\b|\bauth\.|\bspirit\.(grant|bundle|branch)\.|\bdata\.js\b|\bspirit\.data\b|\boutcome\b|\bfetch\s*\(/.test(CODE) || false;
}, test.limit.quick);
test.run('it draws nothing itself: no markup, no list, no selector of its own', 0.2, function () {
  if (!SRC) return false;
  return !/['"][^'"\n]*<(div|span|button|input|table|b)\b/.test(CODE) && !/createElement|probabilitySearch|grantList|[cC]ontactSelector|[bB]undleSelector/.test(CODE)
    ? true : false;
}, test.limit.quick);

test.run('create, given a container and options, answers an object with a destroy function', 0.2, function () {
  if (!U.G || typeof U.G.create !== 'function') return false;
  U.box = node('<container>');
  U.box.innerHTML = '<p>left over</p>';
  U.m = U.G.create(U.box, {});
  return !!U.m && typeof U.m.destroy === 'function' ? true : false;
}, test.limit.quick);
test.run('it empties its container', 0.2, async function () {
  if (!U.box) return false;
  const left = U.box.innerHTML;
  await settle();
  return left === '' || false;
}, test.limit.quick);

// two tabs: Grants, the grants panel; Bundles, the bundle editor (goal/G41.13)
test.run('it makes one tabContainer, in its container', 0.2, function () {
  if (!U.box) return false;
  U.tabs = U.w.tabs[0];
  U.list = U.tabs ? (U.tabs.opts.tabs || []) : [];
  return U.w.tabs.length === 1 && U.tabs.host === U.box ? true : false;
}, test.limit.quick);
test.run('its tabs are grants, labelled Grants, then bundles, labelled Bundles', 0.2, function () {
  const list = U.list || [];
  return JSON.stringify(list.map(function (t) { return [t.name, t.label]; })) === '[["grants","Grants"],["bundles","Bundles"]]' ? true : false;
}, test.limit.quick);
function twoTabs() { return !!U.list && U.list.length === 2 && typeof U.list[0].mount === 'function' && typeof U.list[1].mount === 'function'; }
test.run('the Grants tab is the grants panel, made in the tab\'s box and answered to it', 0.2, function () {
  if (!twoTabs()) return false;
  const gbox = node('<grants-tab>');
  const gp = U.list[0].mount(gbox);
  U.p = U.w.panels[0];
  return U.w.panels.length === 1 && U.p.host === gbox && gp === U.p ? true : false;
}, test.limit.quick);

// the app configures the panel: the contacts, and the node's grants (goal/G41.16)
// Andy: "the callers (Grants and agent shell apps should boody well know how to configure the damn grantsPanel element".
test.run('the panel\'s ID table is the contacts\', spirit.contact.search', 0.2, function () {
  if (!U.p) return false;
  return U.p.cfg.ids && U.p.cfg.ids.table === 'spirit.contact.search' ? true : false;
}, test.limit.quick);
test.run('the panel\'s grants table is the node\'s, the one the panel offers by name as grantsPanel.nodeGrants', 0.2, function () {
  if (!U.p) return false;
  return U.p.cfg.grants === U.w.NODE_GRANTS || false;
}, test.limit.quick);
// Andy: "every fucking element gets the interfaces it needs".
test.run('the panel is handed nothing else, and no api', 0.2, function () {
  if (!U.p) return false;
  return Object.keys(U.p.cfg).sort().join() === 'grants,ids' || false;
}, test.limit.quick);

// the Bundles tab: the bundle editor, opening its tabs in this tab row (goal/G41.32)
test.run('the Bundles tab is the bundle editor, made in the tab\'s box', 0.2, function () {
  if (!twoTabs()) return false;
  const bbox = node('<bundles-tab>');
  const be = U.list[1].mount(bbox);
  U.ed = U.w.editors[0];
  return U.w.editors.length === 1 && U.ed.host === bbox && be === U.ed ? true : false;
}, test.limit.quick);
// Andy: "in the Grants app, this will be the grant app's tabContainer."
test.run('the bundle editor is handed the app\'s own tabContainer to open each bundle\'s tab in', 0.2, function () {
  if (!U.ed) return false;
  return U.ed.opts && U.ed.opts.tabs === U.tabs ? true : false;
}, test.limit.quick);
// Andy: "Grants: <owner>-<bundle>."
test.run('each bundle\'s tab is named owner-bundle, with node as the owner when none is said', 0.2, function () {
  if (!U.ed) return false;
  const tl = U.ed.opts && U.ed.opts.tabLabel;
  return typeof tl === 'function' && tl({ owner: 'node', label: 'Reader' }) === 'node-Reader' && tl({ owner: 'agent', label: 'Jobs' }) === 'agent-Jobs' && tl({ label: 'Lone' }) === 'node-Lone'
    ? true : false;
}, test.limit.quick);
test.run('the bundle editor is handed nothing else, and no api', 0.2, function () {
  if (!U.ed) return false;
  return Object.keys(U.ed.opts).sort().join() === 'tabLabel,tabs' || false;
}, test.limit.quick);

// destroy
test.run('destroy destroys its tabs and empties its container', 0.2, function () {
  if (!U.m || !U.tabs) return false;
  U.m.destroy();
  return U.tabs.destroyed === 1 && U.box.innerHTML === '' ? true : false;
}, test.limit.quick);
test.run('destroyed before its elements load, nothing is made', 0.2, async function () {
  if (!SRC) return false;
  let letGo = null;
  const late = world({ held: new Promise(function (r) { letGo = r; }) });
  const box2 = node('<container>');
  const m2 = late.els.grants.create(box2, {});
  m2.destroy(); letGo(); await settle();
  return late.tabs.length === 0 || false;
}, test.limit.quick);
test.run('when an element is refused it says Grants could not be loaded.', 0.2, async function () {
  if (!SRC) return false;
  const no = world({ refuse: ['spirit/element/bundleEditor/script.js'] });
  const box3 = node('<container>');
  no.els.grants.create(box3, {});
  await settle();
  return box3.textContent === 'Grants could not be loaded.' && no.tabs.length === 0 ? true : false;
}, test.limit.quick);

// GOAL/G41.32, IN A REAL BROWSER ON A SCRATCH NODE. THE BOX: "the bundleSelector:pane looses both the 'Edit' button and the
// 'Delete' Button. when some clicks on a (selects) a bundle row, a new closable tab opens in the tabContainer configured in
// the bundleSelector:pane"; "if a bundle already has an branchEditor-tab in the configured tabContainer, that tab will
// become the active tab"; "in the Grants app, this will be the grant app's tabContainer."; "i need the branchEditor to have
// a rowForm at the bottom: [❌] "Delete <bundle-name> bundle and branches " [Delete (armingButton)]."; "a bundle that hears
// its deletion, closes its branchEditor tab."; "A user can only create, change and delete node-owned bundles and branches,
// and sees the others read-only". What a person sees is judged: a press is a real click on what is drawn, in the Grants
// app the shell app opens from its tile (goal/G43.24: "both show in the shell as before").
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const B = {};
// Its node and Chrome go once the bundle lines are judged (the wrapper part's world starts by it), or at the end.
async function closeBundleWorld() {
  if (B.closed) return;
  B.closed = true;
  const chrome = B.chrome;
  try { if (chrome && chrome.sock) chrome.sock.close(); if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) { /* scratch */ }
  await stop(B.child);
  if (B.s) { try { LABH.freeTree(B.s); } catch (e) { /* scratch */ } }
}
test.after(closeBundleWorld);
const home = async function (verb, args) {
  try {
    const r = await fetch(B.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
};
// A real click on the innermost visible thing whose words are these, inside the shell's box (or the selector given).
const LEAF = 'function leaf(words, within) { var root = document.querySelector(within || "#zzBox"); if (!root) return null; var all = Array.prototype.slice.call(root.querySelectorAll("*")); return all.filter(function (e) { return e.offsetParent !== null && e.textContent.trim() === words && !Array.prototype.some.call(e.children, function (c) { return c.textContent.trim() === words; }); })[0] || null; }';
const click = function (words, within) { return B.chrome.evaluate('(function () { ' + LEAF + ' var e = leaf(' + JSON.stringify(words) + ', ' + JSON.stringify(within || '') + '); if (!e) return false; e.click(); return true; }())'); };
const shown = function (words) { return B.chrome.evaluate('(function () { ' + LEAF + ' return !!leaf(' + JSON.stringify(words) + ', ""); }())'); };
const pageText = function () { return B.chrome.evaluate('(function () { var b = document.getElementById("zzBox"); return b ? b.innerText : ""; }())').then(String); };
const IN = 'document.getElementById("zzBox").querySelectorAll';
const tabs = function () { return B.chrome.evaluate('JSON.stringify(Array.prototype.slice.call(' + IN + '(".tab-button")).filter(function (b) { return b.offsetParent !== null; }).map(function (b) { return { text: b.textContent.trim(), on: b.getAttribute("aria-selected") === "true" }; }))').then(function (t) { return JSON.parse(t || '[]'); }); };
const tabNamed = async function (label) { return (await tabs()).filter(function (t) { return t.text.indexOf(label) !== -1; }); };
const waitFor = function (fn, ms) { return H.until(fn, ms || 5000); };

test.run('a scratch node comes up for the bundle lines', 0.2, async function () {
  B.s = scratch();
  const port = await H.freePort();
  B.child = LABH.startNodeOn(B.s.run, port);
  B.base = 'http://127.0.0.1:' + port;
  B.up = !!(await H.until(function () { return home('spirit.branch').then(function (r) { return r.status === 200; }); }, 60000));
  return B.up || false;
}, test.limit.slow, { why: 'it starts a scratch node and waits for it' });
test.run('a Chrome page opens for the bundle lines', 0.2, async function () {
  if (!B.up) return false;
  const where = H.findChrome();
  if (!where) return false;
  const c = await H.chromePage(where);
  if (c.error) return false;
  B.chrome = c;
  return true;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('three bundles of the node\'s are added', 0.2, async function () {
  if (!B.up) return false;
  // goal/G49.39: a bundle is known by its owner and label, an entry by its bundle and one path; no number names either.
  B.one = await home('spirit.bundle.add', { label: 'zzOne' });
  B.two = await home('spirit.bundle.add', { label: 'zzTwo' });
  B.three = await home('spirit.bundle.add', { label: 'zzThree' });
  return B.one.status === 200 && B.two.status === 200 && B.three.status === 200 ? true : false;
}, test.limit.quick);
// A SERVER'S BUNDLE, PLANTED (goal/G47.1, the top reds cycle): nothing makes one any more (spirit.bundle.add adds node-owned
// bundles alone since goal/G41.32, and the bundle sync went with goal/G43.20), so a fresh node has none; one stands only
// in a node.db made before. Planted so, a row owned by desk with one branch, written into the scratch node's node.db,
// which every spirit.bundle read reads.
test.run('a server\'s bundle is planted in the node\'s database', 0.2, async function () {
  if (!B.up) return false;
  await home('spirit.bundle.entry.add', { owner: 'node', label: 'zzOne', path: 'spirit.contact' });
  try {
    const db = new (require('node:sqlite').DatabaseSync)(path.join(B.s.run, 'spirit', 'state', 'node.db'));
    db.exec('PRAGMA busy_timeout = 5000');
    // An app server owns a bundle by its dotted path (goal/G49.39), its entry one path of its branch.
    db.prepare("INSERT INTO bundle (owner, label) VALUES ('spirit.app.desk', 'zzDeskOwned')").run();
    db.prepare("INSERT INTO entry (owner, label, path) VALUES ('spirit.app.desk', 'zzDeskOwned', 'spirit.app.desk.item.get')").run();
    db.close();
  } catch (e) { return false; }
  const all = await home('spirit.bundle.search', { text: '' });
  const rows = ((all.body && all.body.items) || []).map(function (i) { return parsed(i.label) || {}; });
  B.serverBundle = rows.filter(function (r) { return r.owner && r.owner !== 'node'; })[0];
  return !!B.serverBundle || false;
}, test.limit.quick);
test.run('the face page has its spirit', 0.2, async function () {
  if (!B.chrome) return false;
  await B.chrome.send('Page.navigate', { url: B.base + '/' });
  B.page = !!(await H.until(function () { return B.chrome.evaluate('!!(window.spirit && window.spirit.readyPromise && window.spirit.eventStream && document.body && document.readyState !== "loading")'); }, 20000));
  return B.page || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
// The shell app, as boot.js hands it the page's app area, here in a box of its own over the page.
test.run('the shell app is drawn', 0.2, async function () {
  if (!B.page) return false;
  const made = await B.chrome.evaluate('(function () { var b = document.createElement("div"); b.id = "zzBox"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;background:#fff;z-index:9999;display:flex;flex-direction:column"; document.body.appendChild(b); return spirit.requireScript("spirit/element/script.js").then(function (E) { window.__shell = E.create(b); return "made"; }, function () { return false; }); }())');
  B.shell = made === 'made';
  return B.shell || false;
}, test.limit.quick);
test.run('the Grants app\'s tile is pressed', 0.2, async function () {
  if (!B.shell) return false;
  B.tile = !!(await waitFor(function () { return B.chrome.evaluate('(function () { var t = document.querySelector("#zzBox .app-icon[data-key=\\"spirit.app.grants\\"]"); if (!t || t.offsetParent === null) return false; t.click(); return true; }())'); }, 15000));
  return B.tile || false;
}, test.limit.quick);
test.run('its Bundles tab is pressed', 0.2, async function () {
  if (!B.tile) return false;
  await waitFor(function () { return tabNamed('Bundles').then(function (t) { return t.length > 0; }); }, 10000);
  const pressed = await click('Bundles', '#zzBox .tab-button') || await click('Bundles');
  await waitFor(function () { return shown('zzOne'); }, 8000);
  return pressed || false;
}, test.limit.quick);

// goal/G41.32: the pane has no Edit and no Delete
test.run('the pane lists the bundles', 0.2, async function () {
  if (!B.tile) return false;
  return await shown('zzOne') || false;
}, test.limit.quick);
test.run('the bundles pane shows no Edit button', 0.2, async function () {
  if (!B.tile) return false;
  return !(await shown('Edit')) || false;
}, test.limit.quick);
test.run('the bundles pane shows no Delete button', 0.2, async function () {
  if (!B.tile) return false;
  return !(await shown('Delete')) || false;
}, test.limit.quick);

// goal/G41.32: a row pressed opens its tab, in the app's own tab row
test.run('the app has its two tabs', 0.2, async function () {
  if (!B.tile) return false;
  return (await tabs()).length === 2 || false;
}, test.limit.quick);
test.run('zzOne is pressed', 0.2, async function () {
  if (!B.tile) return false;
  const pressed = await click('zzOne');
  await waitFor(function () { return tabNamed('zzOne').then(function (t) { return t.length > 0; }); });
  return pressed || false;
}, test.limit.quick);
test.run('a tab for zzOne opens and is active', 0.2, async function () {
  if (!B.tile) return false;
  const tOne = await tabNamed('zzOne');
  return tOne.length === 1 && tOne[0].on ? true : false;
}, test.limit.quick);
// Andy, on what he saw: "the tabs should name owner-bundle".
test.run('the tab is named owner-bundle, node-zzOne', 0.2, async function () {
  if (!B.tile) return false;
  const tOne = await tabNamed('zzOne');
  return tOne.length === 1 && tOne[0].text.indexOf('node-zzOne') !== -1 ? true : false;
}, test.limit.quick);
test.run('the tab\'s close button is small and on the tab\'s right side', 0.2, async function () {
  if (!B.tile) return false;
  const place = await B.chrome.evaluate('(function () { var c = document.querySelector("#zzBox [data-tab-close]"); if (!c) return null; var b = c.closest(".tab-button") || c.parentElement; var r = c.getBoundingClientRect(), o = b.getBoundingClientRect(); return { right: r.right <= o.right + 1 && r.left > o.left + (o.width / 3), small: r.width <= o.width / 2 }; }())');
  return !!place && place.right && place.small ? true : false;
}, test.limit.quick);

// goal/G41.32: the branchEditor's Delete row
const WORDS = 'Delete zzOne bundle and entries';
test.run('the bundle\'s tab says "Delete zzOne bundle and entries"', 0.2, async function () {
  if (!B.tile) return false;
  await waitFor(function () { return pageText().then(function (t) { return t.indexOf(WORDS) !== -1; }); });
  const paneText = await pageText();
  return paneText.indexOf(WORDS) !== -1 || false;
}, test.limit.quick);
test.run('those words stand in a rowForm below the others, with ❌, the words and a button', 0.2, async function () {
  if (!B.tile) return false;
  const atBottom = await B.chrome.evaluate('(function () { var forms = Array.prototype.slice.call(' + IN + '(".shell-row-form")).filter(function (f) { return f.offsetParent !== null && !f.querySelector(".app-container-close"); }); var last = forms[forms.length - 1]; if (!last) return null; return { icon: last.textContent.indexOf("❌") !== -1, words: last.textContent.indexOf(' + JSON.stringify(WORDS) + ') !== -1, button: !!last.querySelector("button"), below: forms.length > 1 && forms[0].getBoundingClientRect().top < last.getBoundingClientRect().top }; }())');
  return !!atBottom && atBottom.icon && atBottom.words && atBottom.button && atBottom.below ? true : false;
}, test.limit.quick);

// goal/G41.32: a bundle already open: its tab is made active
test.run('the Bundles tab is pressed again', 0.2, async function () {
  if (!B.tile) return false;
  return await click('Bundles', '#zzBox .tab-button') || await click('Bundles') || false;
}, test.limit.quick);
test.run('zzOne pressed again opens no second tab, and its tab is active', 0.2, async function () {
  if (!B.tile) return false;
  await waitFor(function () { return shown('zzTwo'); });
  await click('zzOne', '#zzBox .bundle-selector-face-pane');
  await H.sleep(800);
  const again = await tabNamed('zzOne');
  return again.length === 1 && again[0].on ? true : false;
}, test.limit.slow, { why: 'it presses a tile and waits 800 ms' });

// goal/G41.32: the close button takes the tab away, the bundle stays
test.run('the close button takes the zzOne tab away', 0.2, async function () {
  if (!B.tile) return false;
  const closed = await B.chrome.evaluate('(function () { var c = Array.prototype.slice.call(' + IN + '("[data-tab-close]"))[0]; if (!c) return false; c.click(); return true; }())');
  await waitFor(function () { return tabNamed('zzOne').then(function (t) { return t.length === 0; }); });
  return closed === true && (await tabNamed('zzOne')).length === 0 ? true : false;
}, test.limit.quick);
test.run('the zzOne bundle is still there after its tab closes', 0.2, async function () {
  if (!B.one || !B.one.body) return false;
  return (await home('spirit.bundle.get', { owner: 'node', label: 'zzOne' })).status === 200 || false;
}, test.limit.quick);

// goal/G41.32: the Delete row deletes, by the arming button, and the tab closes
const DELBTN = 'Array.prototype.slice.call(' + IN + '(".shell-row-form")).filter(function (f) { return f.offsetParent !== null && f.textContent.indexOf("Delete zzTwo") !== -1; })[0]';
test.run('one press of the Delete row only arms it, and the bundle stays', 0.2, async function () {
  if (!B.tile || !B.two || !B.two.body) return false;
  await click('Bundles', '#zzBox .tab-button');
  await waitFor(function () { return shown('zzTwo'); });
  await click('zzTwo', '#zzBox .bundle-selector-face-pane');
  await waitFor(function () { return pageText().then(function (t) { return t.indexOf('Delete zzTwo bundle and entries') !== -1; }); });
  B.hadTwo = (await tabNamed('zzTwo')).length === 1;
  const pressedOnce = await B.chrome.evaluate('(function () { var f = ' + DELBTN + '; var b = f && f.querySelector("button"); if (!b) return false; b.click(); return true; }())');
  await H.sleep(500);
  return pressedOnce === true && (await home('spirit.bundle.get', { owner: 'node', label: 'zzTwo' })).status === 200 ? true : false;
}, test.limit.quick);
test.run('the second press of the Delete row deletes the bundle', 0.2, async function () {
  if (!B.tile || !B.two || !B.two.body) return false;
  await B.chrome.evaluate('(function () { var f = ' + DELBTN + '; var b = f && f.querySelector("button"); if (b) b.click(); }())');
  await waitFor(function () { return home('spirit.bundle.get', { owner: 'node', label: 'zzTwo' }).then(function (a) { return a.status !== 200; }); });
  return (await home('spirit.bundle.get', { owner: 'node', label: 'zzTwo' })).status !== 200 || false;
}, test.limit.quick);
test.run('the deleted bundle\'s tab closes', 0.2, async function () {
  if (!B.tile) return false;
  await waitFor(function () { return tabNamed('zzTwo').then(function (t) { return t.length === 0; }); });
  return B.hadTwo && (await tabNamed('zzTwo')).length === 0 ? true : false;
}, test.limit.quick);

// goal/G41.32: a bundle deleted elsewhere closes its tab
test.run('zzThree has its tab', 0.2, async function () {
  if (!B.tile) return false;
  await click('Bundles', '#zzBox .tab-button');
  await waitFor(function () { return shown('zzThree'); });
  await click('zzThree', '#zzBox .bundle-selector-face-pane');
  await waitFor(function () { return tabNamed('zzThree').then(function (t) { return t.length === 1; }); });
  B.hadThree = (await tabNamed('zzThree')).length === 1;
  return B.hadThree || false;
}, test.limit.quick);
test.run('a bundle deleted at the door has its tab close by itself', 0.2, async function () {
  if (!B.tile || !B.three || !B.three.body) return false;
  await home('spirit.bundle.delete', { owner: 'node', label: 'zzThree' });
  await waitFor(function () { return tabNamed('zzThree').then(function (t) { return t.length === 0; }); });
  return B.hadThree && (await tabNamed('zzThree')).length === 0 ? true : false;
}, test.limit.quick);

// goal/G41.32: a server's bundle is read-only. With no server's bundle on the scratch node these fail, as the world before them.
test.run('the row of a server\'s bundle opens', 0.2, async function () {
  if (!B.tile) return false;
  if (!B.serverBundle) return false;
  await click('Bundles', '#zzBox .tab-button');
  await waitFor(function () { return shown(B.serverBundle.label); });
  const opened = await click(B.serverBundle.label, '#zzBox .bundle-selector-face-pane');
  await waitFor(function () { return tabNamed(B.serverBundle.label).then(function (t) { return t.length === 1; }); });
  return opened || false;
}, test.limit.quick);
test.run('the tab of a server\'s bundle is named owner-bundle', 0.2, async function () {
  if (!B.serverBundle) return false;
  return (await tabNamed(B.serverBundle.owner + '-' + B.serverBundle.label)).length === 1 || false;
}, test.limit.quick);
// The panel's own title bar (panel.js, ✕) is a rowForm too: it is the shell's, not the bundle's.
test.run('a server\'s bundle shows no add form and no Delete row', 0.2, async function () {
  if (!B.serverBundle) return false;
  const editable = await B.chrome.evaluate('JSON.stringify(Array.prototype.slice.call(' + IN + '(".shell-row-form")).filter(function (f) { return f.offsetParent !== null && !f.querySelector(".app-container-close"); }).map(function (f) { return f.textContent.trim().slice(0, 60); }))');
  return JSON.parse(editable || '[]').length === 0 || false;
}, test.limit.quick);
test.run('a server\'s bundle shows no Delete on its branches', 0.2, async function () {
  if (!B.serverBundle) return false;
  const delBtns = await B.chrome.evaluate('Array.prototype.slice.call(' + IN + '("button")).filter(function (b) { return b.offsetParent !== null && /delete/i.test(b.textContent); }).length');
  return delBtns === 0 || false;
}, test.limit.quick);
test.run('a server\'s bundle has its branches there to read, under its label', 0.2, async function () {
  if (!B.serverBundle) return false;
  return (await pageText()).indexOf(B.serverBundle.label) !== -1 || false;
}, test.limit.quick);
test.run('the node refuses the delete of a server\'s bundle at the door, with a code', 0.8, async function () {
  if (!B.serverBundle) return false;
  const refused = await home('spirit.bundle.delete', { owner: B.serverBundle.owner, label: B.serverBundle.label });
  return refused.status >= 400 && refused.status < 500 && !!(refused.body && refused.body.code) ? true : false;
}, test.limit.quick);

// goal/G41.32: with no tabContainer configured, the pane lists and a press throws nothing
// "in the agent app, this will be the tabContainer in the center tab of the workBench, oos for this item. and Edit/Delete
// in the bundleSelector:pane go anyway."
test.run('a bundle editor with no tabContainer configured lists the bundles with no Edit or Delete either', 0.2, async function () {
  if (!B.page) return false;
  B.mark = B.chrome.heard.length;
  await B.chrome.evaluate('Promise.resolve(window.spirit.requireScript("spirit/element/bundleEditor/script.js")).then(function (BE) { var h = document.createElement("div"); h.id = "zzAgentLike"; h.style.cssText = "position:absolute;left:0;top:0;width:100%;height:300px;background:#fff;z-index:10000"; document.body.appendChild(h); BE.create(h, {}); return true; })');
  await waitFor(function () { return B.chrome.evaluate('(function () { ' + LEAF + ' return !!leaf("zzOne", "#zzAgentLike"); }())'); }, 5000);
  const noBtn = await B.chrome.evaluate('Array.prototype.slice.call(document.querySelectorAll("#zzAgentLike button")).filter(function (b) { return /^(Edit|Delete)$/.test(b.textContent.trim()); }).length');
  return noBtn === 0 || false;
}, test.limit.quick);
test.run('a row in that bundle editor is pressed', 0.2, async function () {
  if (!B.page) return false;
  const pressed = await click('zzOne', '#zzAgentLike');
  await H.sleep(500);
  return pressed || false;
}, test.limit.quick);
test.run('a press on a row throws nothing', 0.2, function () {
  if (!B.page) return false;
  const threw = B.chrome.heard.slice(B.mark).filter(function (x) { return x.method === 'Runtime.exceptionThrown'; });
  return !threw.length || false;
}, test.limit.quick);

// ── THE WRAPPER PART (once its own file; one test file per script: spirit/test/TEST_SYSTEM.md) ──
// Grants IN spirit/app/, A WRAPPER MOUNTED THE NEW SHELL'S WAY (goal/G43.24, requirements 1 to 7; spec: ./element.md, section "wrapper"): the
// tests of spirit/app/grants/element/script.js and its grants.json. Andy: "i just moved them, didn't fix the manifest.", "no i want those apps
// to basically be wrappers for spirit/element/ things....", and "box that these apps must mount in the new format of the new
// shell." The tree read as it is, its own test run, then a real node on a scratch copy of the tree's files and real clicks in
// a real Chrome on / (spirit/shell/face.html), on the shell app as boot.js draws it. Neither Andy's node nor an agent's is touched.
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); } catch (e) { return ''; } }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
// The box, requirement 1: "Icon and label as they were: Info ℹ️, Grants 🔒".
const NAME = 'grants';
const WANT = { label: 'Grants', icon: '🔒' };
const APP_DIR = path.join(RUN, 'spirit', 'app', NAME);
// An app is known by its id, its folder's path in dots (goal/G49.19): the key its row and its tile carry.
const KEY = 'spirit.app.' + NAME;
const FILE_KEY = 'spirit.app.file';
async function wcall(base, verb, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
}
async function wboot(run) {
  const port = await H.freePort();
  const child = LABH.startNodeOn(run, port);
  const base = 'http://127.0.0.1:' + port;
  const up = await H.until(function () { return wcall(base, 'spirit.branch').then(function (r) { return r.status === 200; }); }, 60000);
  return { child: child, base: base, up: !!up };
}
// THE PAGE'S HANDS: everything judged is what shows in #zzBox; a hidden layer never counts.
const HANDS = '(function () {' +
  'function box() { return document.getElementById("zzBox"); }' +
  'function seen(e) { return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden"; }' +
  'function all(sel) { var b = box(); return b ? Array.prototype.slice.call(b.querySelectorAll(sel)).filter(seen) : []; }' +
  'window.__t = {' +
  '  text: function () { var b = box(); return b ? String(b.innerText || "").replace(/\\s+/g, " ") : ""; },' +
  '  tiles: function () { return all(".app-icon[data-key]").map(function (t) { return t.getAttribute("data-key"); }); },' +
  '  tile: function (k) { var t = all(".app-icon[data-key]").filter(function (e) { return e.getAttribute("data-key") === k; })[0]; if (!t) return false; t.click(); return true; },' +
  '  bars: function () { return all("button").filter(function (b) { return String(b.textContent).trim() === "✕" && !/clear$/.test(b.id || ""); }).map(function (b) { return String(b.parentElement.innerText || "").replace("✕", "").replace(/\\s+/g, " ").trim(); }); },' +
  '  close: function (label) { var b = all("button").filter(function (b) { return String(b.textContent).trim() === "✕" && !/clear$/.test(b.id || "") && String(b.parentElement.innerText || "").indexOf(label) !== -1; }); if (!b.length) return false; b[b.length - 1].click(); return true; },' +
  '  count: function (sel) { return all(sel).length; },' +
  '  buttons: function () { return all("button").map(function (b) { return String(b.textContent).replace(/\\s+/g, " ").trim(); }); },' +
  '  tabs: function () { return all("button.tab-button[data-tab]").map(function (b) { return String(b.textContent).replace(/\\s+/g, " ").trim(); }); },' +
  '}; return "hands"; }())';
// What the wrapper part's world made.
const R = {};
const T = function (expr) { return R.c.evaluate('window.__t.' + expr); };
const wwaitFor = function (expr, ms) { return H.until(function () { return R.c.evaluate('(function () { with (window.__t) { return !!(' + expr + '); } }())'); }, ms || 8000); };

{
  test.after(async function () {
    try { if (R.c && R.c.sock) R.c.sock.close(); } catch (e) { /* gone */ }
    try { if (R.c && R.c.kid) R.c.kid.kill(); } catch (e) { /* gone */ }
    if (R.N) await stop(R.N.child);
    if (R.s) { try { LABH.freeTree(R.s); } catch (e) { /* scratch */ } }
  });

  // wrapper: Grants in spirit/app/, a wrapper mounted the new shell's way (goal/G43.24)
  // the box, 1: "each app has its <name>.json in the spirit/app form, as icons.json and file.json have it"
  // ITS MANIFEST, FLAT (goal/G49.32; goal/G49.29, box v15): manifest.json is icon, label and intrinsic, as file's is; what kind of
  // app it is, its folders say (spirit.appParts).
  const PARTS = SPIRIT.appParts('spirit/app/' + NAME);
  const partThere = function (rel) { return fs.existsSync(path.join(RUN, rel)); };
  test.run('file\'s manifest.json, the form, is icon, label and intrinsic', 0.2, function () {
    R.fileJson = readJson(path.join(RUN, 'spirit', 'app', 'file', 'manifest.json')) || {};
    return same(Object.keys(R.fileJson).sort(), ['icon', 'intrinsic', 'label']) || false;
  }, test.limit.quick);
  test.run('spirit/app/grants/manifest.json is there and reads', 0.2, function () {
    R.j = readJson(path.join(APP_DIR, 'manifest.json'));
    return !!R.j || false;
  }, test.limit.quick);
  test.run('its manifest.json is the icon 🔒, the label Grants, and intrinsic true', 0.2, function () {
    if (!R.j) return false;
    return (R.j.icon === WANT.icon && R.j.label === WANT.label && R.j.intrinsic === true) || false;
  }, test.limit.quick);
  test.run('its face is its element/script.js', 0.2, function () {
    if (!R.j) return false;
    return partThere(PARTS.face) || false;
  }, test.limit.quick);
  // Every manifest's shell.true went with every shell choice (goal/G49.4, 4044a0765: one hard-coded shell).
  test.run('it shows in the shell: spirit.isAppPath takes it, an app of the new format by its face, and no grants.json is left', 0.2, function () {
    if (!R.j) return false;
    const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
    return (SPIRIT.isAppPath('spirit/app/' + NAME, partThere, read) === true && !partThere('spirit/app/' + NAME + '/' + NAME + '.json')) || false;
  }, test.limit.quick);
  test.run('the node mounts no server for it: no server/script.js and no cgi/script.js', 0.2, function () {
    if (!R.j) return false;
    return (!partThere(PARTS.server) && !partThere(PARTS.cgi)) || false;
  }, test.limit.quick);
  test.run('its manifest.json holds what file\'s holds, nothing of the old form', 0.2, function () {
    if (!R.j) return false;
    return same(Object.keys(R.j).sort(), Object.keys(R.fileJson).sort()) || false;
  }, test.limit.quick);
  test.run('the old description sentence goes, and its manifest.json holds none', 0.2, function () {
    if (!R.j) return false;
    return JSON.stringify(R.j).indexOf('"description"') === -1 || false;
  }, test.limit.quick);

  // the box, 6: "each app's <name>.js only loads spirit/element/ parts (spirit.require) and mounts them into its container"
  test.run('its element/script.js is there', 0.2, function () {
    R.c0 = code(path.join(APP_DIR, 'element', 'script.js'));
    return R.c0.length > 0 || false;
  }, test.limit.quick);
  test.run('it loads only spirit/element/ parts, through spirit.requireScript', 0.2, function () {
    if (!R.c0) return false;
    // What it loads: every script it names, and every spirit.requireScript.
    const named = (R.c0.match(/['"][^'"\n]*\.js['"]/g) || []).map(function (s) { return s.slice(1, -1); }).filter(function (s) { return s !== 'element.js' && s !== 'spirit/app/' + NAME + '/element.js' && s !== 'spirit/app/' + NAME + '/element/script.js'; }); // goal/G43.32, decided 5: its own path is where it places itself, no load
    const asks = (R.c0.match(/\brequire(?:Script)?\s*\(/g) || []).length;
    const strays = named.filter(function (s) { return !/^spirit\/element\/[^]+\.js$/.test(s); });
    return asks > 0 && named.length > 0 && !strays.length ? true : false;
  }, test.limit.quick);
  test.run('it loads no data branch of its own: it names no data.js script', 0.2, function () {
    if (!R.c0) return false;
    return !/\bdata\.js\b/.test(R.c0) || false;
  }, test.limit.quick);
  test.run('it calls no verb of its own', 0.2, function () {
    if (!R.c0) return false;
    const verbs = [/\.verb\s*\(/, /\bspirit\.outcome\b/, /\bcallDialog\b/, /\bfetch\s*\(/, /\brelay\W{1,4}status\b/, /\bnode\W{1,4}card\b/, /\bauth\W{1,4}(search|grant|revoke)\b/, /\bspirit\W{1,4}grant\W{1,4}(search|add|delete)\b/]
      .filter(function (re) { return re.test(R.c0); });
    return !verbs.length || false;
  }, test.limit.quick);
  test.run('as a wrapper, it draws no markup of its own', 0.2, function () {
    if (!R.c0) return false;
    const markup = R.c0.match(/['"][^'"\n]*<(div|span|button|input|table|b)\b[^'"\n]*['"]/g) || [];
    return !markup.length || false;
  }, test.limit.quick);

  // the box, 7: "no spirit.shell.activateApp, the old shell's way"
  test.run('it mounts through no spirit.shell.activateApp', 0.2, function () {
    const c0 = R.c0 || '';
    return c0.length > 0 && !/\bactivateApp\b/.test(c0) && !/\bspirit\.shell\b/.test(c0) ? true : false;
  }, test.limit.quick);

  // Its own test running from its new place, and no file naming its old shell/ folder (the box, 4 and 5): the move is long
  // done and shell/ is gone; a require of a file that is not there is the general test's (goal/G47.1).

  test.run('a scratch node comes up', 0.2, async function () {
    await closeBundleWorld();
    R.s = scratch();
    R.N = await wboot(R.s.run);
    return R.N.up || false;
  }, test.limit.slow, { why: 'it starts a scratch node' });

  // the box, 2: intrinsic "as spirit/app apps say it": the node says so
  test.run('the node lists Files as intrinsic', 0.2, async function () {
    if (!R.N || !R.N.up) return false;
    const listed = await wcall(R.N.base, 'spirit.app.search', { q: '' });
    R.rows = {};
    ((listed.body && listed.body.items) || []).forEach(function (i) { R.rows[i.key] = parsed(i.label) || {}; });
    return !!R.rows[FILE_KEY] && R.rows[FILE_KEY].intrinsic === true ? true : false;
  }, test.limit.quick);
  test.run('the node lists grants intrinsic, so always active', 0.2, function () {
    if (!R.rows) return false;
    return !!R.rows[KEY] && R.rows[KEY].intrinsic === true && R.rows[KEY].active === true ? true : false;
  }, test.limit.quick);

  test.run('the wrapper\'s Chrome page opens', 0.2, async function () {
    if (!R.N || !R.N.up) return false;
    const where = H.findChrome();
    if (!where) return false;
    const c = await H.chromePage(where);
    if (c.error) return false;
    R.c = c;
    return true;
  }, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
  test.run('the wrapper\'s face page has its spirit', 0.2, async function () {
    if (!R.c) return false;
    await R.c.send('Page.navigate', { url: R.N.base + '/' });
    R.page = !!(await H.until(function () { return R.c.evaluate('!!(window.spirit && window.spirit.readyPromise && window.spirit.eventStream && document.body && document.readyState !== "loading")'); }, 20000));
    if (R.page) await R.c.evaluate(HANDS);
    return R.page || false;
  }, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });

  // the box, 7: "its <name>.js sets spirit.elements.<name> = { create(container, opts) -> { destroy() } }"
  test.run('its element\'s create draws into the container it is given and answers destroy', 0.2, async function () {
    if (!R.page) return false;
    const made = await R.c.evaluate('(function () { var b = document.createElement("div"); b.id = "zzOwn"; b.style.cssText = "position:absolute;left:0;top:0;width:50%;height:50%"; document.body.appendChild(b); var p; try { p = spirit.requireScript("spirit/app/' + NAME + '/element/script.js"); } catch (e) { return false; } return Promise.resolve(p).then(function (E) { if (!E || typeof E.create !== "function") return false; var m = E.create(b, {}); if (!m || typeof m.destroy !== "function") return false; return new Promise(function (r) { setTimeout(r, 2500); }).then(function () { var drew = b.innerHTML.length > 0; m.destroy(); b.remove(); return drew ? "ok" : false; }); }, function () { b.remove(); return false; }); }())');
    return made === 'ok' || false;
  }, test.limit.slow, { why: 'it loads the element in Chrome and draws it' });

  // the box, 3: "both show in the shell as before: a tile each, and each opens as it did"
  // The shell app, as boot.js hands it the page's app area, here in a box of its own over the page.
  test.run('the shell draws its tiles, Files among them', 0.2, async function () {
    if (!R.page) return false;
    const shell = await R.c.evaluate('(function () { var old = document.getElementById("zzBox"); if (old) old.remove(); var b = document.createElement("div"); b.id = "zzBox"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;background:#fff;z-index:9999;display:flex;flex-direction:column"; document.body.appendChild(b); return spirit.requireScript("spirit/element/script.js").then(function (E) { window.__shell = E.create(b); return "made"; }, function () { return false; }); }())');
    return shell === 'made' && await wwaitFor('tiles().indexOf("' + FILE_KEY + '") !== -1', 10000) ? true : false;
  }, test.limit.quick);
  test.run('Grants has its tile, with nothing pressed', 0.2, async function () {
    if (!R.page) return false;
    return await wwaitFor('tiles().indexOf("' + KEY + '") !== -1', 6000) ? true : false;
  }, test.limit.quick);

  // Grants opens as it did: its Grants and Bundles tabs, the panel configured.
  test.run('Grants\' tile opens Grants with its Grants and Bundles tabs', 0.2, async function () {
    if (!R.page) return false;
    const grPressed = await T('tile("' + KEY + '")');
    R.grOpen = grPressed && await wwaitFor('tabs().indexOf("Grants") !== -1 && tabs().indexOf("Bundles") !== -1', 10000);
    return R.grOpen ? true : false;
  }, test.limit.quick);
  test.run('its Grants tab draws the grants panel, configured', 0.2, async function () {
    if (!R.page) return false;
    await H.sleep(1500);
    const grText = await T('text()');
    return R.grOpen && !/not configured|could not be loaded/i.test(grText) ? true : false;
  }, test.limit.slow, { why: 'it waits 1.5 s for the panel to draw' });
  test.run('over the tiles one bar is in view, 🔒 Grants', 0.2, async function () {
    if (!R.page) return false;
    const grBars = await T('bars()');
    return R.grOpen && grBars.length === 1 && grBars[0] === WANT.icon + ' Grants' ? true : false;
  }, test.limit.quick);
}
