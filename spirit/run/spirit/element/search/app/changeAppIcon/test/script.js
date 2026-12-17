'use strict';


const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

let node, chrome, loaded, made, v0, glyph, key, busyAt;
const AGENT = 'spirit.app.agent';
const ask = async function (verb, args) { const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) }); return parsed(await r.text()); };
const iconOf = async function (k) { const got = await ask('spirit.app.search', { q: '' }); const r = ((got && got.items) || []).filter(function (i) { return i.key === k; })[0]; return r ? (parsed(r.label) || {}).icon : undefined; };
const seen = function () { return chrome.evaluate('(function () { var b = document.getElementById("i"); var bs = b.querySelectorAll("button"); return { forms: b.querySelectorAll(".shell-row-form").length, text: String(b.innerText || "").replace(/\\s+/g, " ").trim(), last: bs.length ? String(bs[bs.length - 1].textContent || "").trim() : null }; }())'); };

test.after(function () {
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.root) require(require('path').join(RUN, 'spirit', 'testicle', 'headLessChrome', 'script.js')).freeTree(node); } catch (e) {  }
});

test.run('a scratch node comes up with a Chrome on its face page', 0.2, async function () {
  node = await providedNode();
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
test.run('it loads through spirit.requireScript and is spirit.element.search.app.changeAppIcon', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  loaded = await chrome.evaluate('spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/changeAppIcon/script.js"); }).then(function () { return !!(spirit.element.search.app.changeAppIcon && spirit.element.search.app.changeAppIcon.create); }, function () { return false; })');
  return loaded === true ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('create, given a host and an app\'s key, answers an object with a destroy', 0.2, async function () {
  if (loaded !== true) return false;
  made = await chrome.evaluate('(function () { var b = document.createElement("div"); b.id = "i"; document.body.appendChild(b); window.__i = spirit.element.search.app.changeAppIcon.create(b, { key: "spirit.app.agent" }); return !!window.__i && typeof window.__i.destroy === "function"; }())');
  return made === true ? true : false;
}, test.limit.quick);

test.run('it draws a rowForm showing the app\'s icon, 🤖', 0.2, async function () {
  if (made !== true) return false;
  return (await until(function () { return seen().then(function (v) { return v.forms >= 1 && v.text.indexOf('🤖') !== -1; }); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('the rowForm has ✏️, the word Icon, the icon dropdown and a Change button', 0.2, async function () {
  if (made !== true) return false;
  v0 = await seen();
  return /✏/.test(v0.text) && /Icon/.test(v0.text) && v0.last === 'Change' && /choose an icon/.test(v0.text) ? true : false;
}, test.limit.quick);

test.run('the app\'s icon stays 🤖', 0.2, async function () {
  if (made !== true) return false;
  await chrome.evaluate('(function () { var bs = document.querySelectorAll("#i button"); bs[bs.length - 1].click(); return 1; }())');
  const settled = await until(function () { return chrome.evaluate('(function () { var bs = document.querySelectorAll("#i button"); var b = bs[bs.length - 1]; return !!b && !b.disabled && !b.querySelector(".shell-busy"); }())'); }, 10000);
  return settled && (await iconOf(AGENT)) === '🤖' ? true : false;
}, test.limit.slow, { why: 'it presses Change and waits for the button to be done with the press' });

test.run('the dropdown opens on the icon set', 0.2, async function () {
  if (made !== true) return false;
  await chrome.evaluate('(function () { var f = Array.prototype.filter.call(document.querySelectorAll("#i *"), function (e) { return /choose an icon/.test(e.textContent || "") && !e.children.length; })[0]; if (f) f.click(); return !!f; }())');
  glyph = await until(function () { return chrome.evaluate('(function () { var r = document.querySelector("#i tr[data-key]"); return r ? r.getAttribute("data-key") : ""; }())').then(function (k) { return k && k !== '🤖' ? k : ''; }); }, 8000);
  return !!glyph || false;
}, test.limit.quick);
test.run('Change writes the picked glyph, and the app\'s row says it', 0.2, async function () {
  if (made !== true) return false;
  key = await chrome.evaluate('(function () { var rows = Array.prototype.filter.call(document.querySelectorAll("#i tr[data-key]"), function (r) { return r.getAttribute("data-key") !== "🤖"; }); if (!rows.length) return ""; rows[0].click(); return rows[0].getAttribute("data-key"); }())');
  try { busyAt = JSON.parse(await chrome.evaluate('(function () { var bs = document.querySelectorAll("#i button"); var b = bs[bs.length - 1]; b.click(); return new Promise(function (r) { setTimeout(r, 0); }).then(function () { return JSON.stringify({ disabled: b.disabled, mark: !!b.querySelector(".shell-busy") }); }); }())')); } catch (e) { busyAt = null; }
  return !!key && await until(function () { return iconOf(AGENT).then(function (g) { return g === key; }); }, 10000) ? true : false;
}, test.limit.quick);

test.run('pressed with a glyph picked, Change stays busy while the node is asked: disabled, with its turning mark', 0.2, function () {
  if (!busyAt) return false;
  return busyAt.disabled === true && busyAt.mark === true ? true : false;
}, test.limit.quick);

test.run('it shows the new icon', 0.2, async function () {
  if (made !== true) return false;
  await ask('spirit.app.icon', { key: AGENT, icon: '🧩' });
  return (await until(function () { return seen().then(function (v) { return v.text.indexOf('🧩') !== -1; }); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('destroy empties its host', 0.2, async function () {
  if (made !== true) return false;
  const empty = await chrome.evaluate('(function () { window.__i.destroy(); return document.getElementById("i").children.length === 0; }())');
  return empty === true ? true : false;
}, test.limit.quick);
