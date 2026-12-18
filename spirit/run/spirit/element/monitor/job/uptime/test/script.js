'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'monitor', 'job', 'uptime', 'script.js');
const EXPECTED = "window.spirit.formatTime(d.uptimeSeconds * 1000)";
const SHAPE = /^\d+[dhm] \d+[hms]$/;

const W = {};
test.after(function () {
  const chrome = W.chrome, node = W.node || {};
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node.child) node.child.kill(); } catch (e) {  }
  try { if (node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});
const js = function (s) { return W.chrome.evaluate(s); };
const READ = '(function () { var c = window.__box, t = c && c.querySelector("[data-tile]"); if (!t) return JSON.stringify({ html: c ? c.innerHTML : "" }); var v = t.querySelector(".value"), l = t.querySelector(".label"); return JSON.stringify({ label: l ? l.textContent : "", value: v ? v.textContent : "", icon: !!t.querySelector(".shell-icon"), glyph: t.innerHTML.indexOf(' + JSON.stringify("⏱️") + ') !== -1, mode: t.getAttribute("data-mode"), html: c.innerHTML }); })()';
const read = async function () { try { return JSON.parse(await js(READ)); } catch (e) { return {}; } };

test.run('a scratch node comes up with a Chrome page on its face', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  W.node = await providedNode();
  W.chrome = await providedPage(findChrome());
  if (!W.node.up || !W.chrome || W.chrome.error) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  W.page = !!(await until(function () { return js('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000));
  return W.page || false;
}, test.limit.slow, { why: 'it starts a scratch node and opens it in Chrome' });
test.run('it loads through spirit.requireScript, at spirit.element.monitor.job.uptime, with a create', 0.2, async function () {
  if (!W.page) return false;
  W.loaded = await js('window.spirit.readyPromise.then(function () { var own = window.spirit.requireScript; window.__asked = []; window.spirit.requireScript = function (p) { window.__asked.push(String(p)); return own.apply(this, arguments); }; return window.spirit.requireScript("spirit/element/monitor/job/uptime/script.js"); }).then(function (answer) { window.__subject = answer; var m = window.spirit.element.monitor.job; return !!(m && m.uptime && typeof m.uptime.create === "function"); }, function () { return false; })');
  return W.loaded === true || false;
}, test.limit.quick);
test.run('it requires the jobs branch\'s interface and the value tile itself', 0.2, async function () {
  if (!W.loaded) return false;
  const asked = JSON.parse((await js('JSON.stringify(window.__asked || [])')) || '[]');
  return asked.indexOf('spirit/job/script.js') !== -1 && asked.indexOf('spirit/element/monitor/value/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('mounted, it is a value tile: its icon ⏱️ drawn by the icon element, and its label Uptime', 0.4, async function () {
  if (!W.loaded) return false;
  await js('(function () { var d = document.body.appendChild(document.createElement("div")); d.className = "fill"; d.style.cssText = "position:fixed;left:0;top:0;width:300px;height:200px"; window.__box = d; window.__made = window.__subject.create(d); return true; })()');
  W.made = !!(await until(function () { return read().then(function (r) { return r.icon; }); }, 8000));
  const r = await read();
  return W.made && r.glyph && r.label === "Uptime" && r.mode === 'tile' ? true : false;
}, test.limit.quick);
test.run('its value is how long the node has run, in its two largest units, from the spirit job\'s stats', 0.4, async function () {
  if (!W.made) return false;
  if (!(await until(function () { return js('!!((window.spirit.job.client.job("spirit") || {}).data || {}).stats'); }, 20000))) return false;
  let shown = '';
  const ok = await until(function () { return js('(function () { var S = window.spirit, j = S.job.client.job("spirit"), d = j && j.data && j.data.stats; if (!d || !(Number(d.uptimeSeconds) >= 1)) return ""; var want = ' + EXPECTED + '; var v = window.__box.querySelector(".value").textContent; return v === want ? v : ""; })()').then(function (v) { shown = v; return !!v; }); }, 10000);
  return ok && SHAPE.test(String(shown)) ? true : false;
}, test.limit.slow, { why: 'it waits for the spirit job stats to stream in' });
test.run('it writes its value with spirit.formatTime, seconds times 1000, and keeps no time formatter of its own', 0.4, function () {
  const code = fs.readFileSync(FILE, 'utf8');
  return (/\bformatTime\(/.test(code) && /1000/.test(code) && !/86400/.test(code)) || false;
}, test.limit.quick);
test.run('a change written into the spirit job\'s row writes its value again at once', 0.4, async function () {
  if (!W.made) return false;
  const said = await js('(function () { var D = window.spirit.client; var at = "spirit.job/jobs/spirit"; var before = D.getPath(at); if (!before) return Promise.resolve("no row"); var n = 0; var mo = new MutationObserver(function (l) { n += l.length; }); mo.observe(window.__box, { subtree: true, childList: true, characterData: true }); D.setPath(at, Object.assign({}, before, { label: "zzprobe" })); return new Promise(function (r) { setTimeout(r, 300); }).then(function () { mo.disconnect(); D.setPath(at, before); return n > 0 ? "redrew" : "still"; }); })()');
  return said === 'redrew' || false;
}, test.limit.quick);
test.run('destroyed, it leaves its container empty, and a change of the row draws nothing', 0.2, async function () {
  if (!W.made) return false;
  const html = await js('(function () { window.__made.destroy(); var D = window.spirit.client; var at = "spirit.job/jobs/spirit"; var before = D.getPath(at); if (before) { D.setPath(at, Object.assign({}, before, { label: "zzafter" })); D.setPath(at, before); } return window.__box.innerHTML; })()');
  return html === '' ? true : false;
}, test.limit.quick);
