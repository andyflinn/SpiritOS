'use strict';

// spirit/run/spirit/app/cognitiveJob/element/test/script.js
// The tests of spirit/app/cognitiveJob/element/script.js, and of no other module (spec: ./script.md; goal/G49.59, box v21, "the cognitiveJob app").
// The box: "names: the app is 'cognitiveJob', its element is 'cognitiveJobEditor'"; "this app will be a shell only and be a simple wrapper for the new
// element spirit.element.cognitiveJobEditor". A real node on a scratch tree and a real Chrome on its face.

const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const APP = path.join(RUN, 'spirit', 'app', 'cognitiveJob');
const FACE = 'spirit/app/cognitiveJob/element/script.js';
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); } catch (e) { return ''; } }

const X = { node: null, page: null, ready: false };
test.after(function () {
  const page = X.page, node = X.node;
  if (page && page.kid) page.kid.kill();
  if (node && node.child) node.child.kill();
  try { if (page && page.profile) fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) { /* left */ }
  try { if (node && node.root) H.freeTree(node); } catch (e) { /* left */ }
});
const ev = function (expr) { return X.page.evaluate(expr).catch(function () { return null; }); };

test.run('its manifest.json is there, with an icon and a label', 0.2, function () {
  const m = readJson(path.join(APP, 'manifest.json'));
  return (!!m && typeof m.icon === 'string' && m.icon.length > 0 && typeof m.label === 'string' && m.label.length > 0) || false;
}, test.limit.quick);
test.run('its face, element/script.js, is there', 0.2, function () {
  return !!code(path.join(APP, 'element', 'script.js')) || false;
}, test.limit.quick);
test.run('its face is a shell: it loads the editor element, spirit/element/cognitiveJobEditor/script.js, and holds no editor of its own', 0.2, function () {
  const c = code(path.join(APP, 'element', 'script.js'));
  return (/spirit\/element\/cognitiveJobEditor\/script\.js/.test(c) && !/CodeMirror|codeMirror|temperature|maxTokens|saveFile/.test(c)) || false;
}, test.limit.quick);
test.run('a scratch node comes up and its face page opens in Chrome', 0.2, async function () {
  const chrome = H.findChrome();
  if (!chrome) return false;
  const node = X.node = await H.scratchNode();
  if (!node.up) return false;
  const page = await H.chromePage(chrome);
  if (!page || page.error) { if (page && page.kid) X.page = page; return false; }
  X.page = page;
  await page.send('Page.navigate', { url: node.base + '/' });
  X.ready = await H.until(function () { return page.evaluate('!!(window.spirit && window.spirit.readyPromise)').then(Boolean); }, H.WAIT);
  return X.ready ? true : false;
}, test.limit.slow, { why: 'it starts a node and a browser' });
test.run('its create(container), handed a container, answers an object with a destroy', 0.2, async function () {
  if (!X.ready) return false;
  const r = await ev('(function () { var c = document.createElement("div"); c.id = "zzJob"; c.style.cssText = "width:700px;height:500px;position:relative"; document.body.appendChild(c);' +
    ' return window.spirit.readyPromise.then(function () { return spirit.requireScript(' + JSON.stringify(FACE) + '); }).then(function (E) { window.__job = E.create(c, {}); return !!window.__job && typeof window.__job.destroy === "function"; }); }())');
  return r === true || false;
}, test.limit.slow, { why: 'it loads the app face in the page' });
test.run('mounted, it shows the editor\'s file picker, a search field', 0.2, async function () {
  if (!X.ready) return false;
  return (await H.until(function () { return ev('!!document.querySelector("#zzJob input[id$=text]")').then(Boolean); }, H.WAIT)) || false;
}, test.limit.slow, { why: 'it waits for the editor to be drawn' });
test.run('destroy leaves its container empty', 0.2, async function () {
  if (!X.ready) return false;
  const r = await ev('(function () { window.__job.destroy(); return document.getElementById("zzJob").innerHTML; }())');
  return r === '' || false;
}, test.limit.quick);
