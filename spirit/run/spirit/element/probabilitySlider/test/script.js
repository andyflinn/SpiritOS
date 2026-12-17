'use strict';
require('../../../script.js');

const ASSUMED = { requires: 'spirit/element/probabilitySlider/script.js', make: function (value, ends) {
  const o = { value: value }; if (ends) { o.never = ends[0]; o.always = ends[1]; } return JSON.stringify(o);
} };

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');

const B = { chrome: null, node: null };
test.after(async function () {
  try { if (B.chrome && B.chrome.kid) B.chrome.kid.kill(); } catch (e) {  }
  try { if (B.node) await B.node.release(); } catch (e) {  }
});
const page = function (x) { return B.chrome && B.chrome.evaluate ? B.chrome.evaluate(x) : Promise.resolve(undefined); };
const made = function (n, value, ends) {
  return page("window.spirit.readyPromise.then(function (s) { return s.requireScript('" + ASSUMED.requires + "'); }).then(function (E) { var d = document.createElement('div'); d.id = 'box" + n + "'; d.style.cssText = 'position:fixed;top:" + (n * 40) + "px;left:0;width:600px'; document.body.appendChild(d); E.create(d, " + ASSUMED.make(value, ends) + "); return true; }, function () { return false; })");
};
const seen = function (n) {
  return page("(function () { var d = document.getElementById('box" + n + "'); var i = d && d.querySelector('input[type=range]'); if (!i) return null; var r = i.getBoundingClientRect(); var t = d.cloneNode(true); var x = t.querySelector('input'); if (x) x.remove(); return JSON.stringify({ kind: i.type, min: i.min, max: i.max, step: i.step, value: Number(i.value), raw: i.value, w: r.width, h: r.height, text: (d.innerText || '').replace(/\\s+/g, ' ').trim(), rest: (t.textContent || '').replace(/\\s+/g, ' ').trim(), inputTop: r.top, inputBottom: r.bottom, inputRight: r.right }); })()").then(function (s) { try { return JSON.parse(s); } catch (e) { return null; } });
};
const moved = function (n, v) {
  return page("(function () { var i = document.querySelector('#box" + n + " input[type=range]'); if (!i) return false; i.focus(); i.value = " + JSON.stringify(String(v)) + "; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true; })()");
};
const WORDS = ['never', 'always'];

test.run('spirit/element/probabilitySlider/script.js exists', 0.2, function () {
  return fs.existsSync(FILE) || false;
}, test.limit.quick);
test.run('Chrome is on this machine', 0.2, function () {
  B.found = H.findChrome();
  return !!B.found || false;
}, test.limit.quick);
test.run('a scratch node comes up, and a Chrome opens its page with the slider loaded', 0.2, async function () {
  if (!fs.existsSync(FILE) || !B.found) return false;
  B.node = await H.providedNode();
  if (!B.node || !B.node.up) return false;
  B.chrome = await H.providedPage(B.found);
  if (!B.chrome || B.chrome.error) return false;
  await B.chrome.send('Page.navigate', { url: B.node.base + '/' });
  await H.until(function () { return page('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000);
  B.loaded = await page("window.spirit.readyPromise.then(function (s) { return s.requireScript('" + ASSUMED.requires + "'); }).then(function (E) { return !!E && typeof E.create === 'function'; }, function () { return false; })");
  return B.loaded === true || false;
}, test.limit.slow, { why: 'it starts a scratch node and a browser' });

test.run('it is a slider: one range input, from 0 to 1, wider than it is tall', 0.2, async function () {
  if (!B.loaded || (await made(1, 0.25)) !== true) return false;
  const s = await seen(1);
  return (!!s && s.kind === 'range' && Number(s.min) === 0 && Number(s.max) === 1 && s.w > s.h) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('its steps let it stand exactly on 0 and exactly on 1', 0.2, async function () {
  if (!B.loaded) return false;
  const s = await seen(1);
  if (!s) return false;
  const fine = s.step === 'any' || (Number(s.step) > 0 && Math.abs(1 / Number(s.step) - Math.round(1 / Number(s.step))) < 1e-9);
  return (fine && (await made(2, 0)) === true && (await made(3, 1)) === true && (await seen(2)).value === 0 && (await seen(3)).value === 1) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('it shows its number beside it, on the same line as the slider', 0.2, async function () {
  if (!B.loaded) return false;
  const s = await seen(1);
  const at = await page("(function () { var d = document.getElementById('box1'); var w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); var n; while ((n = w.nextNode())) { if (/0\\.25/.test(n.textContent)) { var r = document.createRange(); r.selectNodeContents(n); var b = r.getBoundingClientRect(); return JSON.stringify({ top: b.top, bottom: b.bottom }); } } return null; })()");
  let t = null; try { t = JSON.parse(at); } catch (e) { t = null; }
  return (!!s && !!t && /0\.25/.test(s.text) && t.top < s.inputBottom && t.bottom > s.inputTop) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('the number between the ends is the number, whether or not strings are given', 0.2, async function () {
  if (!B.loaded || (await made(4, 0.5, WORDS)) !== true) return false;
  const s = await seen(4);
  return (!!s && /0\.5/.test(s.text) && s.text.indexOf('never') === -1 && s.text.indexOf('always') === -1) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('with no strings given, the left end shows 0 and the right end shows 1', 0.2, async function () {
  if (!B.loaded) return false;
  const a = await seen(2), b = await seen(3);
  return (!!a && !!b && a.rest === '0' && b.rest === '1') || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('with strings given, the left end shows the first in place of 0, and the right end the second in place of 1', 0.2, async function () {
  if (!B.loaded || (await made(5, 0, WORDS)) !== true || (await made(6, 1, WORDS)) !== true) return false;
  const a = await seen(5), b = await seen(6);
  return (!!a && !!b && a.rest === 'never' && b.rest === 'always') || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('with only a string for 0 given, the right end still shows 1', 0.2, async function () {
  if (!B.loaded || (await made(7, 1, ['never', undefined])) !== true || (await made(8, 0, ['never', undefined])) !== true) return false;
  const a = await seen(7), b = await seen(8);
  return (!!a && !!b && a.rest === '1' && b.rest === 'never') || false;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('moved to the left end it is exactly 0 and says never; moved off it, it says the number', 0.2, async function () {
  if (!B.loaded || (await made(9, 0.5, WORDS)) !== true) return false;
  if ((await moved(9, 0)) !== true) return false;
  const left = await seen(9);
  if ((await moved(9, 0.3)) !== true) return false;
  const off = await seen(9);
  return (!!left && !!off && left.value === 0 && left.rest === 'never' && off.value === 0.3 && /0\.3/.test(off.rest) && off.rest.indexOf('never') === -1) || false;
}, test.limit.slow, { why: 'the page moves the slider' });
test.run('moved to the right end it is exactly 1 and says always', 0.2, async function () {
  if (!B.loaded) return false;
  if ((await moved(9, 1)) !== true) return false;
  const s = await seen(9);
  return (!!s && s.value === 1 && s.rest === 'always') || false;
}, test.limit.slow, { why: 'the page moves the slider' });
