'use strict';

// spirit/run/spirit/element/monitor/task/test/script.js
// The tests of spirit/element/monitor/task/script.js, and of no other module (spec: ./script.md; goal/G47.1). A real Chrome on a
// scratch node's face page, with three apps planted in the scratch tree; neither Andy's node nor an agent's is touched.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'monitor', 'task', 'script.js');
// THE TASK IS A CGI APP'S, ITS BUTTON Run ALONE (goal/G49.31, box v9: "the monitor's task: its Run press calls the app's verb run";
// goal/G49.32, box v7: "the remaining one-shot jobs become cgi apps with a verb run", "the old run kind goes": "the monitor task's
// old-format reading" goes with it, and with it the old kind's Cancel and Delete). Planted: zznewtask, a cgi app with a verb run,
// its label and icon in its manifest.json, its cgi/script.js serving run, which publishes its progress, answers {started} at once and
// works on; zzoldrun, an app of the old node.run kind; zzface, a face-only app of the new format. Only zznewtask is shown.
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
  // goal/G49.58, step 5: zzargtask is a cgi app whose run takes a word and publishes it, for the task's optional function that gives the args.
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
test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) { /* gone */ }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (node && node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});

// Mounted in a container of its own, #task-<app>; what it shows, read from the page.
// goal/G49.23: no spirit.required; what spirit.requireScript placed stands on the spirit object itself (spirit.element.<path>, the store at spirit.client).
const mount = function (app) { return chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "task-' + app + '"; document.body.appendChild(c); window["t_' + app + '"] = spirit.element.monitor.task.create(c, { id: "spirit.app.' + app + '" }); return true; }())'); };
const look = function (app) { return chrome.evaluate('(function () { var c = document.getElementById("task-' + app + '"); var b = c && c.querySelector("button"); var s = c && c.querySelector(".shell-row-form-span"); return JSON.stringify({ button: b && b.style.display !== "none" ? b.textContent.trim() : "", line: s ? s.textContent : "", form: !!(c && c.querySelector(".shell-row-form")), text: c ? c.innerText.trim() : "", html: c ? c.innerHTML : "" }); }())').then(JSON.parse); };
const press = function (app) { return chrome.evaluate('(function () { var b = document.querySelector("#task-' + app + ' button"); b.click(); return new Promise(function (r) { setTimeout(r, 0); }).then(function () { return JSON.stringify({ disabled: b.disabled, mark: !!b.querySelector(".shell-busy") }); }); }())').then(JSON.parse); };
const waitFor = function (app, fn, ms) { return until(function () { return look(app).then(fn); }, ms || 10000); };

test.run('a scratch node comes up with three apps planted, and Chrome opens its face page', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  node = await scratchNode({ before: plant });
  chrome = await chromePage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000)) ? true : false;
  // Slow, not quick: a scratch node booted, Chrome started and up to 20 s for the page cannot fit 10 s; on Andy's node,
  // loaded by his testicle run, it did not (2026-11-17, red at 0.7, every row after it with it).
}, test.limit.slow, { why: 'it starts a scratch node with apps and opens Chrome' });
test.run('it loads through spirit.requireScript', 0.2, async function () {
  if (!chrome || chrome.error) return false;
  loaded = await chrome.evaluate('spirit.requireScript("spirit/element/monitor/task/script.js").then(function () { return spirit.element.monitor.task && typeof spirit.element.monitor.task.create === "function" ? "loaded" : "no create"; })');
  return loaded === 'loaded' || false;
}, test.limit.quick);

// Andy: "rowForm: <app-icon> "<app-name> + <status-message-while-running>" [run|cancel|delete]"; since goal/G49.32 the button is Run alone.
let newShown;
test.run('for a cgi app with a verb run it shows a row form with its manifest\'s icon and label, and a Run button', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await mount('zznewtask');
  newShown = await waitFor('zznewtask', function (l) { return l.button === 'Run'; });
  const l = await look('zznewtask');
  return !!newShown && l.line === NEW_TASK.label && l.html.indexOf(NEW_TASK.icon) !== -1 ? true : false;
}, test.limit.quick);
test.run('for an app of the old node.run kind, a face-only app, or no app at all, it shows nothing', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await mount('zzoldrun');
  await mount('zzface');
  await mount('zzwhatever');
  await new Promise(function (r) { setTimeout(r, 1500); });
  const seen = [await look('zzoldrun'), await look('zzface'), await look('zzwhatever')];
  return seen.every(function (l) { return !l.form && !l.button && l.text === ''; }) ? true : false;
}, test.limit.slow, { why: 'it waits 1.5 s for anything to be drawn' });

// goal/G47.1, Q20: a row form's button is busy from press until the node answers.
let ran;
test.run('pressed, Run is busy while the node is asked: disabled, with its turning mark', 0.4, async function () {
  if (!newShown) return false;
  ran = await press('zznewtask');
  return ran.disabled === true && ran.mark === true ? true : false;
}, test.limit.quick);
let running;
test.run('pressed, Run calls the cgi app\'s verb run: the line shows the text that run published, and the button stays Run', 0.4, async function () {
  if (!ran) return false;
  running = await waitFor('zznewtask', function (l) { return l.line === NEW_TASK.label + ': new halfway' && l.button === 'Run'; }, 15000);
  return running ? true : false;
}, test.limit.long, { why: 'it presses Run and waits for the text run published' });
// goal/G49.31, box v9: "a second run is refused at once"; the task: "a refusal is said below the bubble, the mounter's line".
test.run('pressed again while that run goes, the node refuses it, and the refusal is said below the bubble', 0.4, async function () {
  if (!running) return false;
  await press('zznewtask');
  const said = await until(function () { return look('zznewtask').then(function (l) { return /already[ -]running/.test(l.text) ? l : null; }); }, 15000);
  return said ? true : false;
}, test.limit.long, { why: 'it presses Run during a run and waits for the refusal' });
// goal/G49.58, step 5 (cw's box v29; Andy 13:37 on the common element: the task is the run button and the status line for a one-shot job, which
// takes arguments): the task takes an optional function that gives the args at the press, unchanged without it. Its name, args, is my proposal.
const mountWith = function (app) { return chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "task-' + app + '"; document.body.appendChild(c); window["t_' + app + '"] = spirit.element.monitor.task.create(c, { id: "spirit.app.' + app + '", args: function () { return { word: "zzvalue" }; } }); return true; }())'); };
test.run('given a function that gives its args, a press calls run with them: the line shows what run published of them', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await mountWith('zzargtask');
  const shown = await waitFor('zzargtask', function (l) { return l.button === 'Run'; });
  if (!shown) return false;
  await press('zzargtask');
  const got = await waitFor('zzargtask', function (l) { return l.line === 'Zz Arg Task: got zzvalue'; }, 15000);
  return !!got || false;
}, test.limit.long, { why: 'it presses Run and waits for the text run published' });
test.run('destroyed, it leaves its container empty', 0.2, async function () {
  if (!newShown) return false;
  const html = await chrome.evaluate('(function () { window.t_zznewtask.destroy(); return document.getElementById("task-zznewtask").innerHTML; }())');
  return html === '' ? true : false;
}, test.limit.quick);
