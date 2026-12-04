'use strict';

// spirit/run/spirit/app/client/test/script.js
// THE APP CACHE HOLDS THE NODE'S APP ROWS AS THE NODE SENDS THEM (spec: ./script.md). A real Chrome on a scratch node's face page:
// the app list is drawn, then the node's 'apps' job replaces the rows (a label written through app.label), and the rows the page
// holds are judged against the row spirit/app/manager/script.js makes: the old run and runOnly went with goal/G49.31 and G49.32
// ("the app manager's rows: cgi in place of run; runOnly goes"). Neither Andy's node nor an agent's is touched.

const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until, sleep } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

const APPS = path.join(RUN, 'spirit', 'app');
// An app's key is its id, its folder's path in dots (goal/G49.19): spirit.app.publishData for spirit/app/publishData.
const idOf = function (n) { return 'spirit.app.' + n; };

// One test.run per test (goal/G47.2). What the world made, for the tests after it.
const W = {};
test.after(async function () {
  const chrome = W.chrome || {}, node = W.node || {};
  try { if (chrome.sock) chrome.sock.close(); } catch (e) { /* gone */ }
  try { if (chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (node.child) node.child.kill(); } catch (e) { /* gone */ }
  await sleep(300);
  try { if (node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
  try { if (chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) { /* scratch */ }
});
const ask = async function (verb, args) { const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) }); try { return { status: r.status, body: JSON.parse(await r.text()) }; } catch (e) { return { status: r.status, body: null }; } };
// The app branch's reads at its client's path, spirit.app.client (goal/G49.23: the store hands out no branch by name).
const held = function () { return W.chrome.evaluate('JSON.stringify(spirit.app.client.rows())').then(function (t) { try { return JSON.parse(t) || {}; } catch (e) { return {}; } }); };
// The app detail, made now: its Activate row reads the app cache as the job left it (no list on the page to ask again).
const activateUnder = function (expr) { return W.chrome.evaluate('(function () { var root = ' + expr + '; if (!root) return null; return Array.prototype.filter.call(root.querySelectorAll("*"), function (e) { return !e.children.length && /^\\s*(de)?activate\\b/i.test(String(e.textContent || "")) && e.offsetParent !== null; }).length; }())'); };
const detailOf = function (key, label) { return W.chrome.evaluate('(function () { var old = document.getElementById("detail"); if (window.det) { window.det.destroy(); } if (old) old.remove(); var c = document.createElement("div"); c.id = "detail"; document.body.appendChild(c); window.det = spirit.element.search.app.detail.create(c, { row: ' + JSON.stringify({ key: key, label: label }) + ', panel: true }); return true; }())'); };
// THE NODE'S APP ROW (spirit/app/manager/script.js rowOf): these fields and no other; run and runOnly went (goal/G49.31, G49.32).
const ROW_FIELDS = ['active', 'branch', 'cgi', 'icon', 'intrinsic', 'key', 'label', 'nodeMount', 'nodeRemote', 'shellMount'];
const sameFields = function (r) { return !!r && JSON.stringify(Object.keys(r).sort()) === JSON.stringify(ROW_FIELDS); };
test.run('the tree has an app with a face that may be activated, and a cgi app', 0.2, function () {
  // The tree's apps, each by its manifest.json and its folders (goal/G49.29): one with a face, not intrinsic, that may be
  // activated; and one with a cgi/script.js, switched on like any other app (goal/G49.31).
  const own = W.own = fs.readdirSync(APPS).filter(function (n) { return fs.existsSync(path.join(APPS, n, 'manifest.json')); }).map(function (n) {
    let j = {};
    try { j = JSON.parse(fs.readFileSync(path.join(APPS, n, 'manifest.json'), 'utf8')); } catch (e) { j = {}; }
    return { key: idOf(n), label: String(j.label || n), intrinsic: j.intrinsic === true,
      face: fs.existsSync(path.join(APPS, n, 'element', 'script.js')), cgi: fs.existsSync(path.join(APPS, n, 'cgi', 'script.js')) };
  });
  W.plain = own.filter(function (a) { return a.face && !a.intrinsic && !a.cgi; })[0];
  W.cgi = own.filter(function (a) { return a.cgi && !a.face; })[0];
  W.apps = !!W.plain && !!W.cgi;
  return W.apps || false;
}, test.limit.quick);
test.run('a scratch node comes up with a Chrome page on its face', 0.2, async function () {
  if (!W.apps) return false;
  W.node = await scratchNode();
  W.chrome = await chromePage(findChrome());
  if (!W.node.up || W.chrome.error) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  await until(function () { return W.chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  W.up = true;
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and opens a page in Chrome' });
test.run('the app search and the app detail load', 0.2, async function () {
  if (!W.up) return false;
  const loaded = await W.chrome.evaluate('window.spirit.readyPromise.then(function () { return Promise.all([spirit.requireScript("spirit/element/search/app/script.js"), spirit.requireScript("spirit/element/search/app/detail/script.js")]); }).then(function () { return "loaded"; }, function () { return false; })');
  W.loaded = loaded === 'loaded';
  return W.loaded || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
// MOVED HERE FROM spirit/client/test/script.js (goal/G47.1, Andy: "WHERE DOES THIS STUFF BELONG?????????????"): spirit.app is the app
// branch's object, not data.js's, so its rules stand in the app branch's own test.
// Andy: "the helpes must not be words there either, this goes for all spirit.app contained objects."
// spirit.app: no helper is a word, on it or on an app it holds. The auto-verbs every bound branch has, remote, listener,
// subscribe and unsubscribe (spirit.js, goal/G47.5), and verb (goal/G49.45, box point 2: "The spirit object offers it on every
// branch (spirit.bundle.verb())"), are its verbs, not helpers, and are left out.
// WHAT IS AN APP, THE SYSTEM SAYS (goal/G49.23; Andy: "the test should only assert how the system must work, and the
// system has clear rules for old and new format branches and apps", "another fucking hardcoded list (in the tests) that
// will fucking break as soon as somebody makes and app at spirit/shitstrom/client/"): the apps are what the app branch's
// search answers (its searchApp, on a page), wherever in the tree they stand; each is judged at its own path on the spirit object. Nothing is named.
// goal/G43.32, the box: "Monitor too: its createApp becomes its element.js, and appSelector's createApp path goes."
test.run('spirit.app holds keys, and no app in it has a createApp, monitor\'s being its element.js', 0.2, async function () {
  if (!W.up) return false;
  try { W.onApp = JSON.parse(await W.chrome.evaluate('(function () { var S = window.spirit; var APPS = []; return Promise.all(["spirit/app/monitor/element/script.js"].map(function (p) { return Promise.resolve(S.requireScript(p)).then(null, function () { return null; }); })).then(function () {' +
    ' return Promise.resolve(S.requireScript("spirit/app/script.js")).then(function (b) { return b.searchApp({ q: "" }); }).then(function (r) { var rows = (r && (r.items || r.rows)) || (Array.isArray(r) ? r : []); APPS = rows.map(function (x) { return String((x && (x.key || (x.row && x.row.key))) || ""); }).filter(Boolean); }); }).then(function () {' +
    ' var out = { keys: Object.keys(S.app || {}), words: [] };' +
    ' var AUTO = ["remote", "listener", "subscribe", "unsubscribe", "verb"];' +
    ' out.keys.forEach(function (k) { var v = S.app[k]; if (typeof v === "function" && !/[A-Z]/.test(k) && AUTO.indexOf(k) === -1) out.words.push(k);' +
    ' });' +
    ' out.judged = APPS.length;' +
    ' APPS.forEach(function (key) { var v = key.split(".").slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, S); if (v && typeof v === "object") Object.keys(v).forEach(function (h) { if (typeof v[h] === "function" && !/[A-Z]/.test(h) && AUTO.indexOf(h) === -1) out.words.push(key + "." + h); }); });' +
    ' out.apps = out.keys.filter(function (k) { return S.app[k] && typeof S.app[k].createApp === "function"; });' +
    ' return JSON.stringify(out); }); })()')); } catch (e) { W.onApp = null; }
  const onApp = W.onApp || {};
  return Array.isArray(onApp.apps) && !onApp.apps.length && Array.isArray(onApp.keys) && onApp.keys.length > 0 ? true : false;
}, test.limit.quick);
test.run('no helper on spirit.app or on an app it holds is a word', 0.2, function () {
  const onApp = W.onApp || {};
  return Array.isArray(onApp.words) && !onApp.words.length && onApp.judged > 0 ? true : false;
}, test.limit.quick);

test.run('before the job the tiles draw apps', 0.2, async function () {
  if (!W.loaded) return false;
  const chrome = W.chrome, plain = W.plain;
  // The app list in tiles mode, drawn, so the cache holds every row app.search answered, and kept on the page while the job comes.
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "tiles"; document.body.appendChild(c); window.tiles = spirit.element.search.app.create(c, { face: "tiles" }); return true; }())');
  await until(function () { return held().then(function (r) { return !!r[plain.key] && !!r[W.cgi.key]; }); }, 8000);
  await until(function () { return chrome.evaluate('document.querySelectorAll("#tiles *").length > 5'); }, 8000);
  await sleep(1000);
  // From here on: every value the cache holds for the app and the cgi app, and every app label a tile ever draws (a MutationObserver).
  const LABELS = JSON.stringify(W.own.map(function (a) { return a.label; }));
  await chrome.evaluate('(function () { window.seen = {}; window.drawn = []; var want = window.want = ' + LABELS + ';' +
    ' ' + JSON.stringify([plain.key, W.cgi.key]) + '.forEach(function (k) { window.seen[k] = []; spirit.app.client.watch(k, function (r) { window.seen[k].push(r === undefined ? null : r); }); });' +
    ' function look() { var all = document.querySelectorAll("#tiles *"); for (var i = 0; i < all.length; i++) { var t = String(all[i].innerText || "").trim(); if (!all[i].children.length && want.indexOf(t) !== -1 && window.drawn.indexOf(t) === -1) window.drawn.push(t); } }' +
    ' look(); window.before = window.drawn; window.drawn = []; new MutationObserver(look).observe(document.getElementById("tiles"), { childList: true, subtree: true, characterData: true }); return true; }())');
  const before = JSON.parse(await chrome.evaluate('JSON.stringify(window.before)'));
  W.watching = true;
  return before.length > 0 ? true : false;
}, test.limit.slow, { why: 'it draws the tiles on the page and waits for them' });

// the world: the node's apps job replaces the rows the page holds
test.run('a new app.label for the app is taken', 0.2, async function () {
  if (!W.watching) return false;
  W.fresh = W.plain.label + ' ' + process.pid;
  // The observer looks for the new label too, so a tile that paints it is seen.
  await W.chrome.evaluate('window.want.push(' + JSON.stringify(W.fresh) + '), true');
  const wrote = await ask('spirit.app.label', { key: W.plain.key, label: W.fresh });
  return wrote.status === 200 ? true : false;
}, test.limit.quick);
test.run('the apps job reached the page, and the app\'s held row now says its new label', 0.2, async function () {
  if (!W.fresh) return false;
  const plain = W.plain, fresh = W.fresh;
  const replaced = await until(function () { return held().then(function (r) { return !!r[plain.key] && r[plain.key].label === fresh; }); }, 10000);
  if (!replaced) return false;
  await sleep(1500);
  W.seen = JSON.parse(await W.chrome.evaluate('JSON.stringify(window.seen)'));
  return true;
}, test.limit.slow, { why: 'it waits for the apps job to reach the page' });

// THE ROW AS THE NODE SENT IT (spirit/app/manager/script.js rowOf): every value the cache held after the job.
test.run('the apps job wrote the app\'s row', 0.2, function () {
  if (!W.seen) return false;
  return (W.seen[W.plain.key] || []).length > 0 || false;
}, test.limit.quick);
test.run('every row of the app the cache held after the job carries the node row\'s fields and no other, no run or runOnly', 0.2, function () {
  if (!W.seen) return false;
  const values = (W.seen[W.plain.key] || []).filter(Boolean);
  return values.length > 0 && values.every(sameFields) ? true : false;
}, test.limit.quick);
// WHO PAINTS, LISTENS (Andy, G41.32): the tile shows what the stream said, with no search and no redraw.
test.run('once the apps job has reached the page, the app\'s tile shows its new label', 0.2, async function () {
  if (!W.seen) return false;
  W.drawn = JSON.parse(await W.chrome.evaluate('JSON.stringify(window.drawn)'));
  return W.drawn.indexOf(W.fresh) !== -1;
}, test.limit.quick);
test.run('with no list on the page, a second apps job reached it', 0.2, async function () {
  if (!W.seen) return false;
  const plain = W.plain;
  await W.chrome.evaluate('(function () { window.tiles.destroy(); var c = document.getElementById("tiles"); if (c) c.remove(); return true; }())');
  // A second apps job with no list on the page, so nothing asks app.search again: the cache as the job leaves it.
  const fresher = W.fresher = W.fresh + ' again';
  const wrote2 = await ask('spirit.app.label', { key: plain.key, label: fresher });
  const replaced2 = await until(function () { return held().then(function (r) { return !!r[plain.key] && r[plain.key].label === fresher; }); }, 10000);
  await sleep(800);
  W.after = await held();
  return wrote2.status === 200 && replaced2 ? true : false;
}, test.limit.slow, { why: 'it sends a second apps job and waits for it' });
test.run('the cgi app\'s row in the app cache, as the apps job left it, says cgi true and carries the node row\'s fields', 0.2, function () {
  if (!W.after) return false;
  const r = W.after[W.cgi.key];
  return (sameFields(r) && r.cgi === true) ? true : false;
}, test.limit.quick);
test.run('the app\'s detail shows Activate', 0.2, async function () {
  if (!W.after) return false;
  await detailOf(W.plain.key, W.fresher);
  return await until(function () { return activateUnder('document.getElementById("detail")').then(function (n) { return n > 0; }); }, 6000) ? true : false;
}, test.limit.quick);
// A CGI APP IS SWITCHED ON LIKE ANY OTHER (goal/G49.31, box v9): its detail shows Activate too.
test.run('the cgi app\'s detail shows Activate, switched on like any other app', 0.2, async function () {
  if (!W.after) return false;
  await detailOf(W.cgi.key, W.cgi.label);
  return await until(function () { return activateUnder('document.getElementById("detail")').then(function (n) { return n > 0; }); }, 6000) ? true : false;
}, test.limit.slow, { why: 'it opens the detail and waits for its row' });
