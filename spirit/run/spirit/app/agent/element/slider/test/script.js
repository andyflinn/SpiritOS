'use strict';

// spirit/run/spirit/app/agent/element/slider/test/script.js
// The tests of spirit/app/agent/element/slider/script.js, and of no other module (spec: ./script.md; goal/G49.51, box v18, point 12 and test
// 13). Asked of a real browser, since a slider's ends, its gradient and the number beside it are what the page makes of a range
// input: a scratch node with a page and a Chrome on it; the slider is made in a box of the page and read there.
//
// THE BOX NAMES NO CALL, ONLY WHAT THE SLIDER TAKES AND SHOWS (point 12: "a horizontal slider taking a lowest and a highest value, a
// step, a default, and an optional gradient of two colours along its range, the number shown beside it, and a reset to the default.
// The default is a number or none; none shows a text given with it in place of the number."). What is assumed here, in this one
// place, to be settled when the element is built (goal/G41.19, box v26: "Every element is create(container, options) and appends
// itself to the container"):
//   spirit.element.slider.create(container, { lowest, highest, step, value, default, noneText, gradient })
//     lowest / highest / step: the range input's min, max and step. default: a number, or null for none (then noneText is the text
//     shown in place of the number). value: where it opens, when it is not on its default. gradient: [firstColour, secondColour].
//     The slider is the one range input of its container; its reset is a button of the container whose text, title or aria-label
//     says "reset".
const ASSUMED = { requires: 'spirit/app/agent/element/slider/script.js' };

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');

const B = { chrome: null, node: null };
test.after(async function () {
  try { if (B.chrome && B.chrome.kid) B.chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (B.node) await B.node.release(); } catch (e) { /* gone */ }
});
const page = function (x) { return B.chrome && B.chrome.evaluate ? B.chrome.evaluate(x) : Promise.resolve(undefined); };
// A slider made in a box of its own, with the options given.
const made = function (n, options) {
  return page("window.spirit.readyPromise.then(function (s) { return s.requireScript('" + ASSUMED.requires + "'); }).then(function (E) { var d = document.createElement('div'); d.id = 'box" + n + "'; d.style.cssText = 'position:fixed;top:" + (n * 40) + "px;left:0;width:600px'; document.body.appendChild(d); E.create(d, " + JSON.stringify(options) + "); return true; }, function () { return false; })");
};
// What the box then says: the range input's facts, the words beside it, and the gradients drawn in the box.
const seen = function (n) {
  return page("(function () { var d = document.getElementById('box" + n + "'); var i = d && d.querySelector('input[type=range]'); if (!i) return null; var r = i.getBoundingClientRect(); var t = d.cloneNode(true); var x = t.querySelector('input'); if (x) x.remove(); Array.prototype.forEach.call(t.querySelectorAll('button'), function (b) { b.remove(); }); var gr = []; Array.prototype.forEach.call(d.querySelectorAll('*'), function (e) { var g = getComputedStyle(e).backgroundImage || ''; if (g.indexOf('gradient') !== -1) gr.push(g); }); var gi = getComputedStyle(i).backgroundImage || ''; if (gi.indexOf('gradient') !== -1) gr.push(gi); return JSON.stringify({ kind: i.type, min: Number(i.min), max: Number(i.max), step: i.step, value: Number(i.value), w: r.width, h: r.height, text: (d.innerText || '').replace(/\\s+/g, ' ').trim(), rest: (t.textContent || '').replace(/\\s+/g, ' ').trim(), inputTop: r.top, inputBottom: r.bottom, gradients: gr }); })()").then(function (s) { try { return JSON.parse(s); } catch (e) { return null; } });
};
// The slider moved and left as a hand does: its value set, then input, change and blur.
const moved = function (n, v) {
  return page("(function () { var i = document.querySelector('#box" + n + " input[type=range]'); if (!i) return false; i.focus(); i.value = " + JSON.stringify(String(v)) + "; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true; })()");
};
const reset = function (n) {
  return page("(function () { var b = Array.prototype.filter.call(document.querySelectorAll('#box" + n + " button'), function (x) { return /reset/i.test((x.textContent || '') + ' ' + (x.title || '') + ' ' + (x.getAttribute('aria-label') || '')); })[0]; if (!b) return false; b.click(); return true; })()");
};
// A colour of a computed gradient, as red, green and blue.
const colours = function (g) { return (String(g).match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/g) || []).map(function (c) { return c.match(/\d+/g).map(Number); }); };
const NONE = 'model default';

test.run('spirit/app/agent/element/slider/script.js exists', 0.2, function () {
  return fs.existsSync(FILE) || false;
}, test.limit.quick);
test.run('Chrome is on this machine', 0.2, function () {
  B.found = H.findChrome();
  return !!B.found || false;
}, test.limit.quick);
test.run('a scratch node comes up, and a Chrome opens its page with the slider loaded', 0.2, async function () {
  if (!fs.existsSync(FILE) || !B.found) return false;
  B.node = await H.scratchNode();
  if (!B.node || !B.node.up) return false;
  B.chrome = await H.chromePage(B.found);
  if (!B.chrome || B.chrome.error) return false;
  await B.chrome.send('Page.navigate', { url: B.node.base + '/' });
  await H.until(function () { return page('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  B.loaded = await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('" + ASSUMED.requires + "'); }).then(function (E) { return !!E && typeof E.create === 'function'; }, function () { return false; })");
  return B.loaded === true || false;
}, test.limit.slow, { why: 'it starts a scratch node and a browser' });

// Point 12: "a horizontal slider taking a lowest and a highest value, a step"; test 13: "its ends are exactly the lowest and the
// highest given".
test.run('it is a slider: one range input, from the lowest to the highest and with the step given, wider than it is tall', 0.2, async function () {
  if (!B.loaded || (await made(1, { lowest: 0, highest: 2, step: 0.1, default: 1 })) !== true) return false;
  const s = await seen(1);
  return (!!s && s.kind === 'range' && s.min === 0 && s.max === 2 && Number(s.step) === 0.1 && s.w > s.h) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('its ends are exactly the lowest and the highest given, whatever they are', 0.2, async function () {
  if (!B.loaded || (await made(2, { lowest: 10, highest: 50, step: 5, default: 10 })) !== true || (await made(3, { lowest: 10, highest: 50, step: 5, default: 50 })) !== true) return false;
  const a = await seen(2), b = await seen(3);
  return (!!a && !!b && a.min === 10 && a.max === 50 && a.value === 10 && b.value === 50) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
// Point 12: "the number shown beside it".
test.run('the number stands beside the slider, on the same line', 0.2, async function () {
  if (!B.loaded || (await made(4, { lowest: 0, highest: 2, step: 0.1, default: 0.5 })) !== true) return false;
  const s = await seen(4);
  const at = await page("(function () { var d = document.getElementById('box4'); var w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); var n; while ((n = w.nextNode())) { if (/0\\.5/.test(n.textContent)) { var r = document.createRange(); r.selectNodeContents(n); var b = r.getBoundingClientRect(); return JSON.stringify({ top: b.top, bottom: b.bottom }); } } return null; })()");
  let t = null; try { t = JSON.parse(at); } catch (e) { t = null; }
  return (!!s && !!t && /0\.5/.test(s.text) && t.top < s.inputBottom && t.bottom > s.inputTop) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
// Test 13: "it opens on its default, a number or none showing its text".
test.run('it opens on its default when that is a number, the slider on it and the number shown', 0.2, async function () {
  if (!B.loaded || (await made(5, { lowest: 0, highest: 2, step: 0.1, default: 0.7 })) !== true) return false;
  const s = await seen(5);
  return (!!s && s.value === 0.7 && /0\.7/.test(s.rest)) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('it opens on a default of none showing the text given with it, and no number', 0.2, async function () {
  if (!B.loaded || (await made(6, { lowest: 0, highest: 2, step: 0.1, default: null, noneText: NONE })) !== true) return false;
  const s = await seen(6);
  return (!!s && s.rest === NONE && !/\d/.test(s.rest)) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
// Point 12: "moving it sets a number".
test.run('moved from none to 1.2 and left, it shows 1.2 and no longer the text', 0.2, async function () {
  if (!B.loaded || (await moved(6, 1.2)) !== true) return false;
  const s = await seen(6);
  return (!!s && s.value === 1.2 && /1\.2/.test(s.rest) && s.rest.indexOf(NONE) === -1) || false;
}, test.limit.slow, { why: 'the page moves the slider' });
// Test 13: "reset returns it to the default".
test.run('reset returns a slider whose default is none to none, showing the text again', 0.2, async function () {
  if (!B.loaded || (await reset(6)) !== true) return false;
  const s = await seen(6);
  return (!!s && s.rest === NONE) || false;
}, test.limit.slow, { why: 'the page resets the slider' });
test.run('reset returns a slider whose default is a number to that number', 0.2, async function () {
  if (!B.loaded || (await moved(5, 1.5)) !== true) return false;
  const off = await seen(5);
  if ((await reset(5)) !== true) return false;
  const back = await seen(5);
  return (!!off && !!back && off.value === 1.5 && back.value === 0.7 && /0\.7/.test(back.rest)) || false;
}, test.limit.slow, { why: 'the page resets the slider' });
// Test 13: "with a gradient the track runs from the first colour to the second, with none it has no gradient".
test.run('with a gradient, the track runs from the first colour to the second', 0.2, async function () {
  if (!B.loaded || (await made(7, { lowest: 0, highest: 2, step: 0.1, default: 1, gradient: ['#0000ff', '#ff0000'] })) !== true) return false;
  const s = await seen(7);
  if (!s || !s.gradients.length) return false;
  const c = colours(s.gradients[0]);
  return (c.length >= 2 && c[0][2] > c[0][0] && c[c.length - 1][0] > c[c.length - 1][2]) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('the same slider with the colours the other way runs from red to blue', 0.2, async function () {
  if (!B.loaded || (await made(8, { lowest: 0, highest: 2, step: 0.1, default: 1, gradient: ['#ff0000', '#0000ff'] })) !== true) return false;
  const s = await seen(8);
  if (!s || !s.gradients.length) return false;
  const c = colours(s.gradients[0]);
  return (c.length >= 2 && c[0][0] > c[0][2] && c[c.length - 1][2] > c[c.length - 1][0]) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('with no gradient given, the slider has none', 0.2, async function () {
  if (!B.loaded) return false;
  const s = await seen(1);
  return (!!s && s.gradients.length === 0) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
