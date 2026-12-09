'use strict';

// spirit/run/spirit/element/mdViewer/test/script.js
// The tests of spirit/element/mdViewer/script.js, and of no other module (spec: ./script.md; goal/G49.62, the box "Vendor markdown-it and the mdViewer element"). A real Chrome
// page on a scratch node: face.html loads markdown-it, the element is mounted in a box of that page, and what it draws is read back.

const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

let node = null;
let chrome = null;
// What a page evaluates: the element mounted in a box, the text shown, and a sentence read back as the box's JSON.
const evalIn = function (code) { return chrome.evaluate(code); };
const MOUNT = 'window.zzBox = document.createElement("div"); window.zzBox.id = "zzbox"; document.body.appendChild(window.zzBox);' +
  ' Promise.resolve(spirit.requireScript("spirit/element/mdViewer/script.js")).then(function (m) { window.zzView = m.create(window.zzBox, { text: window.zzText }); return "made"; })';

test.after(function () {
  try { if (chrome && chrome.sock) chrome.sock.close(); } catch (e) { /* gone */ }
  try { if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (node && node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});

test.run('a scratch node comes up for this suite', 0.2, async function () {
  node = await scratchNode();
  return !!node.up || false;
}, test.limit.slow, { why: 'it starts a scratch node' });
test.run('a Chrome page opens on it, and face.html has loaded markdown-it: window.markdownit is the library', 0.2, async function () {
  if (!node || !node.up) return false;
  chrome = await chromePage(findChrome());
  if (chrome.error) return false;
  await chrome.send('Page.navigate', { url: node.base + '/' });
  await until(function () { return evalIn('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  await evalIn('window.spirit.readyPromise.then(function () { return true; })');
  return (await evalIn('typeof window.markdownit')) === 'function' || false;
}, test.limit.slow, { why: 'it loads a Chrome page, which takes past a second on Windows' });
test.run('mounted on a heading, a list, a table, a link and a quote, the box holds an h1, a ul, a table, an a and a blockquote', 0.4, async function () {
  if (!chrome || chrome.error) return false;
  await evalIn('window.zzText = "# Title\\n\\n- one\\n- two\\n\\n| a | b |\\n|---|---|\\n| 1 | 2 |\\n\\n[home](https://example.com)\\n\\n> quoted\\n"');
  await evalIn(MOUNT);
  const tags = await evalIn('["h1", "ul", "table", "a", "blockquote"].map(function (t) { return window.zzBox.querySelectorAll(".md-view " + t).length; }).join()');
  return tags === '1,1,1,1,1' || false;
}, test.limit.slow, { why: 'it waits for the element to load' });
test.run('a link opens in a new page and keeps no hold on this one: target _blank, rel noopener', 0.4, async function () {
  if (!chrome || chrome.error) return false;
  const a = await evalIn('(function () { var a = window.zzBox.querySelector("a"); return a.getAttribute("target") + " " + a.getAttribute("rel"); }())');
  return (/^_blank noopener/.test(String(a))) || false;
}, test.limit.quick);
test.run('raw html in the text is shown as text and never run: no script, no b element, the characters are there', 0.4, async function () {
  if (!chrome || chrome.error) return false;
  await evalIn('window.zzView.setText("<script>window.zzRan = 1<\\/script> and <b>bold</b>")');
  const out = await evalIn('JSON.stringify({ ran: typeof window.zzRan, scripts: window.zzBox.querySelectorAll("script").length, bold: window.zzBox.querySelectorAll("b").length, text: window.zzBox.innerText })');
  const r = JSON.parse(out);
  return (r.ran === 'undefined' && r.scripts === 0 && r.bold === 0 && /<b>bold<\/b>/.test(r.text)) || false;
}, test.limit.quick);
test.run('a link that is no web link is not made one: javascript: stays text', 0.4, async function () {
  if (!chrome || chrome.error) return false;
  await evalIn('window.zzView.setText("[x](javascript:alert(1))")');
  const n = await evalIn('window.zzBox.querySelectorAll("a[href^=\\"javascript\\"]").length');
  return n === 0 || false;
}, test.limit.quick);
test.run('setText shows other text in the same box: the old page is gone', 0.4, async function () {
  if (!chrome || chrome.error) return false;
  await evalIn('window.zzView.setText("## Second")');
  const out = await evalIn('JSON.stringify({ h2: window.zzBox.querySelectorAll("h2").length, h1: window.zzBox.querySelectorAll("h1").length, boxes: window.zzBox.querySelectorAll(".md-view").length })');
  return out === '{"h2":1,"h1":0,"boxes":1}' || false;
}, test.limit.quick);
test.run('a fenced js block is drawn by the CodeMirror element, in read mode, inside .md-code', 0.4, async function () {
  if (!chrome || chrome.error) return false;
  await evalIn('window.zzView.setText("```js\\nvar a = 1;\\n```")');
  const ok = await until(function () { return evalIn('window.zzBox.querySelectorAll(".md-code .CodeMirror").length === 1'); }, 8000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for the CodeMirror element to draw the block' });
test.run('a fenced block of a language CodeMirror does not know stays a plain pre', 0.4, async function () {
  if (!chrome || chrome.error) return false;
  await evalIn('window.zzView.setText("```cobol\\nMOVE 1 TO A.\\n```")');
  await new Promise(function (r) { setTimeout(r, 500); });
  const out = await evalIn('JSON.stringify({ pre: window.zzBox.querySelectorAll("pre").length, cm: window.zzBox.querySelectorAll(".CodeMirror").length })');
  return out === '{"pre":1,"cm":0}' || false;
}, test.limit.quick);
test.run('destroy takes the box out of its container', 0.4, async function () {
  if (!chrome || chrome.error) return false;
  await evalIn('window.zzView.destroy()');
  return (await evalIn('window.zzBox.querySelectorAll(".md-view").length')) === 0 || false;
}, test.limit.quick);
test.run('the vendored library stands where face.html loads it, with its licence, and the sheet is where face.html links it', 0.2, function () {
  const html = fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  return (fs.existsSync(path.join(RUN, 'spirit', 'element', 'markdownIt', 'lib', 'markdown-it.umd.min.js')) && fs.existsSync(path.join(RUN, 'spirit', 'element', 'markdownIt', 'LICENSE'))
    && html.indexOf('<script src="/spirit/element/markdownIt/lib/markdown-it.umd.min.js"></script>') !== -1 && html.indexOf('href="/spirit/element/mdViewer/mdViewer.css"') !== -1) || false;
}, test.limit.quick);
