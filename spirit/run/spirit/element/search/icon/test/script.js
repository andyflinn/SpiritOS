'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const SET = 'spirit/iconSet.json';
function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

const SHOWN = 128;
let set = {}, glyphs = [], N, chrome, left, made, rows, offered, want;
const ASKS = 'window.spirit.readyPromise.then(function () { window.__asks = []; return Promise.resolve(window.spirit.requireScript("spirit/fs/script.js")).then(function (f) { var read = f.loadFile; f.loadFile = function (p) { window.__asks.push(String(p)); return read.apply(this, arguments); }; }); })';

test.after(function () {
  if (chrome && chrome.kid) chrome.kid.kill();
  if (N && N.child) N.child.kill();
  try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (N && N.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(N); } catch (e) {  }
});
test.run('a scratch node comes up, with Chrome on its face page', 0.2, async function () {
  set = parsed(fs.readFileSync(path.join(RUN, SET), 'utf8')) || {};
  glyphs = Object.keys(set);
  const where = findChrome();
  if (!where) return false;
  N = await providedNode();
  if (!N.up) return false;
  const c = await providedPage(where);
  if (c.error) { if (c.kid) chrome = c; return false; }
  chrome = c;
  await chrome.send('Page.navigate', { url: N.base + '/' });
  await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  rows = async function () {
    await chrome.evaluate('(function () { var f = window.__root.querySelector("button[id$=field]"); var p = f && document.getElementById(f.id.replace(/field$/, "popup")); if (f && p && p.hidden) f.click(); })()');
    return parsed(await chrome.evaluate('JSON.stringify((function () { var f = window.__root.querySelector("button[id$=field]"); var p = f && document.getElementById(f.id.replace(/field$/, "popup")); return [].map.call(p ? p.querySelectorAll("tr[data-key]") : [], function (r) { return r.getAttribute("data-key"); }); })())')) || [];
  };
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
test.run('the icon selector is made on the page', 0.2, async function () {
  if (!rows) return false;
  left = glyphs[0];
  made = await chrome.evaluate(ASKS + '.then(function () {' +
    ' return window.spirit.requireScript("spirit/element/search/icon/script.js"); }).then(function () { var box = document.body.appendChild(document.createElement("div")); box.style.cssText = "position:fixed;left:0;top:0;width:400px;z-index:99999";' +
    ' window.__root = window.spirit.element.search.icon.create(box, { exclude: [' + JSON.stringify(left) + '] }); return "made"; })').catch(function () { return null; });
  return made === 'made' ? true : false;
}, test.limit.slow, { why: 'it loads the selector into the page from the node' });
test.run('it reads the icon set file and no other, through spirit.fs.api.loadFile', 0.2, async function () {
  if (made !== 'made') return false;
  await until(function () { return chrome.evaluate('window.__asks.length > 0'); }, 8000);
  await until(function () { return rows().then(function (r) { return r.length > 0; }); }, 8000);
  offered = await rows();
  const asks = (parsed(await chrome.evaluate('JSON.stringify(window.__asks)')) || []).filter(function (p) { return /iconSet\.json$/.test(p); });
  return JSON.stringify(asks) === JSON.stringify([SET]) ? true : false;
}, test.limit.long, { why: 'it waits for the page to read the icon set' });
test.run('it offers the icons of that file, up to the 128 rows a search shows', 0.2, function () {
  if (!offered) return false;
  want = glyphs.filter(function (g) { return g !== left; });
  return offered.length === Math.min(SHOWN, want.length) ? true : false;
}, test.limit.quick);
test.run('it offers nothing but the icons of that file', 0.2, function () {
  if (!offered || !want) return false;
  return offered.length > 0 && offered.every(function (g, i) { return want.indexOf(g) !== -1 && offered.indexOf(g) === i; }) ? true : false;
}, test.limit.quick);
test.run('an excluded glyph stays off it', 0.2, function () {
  if (!offered) return false;
  return offered.indexOf(left) === -1 ? true : false;
}, test.limit.quick);
test.run('it draws no list of its own, because its popup is the icons list\'s dropdown', 0.2, async function () {
  if (made !== 'made') return false;
  const own = await chrome.evaluate('window.__root.querySelectorAll(".icon-selector-row, .icon-selector-list").length');
  return own === 0 ? true : false;
}, test.limit.quick);
test.run('a pick makes its value that glyph, with one bubbling change', 0.2, async function () {
  if (made !== 'made') return false;
  const pickedNow = await chrome.evaluate('(function () { var n = 0; window.__root.parentNode.addEventListener("change", function () { n += 1; }); var f = window.__root.querySelector("button[id$=field]"); var p = document.getElementById(f.id.replace(/field$/, "popup")); var r = p.querySelector("tr[data-key]"); var g = r.getAttribute("data-key"); r.click(); return new Promise(function (res) { setTimeout(function () { res(JSON.stringify({ value: window.__root.value, want: g, changes: n })); }, 300); }); })()');
  const pv = parsed(pickedNow) || {};
  return pv.value && pv.value === pv.want && pv.changes === 1 ? true : false;
}, test.limit.slow, { why: 'it picks and waits 300 ms for the change' });

test.run('once a glyph is picked its dropdown field shows that icon alone, not its name: the field text without the arrow is the glyph', 0.6, async function () {
  if (made !== 'made') return false;
  const shown = await chrome.evaluate('(function () { var f = window.__root.querySelector("button[id$=field]"); return JSON.stringify({ text: f ? f.textContent.replace(/\\u25be/g, "").trim() : null, value: window.__root.value }); }())');
  const v = parsed(shown) || {};
  return (!!v.value && v.text === v.value) || false;
}, test.limit.quick);

test.run('a selector and two lists made together read the icon set file once', 0.2, async function () {
  if (!rows) return false;
  await chrome.send('Page.navigate', { url: N.base + '/' });
  await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  await chrome.evaluate(ASKS + '.then(function () {' +
    ' return Promise.all([window.spirit.requireScript("spirit/element/search/icon/script.js"), window.spirit.requireScript("spirit/element/search/icon/list/script.js")]); }).then(function () { var box = document.body.appendChild(document.createElement("div"));' +
    ' window.__root = window.spirit.element.search.icon.create(box, {}); window.spirit.element.search.icon.list.create(document.body.appendChild(document.createElement("div")), { face: "pane" }); window.spirit.element.search.icon.list.create(document.body.appendChild(document.createElement("div")), { face: "pane" }); return 1; })');
  await until(function () { return rows().then(function (r) { return r.length > 0; }); }, 8000);
  const once = (parsed(await chrome.evaluate('JSON.stringify(window.__asks)')) || []).filter(function (p) { return /iconSet\.json$/.test(p); });
  return once.length === 1 ? true : false;
}, test.limit.long, { why: 'it reloads the page and waits for the rows' });
test.run('the selector made together with the lists offers as many icons of the file', 0.2, async function () {
  if (!rows) return false;
  const n = (await rows()).length;
  return n > 0 && n === Math.min(SHOWN, glyphs.length) ? true : false;
}, test.limit.quick);
