'use strict';
require('../../../script.js');

const ASSUMED = { requires: 'spirit/element/slider/script.js' };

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
const made = function (n, options) {
  return page("window.spirit.readyPromise.then(function (s) { return s.requireScript('" + ASSUMED.requires + "'); }).then(function (E) { var d = document.createElement('div'); d.id = 'box" + n + "'; d.style.cssText = 'position:fixed;top:" + (n * 40) + "px;left:0;width:600px'; document.body.appendChild(d); E.create(d, " + JSON.stringify(options) + "); return true; }, function () { return false; })");
};
const seen = function (n) {
  return page("(function () { var d = document.getElementById('box" + n + "'); var i = d && d.querySelector('input[type=range]'); if (!i) return null; var r = i.getBoundingClientRect(); var t = d.cloneNode(true); var x = t.querySelector('input'); if (x) x.remove(); Array.prototype.forEach.call(t.querySelectorAll('button'), function (b) { b.remove(); }); var gr = []; Array.prototype.forEach.call(d.querySelectorAll('*'), function (e) { var g = getComputedStyle(e).backgroundImage || ''; if (g.indexOf('gradient') !== -1) gr.push(g); }); var gi = getComputedStyle(i).backgroundImage || ''; if (gi.indexOf('gradient') !== -1) gr.push(gi); return JSON.stringify({ kind: i.type, min: Number(i.min), max: Number(i.max), step: i.step, value: Number(i.value), w: r.width, h: r.height, text: (d.innerText || '').replace(/\\s+/g, ' ').trim(), rest: (t.textContent || '').replace(/\\s+/g, ' ').trim(), inputTop: r.top, inputBottom: r.bottom, gradients: gr }); })()").then(function (s) { try { return JSON.parse(s); } catch (e) { return null; } });
};
const moved = function (n, v) {
  return page("(function () { var i = document.querySelector('#box" + n + " input[type=range]'); if (!i) return false; i.focus(); i.value = " + JSON.stringify(String(v)) + "; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true; })()");
};
const reset = function (n) {
  return page("(function () { var b = Array.prototype.filter.call(document.querySelectorAll('#box" + n + " button'), function (x) { return /reset/i.test((x.textContent || '') + ' ' + (x.title || '') + ' ' + (x.getAttribute('aria-label') || '')); })[0]; if (!b) return false; b.click(); return true; })()");
};
const colours = function (g) { return (String(g).match(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/g) || []).map(function (c) { return c.match(/\d+/g).map(Number); }); };
const NONE = 'model default';

test.run('spirit/element/slider/script.js exists', 0.2, function () {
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
test.run('the number stands beside the slider, on the same line', 0.2, async function () {
  if (!B.loaded || (await made(4, { lowest: 0, highest: 2, step: 0.1, default: 0.5 })) !== true) return false;
  const s = await seen(4);
  const at = await page("(function () { var d = document.getElementById('box4'); var w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); var n; while ((n = w.nextNode())) { if (/0\\.5/.test(n.textContent)) { var r = document.createRange(); r.selectNodeContents(n); var b = r.getBoundingClientRect(); return JSON.stringify({ top: b.top, bottom: b.bottom }); } } return null; })()");
  let t = null; try { t = JSON.parse(at); } catch (e) { t = null; }
  return (!!s && !!t && /0\.5/.test(s.text) && t.top < s.inputBottom && t.bottom > s.inputTop) || false;
}, test.limit.slow, { why: 'the page draws the slider' });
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
test.run('moved from none to 1.2 and left, it shows 1.2 and no longer the text', 0.2, async function () {
  if (!B.loaded || (await moved(6, 1.2)) !== true) return false;
  const s = await seen(6);
  return (!!s && s.value === 1.2 && /1\.2/.test(s.rest) && s.rest.indexOf(NONE) === -1) || false;
}, test.limit.slow, { why: 'the page moves the slider' });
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
<<<<<<< Updated upstream
const STOPS = {};
const stopsOf = async function (n) {
  if (STOPS[n]) return STOPS[n];
  const names = []; for (let k = 0; k < n; k++) names.push('zzstop' + n + 'n' + k + 'x');
  if (!B.loaded || (await made(30 + n, { lowest: 0, highest: n - 1, step: 1, default: 0, names: names })) !== true) return null;
  const first = await seen(30 + n);
  if (!first) return null;
  const span = first.max - first.min;
  const at = async function (fraction) { await moved(30 + n, String(first.min + fraction * span)); return seen(30 + n); };
  const r = { names: names, places: [], before: [], after: [] };
  for (let k = 0; k < n; k++) { const v = await at(k / (n - 1)); r.places.push(v ? { fraction: (v.value - first.min) / span, name: v.text } : null); }
  for (let k = 0; k < n - 1; k++) {
    const half = (k + 0.5) / (n - 1), near = 0.02 / (n - 1);
    const b = await at(half - near), a = await at(half + near);
    r.before.push(b ? b.text : ''); r.after.push(a ? a.text : '');
  }
  STOPS[n] = r;
  return r;
};
const stopsRight = function (r, n) { return !!r && r.places.every(function (p, k) { return !!p && Math.abs(p.fraction - k / (n - 1)) < 0.01 && p.name.indexOf(r.names[k]) !== -1; }); };
const boundsRight = function (r) { return !!r && r.before.every(function (t, k) { return t.indexOf(r.names[k]) !== -1 && r.after[k].indexOf(r.names[k + 1]) !== -1; }); };
[2, 3, 4, 6].forEach(function (n) {
  test.run('with ' + n + ' named stops, the first is at the left end of the track, the last at the right end, and every stop at its share of the way, k of ' + (n - 1), 0.4, async function () {
    return stopsRight(await stopsOf(n), n) || false;
  }, test.limit.slow, { why: 'it moves the slider to every stop on the page' });
  test.run('with ' + n + ' named stops, every boundary lies halfway between two stops: just before it the lower stop, just after it the higher', 0.4, async function () {
    return boundsRight(await stopsOf(n)) || false;
  }, test.limit.slow, { why: 'it moves the slider across every boundary on the page' });
});
=======
const NAMES = ['zzone', 'zztwo', 'zzthree', 'zzfour', 'zzfive', 'zzsix'];
const named = function (n, count) { return made(n, { lowest: 0, highest: count - 1, step: 1, default: 0, names: NAMES.slice(0, count) }); };
const putAt = function (n, f) {
  return page("(function () { var i = document.querySelector('#box" + n + " input[type=range]'); if (!i) return false; var lo = Number(i.min), hi = Number(i.max); i.focus(); i.value = String(lo + " + f + " * (hi - lo)); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true; })()");
};
const stopAt = async function (n, f) {
  if ((await putAt(n, f)) !== true) return null;
  const s = await seen(n);
  if (!s || !(s.max > s.min)) return null;
  const name = NAMES.filter(function (w) { return new RegExp('\\b' + w + '\\b').test(s.text); })[0] || '';
  return { name: name, knob: (s.value - s.min) / (s.max - s.min) };
};
const near = function (a, b) { return Math.abs(a - b) < 0.01; };
const COUNTS = [2, 3, 4, 6];
test.run('with named stops, the first stop is at the left end of the track and the last at the right end, for two, three, four and six names', 0.4, async function () {
  if (!B.loaded) return false;
  for (const count of COUNTS) {
    const n = 20 + count;
    if ((await named(n, count)) !== true) return false;
    const left = await stopAt(n, 0), right = await stopAt(n, 1);
    if (!left || !right || left.name !== NAMES[0] || !near(left.knob, 0) || right.name !== NAMES[count - 1] || !near(right.knob, 1)) return false;
  }
  return true;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('once left, a named stop puts the knob on its own place, the stops evenly apart from end to end: stop k of n at k/(n-1) of the track', 0.4, async function () {
  if (!B.loaded) return false;
  for (const count of COUNTS) {
    for (let k = 0; k < count; k++) {
      const s = await stopAt(20 + count, k / (count - 1));
      if (!s || s.name !== NAMES[k] || !near(s.knob, k / (count - 1))) return false;
    }
  }
  return true;
}, test.limit.slow, { why: 'the page draws the slider' });
test.run('each boundary lies halfway between two stops: just below it the lower stop is taken, just above it the higher', 0.4, async function () {
  if (!B.loaded) return false;
  for (const count of COUNTS) {
    for (let k = 0; k < count - 1; k++) {
      const half = (k + 0.5) / (count - 1);
      const below = await stopAt(20 + count, half - 0.01), above = await stopAt(20 + count, half + 0.01);
      if (!below || !above || below.name !== NAMES[k] || above.name !== NAMES[k + 1]) return false;
    }
  }
  return true;
}, test.limit.slow, { why: 'the page draws the slider' });
>>>>>>> Stashed changes
