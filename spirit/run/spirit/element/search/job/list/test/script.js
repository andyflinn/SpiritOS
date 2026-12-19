'use strict';


const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function plantCgi(run, name, work) {
  const dir = path.join(run, 'spirit', 'app', name);
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🧪', label: name, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), [
    "'use strict';",
    "if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/" + name + "/client/script.js'); else window.spirit.requireScript('spirit/app/" + name + "/client/script.js');",
    'module.exports = { verbs: { run: {} } };', ''].join('\n'));
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), [
    "'use strict';",
    '(function branch(given, out) {',
    '  var OUT = out || {};',
    "  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;",
    "  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;",
    "  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') branch(g, OUT); }); else if (got && typeof got.getPath === 'function') branch(got, OUT); return; }",
    "  D.makeStore(OUT, 'spirit.app." + name + "', function () { return {}; });",
    '}());', ''].join('\n'));
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), [
    "'use strict';",
    "require('../../../script.js');",
    "const JOB = spirit.requireScript('spirit/job/processjob/script.js');",
    'function work() { ' + work + ' }',
    "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: { started: true }, handler: function () { setImmediate(work); return { started: true }; } } });",
    ''].join('\n'));
}
function plant(run) {
  plantCgi(run, 'zzfail', "Promise.resolve(JOB.fail('zzfail failed on purpose')).then(function () { process.exit(3); }, function () { process.exit(3); });");
  plantCgi(run, 'zzsleep', 'setTimeout(function () {}, 60000);');
}

let node, chrome, call, made, rows, text, rowOf, t0, press;

test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});
test.run('a scratch node of its own comes up with two planted apps, and Chrome opens', 0.2, async function () {
  node = await providedNode();
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error || !node.root) return false;
  plant(path.join(node.root, 'spirit', 'run'));
  call = async function (name, args) {
    const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
    return { status: r.status, body: b, text: t };
  };
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and Chrome' });
test.run('zzfail is switched on and run', 0.2, async function () {
  if (!call) return false;
  await until(function () { return call('spirit.app.search', { q: '' }).then(function (r) { const keys = ((r.body && r.body.items) || []).map(function (i) { return i.key; }); return keys.indexOf('spirit.app.zzfail') !== -1 && keys.indexOf('spirit.app.zzsleep') !== -1; }); }, 30000);
  const on = await call('spirit.app.active', { key: 'spirit.app.zzfail', active: true });
  await until(function () { return call('spirit.job.get', { key: 'spirit.app.zzfail' }).then(function (j) { return !!(j.body && j.body.job); }); }, 15000);
  const ran = await call('spirit.app.zzfail.run', {});
  return on.status === 200 && ran.status === 200 ? true : false;
}, test.limit.slow, { why: 'it waits for the apps to be listed, then starts one' });
test.run('it loads through requireScript and mounts with spirit.element.search.job.list.create, given container and open', 0.2, async function () {
  if (!call) return false;
  await until(function () { return call('spirit.job.get', { key: 'spirit.app.zzfail' }).then(function (j) { return !!(j.body && j.body.job && j.body.job.status === 'failed'); }); }, 15000);
  await chrome.send('Page.navigate', { url: node.base + '/' });
  await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  made = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/job/list/script.js"); }).then(function () { window.pageErrors = []; window.addEventListener("error", function () { window.pageErrors.push(1); }); var c = document.createElement("div"); c.id = "box"; c.style.cssText = "position:fixed;left:0;top:0;width:1100px;height:700px;display:flex;flex-direction:column;background:#111;z-index:9"; document.body.appendChild(c); window.opened = []; var J = spirit.element.search.job.list; if (!J || typeof J.create !== "function") return ""; window.made = J.create(c, { open: function (k, spec) { window.opened.push({ key: String(k), spec: spec ? Object.keys(spec) : [], fill: !!(spec && typeof spec.fill === "function") }); return Promise.resolve(null); } }); return "made"; }, function () { return ""; })');
  rows = function () { return chrome.evaluate('Array.prototype.map.call(document.querySelectorAll("#box tr, #box .list-row"), function (r) { return r.getClientRects().length && !r.querySelector("th") && !r.closest("thead") ? String(r.innerText || r.textContent || "") : ""; }).filter(Boolean)').then(function (x) { return Array.isArray(x) ? x : []; }); };
  text = function () { return chrome.evaluate('String((document.getElementById("box") || {}).innerText || "")'); };
  rowOf = function (name) { return rows().then(function (r) { return r.filter(function (t) { return t.indexOf(name) !== -1; })[0] || ''; }); };
  press = function (w) { return chrome.evaluate('(function () { var b = Array.prototype.filter.call(document.querySelectorAll("#box button"), function (x) { return String(x.textContent).trim() === ' + JSON.stringify(w) + '; })[0]; if (b) b.click(); return !!b; }())'); };
  return made === 'made' ? true : false;
}, test.limit.slow, { why: 'it waits for the job to fail, then loads the page' });

test.run('the node\'s own jobs are rows, spirit.fs among them', 0.2, async function () {
  if (made !== 'made') return false;
  const there = await until(function () { return rows().then(function (r) { return r.some(function (t) { return t.indexOf('spirit.fs') !== -1; }); }); }, 10000);
  t0 = await text();
  return there ? true : false;
}, test.limit.slow, { why: 'it waits for the rows to paint' });
test.run('it has a Status column', 0.2, function () {
  if (t0 === undefined) return false;
  return t0.indexOf('Status') !== -1 ? true : false;
}, test.limit.quick);
test.run('it has a Name column', 0.2, function () {
  if (t0 === undefined) return false;
  return t0.indexOf('Name') !== -1 ? true : false;
}, test.limit.quick);
test.run('it has a Kind column', 0.2, function () {
  if (t0 === undefined) return false;
  return t0.indexOf('Kind') !== -1 ? true : false;
}, test.limit.quick);
test.run('it has a Progress column', 0.2, function () {
  if (t0 === undefined) return false;
  return t0.indexOf('Progress') !== -1 ? true : false;
}, test.limit.quick);
test.run('it has a Updated column', 0.2, function () {
  if (t0 === undefined) return false;
  return t0.indexOf('Updated') !== -1 ? true : false;
}, test.limit.quick);
test.run('spirit.fs, the node\'s own, is of kind node, running', 0.2, async function () {
  if (made !== 'made') return false;
  const fsRow = await rowOf('spirit.fs');
  return /\bnode\b/.test(fsRow) && /running/.test(fsRow) ? true : false;
}, test.limit.quick);
test.run('a failed job shows ❌ failed', 0.2, async function () {
  if (made !== 'made') return false;
  const failRow = await rowOf('zzfail');
  return /failed/.test(failRow) && failRow.indexOf('❌') !== -1 || /failed/.test(failRow) && await chrome.evaluate('document.getElementById("box").innerHTML.indexOf("❌") !== -1') ? true : false;
}, test.limit.quick);

test.run('its kind filter offers, in order, all, node, servers, transient and failed', 0.2, async function () {
  if (made !== 'made') return false;
  const words = await chrome.evaluate('Array.prototype.map.call(document.querySelectorAll("#box button"), function (b) { return String(b.textContent).trim(); })');
  const want = ['all', 'node', 'servers', 'transient', 'failed'];
  const at = want.map(function (w) { return (words || []).indexOf(w); });
  return at.every(function (i) { return i !== -1; }) && at.every(function (i, n) { return n === 0 || i > at[n - 1]; }) ? true : false;
}, test.limit.quick);
test.run('failed lists the failed jobs only', 0.2, async function () {
  if (made !== 'made') return false;
  await press('failed');
  return (await until(function () { return rows().then(function (r) { return r.length >= 1 && r.every(function (t) { return /failed/.test(t); }); }); }, 5000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the filter to repaint the rows' });
test.run('node lists the node\'s own jobs only', 0.2, async function () {
  if (made !== 'made') return false;
  await press('node');
  return (await until(function () { return rows().then(function (r) { return r.length >= 1 && r.every(function (t) { return /\bnode\b/.test(t); }) && !r.some(function (t) { return t.indexOf('zzfail') !== -1; }); }); }, 5000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the filter to repaint the rows' });
test.run('all lists them all again', 0.2, async function () {
  if (made !== 'made') return false;
  await press('all');
  return (await until(function () { return rows().then(function (r) { return r.some(function (t) { return t.indexOf('zzfail') !== -1; }) && r.some(function (t) { return t.indexOf('spirit.fs') !== -1; }); }); }, 5000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the filter to repaint the rows' });

const HEARD = '(function () { return Promise.resolve(window.spirit.requireScript("spirit/job/script.js")).then(function (J) { var dot = window.zzDot = { heardSleep: false, right: 0, wrong: [], last: "" }; J.client.watch(function (id) { if (id) dot.last = id; if (id === "spirit.app.zzsleep") dot.heardSleep = true; }); function judge() { var keys = Array.prototype.map.call(document.querySelectorAll("#box [data-key]"), function (r) { return r.querySelector(".job-latest") ? r.getAttribute("data-key") : ""; }).filter(Boolean); if (keys.length > 1 || (keys.length === 1 && keys[0] !== dot.last)) dot.wrong.push(dot.last + " " + keys.join(",")); else if (keys.length === 1) dot.right += 1; } new MutationObserver(judge).observe(document.getElementById("box"), { childList: true, subtree: true }); return true; }); }())';
test.run('zzsleep is switched on', 0.2, async function () {
  if (!call) return false;
  if (made === 'made') await chrome.evaluate(HEARD);
  const on = await call('spirit.app.active', { key: 'spirit.app.zzsleep', active: true });
  return on.status === 200 ? true : false;
}, test.limit.slow, { why: 'it asks the node to switch an app on' });
test.run('the one dot is always on the job that changed last, as the page heard it, while zzsleep is switched on', 0.2, async function () {
  if (made !== 'made') return false;
  const saw = await until(function () { return chrome.evaluate('!!(window.zzDot && window.zzDot.heardSleep && window.zzDot.right > 0)'); }, 10000);
  const wrong = await chrome.evaluate('window.zzDot ? window.zzDot.wrong.length : -1');
  return (saw && wrong === 0) || false;
}, test.limit.slow, { why: 'it waits for zzsleep to change on the node' });
test.run('a job cancelled on the node repaints its row, no reload', 0.2, async function () {
  if (made !== 'made') return false;
  await call('spirit.job.cancel', { id: 'spirit.app.zzsleep' });
  return (await until(function () { return rowOf('zzsleep').then(function (r) { return /cancelled|stopped/.test(r) || r === ''; }); }, 10000)) ? true : false;
}, test.limit.slow, { why: 'it cancels the job on the node and waits' });

const PRESS_FS = '(function () { var r = Array.prototype.filter.call(document.querySelectorAll("#box tr, #box .list-row"), function (x) { return x.getClientRects().length && String(x.textContent).indexOf("spirit.fs") !== -1; })[0]; if (!r) return false; var leaf = Array.prototype.filter.call(r.querySelectorAll("*"), function (e) { return !e.children.length && e.getClientRects().length; })[0] || r; leaf.click(); return true; }())';
test.run('a press on spirit.fs calls open with its key and a fill', 0.2, async function () {
  if (made !== 'made') return false;
  await chrome.evaluate(PRESS_FS);
  const opened = await until(function () { return chrome.evaluate('window.opened.length >= 1'); }, 5000);
  const o1 = JSON.parse(await chrome.evaluate('JSON.stringify(window.opened)'));
  return opened && o1[0].fill && /spirit\.fs/.test(o1[0].key) ? true : false;
}, test.limit.slow, { why: 'it waits for open to be called' });

const OVER = '(function () { var box = document.getElementById("box"); var b = box.getBoundingClientRect(); var l = Array.prototype.filter.call(box.querySelectorAll(".app-container"), function (c) { return c.offsetParent !== null; }).pop(); if (!l) return false; var r = l.getBoundingClientRect(); if (r.width < b.width - 4 || r.height < b.height - 4) return false; return String(l.textContent).indexOf("spirit.fs") !== -1; }())';
test.run('a press opens a panel over the whole list, spirit.fs on it', 0.2, async function () {
  if (made !== 'made') return false;
  await chrome.evaluate('(function () { window.made.destroy(); var c = document.getElementById("box"); c.innerHTML = ""; window.made = spirit.element.search.job.list.create(c, {}); return true; }())');
  await until(function () { return rows().then(function (r) { return r.some(function (t) { return t.indexOf('spirit.fs') !== -1; }); }); }, 10000);
  await chrome.evaluate(PRESS_FS);
  return (await until(function () { return chrome.evaluate(OVER).then(function (v) { return v === true; }); }, 5000)) ? true : false;
}, test.limit.slow, { why: 'it mounts the list again and waits for its panel' });
test.run('its close brings the list back', 0.2, async function () {
  if (made !== 'made') return false;
  await chrome.evaluate('(function () { var c = Array.prototype.filter.call(document.querySelectorAll("#box .app-container-close"), function (x) { return x.offsetParent !== null; }).pop(); if (c) c.click(); return !!c; }())');
  return (await until(function () { return chrome.evaluate('!Array.prototype.some.call(document.querySelectorAll("#box .app-container"), function (c) { return c.offsetParent !== null; })'); }, 5000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the panel to close' });

test.run('destroy empties its container', 0.2, async function () {
  if (made !== 'made') return false;
  const empty = await chrome.evaluate('(function () { window.made.destroy(); return document.getElementById("box").children.length === 0; }())');
  return empty === true ? true : false;
}, test.limit.quick);
test.run('the page threw nothing', 0.2, async function () {
  if (made !== 'made') return false;
  const errors = JSON.parse(await chrome.evaluate('JSON.stringify(window.pageErrors)'));
  return errors.length === 0 ? true : false;
}, test.limit.quick);
