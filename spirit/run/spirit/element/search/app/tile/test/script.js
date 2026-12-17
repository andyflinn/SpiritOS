'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'search', 'app', 'tile', 'script.js');
const ROW = { key: 'zzapp', label: 'Zz App Label', icon: '🧩' };
const R = JSON.stringify(ROW);

let node, chrome, loaded, made;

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
  loaded = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/tile/script.js"); }).then(function () { return "loaded"; }, function () { return false; })');
  return loaded === 'loaded' ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('its create answers one node for the app it is handed, keyed by the app', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  made = JSON.parse(await chrome.evaluate('(function () { window.__pressed = []; var n = spirit.element.search.app.tile.create(' + R + ', { press: function (row, key) { window.__pressed.push(key); } }); var c = document.createElement("div"); c.id = "under-test"; c.appendChild(n); document.body.appendChild(c); return JSON.stringify({ isNode: n.nodeType === 1, key: n.getAttribute("data-key"), text: n.innerText, html: n.innerHTML, bar: !!n.querySelector(".tile-bar"), iconFirst: !!(n.firstElementChild && n.firstElementChild.classList.contains("icon")), labelLast: !!(n.lastElementChild && n.lastElementChild.classList.contains("label")) }); }())'));
  return (made.isNode === true && made.key === ROW.key) ? true : false;
}, test.limit.quick);
test.run('the tile shows the app\'s icon above its label, a bar for the relevance between them', 0.2, function () {
  if (!made) return false;
  return (made.iconFirst && made.bar && made.labelLast && made.text.indexOf(ROW.label) !== -1 && (made.html.indexOf(ROW.icon) !== -1 || /<svg|<img/.test(made.html))) ? true : false;
}, test.limit.quick);
test.run('a press on the tile is handed to press, with the app\'s row and key', 0.2, async function () {
  if (!made) return false;
  const pressed = await chrome.evaluate('(function () { document.querySelector("#under-test .app-icon").click(); return JSON.stringify(window.__pressed); }())');
  return pressed === JSON.stringify([ROW.key]) ? true : false;
}, test.limit.quick);
