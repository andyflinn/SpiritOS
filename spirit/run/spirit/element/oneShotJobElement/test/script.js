'use strict';


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const PLANTER = LOADER.requireScript('spirit/testicle/planter/script.js');
const { providedNode, providedPage, findChrome, until, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const FILE = path.join(RUN, 'spirit', 'element', 'oneShotJobElement', 'script.js');
function plant(run) {
  const dir = path.join(run, 'spirit', 'app', 'zzone');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🎲', label: 'Zz One', intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
  fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ description: 'Publishes the word it is given.',
    request: { word: 'spirit/type/string/word/script.js', pick: 'spirit/type/string/zzFaced/script.js' }, reply: { started: 'spirit/type/boolean/script.js' } }));
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');",
    "spirit.requireScript('spirit/server/app/script.js').serve({",
    "  run: { request: { word: 'spirit/type/string/word/script.js', pick: 'spirit/type/string/zzFaced/script.js' }, reply: { started: true }, handler: function (args) { spirit.eventStream.publish({ job: { state: 'progress', name: 'zz', done: 1, total: 2, text: 'got ' + String((args || {}).word) + ' pick=' + String((args || {}).pick) } }); setInterval(function () {}, 1 << 30); return { started: true }; } },",
    '}, {});', ''].join('\n'));
  const state = path.join(run, 'spirit', 'state', 'app', 'zzone');
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
  const type = path.join(run, 'spirit', 'type', 'string', 'zzFaced');
  fs.mkdirSync(type, { recursive: true });
  fs.writeFileSync(path.join(type, 'script.js'), "'use strict';\nmodule.exports = { defaultValue: function () { return ''; }, ruleDescription: function () { return 'any text'; }, isValid: function () { return true; }, face: 'spirit/element/zzFacePick/script.js' };\n");
  ['zzFacePick', 'zzWidgetX'].forEach(function (name) {
    const el = path.join(run, 'spirit', 'element', name);
    fs.mkdirSync(el, { recursive: true });
    fs.writeFileSync(path.join(el, 'script.js'), "'use strict';\nmodule.exports = { create: function (box, opts) { var s = document.createElement('span'); s.setAttribute('data-widget', '" + name + "'); s.setAttribute('data-face', String((opts || {}).face || '')); window['__opts_" + name + "'] = opts; box.appendChild(s); return { destroy: function () { s.remove(); } }; } };\n");
  });
}

function plantTwo(run) {
  const dir = path.join(run, 'spirit', 'app', 'zztwo');
  fs.mkdirSync(path.join(dir, 'cgi'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🎲', label: 'Zz Two', intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: ['run'] };\n");
  fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ description: 'Runs with an optional argument only.', request: { only: 'spirit/type/string/word/script.js?' }, reply: { started: 'spirit/type/boolean/script.js' } }));
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'cgi', 'script.js'), ["'use strict';", "require('../../../script.js');",
    "spirit.requireScript('spirit/server/app/script.js').serve({",
    "  run: { request: { only: 'spirit/type/string/word/script.js?' }, reply: { started: true }, handler: function () { return { started: true }; } },",
    '}, {});', ''].join('\n'));
  const state = path.join(run, 'spirit', 'state', 'app', 'zztwo');
  fs.mkdirSync(state, { recursive: true });
  fs.writeFileSync(path.join(state, 'node.json'), JSON.stringify({ active: true }));
}
let node, chrome, loaded;
test.after(async function () {
  try { if (node && node.port) await labCall(node.port, 'spirit.job.cancel', { id: 'spirit.app.zzone' }); } catch (e) {  }
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node && node.child) node.child.kill(); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});

const mount = function (name, widgets) {
  return chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "one-' + name + '"; document.body.appendChild(c); window["o_' + name + '"] = spirit.element.oneShotJobElement.create(c, { app: "spirit/app/zzone/script.js", widgets: ' + JSON.stringify(widgets || {}) + ' }); return true; }())');
};
const look = function (name) {
  return chrome.evaluate('(function () { var c = document.getElementById("one-' + name + '"); if (!c) return JSON.stringify({ none: true }); var q = function (s) { return c.querySelectorAll(s); }; var f = function (key) { var b = c.querySelector("[data-part=\\"field:" + key + "\\"]"); return b ? { there: true, inputs: b.querySelectorAll("input,textarea").length || (b.tagName === "INPUT" || b.tagName === "TEXTAREA" ? 1 : 0), widgets: Array.prototype.map.call(b.querySelectorAll("[data-widget]"), function (w) { return w.getAttribute("data-widget"); }), faces: Array.prototype.map.call(b.querySelectorAll("[data-widget]"), function (w) { return w.getAttribute("data-face"); }) } : { there: false }; }; var run = c.querySelector("[data-part=run]"); var st = c.querySelector("[data-part=status]"); return JSON.stringify({ word: f("word"), pick: f("pick"), runs: q("[data-part=run]").length, runIsButton: !!(run && (run.tagName === "BUTTON" || run.querySelector("button"))), statuses: q("[data-part=status]").length, buttons: q("button:not([data-part=cancel])").length, status: st ? st.textContent : "", html: c.innerHTML }); }())').then(JSON.parse);
};
const where = function (name) {
  return chrome.evaluate('(function () { var c = document.getElementById("one-' + name + '"); var rows = c.querySelectorAll(".shell-row-form"); var f = c.querySelector("[data-part=\\"field:pick\\"]"); var g = c.querySelector("[data-part=\\"field:word\\"]"); var run = c.querySelector("[data-part=run]"); var st = c.querySelector("[data-part=status]"); var row = rows[0] || null; var before = function (a, b) { return !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)); }; return JSON.stringify({ rows: rows.length, fieldIn: !!(row && f && row.contains(f)), wordIn: !!(row && g && row.contains(g)), runIn: !!(row && run && row.contains(run)), statusIn: !!(row && st && row.contains(st)), fieldBeforeRun: before(f, run), runBeforeStatus: before(run, st) }); }())').then(JSON.parse);
};
const typeInto = function (name, key, value) {
  return chrome.evaluate('(function () { var b = document.querySelector("#one-' + name + ' [data-part=\\"field:' + key + '\\"]"); var i = b.tagName === "INPUT" || b.tagName === "TEXTAREA" ? b : b.querySelector("input,textarea"); i.value = ' + JSON.stringify(value) + '; i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); return true; }())');
};
const ranOut = async function () { await labCall(node.port, 'spirit.job.cancel', { id: 'spirit.app.zzone' }); return until(function () { return chrome.evaluate('Promise.resolve(spirit.requireScript("spirit/job/script.js")).then(function (J) { return !J.client.running("spirit.app.zzone"); })'); }, 8000); };
const pressRun = function (name) {
  return chrome.evaluate('(function () { var r = document.querySelector("#one-' + name + ' [data-part=run]"); var b = r.tagName === "BUTTON" ? r : r.querySelector("button"); b.click(); return true; }())');
};

test.run('a scratch node comes up with a one-shot job app and a type with a face planted, and Chrome opens its face page', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  node = await providedNode({ before: PLANTER.planted(function (run) { plant(run); plantTwo(run); }, test) });
  chrome = await providedPage(findChrome());
  if (!node.up || chrome.error) return false;
  const on = function (key) { return labCall(node.port, 'spirit.app.active', { key: key, active: true }).then(function (r) { return r.status === 200; }); };
  if (!(await until(function () { return Promise.all([on('spirit.app.zzone'), on('spirit.app.zztwo')]).then(function (all) { return all.every(Boolean); }); }, 10000))) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  if (!(await until(function () { return chrome.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000))) return false;
  return (await chrome.evaluate('Promise.resolve(window.spirit.readyPromise).then(function () { return true; }, function () { return false; })')) === true || false;
}, { why: 'it starts a scratch node with apps and opens Chrome' });
test.run('it loads through spirit.requireScript and hands out create', 0.2, async function () {
  if (!chrome || chrome.error) return false;
  loaded = await chrome.evaluate('Promise.resolve(spirit.requireScript("spirit/element/oneShotJobElement/script.js")).then(function () { return spirit.element.oneShotJobElement && typeof spirit.element.oneShotJobElement.create === "function" ? "loaded" : "no create"; })');
  return loaded === 'loaded' || false;
});

let drawn;
test.run('given an app, it draws a field for each argument of the app\'s run verb: data-part field:word and field:pick', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await mount('plain');
  await until(function () { return look('plain').then(function (l) { return l.word && l.word.there; }); }, 10000);
  drawn = await look('plain');
  return (!!drawn.word && drawn.word.there && !!drawn.pick && drawn.pick.there) || false;
}, { why: 'the element reads the app and draws its form' });
test.run('an app whose run takes only optional arguments, the types named with a trailing ?, is drawn a Run button and no field: it is a button (Andy, goal/G49.60: "why the fuck would i have to schose a script, it\'s the same as the box review. it\'s a fucking button")', 0.8, async function () {
  if (loaded !== 'loaded') return false;
  await chrome.evaluate('(function () { var c = document.createElement("div"); c.id = "one-two"; document.body.appendChild(c); window.o_two = spirit.element.oneShotJobElement.create(c, { app: "spirit/app/zztwo/script.js" }); return true; }())');
  const l = await until(function () { return chrome.evaluate('(function () { var c = document.getElementById("one-two"); return !!c.querySelector("[data-part=run]"); }())'); }, 10000);
  if (!l) return false;
  const r = await chrome.evaluate('(function () { var c = document.getElementById("one-two"); return { fields: c.querySelectorAll("[data-part^=field]").length, inputs: c.querySelectorAll("input,textarea,select").length, runs: c.querySelectorAll("[data-part=run]").length }; }())');
  return (!!r && r.fields === 0 && r.inputs === 0 && r.runs === 1) || false;
}, { why: 'the element reads the app and draws its form' });
test.run('an argument whose type names no face is drawn as a plain input', 0.4, async function () {
  if (!drawn) return false;
  return (drawn.word.inputs === 1 && drawn.word.widgets.length === 0) || false;
});
test.run('an argument whose type names a face is drawn by that element, and with no plain input of its own', 0.4, async function () {
  if (!drawn) return false;
  return (drawn.pick.widgets.length === 1 && drawn.pick.widgets[0] === 'zzFacePick' && drawn.pick.inputs === 0) || false;
});
test.run('a face that takes a mode is handed dropdown: a field of a form is a closed field, never the pane (Andy, 2026-12-08 21:30: "THAT\'S A FUCKING search.script:pane, not a fucking search.script:dropdown")', 0.4, async function () {
  if (!drawn) return false;
  return (drawn.pick.faces.length === 1 && drawn.pick.faces[0] === 'dropdown') || false;
});
test.run('it draws one run button and one status line, the task\'s, and no second of either', 0.4, async function () {
  if (!drawn) return false;
  return (drawn.runs === 1 && drawn.runIsButton && drawn.statuses === 1 && drawn.buttons === 1) || false;
});

test.run('the fields are inside the one-row form, the same bubble as the Run button and the status line: one row, not a box above it', 0.4, async function () {
  if (!drawn) return false;
  const w = await where('plain');
  return (w.rows === 1 && w.fieldIn && w.wordIn && w.runIn && w.statusIn) || false;
});
test.run('in the row the fields come before the Run button', 0.4, async function () {
  if (!drawn) return false;
  const w = await where('plain');
  return w.fieldBeforeRun || false;
});
test.run('pressed, Run calls the app\'s run with the argument typed into its field, and the status line shows what the app published of it', 0.4, async function () {
  if (!drawn) return false;
  await typeInto('plain', 'word', 'abcword');
  await pressRun('plain');
  const shown = await until(function () { return look('plain').then(function (l) { return /got abcword/.test(l.status) ? l : null; }); }, 15000);
  return !!shown || false;
}, { why: 'it presses Run and waits for the text the app published' });
test.run('a widgets exception of the call draws that element for its argument, in place of the type\'s face and of the plain input', 0.4, async function () {
  if (loaded !== 'loaded') return false;
  await mount('x', { word: 'spirit/element/zzWidgetX/script.js', pick: 'spirit/element/zzWidgetX/script.js' });
  await until(function () { return look('x').then(function (l) { return l.word && l.word.there; }); }, 10000);
  const l = await look('x');
  return (l.word.widgets.length === 1 && l.word.widgets[0] === 'zzWidgetX' && l.word.inputs === 0 && l.pick.widgets.length === 1 && l.pick.widgets[0] === 'zzWidgetX') || false;
}, { why: 'the element reads the app and draws its form' });
test.run('a value picked in a dropdown face that holds no value of its own reaches the app\'s run: the face is handed pick, and Run sends what it was told', 0.4, async function () {
  if (!drawn) return false;
  await chrome.evaluate('(function () { var o = window.__opts_zzFacePick; if (o && typeof o.pick === "function") o.pick({}, "spirit/relay/processor/script.js"); return true; }())');
  await ranOut();
  await typeInto('plain', 'word', 'pickedword');
  await pressRun('plain');
  const shown = await until(function () { return look('plain').then(function (l) { return /got pickedword pick=spirit\/relay\/processor\/script\.js/.test(l.status) ? l : null; }); }, 15000);
  return !!shown || false;
}, { why: 'it picks, presses Run and waits for the text the app published' });
test.run('with nothing picked Run sends the field empty, which a job reads as all: nothing is made up for it', 0.4, async function () {
  if (!drawn) return false;
  await mount('empty');
  await until(function () { return look('empty').then(function (l) { return l.word && l.word.there; }); }, 10000);
  await ranOut();
  await typeInto('empty', 'word', 'emptyword');
  await pressRun('empty');
  const shown = await until(function () { return look('empty').then(function (l) { return /got emptyword pick=(|undefined)$/.test(String(l.status).trim()) ? l : null; }); }, 15000);
  return !!shown || false;
}, { why: 'it presses Run and waits for the text the app published' });
test.run('destroyed, it leaves its container empty', 0.2, async function () {
  if (!drawn) return false;
  const html = await chrome.evaluate('(function () { window.o_plain.destroy(); return document.getElementById("one-plain").innerHTML; }())');
  return html === '' ? true : false;
});
