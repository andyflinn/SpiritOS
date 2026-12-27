'use strict';


const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const PLANTER = LOADER.requireScript('spirit/testicle/planter/script.js');
const { providedNode, providedPage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'search', 'app', 'detail', 'script.js');
const ROW = { key: 'zzapp', label: 'Zz App Label', icon: '🧩' };

let node, chrome, loaded, made, t;
const text = function () { return chrome.evaluate('String((document.getElementById("under-test") || {}).innerText || "")'); };
const html = function () { return chrome.evaluate('String((document.getElementById("under-test") || {}).innerHTML || "")'); };
const R = JSON.stringify(ROW);
const RUN_ROW = { key: 'spirit.app.zzrun', label: 'Zz Run Label', icon: '🏃' };
function plantRunApp(run) {
  const dir = path.join(run, 'spirit', 'app', 'zzrun');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: RUN_ROW.icon, label: RUN_ROW.label, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nif (typeof require === 'function') require('../../script.js').requireScript('spirit/app/zzrun/client/script.js'); else window.spirit.requireScript('spirit/app/zzrun/client/script.js');\nmodule.exports = { verbs: { run: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\n(function branch(given, out) {\n  var OUT = out || {};\n  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;\n  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;\n  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') branch(g, OUT); }); else if (got && typeof got.getPath === 'function') branch(got, OUT); return; }\n  D.makeStore(OUT, 'spirit.app.zzrun', function () { return {}; });\n}());\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');", "spirit.requireScript('spirit/server/app/script.js').serve({ run: { request: {}, reply: { started: true }, handler: function () { setTimeout(function () {}, 200); return { started: true }; } } });", ''].join('\n'));
}
const ARGS_ROW = { key: 'spirit.app.zzargs', label: 'Zz Args Label', icon: '🧮' };
function plantArgsApp(run) {
  const dir = path.join(run, 'spirit', 'app', 'zzargs');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: ARGS_ROW.icon, label: ARGS_ROW.label, intrinsic: false, runArguments: true }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
  fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ description: 'Publishes the word it is given.',
    request: { word: 'spirit/type/string/word/script.js', pick: 'spirit/type/string/zzFaced/script.js' }, reply: { started: 'spirit/type/boolean/script.js' } }));
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');",
    "spirit.requireScript('spirit/server/app/script.js').serve({",
    "  run: { request: { word: 'spirit/type/string/word/script.js', pick: 'spirit/type/string/zzFaced/script.js' }, reply: { started: true }, handler: function (args) { spirit.eventStream.publish({ job: { state: 'progress', name: 'zz', done: 1, total: 2, text: 'got ' + String((args || {}).word) } }); setTimeout(function () { process.exit(0); }, 60000); return { started: true }; } },",
    '}, {});', ''].join('\n'));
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
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});

test.run('a scratch node comes up, and Chrome opens its face page', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  node = await providedNode({ before: PLANTER.planted(function (run) { plantRunApp(run); plantArgsApp(run); plantPlainApp(run); }, test), servers: ['spirit.app.zzrun', 'spirit.app.zzargs', 'spirit.app.zzplain'] });
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  return (await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) ? true : false;
}, { why: 'it starts a scratch node and opens Chrome' });
test.run('it loads through spirit.requireScript', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  loaded = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/detail/script.js"); }).then(function () { var c = document.createElement("div"); c.id = "under-test"; document.body.appendChild(c); return "loaded"; }, function () { return ""; })');
  return loaded === 'loaded' ? true : false;
}, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('spirit.element.search.app.detail.create, given a host and a row, makes a detail', 0.2, async function () {
  if (!node || !node.up || !chrome || chrome.error) return false;
  made = await chrome.evaluate('(function () { window.detail = spirit.element.search.app.detail.create(document.getElementById("under-test"), { row: ' + R + ' }); return !!window.detail; }())');
  return made === true ? true : false;
});
test.run('the detail shows the label', 0.2, async function () {
  if (made !== true) return false;
  t = String(await text());
  return t.indexOf(ROW.label) !== -1 ? true : false;
});
test.run('the detail shows the icon', 0.2, async function () {
  if (made !== true) return false;
  return (await html()).indexOf(ROW.icon) !== -1 || /<svg|<img/.test(await html()) ? true : false;
});
test.run('destroy empties its host', 0.2, async function () {
  if (made !== true) return false;
  const empty = await chrome.evaluate('(function () { window.detail.destroy(); return document.getElementById("under-test").children.length === 0; }())');
  return empty === true ? true : false;
});

let runMade, pressed;
test.run('in the panel, a cgi app with a verb run shows its task row: its label and a Run button', 0.2, async function () {
  if (loaded !== 'loaded') return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "under-run"; document.body.appendChild(c); window.runDetail = spirit.element.search.app.detail.create(c, { row: ' + JSON.stringify(RUN_ROW) + ', panel: true }); return true; }())');
  runMade = !!(await until(function () { return chrome.evaluate('[].some.call(document.querySelectorAll("#under-run button"), function (b) { return b.textContent.trim() === "Run"; })'); }, 8000));
  return runMade && String(await runText()).indexOf(RUN_ROW.label) !== -1 ? true : false;
});
test.run('in the panel, an app that is no cgi app shows no Run button', 0.2, async function () {
  if (!runMade) return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "under-norun"; document.body.appendChild(c); window.noRunDetail = spirit.element.search.app.detail.create(c, { row: ' + R + ', panel: true }); return true; }())');
  const drawn = await chrome.evaluate('document.getElementById("under-norun").children.length > 0');
  const any = await chrome.evaluate('(function () { var S = spirit; var m = S.appParts(S.slashedPath(' + JSON.stringify(ROW.key) + ')).manifest; var load = function () { return Promise.resolve(S.requireScript("spirit/fs/script.js")).then(function (f) { return f.loadFile(m); }).then(null, function () { return null; }); }; return load().then(load).then(function () { return new Promise(function (r) { setTimeout(r, 0); }); }).then(function () { return [].some.call(document.querySelectorAll("#under-norun button"), function (b) { return b.textContent.trim() === "Run"; }); }); }())');
  return drawn === true && any === false ? true : false;
});
test.run('pressed, the Run button stays busy while the node is asked: disabled, with its turning mark', 0.2, async function () {
  if (!runMade) return false;
  pressed = JSON.parse(await chrome.evaluate('(function () { var b = [].filter.call(document.querySelectorAll("#under-run button"), function (x) { return x.textContent.trim() === "Run"; })[0]; b.click(); return new Promise(function (r) { setTimeout(r, 0); }).then(function () { return JSON.stringify({ disabled: b.disabled, mark: !!b.querySelector(".shell-busy") }); }); }())'));
  return pressed.disabled === true && pressed.mark === true ? true : false;
});
test.run('once the node answers, the button is a plain button again', 0.2, async function () {
  if (!pressed) return false;
  const plain = await until(function () { return chrome.evaluate('(function () { var b = document.querySelector("#under-run button"); return !!b && !b.disabled && !b.querySelector(".shell-busy"); }())'); }, 10000);
  return plain === true ? true : false;
});
test.run('the press started the app on the node: its job, spirit.app.zzrun, running its script', 0.2, async function () {
  if (!pressed) return false;
  const job = await until(function () { return chrome.evaluate('(function () { var j = window.spirit.job.client.job("spirit.app.zzrun"); return !!(j && j.data && (j.data.args || []).indexOf("spirit/app/zzrun/cgi/script.js") !== -1); }())'); }, 10000);
  return job ? true : false;
});

let argsMade;
const argsLook = function () {
  return chrome.evaluate('(function () { var c = document.getElementById("under-args"); if (!c) return JSON.stringify({ none: true }); var f = function (k) { var b = c.querySelector("[data-part=\\"field:" + k + "\\"]"); return b ? { there: true, inputs: b.querySelectorAll("input,textarea").length, widgets: Array.prototype.map.call(b.querySelectorAll("[data-widget]"), function (w) { return w.getAttribute("data-widget"); }) } : { there: false }; }; return JSON.stringify({ mark: c.querySelectorAll("[data-part=zzmark]").length, word: f("word"), pick: f("pick"), runs: c.querySelectorAll("button").length, parts: c.querySelectorAll("[data-part=run]").length, text: c.innerText }); }())').then(JSON.parse);
};
test.run('in the panel, an app whose element is built on the common part has its element drawn in the Run row\'s place, a field for each argument, wherever the app stands', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "under-args"; document.body.appendChild(c); window.argsDetail = spirit.element.search.app.detail.create(c, { row: ' + JSON.stringify(ARGS_ROW) + ', panel: true }); return true; }())');
  await until(function () { return argsLook().then(function (l) { return !!l.word && l.word.there && !!l.pick && l.pick.there && l.pick.widgets.length > 0 && l.mark === 1; }); }, 15000);
  argsMade = await argsLook();
  return (!!argsMade.word && argsMade.word.there && !!argsMade.pick && argsMade.pick.there && argsMade.mark === 1) || false;
}, { why: 'the detail reads the app and draws its form' });
test.run('in the panel, the field of an argument whose type names a face is drawn by that element, and one that names none is a plain input', 0.4, function () {
  if (!argsMade) return false;
  return (argsMade.word.inputs === 1 && argsMade.word.widgets.length === 0 && argsMade.pick.widgets.length === 1 && argsMade.pick.widgets[0] === 'zzFacePick') || false;
});
test.run('in the panel, an app with arguments shows one Run button, no second run row', 0.4, function () {
  if (!argsMade) return false;
  return (argsMade.parts === 1 && /Run/.test(argsMade.text)) || false;
});
test.run('in the panel, pressed, Run calls the app\'s run with what was typed into the field, and the status line shows what the app published of it', 0.4, async function () {
  if (!argsMade) return false;
  await chrome.evaluate('(function () { var b = document.querySelector("#under-args [data-part=\\"field:word\\"] input"); b.value = "abcword"; b.dispatchEvent(new Event("input", { bubbles: true })); b.dispatchEvent(new Event("change", { bubbles: true })); var r = document.querySelector("#under-args [data-part=run]"); (r.tagName === "BUTTON" ? r : r.querySelector("button")).click(); return true; }())');
  return !!(await until(function () { return argsLook().then(function (l) { return /got abcword/.test(l.text); }); }, 15000)) || false;
}, { why: 'it presses Run and waits for the text the app published' });
test.run('in the panel, an app whose run takes nothing shows no field, only its Run row', 0.4, async function () {
  if (!runMade) return false;
  const n = await chrome.evaluate('document.querySelectorAll("#under-run [data-part^=\\"field:\\"]").length');
  return n === 0 || false;
});
test.run('in the panel, an app whose run takes arguments but whose manifest does not say runArguments keeps the plain Run row: no field', 0.4, async function () {
  if (!argsMade) return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "under-plain"; document.body.appendChild(c); window.plainDetail = spirit.element.search.app.detail.create(c, { row: ' + JSON.stringify(PLAIN_ROW) + ', panel: true }); return true; }())');
  const run = await until(function () { return chrome.evaluate('[].some.call(document.querySelectorAll("#under-plain button"), function (b) { return b.textContent.trim() === "Run"; })'); }, 10000);
  const fields = await chrome.evaluate('document.querySelectorAll("#under-plain [data-part^=\\"field:\\"]").length');
  return (!!run && fields === 0) || false;
}, { why: 'the detail reads the app and draws its Run row' });
