'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'search', 'app', 'list', 'script.js');

const APP = { app: LOADER.isAppPath };
const has = function (q) { return fs.existsSync(path.join(RUN, q)); };
const readOf = function (q) { try { return fs.readFileSync(path.join(RUN, q), 'utf8'); } catch (e) { return null; } };
const DIRS = [];
(function walk(rel) {
  let names = [];
  try { names = fs.readdirSync(path.join(RUN, rel), { withFileTypes: true }); } catch (e) { return; }
  names.forEach(function (d) {
    if (!d.isDirectory() || d.name === '.git') return;
    const r = rel + '/' + d.name;
    if (APP.app(r, has, readOf)) DIRS.push(r);
    walk(r);
  });
}('spirit'));
const TREE = DIRS.map(function (dir) {
  let held = null;
  try { held = JSON.parse(readOf(dir + '/manifest.json')); } catch (e) { held = null; }
  return { key: dir.split('/').join('.'), tile: has(dir + '/element/script.js') && !(held && held.runArguments === true) };
});
const keysOf = function (f) { return TREE.filter(f).map(function (a) { return a.key; }).sort(); };

let node, chrome, loaded, made;
const shown = function (id) { return chrome.evaluate('(function () { var b = document.getElementById(' + JSON.stringify(id) + '); if (!b) return []; var out = []; Array.prototype.forEach.call(b.querySelectorAll("[data-key]"), function (r) { if (!r.getClientRects().length) return; var k = r.getAttribute("data-key"); if (out.indexOf(k) === -1) out.push(k); }); return out.sort(); }())'); };
const fieldsOf = function (id) { return chrome.evaluate('(function () { var r = Array.prototype.filter.call(document.getElementById(' + JSON.stringify(id) + ').querySelectorAll("tr[data-key]"), function (x) { return x.getClientRects().length; })[0]; return r ? Array.prototype.map.call(r.querySelectorAll("td[data-field]"), function (td) { return td.getAttribute("data-field"); }) : null; }())'); };
const make = function (id, opts) { return chrome.evaluate('(function () { var c = document.createElement("div"); c.id = ' + JSON.stringify(id) + '; c.style.cssText = "position:relative;width:900px;height:700px;display:flex;"; document.body.appendChild(c); window[' + JSON.stringify(id) + '] = spirit.element.search.app.list.create(c, ' + opts + '); var m = window[' + JSON.stringify(id) + ']; return !!m && !!m.list && typeof m.refresh === "function" && typeof m.destroy === "function"; }())'); };
const openDropdown = function (id) { return chrome.evaluate('(function () { var f = document.getElementById(' + JSON.stringify(id) + ').querySelector("button[id$=\\"field\\"]"); if (!f) return false; f.click(); return true; }())'); };

test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});

test.run('a scratch node comes up, with Chrome on its face page', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  node = await providedNode();
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
test.run('it loads through spirit.requireScript and is spirit.element.search.app.list', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  loaded = await chrome.evaluate('spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/list/script.js"); }).then(function () { var L = spirit.element.search.app.list; return !!(L && typeof L.create === "function"); }, function () { return false; })');
  return loaded === true || false;
}, test.limit.slow, { why: 'it loads the script into the page from the node' });

test.run('create, given a host and options, answers an object holding list, refresh and destroy', 0.2, async function () {
  if (loaded !== true) return false;
  await chrome.evaluate('(function () { window.asked = []; var real = spirit.app.searchApp; spirit.app.searchApp = function (a) { window.asked.push(a); return real.call(spirit.app, a); }; window.picks = []; return true; }())');
  made = await make('pane', '{ face: "pane", pick: function (row, key) { window.picks.push({ row: row, key: key }); } }');
  return made === true || false;
}, test.limit.quick);
const owned = function (a) { return /^spirit\.app\.[^.]+\./.test(a.key); };
const JOBS = '(function () { var bs = Array.prototype.slice.call(document.getElementById("pane").querySelectorAll("button[data-filter]")).filter(function (b) { return /jobs of apps/i.test(String(b.innerText || b.textContent || "")); }); return bs.length ? bs[0] : null; }())';
test.run('as a pane it lists the apps of the tree that belong to no other app: those with more than one name after spirit.app are left out', 0.2, async function () {
  if (made !== true) return false;
  const want = keysOf(function (a) { return !owned(a); });
  const ok = await until(function () { return shown('pane').then(function (k) { return JSON.stringify(k) === JSON.stringify(want); }); }, 10000);
  return (!!ok && want.length < TREE.length && TREE.some(owned)) || false;
}, test.limit.slow, { why: 'it waits for the pane to list the apps' });
test.run('the pane has a toggle, "jobs of apps", off at the start', 0.2, async function () {
  if (made !== true) return false;
  const on = await chrome.evaluate('(function () { var b = ' + JOBS + '; return b ? { found: true, text: String(b.innerText || b.textContent || ""), pressed: b.getAttribute("aria-pressed") } : { found: false }; }())');
  return (!!on && on.found === true && on.pressed !== 'true' && !/🟢/.test(on.text)) || false;
}, test.limit.quick);
test.run('pressing "jobs of apps" lists every app of the tree, owned ones too; pressing it again takes them out', 0.2, async function () {
  if (made !== true) return false;
  const all = keysOf(function () { return true; });
  const top = keysOf(function (a) { return !owned(a); });
  const press = function () { return chrome.evaluate('(function () { var b = ' + JOBS + '; if (!b) return false; b.click(); return true; }())'); };
  if (!(await press())) return false;
  const shownAll = await until(function () { return shown('pane').then(function (k) { return JSON.stringify(k) === JSON.stringify(all); }); }, 10000);
  if (!(await press())) return false;
  const backTop = await until(function () { return shown('pane').then(function (k) { return JSON.stringify(k) === JSON.stringify(top); }); }, 10000);
  return (!!shownAll && !!backTop) || false;
}, test.limit.slow, { why: 'it presses the toggle twice and waits for the list each time' });
test.run('it asks app.search with a search string and nothing more', 0.2, async function () {
  if (made !== true) return false;
  const asked = JSON.parse(await chrome.evaluate('JSON.stringify(window.asked)'));
  return (asked.length > 0 && asked.every(function (a) { return JSON.stringify(Object.keys(a)) === '["q"]' && typeof a.q === 'string'; })) || false;
}, test.limit.quick);
test.run('as a pane each row has the icon, the label, and the active cell at its end', 0.2, async function () {
  if (made !== true) return false;
  const f = await fieldsOf('pane');
  return JSON.stringify(f) === JSON.stringify(['icon', 'label', 'active']) || false;
}, test.limit.quick);
test.run('a press on a row hands the row and its key to pick', 0.2, async function () {
  if (made !== true) return false;
  await chrome.evaluate('(function () { var r = document.getElementById("pane").querySelector("tr[data-key=\\"spirit.app.grants\\"] td[data-field=\\"label\\"]"); if (r) r.click(); return !!r; }())');
  const ok = await until(function () { return chrome.evaluate('window.picks.length > 0 && window.picks[0].key === "spirit.app.grants"'); }, 3000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the press to reach pick' });
test.run('refresh asks app.search again', 0.2, async function () {
  if (made !== true) return false;
  const again = await chrome.evaluate('(function () { var n = window.asked.length; window.pane.refresh(); return new Promise(function (r) { setTimeout(function () { r(window.asked.length > n); }, 800); }); }())');
  return again === true || false;
}, test.limit.slow, { why: 'it refreshes and waits 800 ms for the ask' });

test.run('as tiles it shows only the active apps with a face, element/script.js', 0.2, async function () {
  if (loaded !== true) return false;
  await make('tiles', '{ face: "tiles" }');
  const active = JSON.parse(await chrome.evaluate('(function () { var r = spirit.app.client.rows() || {}; return JSON.stringify(Object.keys(r).filter(function (k) { return r[k] && r[k].active === true; })); }())'));
  const want = keysOf(function (a) { return a.tile && active.indexOf(a.key) !== -1; });
  const ok = await until(function () { return shown('tiles').then(function (k) { return JSON.stringify(k) === JSON.stringify(want); }); }, 10000);
  return (!!ok && want.length > 0 && want.length < keysOf(function (a) { return a.tile; }).length) || false;
}, test.limit.slow, { why: 'it waits for the tiles to show' });
test.run('as a dropdown it lists apps of the tree', 0.2, async function () {
  if (loaded !== true) return false;
  await make('drop', '{ face: "dropdown" }');
  await openDropdown('drop');
  await until(function () { return shown('drop').then(function (k) { return k.length > 1; }); }, 10000);
  const k = await shown('drop');
  const all = keysOf(function () { return true; });
  return (k.length > 1 && k.every(function (x) { return all.indexOf(x) !== -1; })) || false;
}, test.limit.slow, { why: 'it waits for the dropdown to list apps' });
test.run('as a dropdown each row shows the icon and the label only', 0.2, async function () {
  if (loaded !== true) return false;
  const f = await fieldsOf('drop');
  return JSON.stringify(f) === JSON.stringify(['icon', 'label']) || false;
}, test.limit.quick);
test.run('the server filter is hidden by default, and shown by servers: true; the jobs of apps toggle stands in both', 0.2, async function () {
  if (loaded !== true) return false;
  await make('servers', '{ face: "pane", servers: true }');
  await until(function () { return shown('servers').then(function (k) { return k.length > 1; }); }, 10000);
  const n = await chrome.evaluate('[document.getElementById("pane").querySelectorAll("button[data-filter]").length, document.getElementById("servers").querySelectorAll("button[data-filter]").length]');
  return JSON.stringify(n) === '[1,2]' || false;
}, test.limit.slow, { why: 'it waits for the list with servers to draw' });
test.run('destroy leaves its host empty', 0.2, async function () {
  if (made !== true) return false;
  const empty = await chrome.evaluate('(function () { window.pane.destroy(); var b = document.getElementById("pane"); return b.innerHTML === ""; }())');
  return empty === true || false;
}, test.limit.quick);
