'use strict';


const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const PLANTER = LOADER.requireScript('spirit/testicle/planter/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

const NEW_ID = 'spirit.app.zznewboth';
const NEW_LABEL = 'Zz New Both';
function plantNew(run) {
  const fs = require('fs'), path = require('path');
  const dir = path.join(run, 'spirit', 'app', 'zznewboth');
  ['element', 'server', 'client'].forEach(function (d) { fs.mkdirSync(path.join(dir, d), { recursive: true }); });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: NEW_LABEL, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: {} };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'element', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'server', 'script.js'), "'use strict';\n");
}

let node, chrome, loaded;

test.after(function () {
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.root) require(require('path').join(RUN, 'spirit', 'testicle', 'headLessChrome', 'script.js')).freeTree(node); } catch (e) {  }
});

test.run('a scratch node comes up, and Chrome opens its face page', 0.2, async function () {
  node = await providedNode({ before: PLANTER.planted(plantNew, test) });
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
test.run('it loads through spirit.requireScript and is placed on the spirit object at its path, spirit.element.search.app.rowFormAppActive', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  loaded = await chrome.evaluate('spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/rowFormAppActive/script.js"); }).then(function () { return !!(spirit.element.search.app.rowFormAppActive && spirit.element.search.app.rowFormAppActive.create); }, function () { return false; })');
  return loaded === true ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
const ask = async function (verb, args) { const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) }); return parsed(await r.text()); };
const activeOf = async function (k) { const got = await ask('spirit.app.search', { q: k.slice(k.lastIndexOf('.') + 1) }); const r = ((got && got.items) || []).filter(function (i) { return i.key === k; })[0]; return r ? (parsed(r.label) || {}).active : undefined; };
const tag = function (key) { return key.slice(key.lastIndexOf('.') + 1); };
const make = function (key) { return chrome.evaluate('(function () { var b = document.createElement("div"); b.id = "a-' + tag(key) + '"; document.body.appendChild(b); window["a_' + tag(key) + '"] = spirit.element.search.app.rowFormAppActive.create(b, { key: ' + JSON.stringify(key) + ' }); return !!window["a_' + tag(key) + '"] && typeof window["a_' + tag(key) + '"].destroy === "function"; }())'); };
const view = function (key) { return chrome.evaluate('(function () { var b = document.getElementById("a-' + tag(key) + '"); var r = b.getBoundingClientRect(); return { text: String(b.innerText || "").replace(/\\s+/g, " ").trim(), height: r.height }; }())'); };
const rows = function () { return chrome.evaluate('(function () { var out = {}; Array.prototype.slice.call(document.querySelectorAll("#pane tr, #pane [data-key]")).forEach(function (r) { var t = String(r.innerText || "").replace(/\\s+/g, " ").trim(); ["Contacts", "Agent"].forEach(function (n) { if (t.indexOf(n) !== -1 && !out[n]) out[n] = { text: t, forms: r.querySelectorAll(".shell-row-form").length, installers: r.querySelectorAll("button.app-installer").length, buttons: Array.prototype.map.call(r.querySelectorAll("button"), function (x) { return String(x.textContent || "").trim(); }) }; }); }); return out; }())'); };
let madeContact, listed, r;

test.run('create, handed a host and a key, answers an object with destroy', 0.2, async function () {
  if (loaded !== true) return false;
  madeContact = await make('spirit.app.contact');
  return madeContact === true || false;
}, test.limit.quick);
test.run('for the Agent, off, it says Activate and the app\'s label', 0.2, async function () {
  if (loaded !== true) return false;
  await ask('spirit.app.active', { key: 'spirit.app.agent', active: false });
  await make('spirit.app.agent');
  return (await until(function () { return view('spirit.app.agent').then(function (v) { return /Activate/.test(v.text) && !/Deactivate/.test(v.text) && v.text.indexOf('Agent') !== -1; }); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('for Contacts, intrinsic, it shows nothing and takes no space, though the Agent\'s, made after it, is drawn', 0.2, async function () {
  if (loaded !== true) return false;
  const c0 = await view('spirit.app.contact');
  return c0.text === '' && c0.height === 0 ? true : false;
}, test.limit.quick);
let busyAt = null;
test.run('pressed, the Agent is active', 0.2, async function () {
  if (loaded !== true) return false;
  try { busyAt = JSON.parse(await chrome.evaluate('(function () { var b = document.querySelector("#a-agent button"); b.click(); return new Promise(function (r) { setTimeout(r, 0); }).then(function () { return JSON.stringify({ disabled: b.disabled, mark: !!b.querySelector(".shell-busy") }); }); }())')); } catch (e) { busyAt = null; }
  return (await until(function () { return activeOf('spirit.app.agent').then(function (a) { return a === true; }); }, 10000)) ? true : false;
}, test.limit.slow, { why: 'it presses and waits up to 10 s for the node to say active' });
test.run('pressed, its button stays busy while the node is asked: disabled, with its turning mark', 0.2, function () {
  if (!busyAt) return false;
  return busyAt.disabled === true && busyAt.mark === true ? true : false;
}, test.limit.quick);
test.run('once the Agent is active it says Deactivate', 0.2, async function () {
  if (loaded !== true) return false;
  return (await until(function () { return view('spirit.app.agent').then(function (v) { return /Deactivate/.test(v.text); }); }, 10000)) ? true : false;
}, test.limit.slow, { why: 'it waits up to 10 s for the row to redraw' });
test.run('pressed again, the Agent is no longer active', 0.2, async function () {
  if (loaded !== true) return false;
  await chrome.evaluate('document.querySelector("#a-agent button").click(); 1');
  return (await until(function () { return activeOf('spirit.app.agent').then(function (a) { return a === false; }); }, 10000)) ? true : false;
}, test.limit.slow, { why: 'it presses and waits up to 10 s for the node to say inactive' });

test.run('for a new app with a face and a server, off, it says Activate, its manifest\'s label, face and server', 0.2, async function () {
  if (loaded !== true) return false;
  await make(NEW_ID);
  return (await until(function () { return view(NEW_ID).then(function (v) { return v.text.indexOf('Activate ' + NEW_LABEL + ' face and server') !== -1 && !/Deactivate/.test(v.text); }); }, 15000)) ? true : false;
}, test.limit.long, { why: 'it waits up to 15 s for the new app\'s row' });

test.run('the appSelector\'s pane is made', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  listed = await chrome.evaluate('spirit.requireScript("spirit/element/script.js").then(function () { var b = document.createElement("div"); b.id = "pane"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;background:#fff;z-index:9999"; document.body.appendChild(b); window.__sel = spirit.element.create(b, { face: "pane" }); return true; })');
  return listed === true ? true : false;
}, test.limit.quick);
test.run('the pane lists Contacts and the Agent', 0.2, async function () {
  if (listed !== true) return false;
  const there = await until(function () { return rows().then(function (r) { return !!r.Contacts && !!r.Agent; }); }, 10000);
  r = await rows();
  return there ? true : false;
}, test.limit.quick);
test.run('the Agent\'s row has its Activate or Deactivate, with a button', 0.2, function () {
  if (!r) return false;
  return !!r.Agent && /Activate|Deactivate/.test(r.Agent.text) && r.Agent.buttons.length > 0 ? true : false;
}, test.limit.quick);
test.run('Contacts\' row says neither Activate nor Deactivate', 0.2, function () {
  if (!r) return false;
  return !!r.Contacts && !/Activate|Deactivate/.test(r.Contacts.text) ? true : false;
}, test.limit.quick);
test.run('the Agent\'s row switches through rowFormAppActive, a rowForm, not the old installer', 0.2, function () {
  if (!r) return false;
  return !!r.Agent && r.Agent.forms > 0 && r.Agent.installers === 0 ? true : false;
}, test.limit.quick);
