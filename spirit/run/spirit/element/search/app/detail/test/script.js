'use strict';

// spirit/run/spirit/element/search/app/detail/test/script.js
// The tests of spirit/element/search/app/detail/script.js, and of no other module (spec: ./script.md; goal/G43.2). A real Chrome on a
// scratch node's face page; neither Andy's node nor an agent's is touched.

const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'search', 'app', 'detail', 'script.js');
const ROW = { key: 'zzapp', label: 'Zz App Label', icon: '🧩' };

// One test.run per test (goal/G47.2). What the world and the tests make, for the tests after them.
let node, chrome, loaded, made, t;
const text = function () { return chrome.evaluate('String((document.getElementById("under-test") || {}).innerText || "")'); };
const html = function () { return chrome.evaluate('String((document.getElementById("under-test") || {}).innerHTML || "")'); };
const R = JSON.stringify(ROW);
// A CGI APP OF ITS OWN WITH A VERB run (goal/G43.21, goal/G47.1; goal/G49.32: the old node.run kind became a cgi app whose verb run is
// its Run; goal/G49.38: the new format alone), planted in the scratch tree and switched on at boot, its run doing nothing and ending,
// so a press of Run is pressed for real and starts nothing that reaches anywhere. Its row's key is its id (goal/G49.19).
const RUN_ROW = { key: 'spirit.app.zzrun', label: 'Zz Run Label', icon: '🏃' };
function plantRunApp(run) {
  const dir = path.join(run, 'spirit', 'app', 'zzrun');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: RUN_ROW.icon, label: RUN_ROW.label, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nif (typeof require === 'function') require('../../script.js').requireScript('spirit/app/zzrun/client/script.js'); else window.spirit.requireScript('spirit/app/zzrun/client/script.js');\nmodule.exports = { verbs: { run: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\n(function branch(given, out) {\n  var OUT = out || {};\n  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;\n  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;\n  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) branch(got, OUT); }); return; }\n  D.makeStore(OUT, 'spirit.app.zzrun', function () { return {}; });\n}());\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: { started: true }, handler: function () { setTimeout(function () {}, 200); return { started: true }; } } });", ''].join('\n'));
}
// A CGI APP WHOSE run TAKES ARGUMENTS (goal/G49.58, step 5; Andy, 2026-12-08 20:12: the app detail shows the job's form, "IT'S NOT SUPPOSED TO BE MOTHERFUCKING
// APP-SPECIFIC", 20:30: "addendum to app manifest format: runArguments:spirit.type.boolean"): planted at spirit/app/zzargs, no job app by its place, its manifest saying
// runArguments true, its run taking a word and a pick whose type names a face. The detail draws the app's own element, built on the common part, in the Run row's place:
// one field for each argument, Run, the status. An app whose manifest says nothing keeps the plain Run row, whatever its run.json asks.
const ARGS_ROW = { key: 'spirit.app.zzargs', label: 'Zz Args Label', icon: '🧮' };
function plantArgsApp(run) {
  const dir = path.join(run, 'spirit', 'app', 'zzargs');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: ARGS_ROW.icon, label: ARGS_ROW.label, intrinsic: false, runArguments: true }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
  fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ description: 'Publishes the word it is given.',
    request: { word: 'spirit/type/string/word/script.js', pick: 'spirit/type/string/zzFaced/script.js?' }, reply: { started: 'spirit/type/boolean/script.js' } }));
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');",
    "spirit.requireScript('spirit/server/app/script.js').serve({",
    "  run: { request: { word: 'spirit/type/string/word/script.js', pick: 'spirit/type/string/zzFaced/script.js?' }, reply: { started: true }, handler: function (args) { spirit.eventStream.publish({ job: { state: 'progress', name: 'zz', done: 1, total: 2, text: 'got ' + String((args || {}).word) } }); setTimeout(function () { process.exit(0); }, 60000); return { started: true }; } },",
    '}, {});', ''].join('\n'));
  // ITS ELEMENT IS BUILT ON THE COMMON PART (Andy, 2026-12-08 20:16: "A MOTHERFUCKING ELEMENT FOR ANY APP, BUT RECOGNIZED BY THE SHELL BECAUSE OF ITS DERIVATION FROM THE FUCKKING COMMON PART"),
  // and marks itself, so the test sees the detail drew this element and not a form of its own.
  fs.mkdirSync(path.join(dir, 'element'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'element', 'script.js'), "'use strict';\nvar T = window.spirit.requireScript('spirit/element/oneShotJobElement/script.js');\nmodule.exports = { create: function (host) { var m = document.createElement('i'); m.setAttribute('data-part', 'zzmark'); host.appendChild(m); var inner = null; Promise.resolve(T).then(function (c) { inner = c.create(host, { app: 'spirit/app/zzargs/script.js' }); }); return { destroy: function () { if (inner) inner.destroy(); m.remove(); } }; } };\n");
  const state = path.join(run, 'spirit', 'state', 'app', 'zzargs');
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
  const type = path.join(run, 'spirit', 'type', 'string', 'zzFaced');
  fs.mkdirSync(type, { recursive: true });
  fs.writeFileSync(path.join(type, 'script.js'), "'use strict';\nmodule.exports = { defaultValue: function () { return ''; }, ruleDescription: function () { return 'any text'; }, isValid: function () { return true; }, face: 'spirit/element/zzFacePick/script.js' };\n");
  const el = path.join(run, 'spirit', 'element', 'zzFacePick');
  fs.mkdirSync(el, { recursive: true });
  fs.writeFileSync(path.join(el, 'script.js'), "'use strict';\nmodule.exports = { create: function (box) { var s = document.createElement('span'); s.setAttribute('data-widget', 'zzFacePick'); box.appendChild(s); return { destroy: function () { s.remove(); } }; } };\n");
}
// AN APP WHOSE run TAKES ARGUMENTS BUT WHOSE MANIFEST SAYS NOTHING OF runArguments keeps the plain Run row (nothing reads code or run.json to know it).
const PLAIN_ROW = { key: 'spirit.app.zzplain', label: 'Zz Plain Label', icon: '📎' };
function plantPlainApp(run) {
  const dir = path.join(run, 'spirit', 'app', 'zzplain');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: PLAIN_ROW.icon, label: PLAIN_ROW.label, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
  fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ description: 'Takes a word.', request: { word: 'spirit/type/string/word/script.js' }, reply: { started: 'spirit/type/boolean/script.js' } }));
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: { word: 'spirit/type/string/word/script.js' }, reply: { started: true }, handler: function () { setTimeout(function () { process.exit(0); }, 100); return { started: true }; } } }, {});", ''].join('\n'));
  const state = path.join(run, 'spirit', 'state', 'app', 'zzplain');
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
}
const runText = function () { return chrome.evaluate('String((document.getElementById("under-run") || {}).innerText || "")'); };

test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) { /* gone */ }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (node && node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});

test.run('a scratch node comes up, and Chrome opens its face page', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  node = await scratchNode({ before: function (run) { plantRunApp(run); plantArgsApp(run); plantPlainApp(run); }, servers: ['spirit.app.zzrun', 'spirit.app.zzargs', 'spirit.app.zzplain'] });
  chrome = await chromePage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000)) ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });
test.run('it loads through spirit.requireScript', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  loaded = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/detail/script.js"); }).then(function () { var c = document.createElement("div"); c.id = "under-test"; document.body.appendChild(c); return "loaded"; }, function () { return ""; })');
  return loaded === 'loaded' ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('spirit.element.search.app.detail.create, given a host and a row, makes a detail', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  made = await chrome.evaluate('(function () { window.detail = spirit.element.search.app.detail.create(document.getElementById("under-test"), { row: ' + R + ' }); return !!window.detail; }())');
  return made === true ? true : false;
}, test.limit.quick);
test.run('the detail shows the label', 0.2, async function () {
  if (made !== true) return false;
  t = String(await text());
  return t.indexOf(ROW.label) !== -1 ? true : false;
}, test.limit.quick);
test.run('the detail shows the icon', 0.2, async function () {
  if (made !== true) return false;
  return (await html()).indexOf(ROW.icon) !== -1 || /<svg|<img/.test(await html()) ? true : false;
}, test.limit.quick);
test.run('destroy empties its host', 0.2, async function () {
  if (made !== true) return false;
  const empty = await chrome.evaluate('(function () { window.detail.destroy(); return document.getElementById("under-test").children.length === 0; }())');
  return empty === true ? true : false;
}, test.limit.quick);

// RUN (goal/G43.21; Andy, the box: "the app detail will show a run button."), in the panel, only for a cgi app with a verb run
// (goal/G49.32). ITS BUTTON IS BUSY FROM PRESS UNTIL THE NODE ANSWERS (goal/G47.1, Q20; Andy: "mark the button busy from press
// until the mounter's answer comes").
let runMade, pressed;
test.run('in the panel, a cgi app with a verb run shows its task row: its label and a Run button', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "under-run"; document.body.appendChild(c); window.runDetail = spirit.element.search.app.detail.create(c, { row: ' + JSON.stringify(RUN_ROW) + ', panel: true }); return true; }())');
  runMade = !!(await until(function () { return chrome.evaluate('[].some.call(document.querySelectorAll("#under-run button"), function (b) { return b.textContent.trim() === "Run"; })'); }, 8000));
  return runMade && String(await runText()).indexOf(RUN_ROW.label) !== -1 ? true : false;
}, test.limit.quick);
test.run('in the panel, an app that is no cgi app shows no Run button', 0.2, async function () {
  if (!runMade) return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "under-norun"; document.body.appendChild(c); window.noRunDetail = spirit.element.search.app.detail.create(c, { row: ' + R + ', panel: true }); return true; }())');
  await new Promise(function (r) { setTimeout(r, 1500); });
  const any = await chrome.evaluate('[].some.call(document.querySelectorAll("#under-norun button"), function (b) { return b.textContent.trim() === "Run"; })');
  return any === false ? true : false;
}, test.limit.slow, { why: 'it waits 1.5 s for a Run button that must not come' });
// Read once the press itself is done (a turn of the page's clock later), while the node is still asked: a button with no
// request of its own handed to it is a plain button again by then.
test.run('pressed, the Run button stays busy while the node is asked: disabled, with its turning mark', 0.2, async function () {
  if (!runMade) return false;
  pressed = JSON.parse(await chrome.evaluate('(function () { var b = [].filter.call(document.querySelectorAll("#under-run button"), function (x) { return x.textContent.trim() === "Run"; })[0]; b.click(); return new Promise(function (r) { setTimeout(r, 0); }).then(function () { return JSON.stringify({ disabled: b.disabled, mark: !!b.querySelector(".shell-busy") }); }); }())'));
  return pressed.disabled === true && pressed.mark === true ? true : false;
}, test.limit.quick);
test.run('once the node answers, the button is a plain button again', 0.2, async function () {
  if (!pressed) return false;
  const plain = await until(function () { return chrome.evaluate('(function () { var b = document.querySelector("#under-run button"); return !!b && !b.disabled && !b.querySelector(".shell-busy"); }())'); }, 10000);
  return plain === true ? true : false;
}, test.limit.quick);
// A job's id is its route (spirit/job/engine/script.js, goal/G43.20): an app's run is spirit.app.<name>.
// goal/G49.23: the job read from the job branch's client, spirit.job.client, never from the store by a short name.
test.run('the press started the app on the node: its job, spirit.app.zzrun, running its script', 0.2, async function () {
  if (!pressed) return false;
  const job = await until(function () { return chrome.evaluate('(function () { var j = window.spirit.job.client.job("spirit.app.zzrun"); return !!(j && j.data && (j.data.args || []).indexOf("spirit/app/zzrun/cgi/script.js") !== -1); }())'); }, 10000);
  return job ? true : false;
}, test.limit.quick);

// THE APP DETAIL SHOWS THE FORM OF THE APP'S RUN, FOR ANY APP (goal/G49.58, step 5; Andy, 2026-12-08 20:12): the common element in the Run row's
// place, whatever the app is called and wherever it stands.
let argsMade;
const argsLook = function () {
  return chrome.evaluate('(function () { var c = document.getElementById("under-args"); if (!c) return JSON.stringify({ none: true }); var f = function (k) { var b = c.querySelector("[data-part=\\"field:" + k + "\\"]"); return b ? { there: true, inputs: b.querySelectorAll("input,textarea").length, widgets: Array.prototype.map.call(b.querySelectorAll("[data-widget]"), function (w) { return w.getAttribute("data-widget"); }) } : { there: false }; }; return JSON.stringify({ mark: c.querySelectorAll("[data-part=zzmark]").length, word: f("word"), pick: f("pick"), runs: c.querySelectorAll("button").length, parts: c.querySelectorAll("[data-part=run]").length, text: c.innerText }); }())').then(JSON.parse);
};
test.run('in the panel, an app whose element is built on the common part has its element drawn in the Run row\'s place, a field for each argument, wherever the app stands', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "under-args"; document.body.appendChild(c); window.argsDetail = spirit.element.search.app.detail.create(c, { row: ' + JSON.stringify(ARGS_ROW) + ', panel: true }); return true; }())');
  await until(function () { return argsLook().then(function (l) { return l.word && l.word.there; }); }, 15000);
  argsMade = await argsLook();
  return (!!argsMade.word && argsMade.word.there && !!argsMade.pick && argsMade.pick.there && argsMade.mark === 1) || false;
}, test.limit.long, { why: 'the detail reads the app and draws its form' });
test.run('in the panel, the field of an argument whose type names a face is drawn by that element, and one that names none is a plain input', 0.4, function () {
  if (!argsMade) return false;
  return (argsMade.word.inputs === 1 && argsMade.word.widgets.length === 0 && argsMade.pick.widgets.length === 1 && argsMade.pick.widgets[0] === 'zzFacePick') || false;
}, test.limit.quick);
test.run('in the panel, an app with arguments shows one Run button, no second run row', 0.4, function () {
  if (!argsMade) return false;
  return (argsMade.parts === 1 && /Run/.test(argsMade.text)) || false;
}, test.limit.quick);
test.run('in the panel, pressed, Run calls the app\'s run with what was typed into the field, and the status line shows what the app published of it', 0.4, async function () {
  if (!argsMade) return false;
  await chrome.evaluate('(function () { var b = document.querySelector("#under-args [data-part=\\"field:word\\"] input"); b.value = "abcword"; b.dispatchEvent(new Event("input", { bubbles: true })); b.dispatchEvent(new Event("change", { bubbles: true })); var r = document.querySelector("#under-args [data-part=run]"); (r.tagName === "BUTTON" ? r : r.querySelector("button")).click(); return true; }())');
  return !!(await until(function () { return argsLook().then(function (l) { return /got abcword/.test(l.text); }); }, 15000)) || false;
}, test.limit.long, { why: 'it presses Run and waits for the text the app published' });
test.run('in the panel, an app whose run takes nothing shows no field, only its Run row', 0.4, async function () {
  if (!runMade) return false;
  const n = await chrome.evaluate('document.querySelectorAll("#under-run [data-part^=\\"field:\\"]").length');
  return n === 0 || false;
}, test.limit.quick);
test.run('in the panel, an app whose run takes arguments but whose manifest does not say runArguments keeps the plain Run row: no field', 0.4, async function () {
  if (!argsMade) return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "under-plain"; document.body.appendChild(c); window.plainDetail = spirit.element.search.app.detail.create(c, { row: ' + JSON.stringify(PLAIN_ROW) + ', panel: true }); return true; }())');
  const run = await until(function () { return chrome.evaluate('[].some.call(document.querySelectorAll("#under-plain button"), function (b) { return b.textContent.trim() === "Run"; })'); }, 10000);
  const fields = await chrome.evaluate('document.querySelectorAll("#under-plain [data-part^=\\"field:\\"]").length');
  return (!!run && fields === 0) || false;
}, test.limit.long, { why: 'the detail reads the app and draws its Run row' });
