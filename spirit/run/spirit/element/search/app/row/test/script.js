'use strict';

// spirit/run/spirit/element/search/app/row/test/script.js
// The tests of spirit/element/search/app/row/script.js, and of no other module (spec: ./script.md; goal/G43.2). A real Chrome on a
// scratch node's face page; neither Andy's node nor an agent's is touched.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'search', 'app', 'row', 'script.js');
const ROW = { key: 'zzapp', label: 'Zz App Label', icon: '🧩' };

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let node, chrome, loaded, made, t;
const text = function () { return chrome.evaluate('String((document.getElementById("under-test") || {}).innerText || "")'); };
const html = function () { return chrome.evaluate('String((document.getElementById("under-test") || {}).innerHTML || "")'); };
const R = JSON.stringify(ROW);

test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) { /* gone */ }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (node && node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});

test.run('a scratch node comes up with a Chrome on its face page', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  node = await scratchNode();
  chrome = await chromePage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000)) ? true : false;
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
// WHAT THE STREAM CHANGES, IT PAINTS (Andy, G41.32: "who paints, listens"), as every row element does.
test.run('a new label paints on the row', 0.2, async function () {
  if (made !== true) return false;
  await chrome.evaluate('window.row.apply({ label: "Zz New Label", icon: ' + JSON.stringify(ROW.icon) + ' })');
  const painted = await until(function () { return text().then(function (x) { return x.indexOf('Zz New Label') !== -1; }); }, 3000);
  return painted ? true : false;
}, test.limit.quick);
