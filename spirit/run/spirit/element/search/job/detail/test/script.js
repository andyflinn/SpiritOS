'use strict';

// spirit/run/spirit/element/search/job/detail/test/script.js
// The tests of spirit/element/search/job/detail/script.js, spirit/element/jobDetail.js until goal/G43.32, and of no other module (spec: ./script.md; goal/G43.29, box v3): "The detail
// is today's shell/jobsDetails dialog, drawn by a spirit/element/ file of its own", and "Each works exactly as the old one".
// Written from reading the old module: its facts (Status, Id, Kind, Updated); Cancel for a process or a user-operated
// server, never a node's own job; Delete once the job is terminal, the screen going with the job; the job's last events,
// live, a click putting one into the Extract box as JSON.stringify(object, null, 2); a job no longer there said so.
// spirit.element.search.job.detail.create(host, { id, close }) mounted alone in a box of a real Chrome on a scratch node's face
// page; a running job and a failed one from two planted cgi apps (goal/G49.32, G49.38), switched on, one run. One test.run per test (goal/G47.2).

const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

// A CGI APP OF THE TEST'S OWN (goal/G49.32: the one-shot kind is a cgi app with a verb run; goal/G49.38: the new format alone):
// manifest.json, script.js naming run, client/script.js, and cgi/script.js serving run, whose body is work. Switched on, the
// node keeps one job for it, spirit.app.<name>, running; a run publishes on that job (spirit/job/processJob/script.js).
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
    '(function family(given, out) {',
    '  var OUT = out || {};',
    "  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;",
    "  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;",
    "  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) family(got, OUT); }); return; }",
    "  D.handOut(OUT, D.makeFamily('spirit.app." + name + "', function () { return {}; }));",
    '}());', ''].join('\n'));
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), [
    "'use strict';",
    "require('../../../script.js');",
    "const JOB = spirit.requireScript('spirit/job/processJob/script.js');",
    'function work() { ' + work + ' }',
    "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: { started: true }, handler: function () { setImmediate(work); return { started: true }; } } });",
    ''].join('\n'));
}

// What the world and the tests make, for the tests after them.
let node, chrome, call, jobOf, loaded, mount, text, buttons, press, t1, heard;

test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) { /* gone */ }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (node && node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});
test.run('a scratch node of its own comes up with two planted apps, and Chrome opens its face page', 0.2, async function () {
  node = await scratchNode();
  chrome = await chromePage(findChrome());
  if (!node.up || chrome.error || !node.root) return false;
  const run = path.join(node.root, 'spirit', 'run');
  plantCgi(run, 'zzSleep', 'setTimeout(function () {}, 60000);');
  plantCgi(run, 'zzFail', "Promise.resolve(JOB.fail('zzFail failed on purpose')).then(function () { process.exit(3); }, function () { process.exit(3); });");
  call = async function (name, args) {
    const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
    return { status: r.status, body: b, text: t };
  };
  jobOf = function (id) { return call('spirit.job.get', { key: id }).then(function (j) { return (j.body && j.body.job) || null; }); };
  await chrome.send('Page.navigate', { url: node.base + '/' });
  await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and opens it in Chrome' });
test.run('it loads through requireScript as spirit.element.search.job.detail, whose create takes a host, an id and close', 0.2, async function () {
  if (!call) return false;
  loaded = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/job/detail/script.js"); }).then(function () { window.pageErrors = []; window.addEventListener("error", function () { window.pageErrors.push(1); }); window.closes = []; var J = spirit.element.search.job.detail; return J && typeof J.create === "function" ? "loaded" : ""; }, function () { return ""; })');
  mount = function (id) { return chrome.evaluate('(function () { if (window.made) window.made.destroy(); var old = document.getElementById("box"); if (old) old.remove(); var c = document.createElement("div"); c.id = "box"; c.style.cssText = "position:fixed;left:0;top:0;width:1000px;height:760px;display:flex;flex-direction:column;background:#111;z-index:9"; document.body.appendChild(c); window.made = spirit.element.search.job.detail.create(c, { id: ' + JSON.stringify(id) + ', close: function (w) { window.closes.push(w === undefined ? null : w); } }); return true; }())'); };
  text = function () { return chrome.evaluate('String((document.getElementById("box") || {}).innerText || "")'); };
  buttons = function () { return chrome.evaluate('Array.prototype.filter.call(document.querySelectorAll("#box button"), function (b) { return b.getClientRects().length; }).map(function (b) { return String(b.textContent).trim(); })'); };
  press = function (w) { return chrome.evaluate('(function () { var b = Array.prototype.filter.call(document.querySelectorAll("#box button"), function (x) { return x.getClientRects().length && String(x.textContent).trim() === ' + JSON.stringify(w) + '; })[0]; if (b) b.click(); return !!b; }())'); };
  return loaded === 'loaded' ? true : false;
}, test.limit.slow, { why: 'the page loads the element from the node' });

// a node's own job, spirit.fs: its facts, and neither Cancel nor Delete ("never for a node-operated one")
test.run('it shows spirit.fs, running', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  await mount('spirit.fs');
  const shown = await until(function () { return text().then(function (t) { return t.indexOf('spirit.fs') !== -1 && /running/.test(t); }); }, 10000);
  t1 = await text();
  return shown ? true : false;
}, test.limit.slow, { why: 'it waits for the detail to show spirit.fs' });
test.run('it shows its Status fact', 0.2, function () {
  if (t1 === undefined) return false;
  return t1.indexOf('Status') !== -1 ? true : false;
}, test.limit.quick);
test.run('it shows its Id fact', 0.2, function () {
  if (t1 === undefined) return false;
  return t1.indexOf('Id') !== -1 ? true : false;
}, test.limit.quick);
test.run('it shows its Kind fact', 0.2, function () {
  if (t1 === undefined) return false;
  return t1.indexOf('Kind') !== -1 ? true : false;
}, test.limit.quick);
test.run('it shows its Updated fact', 0.2, function () {
  if (t1 === undefined) return false;
  return t1.indexOf('Updated') !== -1 ? true : false;
}, test.limit.quick);
test.run('spirit.fs offers no Cancel and no Delete', 0.2, async function () {
  if (t1 === undefined) return false;
  const b1 = await buttons();
  return b1.indexOf('Cancel') === -1 && b1.indexOf('Delete') === -1 ? true : false;
}, test.limit.quick);

// "A live monitor of what the job publishes": an event of spirit.fs, and the Extract box
test.run('it shows its events box', 0.2, function () {
  if (t1 === undefined) return false;
  return /Events/.test(t1) ? true : false;
}, test.limit.quick);
// Through spirit.fs, as an agent changes a file ("an agent's file changes through spirit.fs"), in a folder of its own:
// fs.save refuses a file at the run folder's top. Judged by a line naming the file, never by the count: the window is
// full at 256 from the boot scan, so a new line pushes one off the top.
const touched = 'zzTouched/zz-touched-' + Date.now() + '.txt';
test.run('a file is saved through fs.save', 0.2, async function () {
  if (!call) return false;
  // goal/G49.23: the fs branch's verbs are named by its path, spirit.fs.<verb> (goal/G49.19).
  const saved = await call('spirit.fs.save', { path: touched, content: 'a change for spirit.fs to report\n' });
  return saved.status >= 200 && saved.status < 300 ? true : false;
}, test.limit.slow, { why: 'it saves a file on the node and waits for its answer' });
test.run('a file change on the node shows as a new event line, no reload', 0.2, async function () {
  if (t1 === undefined) return false;
  heard = await until(function () { return chrome.evaluate('Array.prototype.some.call(document.querySelectorAll("#box [data-event]"), function (l) { return String(l.textContent).indexOf(' + JSON.stringify(path.basename(touched)) + ') !== -1; })'); }, 15000);
  return heard ? true : false;
}, test.limit.slow, { why: 'it waits for the file change to reach the page' });
test.run('a click puts the event line into the Extract box, written out as JSON indented by two spaces', 0.2, async function () {
  if (!heard) return false;
  await chrome.evaluate('(function () { var l = document.querySelectorAll("#box [data-event]"); l[l.length - 1].click(); return true; }())');
  const pretty = await until(function () { return chrome.evaluate('(function () { var cm = document.querySelector("#box .CodeMirror"); var v = cm && cm.CodeMirror ? cm.CodeMirror.getValue() : ""; return v.indexOf("\\n") !== -1 && /^\\s*[{\\[]/.test(v); }())'); }, 5000);
  return pretty ? true : false;
}, test.limit.slow, { why: 'it waits for the Extract box to fill' });

// A RUNNING CGI APP'S JOB IS THE NODE'S (goal/G49.32: no process and no user-operated server can be started any more, so the old
// Cancel path has nothing to cancel): switched on, its job runs, and it offers neither Cancel nor Delete, as spirit.fs offers none.
test.run('zzSleep is switched on', 0.2, async function () {
  if (!call) return false;
  await until(function () { return call('spirit.app.search', { q: 'zzSleep' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === 'spirit.app.zzSleep'; }); }); }, 30000);
  const on = await call('spirit.app.active', { key: 'spirit.app.zzSleep', active: true });
  return on.status === 200 ? true : false;
}, test.limit.slow, { why: 'it waits for the app list, then switches the app on' });
test.run('a running cgi app\'s job offers neither Cancel nor Delete', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  const running = await until(function () { return jobOf('spirit.app.zzSleep').then(function (j) { return !!j && j.status === 'running'; }); }, 10000);
  if (!running) return false;
  await mount('spirit.app.zzSleep');
  const shown = await until(function () { return text().then(function (t) { return t.indexOf('zzSleep') !== -1 && /running/.test(t); }); }, 10000);
  const b = await buttons();
  return (!!shown && b.indexOf('Cancel') === -1 && b.indexOf('Delete') === -1) ? true : false;
}, test.limit.long, { why: 'it waits for the job to run and the detail to show it' });

// a failed process stays (G29.16): Delete and no Cancel; Delete, and the screen goes with the job
test.run('zzFail is switched on and run', 0.2, async function () {
  if (!call) return false;
  await until(function () { return call('spirit.app.search', { q: 'zzFail' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === 'spirit.app.zzFail'; }); }); }, 30000);
  const on = await call('spirit.app.active', { key: 'spirit.app.zzFail', active: true });
  await until(function () { return jobOf('spirit.app.zzFail').then(function (j) { return !!j; }); }, 15000);
  const ran = await call('spirit.app.zzFail.run', {});
  return on.status === 200 && ran.status === 200 ? true : false;
}, test.limit.slow, { why: 'it waits for the app list, switches the app on and runs it' });
test.run('zzFail fails and stays listed', 0.2, async function () {
  if (!call) return false;
  return (await until(function () { return jobOf('spirit.app.zzFail').then(function (j) { return !!j && j.status === 'failed'; }); }, 10000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the job to fail' });
test.run('a job that has ended offers Delete and no Cancel', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  await mount('spirit.app.zzFail');
  return (await until(function () { return buttons().then(function (b) { return b.indexOf('Delete') !== -1 && b.indexOf('Cancel') === -1; }); }, 10000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the Delete button to show' });
test.run('Delete deletes the job on the node', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  await press('Delete');
  return (await until(function () { return jobOf('spirit.app.zzFail').then(function (j) { return !j; }); }, 10000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the node to delete the job' });
test.run('after Delete the screen goes with the job, as close is called', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  return (await until(function () { return chrome.evaluate('window.closes.length >= 1'); }, 5000)) ? true : false;
}, test.limit.slow, { why: 'it waits for close to be called' });

// "Deleted or never there: say so"
test.run('a job not there says it is no longer listed', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  await mount('spirit.app.zzNeverThere');
  return (await until(function () { return text().then(function (t) { return /no longer listed/i.test(t); }); }, 8000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the detail to say the job is gone' });
test.run('a job not there shows no button', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  const b3 = await buttons();
  return b3.indexOf('Cancel') === -1 && b3.indexOf('Delete') === -1 ? true : false;
}, test.limit.quick);

// destroy
test.run('destroy empties its host', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  const empty = await chrome.evaluate('(function () { window.made.destroy(); window.made = null; return document.getElementById("box").children.length === 0; }())');
  return empty === true ? true : false;
}, test.limit.quick);
test.run('the page threw nothing', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  const errors = JSON.parse(await chrome.evaluate('JSON.stringify(window.pageErrors)'));
  return errors.length === 0 ? true : false;
}, test.limit.quick);
