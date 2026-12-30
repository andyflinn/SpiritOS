'use strict';


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const PLANTER = LOADER.requireScript('spirit/testicle/planter/script.js');
const { providedNode, providedPage, findChrome, until, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'monitor', 'task', 'script.js');
const NEW_TASK = { label: 'Zz New Task', icon: '🛰️' };
function plant(run) {
  const dir = path.join(run, 'spirit', 'app', 'zznewtask');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: NEW_TASK.icon, label: NEW_TASK.label, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { run: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');",
    "spirit.requireScript('spirit/server/app/script.js').serve({",
    "  run: { request: {}, reply: { started: true }, handler: function () { spirit.eventStream.publish({ job: { state: 'progress', name: 'zz', done: 1, total: 2, text: 'new halfway' } }); setTimeout(function () { process.exit(0); }, 60000); return { started: true }; } },",
    '}, {});', ''].join('\n'));
  const state = path.join(run, 'spirit', 'state', 'app', 'zznewtask');
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
  const arg = path.join(run, 'spirit', 'app', 'zzargtask');
  fs.mkdirSync(path.join(arg, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(arg, 'client'), { recursive: true });
  fs.writeFileSync(path.join(arg, 'manifest.json'), JSON.stringify({ icon: '🎯', label: 'Zz Arg Task', intrinsic: false }));
  fs.writeFileSync(path.join(arg, 'script.js'), "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
  fs.writeFileSync(path.join(arg, 'run.json'), JSON.stringify({ description: 'Publishes the word it is given.', request: { word: 'spirit/type/string/word/script.js?' }, reply: { started: 'spirit/type/boolean/script.js' } }));
  fs.writeFileSync(path.join(arg, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(arg, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');",
    "spirit.requireScript('spirit/server/app/script.js').serve({",
    "  run: { request: { word: 'spirit/type/string/word/script.js?' }, reply: { started: true }, handler: function (args) { spirit.eventStream.publish({ job: { state: 'progress', name: 'zz', done: 1, total: 2, text: 'got ' + String((args || {}).word) } }); setTimeout(function () { process.exit(0); }, 60000); return { started: true }; } },",
    '}, {});', ''].join('\n'));
  const argState = path.join(run, 'spirit', 'state', 'app', 'zzargtask');
  fs.mkdirSync(argState, { recursive: true });
  fs.writeFileSync(path.join(argState, 'node.json'), JSON.stringify({ active: true }));
  const old = path.join(run, 'spirit', 'app', 'zzoldrun');
  fs.mkdirSync(old, { recursive: true });
  fs.writeFileSync(path.join(old, 'zzoldrun.json'), JSON.stringify({ identity: { icon: '🧪', label: 'Zz Old Run', intrinsic: false }, mount: { 'zzoldrun.js': true }, shell: { mount: false, tile: false }, node: { mount: false, run: true } }));
  fs.writeFileSync(path.join(old, 'zzoldrun.js'), "'use strict';\nsetTimeout(function () {}, 60000);\n");
  const face = path.join(run, 'spirit', 'app', 'zzface');
  fs.mkdirSync(path.join(face, 'element'), { recursive: true });
  fs.writeFileSync(path.join(face, 'manifest.json'), JSON.stringify({ icon: '🚫', label: 'Zz Face', intrinsic: false }));
  fs.writeFileSync(path.join(face, 'element', 'script.js'), "'use strict';\nmodule.exports = { create: function () { return { destroy: function () {} }; } };\n");
}

let node, chrome, loaded;
test.after(async function () {
  if (node && node.up) for (const id of ['spirit.app.zznewtask', 'spirit.app.zzargtask']) { try { await labCall(node.port, 'spirit.job.cancel', { id: id }); } catch (e) {  } }
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});

const mount = function (app, at) { return chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "task-' + (at || app) + '"; document.body.appendChild(c); window["t_' + (at || app) + '"] = spirit.element.monitor.task.create(c, { id: "spirit.app.' + app + '" }); return true; }())'); };
const look = function (app) { return chrome.evaluate('(function () { var c = document.getElementById("task-' + app + '"); var b = c && c.querySelector("button"); var s = c && c.querySelector(".shell-row-form-span"); return JSON.stringify({ button: b && b.style.display !== "none" ? b.textContent.trim() : "", line: s ? s.textContent : "", form: !!(c && c.querySelector(".shell-row-form")), text: c ? c.innerText.trim() : "", html: c ? c.innerHTML : "" }); }())').then(JSON.parse); };
const press = function (app) { return chrome.evaluate('(function () { var b = document.querySelector("#task-' + app + ' button"); b.click(); return new Promise(function (r) { setTimeout(r, 0); }).then(function () { return JSON.stringify({ disabled: b.disabled, mark: !!b.querySelector(".shell-busy") }); }); }())').then(JSON.parse); };
const waitFor = function (app, fn, ms) { return until(function () { return look(app).then(fn); }, ms || 10000); };

test.run('a scratch node comes up with three apps planted, and Chrome opens its face page', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  node = await providedNode({ before: PLANTER.planted(plant, test) });
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error) return false;
  const on = function (key) { return labCall(node.port, 'spirit.app.active', { key: key, active: true }).then(function (r) { return r.status === 200; }); };
  if (!(await until(function () { return Promise.all([on('spirit.app.zznewtask'), on('spirit.app.zzargtask')]).then(function (all) { return all.every(Boolean); }); }, 10000))) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise && document.body)'); }, 20000)) ? true : false;
}, { why: 'it starts a scratch node with apps and opens Chrome' });
test.run('it loads through spirit.requireScript', 0.2, async function () {
  if (!chrome || chrome.error) return false;
  loaded = await chrome.evaluate('Promise.resolve(spirit.requireScript("spirit/element/monitor/task/script.js")).then(function () { return spirit.element.monitor.task && typeof spirit.element.monitor.task.create === "function" ? "loaded" : "no create"; })');
  return loaded === 'loaded' || false;
}, { why: 'it loads the element and what it needs into the page' });

let newShown;
test.run('for a cgi app with a verb run it shows a row form with its manifest\'s icon and label, and a Run button', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await mount('zznewtask');
  newShown = await waitFor('zznewtask', function (l) { return l.button === 'Run'; });
  const l = await look('zznewtask');
  return !!newShown && l.line === NEW_TASK.label && l.html.indexOf(NEW_TASK.icon) !== -1 ? true : false;
});
test.run('for an app of the old node.run kind, a face-only app, or no app at all, it shows nothing', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await mount('zzoldrun');
  await mount('zzface');
  await mount('zzwhatever');
  await mount('zznewtask', 'zzcontrol');
  if (!(await waitFor('zzcontrol', function (l) { return l.button === 'Run'; }))) return false;
  const seen = [await look('zzoldrun'), await look('zzface'), await look('zzwhatever')];
  return seen.every(function (l) { return !l.form && !l.button && l.text === ''; }) ? true : false;
}, { why: 'it waits until an app mounted after them is drawn' });

const cancelButton = function (app) { return chrome.evaluate('(function () { var c = document.getElementById("task-' + app + '"); var bs = c ? Array.prototype.slice.call(c.querySelectorAll("button")) : []; var b = bs.filter(function (x) { return /^\\s*Cancel\\s*$/.test(x.textContent || ""); })[0]; return b ? (b.offsetParent !== null ? "shown" : "hidden") : "none"; }())'); };
const pressCancel = function (app) { return chrome.evaluate('(function () { var c = document.getElementById("task-' + app + '"); var bs = c ? Array.prototype.slice.call(c.querySelectorAll("button")) : []; var b = bs.filter(function (x) { return /^\\s*Cancel\\s*$/.test(x.textContent || ""); })[0]; if (!b) return false; b.click(); return true; }())'); };
test.run('with no job running the row has no Cancel button shown', 0.4, async function () {
  if (!newShown) return false;
  const c = await cancelButton('zznewtask');
  return (c === 'none' || c === 'hidden') || false;
});
let ran;
test.run('pressed, Run is busy while the node is asked: disabled, with its turning mark', 0.4, async function () {
  if (!newShown) return false;
  ran = await press('zznewtask');
  return ran.disabled === true && ran.mark === true ? true : false;
});
let running;
test.run('pressed, Run calls the cgi app\'s verb run: the line shows the text that run published, and the button stays Run', 0.4, async function () {
  if (!ran) return false;
  running = await waitFor('zznewtask', function (l) { return l.line === NEW_TASK.label + ': new halfway' && l.button === 'Run'; }, 15000);
  return running ? true : false;
}, { why: 'it presses Run and waits for the text run published' });
test.run('pressed again while that run goes, the node refuses it, and the refusal is said below the bubble', 0.4, async function () {
  if (!running) return false;
  await press('zznewtask');
  const said = await until(function () { return look('zznewtask').then(function (l) { return /already[ -]running/.test(l.text) ? l : null; }); }, 15000);
  return said ? true : false;
}, { why: 'it presses Run during a run and waits for the refusal' });
test.run('while the job runs the row shows a Cancel button beside the status line', 0.4, async function () {
  if (!running) return false;
  const shown = await until(function () { return cancelButton('zznewtask').then(function (c) { return c === 'shown'; }); }, 15000);
  return !!shown || false;
}, { why: 'it waits for the job line to say it runs' });
test.run('pressed, Cancel ends the job through job.cancel: the button goes, and a new Run is taken, not refused as already running', 0.4, async function () {
  if (!running) return false;
  if (!(await pressCancel('zznewtask'))) return false;
  const gone = await until(function () { return cancelButton('zznewtask').then(function (c) { return c !== 'shown'; }); }, 15000);
  if (!gone) return false;
  await press('zznewtask');
  let l = null;
  await waitFor('zznewtask', function (x) { if (x.line === NEW_TASK.label + ': new halfway' || /already[ -]running/.test(x.text)) { l = x; return true; } return false; }, 15000);
  return (!!l && l.line === NEW_TASK.label + ': new halfway' && !/already[ -]running/.test(l.text)) || false;
}, { why: 'it presses Cancel and runs the job again' });
const mountWith = function (app) { return chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "task-' + app + '"; document.body.appendChild(c); window["t_' + app + '"] = spirit.element.monitor.task.create(c, { id: "spirit.app.' + app + '", args: function () { return { word: "zzvalue" }; } }); return true; }())'); };
test.run('given a function that gives its args, a press calls run with them: the line shows what run published of them', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await mountWith('zzargtask');
  const shown = await waitFor('zzargtask', function (l) { return l.button === 'Run'; });
  if (!shown) return false;
  await press('zzargtask');
  const got = await waitFor('zzargtask', function (l) { return l.line === 'Zz Arg Task: got zzvalue'; }, 15000);
  return !!got || false;
}, { why: 'it presses Run and waits for the text run published' });
const TASKJOB = 'spirit.app.zznewtask';
const feedTask = function (job) { return chrome.evaluate('(function () { window.__fedTask = false; Promise.resolve(window.spirit.requireScript("spirit/client/script.js")).then(function (m) { m.takeJob(' + JSON.stringify(job) + '); window.__fedTask = true; }); return true; }())').then(function () { return until(function () { return chrome.evaluate('window.__fedTask === true'); }, 10000); }); };
const endWatched = function (job, want) { return chrome.evaluate('(function () { var s = document.querySelector("#task-zznewtask [data-part=status]"); var end = Date.now() - 4500; var job = ' + JSON.stringify(job) + '; job.updatedAt = end; var want = ' + JSON.stringify(want) + '; var drawn = []; return new Promise(function (resolve) { var o = new MutationObserver(function () { var line = s.textContent; drawn.push({ t: Date.now(), line: line }); if (line.indexOf(want) === -1 && drawn.some(function (x) { return x.line.indexOf(want) !== -1; })) { o.disconnect(); resolve(); } }); o.observe(s, { childList: true, characterData: true, subtree: true }); setTimeout(function () { o.disconnect(); resolve(); }, 2000); Promise.resolve(window.spirit.requireScript("spirit/client/script.js")).then(function (m) { m.takeJob(job); }); }).then(function () { return JSON.stringify({ end: end, drawn: drawn }); }); }())').then(JSON.parse); };
async function taskEndsAfterFive(status, want) {
  if (!newShown) return false;
  const now = await chrome.evaluate('Date.now()');
  if (!(await feedTask({ id: TASKJOB, status: 'running', updatedAt: now - 4900, app: { job: { state: 'progress', done: 1, total: 2, text: 'zzmid' } } }))) return false;
  if (!(await waitFor('zznewtask', function (l) { return l.line.indexOf('zzmid') !== -1; }, 10000))) return false;
  const w = await endWatched({ id: TASKJOB, status: status, error: 'zzwhy', app: { job: { state: 'progress', done: 2, total: 2, text: 'zzwhy' } } }, want);
  const shown = w.drawn.filter(function (x) { return x.line.indexOf(want) !== -1; })[0];
  const back = shown ? w.drawn.filter(function (x) { return x.t >= shown.t && x.line.indexOf(want) === -1; })[0] : null;
  const row = await look('zznewtask');
  return (!!shown && !!back && shown.t < w.end + 5000 && back.t - w.end >= 4990 && back.t - w.end <= 6000 && back.line === NEW_TASK.label && row.line === NEW_TASK.label && row.button === 'Run') || false;
}
test.run('a job that finished shows finished on the line for five seconds, then the row is as it was before the run: the label and Run', 0.6, function () {
  return taskEndsAfterFive('completed', 'finished');
});
test.run('a job that was cancelled shows cancelled on the line for five seconds, then the row is as it was before the run', 0.6, function () {
  return taskEndsAfterFive('cancelled', 'cancelled');
});
test.run('a job that failed shows failed on the line for five seconds, then the row is as it was before the run', 0.6, function () {
  return taskEndsAfterFive('failed', 'failed');
});
test.run('destroyed, it leaves its container empty', 0.2, async function () {
  if (!newShown) return false;
  const html = await chrome.evaluate('(function () { window.t_zznewtask.destroy(); return document.getElementById("task-zznewtask").innerHTML; }())');
  return html === '' ? true : false;
});
