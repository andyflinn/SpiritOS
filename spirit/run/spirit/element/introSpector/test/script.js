'use strict';


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');


let node = null;
let chrome = null;
let made, text, html, reply, SEL, tree, pick, keys, labels, jsonCase, empty;
test.run('a scratch node comes up for this suite', 0.2, async function () {
  node = await providedNode();
  return !!node.up || false;
}, test.limit.slow, { why: 'it takes the node testicle provides' });
test.run('a Chrome page opens', 0.2, async function () {
  chrome = await providedPage(findChrome());
  return !chrome.error || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});
test.run('it loads through requireScript and mounts with the create of spirit.element.introSpector, handed a container', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  made = await chrome.evaluate('window.spirit.readyPromise.then(function () { window.zzAsked = []; var ask = spirit.requireScript; var seen = function (p) { window.zzAsked.push(String(p)); return ask.apply(this, arguments); }; Object.keys(ask).forEach(function (k) { seen[k] = ask[k]; }); spirit.requireScript = seen; return spirit.requireScript("spirit/element/introSpector/script.js"); }).then(function () { window.pageErrors = []; window.addEventListener("error", function () { window.pageErrors.push(true); }); var c = document.createElement("div"); c.id = "box"; c.style.cssText = "position:fixed;left:0;top:0;width:1100px;height:760px;overflow:auto;background:#111;z-index:9"; document.body.appendChild(c); var I = spirit.element.introSpector; if (!I || typeof I.create !== "function") return false; window.made = I.create(c); return "made"; }, function () { return false; })');
  return (made === 'made') ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('the party is self (this node) until a pick', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  text = function () { return chrome.evaluate('String((document.getElementById("box") || {}).innerText || "")'); };
  html = function () { return chrome.evaluate('String((document.getElementById("box") || {}).innerHTML || "")'); };
  reply = function () { return chrome.evaluate('(function () { var cm = document.querySelector("#box .CodeMirror"); return cm && cm.CodeMirror ? cm.CodeMirror.getValue() : null; }())'); };
  SEL = 'document.querySelector("#box .branch-selector")';
  return (await until(function () { return html().then(function (h) { return /self \(this node\)/.test(h); }); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('the branch and verb selector stands on the line', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  return (await until(function () { return chrome.evaluate('!!(' + SEL + ' && ' + SEL + '.branches)'); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('the form says choose a branch', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  return (await until(function () { return text().then(function (t) { return /choose a branch/.test(t); }); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('the reply is a CodeMirror view', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  return (await until(function () { return reply().then(function (r) { return r !== null; }); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('self\'s branches are this node\'s, spirit.job among them', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  const read = function () { return chrome.evaluate('(function () { var s = ' + SEL + '; return JSON.stringify((s && (s.tree || (s.branches && s.branches.tree))) || null); }())').then(function (t) { tree = JSON.parse(t || 'null'); return Array.isArray(tree) && tree.indexOf('spirit.job') !== -1; }); };
  return (await until(read, 10000)) ? true : false;
}, test.limit.quick);
test.run('once a branch is chosen, the form says choose a verb', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  pick = function (branch, verb) {
      return chrome.evaluate('(function () { var s = ' + SEL + '; s.branches.value = ' + JSON.stringify(branch) + '; s.branches.dispatchEvent(new Event("change", { bubbles: true })); ' + (verb ? 's.verbs.value = ' + JSON.stringify(verb) + '; s.verbs.dispatchEvent(new Event("change", { bubbles: true })); ' : '') + 'return s.value; }())');
    };
  await pick('spirit.job');
  return (await until(function () { return text().then(function (t) { return /choose a verb/.test(t); }); }, 5000)) ? true : false;
}, test.limit.quick);
test.run('once spirit.job.search is chosen, the form shows a call button', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  await pick('spirit.job', 'search');
  return (await until(function () { return chrome.evaluate('Array.prototype.some.call(document.querySelectorAll("#box button"), function (b) { return String(b.textContent).trim() === "call"; })'); }, 5000)) ? true : false;
}, test.limit.quick);
test.run('the form shows a field for spirit.job.search\'s key q', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  labels = await text();
  return (labels.indexOf('q') !== -1) ? true : false;
}, test.limit.quick);
test.run('call asks spirit.job.search of self and shows its reply, the jobs\' items', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  await chrome.evaluate('(function () { var b = Array.prototype.filter.call(document.querySelectorAll("#box button"), function (x) { return String(x.textContent).trim() === "call"; })[0]; b.click(); return true; }())');
  return (await until(function () { return reply().then(function (r) { return /"items"/.test(String(r)); }); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('the reply is written out as JSON indented by two spaces', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  return (/\n\s+"/.test(String(await reply()))) ? true : false;
}, test.limit.quick);
test.run('this node has a verb with a JSON field', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error || !Array.isArray(tree)) return false;
  jsonCase = null;
  for (const f of tree) {
    let verbs = {};
    try { verbs = ((await Promise.resolve(LOADER.requireScript(LOADER.slashedPath(f) + '/script.js'))) || {}).verbs || {}; } catch (e) { verbs = {}; }
    for (const v of Object.keys(verbs)) {
      const req = LOADER.requireScript('spirit/testicle/verbRequest/script.js').shapeOf(verbs[v]);
      if (!req || typeof req !== 'object') continue;
      const k = Object.keys(req).filter(function (x) { return /^spirit\/type\/string\/json\/script\.js\??$/.test(String(req[x])); })[0];
      if (k) { jsonCase = { branch: f, verb: v, key: k }; break; }
    }
    if (jsonCase) break;
  }
  return (!!jsonCase) ? true : false;
}, test.limit.quick);
test.run('the reply says the JSON field is not JSON, and nothing is called', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error || !jsonCase) return false;
  await pick(jsonCase.branch, jsonCase.verb);
  await until(function () { return chrome.evaluate('!!document.getElementById("is-f-' + jsonCase.key + '") || Array.prototype.some.call(document.querySelectorAll("#box textarea"), function (t) { return t.getClientRects().length; })'); }, 5000);
  await chrome.evaluate('(function () { var t = Array.prototype.filter.call(document.querySelectorAll("#box textarea"), function (x) { return x.getClientRects().length; })[0]; if (t) { t.value = "{not json"; t.dispatchEvent(new Event("input", { bubbles: true })); } var b = Array.prototype.filter.call(document.querySelectorAll("#box button"), function (x) { return String(x.textContent).trim() === "call"; })[0]; if (b) b.click(); return !!t && !!b; }())');
  return (await until(function () { return reply().then(function (r) { return String(r).indexOf(jsonCase.key + ' is not JSON') !== -1; }); }, 5000)) ? true : false;
}, test.limit.quick);
test.run('the introSpector keeps no tree of its own in the page\'s store: no apiTree branch there', 0.4, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  const kept = await chrome.evaluate('(function () { var c = window.spirit && window.spirit.client; if (!c || typeof c.getPath !== "function") return "no store"; var n = 0; ["apiTree", "spirit/apiTree"].forEach(function (p) { var t = c.getPath(p); if (t && typeof t === "object") n += Object.keys(t).length; }); return n; }())');
  return kept === 0 || false;
}, test.limit.quick);
test.run('destroy empties its container', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  empty = await chrome.evaluate('(function () { window.made.destroy(); return document.getElementById("box").children.length === 0; }())');
  return (empty === true) ? true : false;
}, test.limit.quick);
test.run('the page threw nothing', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  return (JSON.parse(await chrome.evaluate('JSON.stringify(window.pageErrors)')).length === 0) ? true : false;
}, test.limit.quick);
