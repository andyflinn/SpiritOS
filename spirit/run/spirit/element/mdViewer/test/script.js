'use strict';


const SPIRIT = require('../../../script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const PLACE = 'spirit/element/mdViewer/script.js';

const X = { node: null, page: null, ready: false };
test.after(function () {
  const page = X.page, node = X.node;
  if (page && page.kid) page.kid.kill();
  if (node && node.child) node.child.kill();
});
const ev = function (expr) { return X.page.evaluate(expr).catch(function () { return null; }); };
const MOUNT = function (id, text) {
  return '(function () { var c = document.createElement("div"); c.id = ' + JSON.stringify(id) + '; c.style.cssText = "width:600px;height:400px"; document.body.appendChild(c);' +
    ' return window.spirit.readyPromise.then(function () { return spirit.requireScript(' + JSON.stringify(PLACE) + '); }).then(function (E) {' +
    '  window["v_" + ' + JSON.stringify(id) + '] = E.create(c, { text: ' + JSON.stringify(text) + ' }); return true; }); }())';
};
const TEXT = '# Heading one\n\nA paragraph with a [link](https://example.com/a) in it.\n\n- first item\n- second item\n\n| name | size |\n|------|------|\n| a.md | 12 |\n\n> a quote\n\n```javascript\nvar x = 1;\n```\n';

test.run('a scratch node comes up and its face page, which loads markdown-it, opens in Chrome', 0.2, async function () {
  const chrome = H.findChrome();
  if (!chrome) return false;
  const node = X.node = await H.providedNode();
  if (!node.up) return false;
  const page = await H.providedPage(chrome);
  if (!page || page.error) { if (page && page.kid) X.page = page; return false; }
  X.page = page;
  await page.send('Page.navigate', { url: node.base + '/' });
  X.ready = await H.until(function () { return page.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)').then(Boolean); }, H.WAIT);
  return X.ready ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and opens a page in Chrome' });

test.run('it loads through spirit.requireScript and create answers an object with setText and destroy', 0.2, async function () {
  if (!X.ready) return false;
  const r = await ev('(' + MOUNT('zzA', TEXT).slice(0, -1) + ').then(function () { var v = window.v_zzA; return !!v && typeof v.setText === "function" && typeof v.destroy === "function"; }))');
  return r === true || false;
}, test.limit.slow, { why: 'it loads a script in a Chrome page' });
test.run('a heading, a list, a table, a quote, a link and a code block are drawn as such', 0.2, async function () {
  if (!X.ready) return false;
  const r = await ev('(function () { var c = document.getElementById("zzA"); if (!c) return null; var q = function (s) { return c.querySelector(s); };' +
    ' return { h1: q("h1") ? q("h1").textContent.trim() : "", li: c.querySelectorAll("ul li").length, th: c.querySelectorAll("table th").length, td: c.querySelectorAll("table td").length,' +
    ' quote: !!q("blockquote"), link: q("a") ? q("a").getAttribute("href") : "", pre: !!q("pre code") || (!!q(".md-code") && q(".md-code").textContent.indexOf("var x = 1") !== -1) }; }())');
  return (!!r && r.h1 === 'Heading one' && r.li === 2 && r.th === 2 && r.td === 2 && r.quote === true && r.link === 'https://example.com/a' && r.pre === true) || false;
}, test.limit.quick);
test.run('a code block is coloured by the CodeMirror mode of its language', 0.2, async function () {
  if (!X.ready) return false;
  const r = await ev('(function () { var c = document.getElementById("zzA"); return !!c && !!c.querySelector("pre [class*=cm-]"); }())');
  return r === true || false;
}, test.limit.quick);
test.run('raw html in the text is shown as text and never run: no tag of it is made, no script runs', 0.2, async function () {
  if (!X.ready) return false;
  const raw = '<b id="zzBold">bold</b> and <img src="x" onerror="window.zzRan = 1"> and <script>window.zzRan = 2</script>';
  const r = await ev('(' + MOUNT('zzB', raw).slice(0, -1) + ').then(function () { return new Promise(function (ok) { setTimeout(function () { var c = document.getElementById("zzB");' +
    ' ok({ tags: !!c.querySelector("b, img, script"), ran: window.zzRan === undefined ? "" : String(window.zzRan), shown: c.textContent.indexOf("<b id=") !== -1 && c.textContent.indexOf("<script>") !== -1 }); }, 500); }); }))');
  return (!!r && r.tags === false && r.ran === '' && r.shown === true) || false;
}, test.limit.slow, { why: 'it waits for an image that cannot load to fail' });
const FILLED = function (flex) {
  return '(function () { var c = document.createElement("div"); c.id = "zzFill' + flex + '"; c.style.cssText = "width:600px;height:400px;display:flex;' + (flex === 'Col' ? 'flex-direction:column;' : '') + '"; document.body.appendChild(c);' +
    ' return window.spirit.readyPromise.then(function () { return spirit.requireScript(' + JSON.stringify(PLACE) + '); }).then(function (E) { E.create(c, { text: "# short" });' +
    ' var b = c.querySelector(".md-view"); if (!b) return null; var p = c.getBoundingClientRect(), q = b.getBoundingClientRect();' +
    ' return { below: Math.round(p.bottom - q.bottom), right: Math.round(p.right - q.right) }; }); }())';
};
test.run('it takes all the room its container gives, however short its text: in a row container its box reaches the bottom and the right edge', 0.8, async function () {
  if (!X.ready) return false;
  const r = await ev(FILLED('Row'));
  return (!!r && Math.abs(r.below) <= 2 && Math.abs(r.right) <= 2) || false;
}, test.limit.quick);
test.run('it takes all the room its container gives, however short its text: in a column container its box reaches the bottom and the right edge', 0.8, async function () {
  if (!X.ready) return false;
  const r = await ev(FILLED('Col'));
  return (!!r && Math.abs(r.below) <= 2 && Math.abs(r.right) <= 2) || false;
}, test.limit.quick);
test.run('setText replaces what is shown', 0.2, async function () {
  if (!X.ready) return false;
  const r = await ev('(function () { window.v_zzA.setText("## Second text"); var c = document.getElementById("zzA"); return { h2: c.querySelector("h2") ? c.querySelector("h2").textContent.trim() : "", h1: !!c.querySelector("h1") }; }())');
  return (!!r && r.h2 === 'Second text' && r.h1 === false) || false;
}, test.limit.quick);
test.run('destroy empties its container', 0.2, async function () {
  if (!X.ready) return false;
  const r = await ev('(function () { window.v_zzA.destroy(); return document.getElementById("zzA").children.length === 0; }())');
  return r === true || false;
}, test.limit.quick);
