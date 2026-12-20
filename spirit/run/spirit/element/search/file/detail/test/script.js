'use strict';


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const PATH = 'spirit/script.js';

let code, node, chrome, made;
const SRC = path.join(spirit.runRoot, 'spirit/element/search/file/detail/script.js');
const js = function (s) { return chrome.evaluate(s); };
const text = function () { return js('String((document.getElementById("zzDetail") || {}).innerText || "")'); };

test.after(function () {
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});

test.run('spirit/element/search/file/detail/script.js is there', 0.2, function () {
  code = fs.existsSync(SRC) ? fs.readFileSync(SRC, 'utf8').replace(/\/\/[^\n]*/g, '') : '';
  return !!code || false;
}, test.limit.quick);
test.run('a scratch node comes up with a Chrome on its face page', 0.2, async function () {
  node = await providedNode();
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and opens it in Chrome' });
test.run('it loads on a page, at spirit.element.search.file.detail, and makes its detail', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  made = await js('window.spirit.readyPromise.then(function () { var own = window.spirit.requireScript; window.__asked = []; window.__fstatMade = 0; window.spirit.requireScript = function (p) { window.__asked.push(String(p)); var a = own.apply(this, arguments); if (String(p) === "spirit/element/fstat/script.js") { var count = function (m) { var c = m && m.create; if (typeof c === "function" && !m.__counted) { m.__counted = true; m.create = function () { window.__fstatMade += 1; return c.apply(this, arguments); }; } return m; }; a = a && typeof a.then === "function" ? a.then(count) : count(a); } return a; }; return window.spirit.requireScript("spirit/element/search/file/detail/script.js"); }).then(function (answer) { var E = answer; var at = (((window.spirit.element || {}).search || {}).file || {}).detail; if (!E || typeof E.create !== "function" || at !== E) return false; return new Promise(function (r) { setTimeout(r, 300); }).then(function () { var b = document.body.appendChild(document.createElement("div")); b.id = "zzDetail"; window.__made = E.create(b, { path: ' + JSON.stringify(PATH) + ' }); return "made"; }); }, function () { return false; })');
  return made === 'made' ? true : false;
}, test.limit.quick);
test.run('it draws with fstat, which it loads itself', 0.2, async function () {
  if (made !== 'made') return false;
  const asked = JSON.parse((await js('JSON.stringify(window.__asked || [])')) || '[]');
  const drew = await until(function () { return js('window.__fstatMade > 0'); }, 10000);
  return asked.indexOf('spirit/element/fstat/script.js') !== -1 && drew ? true : false;
}, test.limit.quick);
test.run('it shows the file\'s info: its MIME type and its size', 0.2, async function () {
  if (made !== 'made') return false;
  const shown = await until(function () { return text().then(function (t) { return /javascript/i.test(t) && /\d/.test(t); }); }, 10000);
  return shown ? true : false;
}, test.limit.quick);
test.run('destroy leaves its host empty', 0.2, async function () {
  if (made !== 'made') return false;
  const after = await js('(function () { window.__made.destroy(); return document.getElementById("zzDetail").children.length; })()');
  return after === 0 ? true : false;
}, test.limit.quick);
