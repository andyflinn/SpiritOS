'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'app', 'monitor', 'element', 'script.js');
const JSON_FILE = path.join(RUN, 'spirit', 'app', 'monitor', 'manifest.json');


const W = {};
test.after(function () {
  const chrome = W.chrome, node = W.node || {};
  if (chrome && chrome.kid) chrome.kid.kill();
  try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) {  }
});
const PARTS = SPIRIT.appParts('spirit/app/monitor');
const partThere = function (rel) { return fs.existsSync(path.join(RUN, rel)); };
const onDisc = function (rel) { return partThere(rel); };
const textOf = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
function readJson() { try { return JSON.parse(fs.readFileSync(JSON_FILE, 'utf8')); } catch (e) { return {}; } }
function readCode() { return fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').replace(/\/\/[^\n]*/g, '') : ''; }
const js = function (s) { return W.chrome.evaluate(s); };
const read = async function () { try { return JSON.parse(await js('JSON.stringify({ text: window.__box ? window.__box.innerText : "" })')); } catch (e) { return {}; } };

test.run('it has an icon, and its label is Monitor', 0.2, function () {
  const m = readJson();
  return typeof m.icon === 'string' && m.icon.trim() !== '' && m.label === 'Monitor' ? true : false;
}, test.limit.quick);
test.run('its face is its element/script.js, an element with a create', 0.2, function () {
  const code = readCode();
  return (/\bmodule\.exports\s*=/.test(code) && /\bcreate\b/.test(code)) || false;
}, test.limit.quick);
test.run('it shows in the shell: spirit.isAppPath takes it, an app of the new format by its face', 0.2, function () {
  return (SPIRIT.isAppPath('spirit/app/monitor', onDisc, textOf) === true && !partThere('spirit/app/monitor/monitor.json')) || false;
}, test.limit.quick);
test.run('the node starts nothing for it: no server/script.js and no cgi/script.js', 0.2, function () {
  return (!partThere(PARTS.server) && !partThere(PARTS.cgi)) || false;
}, test.limit.quick);

test.run('monitor.js is there', 0.2, function () {
  return !!readCode() || false;
}, test.limit.quick);
test.run('it names no spirit.shell and launches nothing', 0.2, function () {
  const code = readCode();
  return code && !/spirit\.shell|launchApp|data-launch-app/.test(code) ? true : false;
}, test.limit.quick);
test.run('it requires nothing under shell/', 0.2, function () {
  const code = readCode();
  return code && !/['"]\/?shell\//.test(code) ? true : false;
}, test.limit.quick);
test.run('it reaches nothing through spirit.elements', 0.2, function () {
  const code = readCode();
  return code && !/\.elements\b/.test(code) ? true : false;
}, test.limit.quick);
test.run('it loads and shows the spirit job monitor element, and no valued', 0.2, function () {
  const code = readCode();
  return code && code.indexOf('spirit/element/monitor/job/script.js') !== -1 && code.indexOf("ANSWER['spirit/element/monitor/job/script.js'].create") !== -1 && code.indexOf('monitor/spirit.js') === -1 && code.indexOf('valued') === -1 ? true : false;
}, test.limit.quick);

test.run('a scratch node comes up with a Chrome page on its face', 0.2, async function () {
  W.node = await providedNode();
  W.chrome = await providedPage(findChrome());
  if (!W.chrome || W.chrome.error) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  W.page = !!(await until(function () { return W.chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000));
  return W.page || false;
}, test.limit.slow, { why: 'it starts a scratch node and opens a page in Chrome' });
test.run('monitor.js loads on a page', 0.2, async function () {
  if (!W.page) return false;
  const started = await js('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/job/script.js"); }).then(function () { return window.spirit.requireScript("spirit/app/monitor/element/script.js"); }).then(function () { return "loaded"; }, function () { return null; })');
  return started === 'loaded' || false;
}, test.limit.quick);

test.run('the page has spirit.app.monitor.element.create', 0.2, async function () {
  if (!W.page) return false;
  const home = await js('(function () { var a = window.spirit.app || {}; return JSON.stringify({ create: typeof ((a.monitor || {}).element || {}).create, createApp: typeof ((window.spirit.app || {}).monitor || {}).createApp, old: typeof (window.spirit.elements || {}).monitor }); })()');
  let h = {}; try { h = JSON.parse(home); } catch (e) { h = {}; }
  W.h = h;
  W.create = h.create === 'function';
  return W.create || false;
}, test.limit.quick);
test.run('the page has no spirit.app.monitor.createApp, nor any monitor on spirit.elements', 0.2, function () {
  if (!W.h) return false;
  return W.h.createApp === 'undefined' && W.h.old === 'undefined' ? true : false;
}, test.limit.quick);

test.run('opened, it shows the six tiles', 0.2, async function () {
  if (!W.create) return false;
  await js('(function () { var d = document.body.appendChild(document.createElement("div")); d.className = "fill"; d.style.cssText = "position:fixed;left:0;top:0;width:800px;height:240px;display:flex;flex-direction:column"; window.__box = d; window.__made = window.spirit.app.monitor.element.create(d); return true; })()');
  W.made = true;
  const n = await until(function () { return js('window.__box.querySelectorAll("[data-tile]").length === 6'); }, 20000);
  return n ? true : false;
}, test.limit.slow, { why: 'it waits for the six tiles to draw' });

test.run('destroy leaves its container empty', 0.2, async function () {
  if (!W.made) return false;
  const count = await js('(function () { var before = window.__box.innerText.length; window.__made.destroy(); return JSON.stringify({ before: before, after: window.__box.innerText.length }); })()');
  let c = {}; try { c = JSON.parse(count); } catch (e) { c = {}; }
  W.destroyed = true;
  return c.before > 0 && c.after === 0 ? true : false;
}, test.limit.quick);
test.run('after destroy, a later reading paints nothing', 0.2, async function () {
  if (!W.destroyed) return false;
  const quiet = await read();
  await js('(function () { window.__beats = 0; return Promise.resolve(window.spirit.requireScript("spirit/job/script.js")).then(function (b) { window.__offBeats = b.client.watch("spirit", function () { window.__beats++; }); return true; }); })()');
  const later = await until(function () { return js('window.__beats >= 2'); }, 12000);
  await js('(function () { if (typeof window.__offBeats === "function") window.__offBeats(); return true; })()');
  const still = await read();
  return later && String(still.text) === String(quiet.text) ? true : false;
}, test.limit.slow, { why: 'it waits for two later readings of the spirit job' });
