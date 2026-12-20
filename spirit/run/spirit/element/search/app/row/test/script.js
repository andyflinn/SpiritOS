'use strict';


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'search', 'app', 'row', 'script.js');
const ROW = { key: 'zzapp', label: 'Zz App Label', icon: '🧩' };

let node, chrome, loaded, made, t;
const text = function () { return chrome.evaluate('String((document.getElementById("under-test") || {}).innerText || "")'); };
const html = function () { return chrome.evaluate('String((document.getElementById("under-test") || {}).innerHTML || "")'); };
const R = JSON.stringify(ROW);

test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});

test.run('a scratch node comes up with a Chrome on its face page', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  node = await providedNode();
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
test.run('it loads through spirit.requireScript', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  loaded = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/row/script.js"); }).then(function () { var c = document.createElement("div"); c.id = "under-test"; document.body.appendChild(c); return "loaded"; }, function () { return false; })');
  return loaded === 'loaded' ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('its create makes a row element from the row it is given', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  made = await chrome.evaluate('(function () { window.row = spirit.element.search.app.row.create(' + R + '); var c = document.getElementById("under-test"); var hosts = {}; window.row.cells().forEach(function (x) { var s = document.createElement("span"); c.appendChild(s); hosts[x.name] = s; }); window.row.mount(hosts); return true; }())');
  return made === true ? true : false;
}, test.limit.quick);
test.run('the row shows the label', 0.2, async function () {
  if (made !== true) return false;
  t = String(await text());
  return t.indexOf(ROW.label) !== -1 ? true : false;
}, test.limit.quick);
test.run('the row shows the icon', 0.2, async function () {
  if (made !== true) return false;
  return (await html()).indexOf(ROW.icon) !== -1 || /<svg|<img/.test(await html()) ? true : false;
}, test.limit.quick);
test.run('it shows icon and label and nothing else', 0.2, function () {
  if (t === undefined) return false;
  return t.split(ROW.label).join('').split(ROW.icon).join('').trim() === '' ? true : false;
}, test.limit.quick);
test.run('a new label paints on the row', 0.2, async function () {
  if (made !== true) return false;
  await chrome.evaluate('window.row.apply({ label: "Zz New Label", icon: ' + JSON.stringify(ROW.icon) + ' })');
  const painted = await until(function () { return text().then(function (x) { return x.indexOf('Zz New Label') !== -1; }); }, 3000);
  return painted ? true : false;
}, test.limit.quick);
test.run('when its Active form answers an Error, the Active cell says that error and nothing throws', 0.4, async function () {
  if (made !== true) return false;
  const WANT = 'spirit/element/search/app/rowFormAppActive/script.js could not be loaded: zz planted';
  await chrome.evaluate('(function () {' +
    ' var FORM = "spirit/element/search/app/rowFormAppActive/script.js"; var was = spirit.requireScript; var failed = new Error(' + JSON.stringify(WANT) + ');' +
    ' spirit.requireScript = function (p) { return p === FORM ? failed : was.apply(spirit, arguments); };' +
    ' window.zzThrown = false; window.addEventListener("unhandledrejection", function () { window.zzThrown = true; });' +
    ' window.zzCell = document.createElement("span"); document.body.appendChild(window.zzCell);' +
    ' var r = spirit.element.search.app.row.create(' + R + '); var hosts = { active: window.zzCell }; r.cells().forEach(function (x) { hosts[x.name] = document.createElement("span"); }); r.mount(hosts);' +
    ' window.zzDone = function () { spirit.requireScript = was; r.destroy(); }; return true; }())');
  const said = await until(function () { return chrome.evaluate('window.zzCell.textContent').then(function (x) { return x === WANT; }); }, 3000);
  const thrown = await chrome.evaluate('(function () { window.zzDone(); return window.zzThrown; }())');
  return (said && thrown === false) || false;
}, test.limit.quick);
