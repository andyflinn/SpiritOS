'use strict';

// spirit/run/spirit/app/starter/element/test/script.js
// The tests of spirit/app/starter/element/script.js, and of no other module (spec: ./starter.md; goal/G43.27). The browser file
// runs in node on a bare window: the node's branch is a stand-in that answers spirit.card (goal/G49.23 Part 2: node.* are spirit.*), and spirit.callOutcome wraps an
// answer as spirit.js's does ({status, body}).

const fs = require('fs');
const path = require('path');
const vm = require('vm');
// spirit/app/starter/element/test/ -> the run root, five up.
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SRC = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const MANIFEST = path.join(__dirname, '..', '..', 'manifest.json');

const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

function node(tag) {
  let html = '';
  // A style, as every element has one: the box states its overflow (goal/G47.1, -browser).
  const n = { tag: tag || '', kids: [], className: '', own: '', style: {},
    get textContent() { return n.own + n.kids.map(function (k) { return k.textContent; }).join(''); },
    set textContent(v) { n.own = String(v); n.kids = []; },
    get innerHTML() { return html; },
    set innerHTML(v) { html = String(v); n.kids = []; n.own = ''; },
    appendChild: function (c) { n.kids.push(c); return c; },
  };
  return n;
}

// A world: card is what spirit.card answers (a body), or an Error for a refusal; hold delays the answer.
function world(card, hold) {
  const w = { asked: [], required: [] };
  const win = {
    document: { createElement: function (t) { return node('<' + t + '>'); } },
    setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String,
    console: { log: function () {}, error: function () {} },
  };
  win.window = win;
  vm.createContext(win);
  const branch = { card: function (args) {
    w.asked.push({ verb: 'spirit.card', args: args });
    const answer = card instanceof Error ? Promise.reject(card) : Promise.resolve(card);
    return hold ? hold.then(function () { return answer; }) : answer;
  } };
  win.spirit = {
    readyPromise: Promise.resolve({}),
    callOutcome: function (c) {
      return Promise.resolve(c).then(function (body) { return { status: 200, body: body }; },
        function (e) { return { status: 500, body: { ok: false, error: e.message } }; });
    },
    // The spirit branch by its path, spirit/script.js (goal/G49.23 Part 2: the node branch's verbs are the spirit branch's).
    requireScript: function (p) { w.required.push(String(p)); return Promise.resolve(String(p) === 'spirit/script.js' ? branch : {}); },
  };
  // goal/G43.32: a page's spirit (spirit/testicle/headLessChrome/script.js pageSpirit), so starter.js is placed at
  // spirit.app.starter.element as it runs (goal/G49.23: on the spirit object itself).
  S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit);
  if (SRC) PAGE_LOAD.runAsPage(FILE, win, SRC);
  w.win = win;
  return w;
}

// starter.js: the smallest app, one element that shows its node. One test.run per test (goal/G47.2).
// What the tests made, for the tests after them.
const W = {};

// 1. one element
test.run('the starter element\'s create is on the spirit object at its path', 0.2, function () {
  W.w = world({ name: 'probe-node', description: 'a node for the test' });
  const E = ((W.w.win.spirit.app || {}).starter || {}).element;
  W.E = E;
  return !!E && typeof E.create === 'function' ? true : false;
}, test.limit.quick);
test.run('create answers an object with destroy', 0.2, function () {
  if (!W.E || typeof W.E.create !== 'function') return false;
  W.box = node('<div>');
  const made = W.made = W.E.create(W.box, {});
  return !!made && typeof made.destroy === 'function' ? true : false;
}, test.limit.quick);

// 2. it asks its node once
test.run('it asks spirit.card once', 0.2, async function () {
  if (!W.box) return false;
  await settle();
  return W.w.asked.length === 1 && W.w.asked[0].verb === 'spirit.card' ? true : false;
}, test.limit.quick);
// goal/G47.1, Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING INTERFACES IT FUCKING NEEDS": the spirit branch for
// spirit.card; nothing else. Since goal/G49.6 the call asks the branch by that path again, as it calls it.
test.run('it requires the spirit branch, and nothing else', 0.2, function () {
  if (!W.w) return false;
  return W.w.required.length >= 1 && W.w.required.every(function (p) { return p === 'spirit/script.js'; }) || false;
}, test.limit.quick);

// 3. it shows what the card says
test.run('the node\'s name is drawn', 0.2, function () {
  if (!W.box) return false;
  const text = W.box.textContent;
  return /node: probe-node/.test(text) || false;
}, test.limit.quick);
test.run('its description is drawn', 0.2, function () {
  if (!W.box) return false;
  const text = W.box.textContent;
  return /description: a node for the test/.test(text) || false;
}, test.limit.quick);

// 4. a refusal is said
test.run('a refused card draws a refused row with its error', 0.2, async function () {
  const r = world(new Error('no such verb'));
  const rbox = node('<div>');
  r.win.spirit.app.starter.element.create(rbox, {});
  await settle();
  return /refused: no such verb/.test(rbox.textContent) || false;
}, test.limit.quick);

// 5. destroy empties its container
test.run('destroy leaves the container empty', 0.2, function () {
  if (!W.made || typeof W.made.destroy !== 'function') return false;
  W.made.destroy();
  return W.box.innerHTML === '' && W.box.kids.length === 0 ? true : false;
}, test.limit.quick);
test.run('an answer after destroy draws nothing', 0.2, async function () {
  let release = null;
  const late = world({ name: 'late', description: 'late' }, new Promise(function (r2) { release = r2; }));
  const lbox = node('<div>');
  late.win.spirit.app.starter.element.create(lbox, {}).destroy();
  release();
  await settle();
  return !/late/.test(lbox.textContent) || false;
}, test.limit.quick);

// 6. its manifest.json is the app shape (goal/G49.32; goal/G49.29, box v15): flat icon, label and intrinsic, its description gone (the
// box: "starter will lose it's description"); what kind of app it is, its folders say (spirit.appParts).
const PARTS = S.appParts('spirit/app/starter');
const partThere = function (rel) { return fs.existsSync(path.join(RUN, rel)); };
function manifest() { try { return JSON.parse(fs.readFileSync(MANIFEST, 'utf8')); } catch (e) { return null; } }
test.run('its identity has the label Starter and is not intrinsic', 0.2, function () {
  const m = manifest();
  const i = m || {};
  return i.label === 'Starter' && i.intrinsic === false ? true : false;
}, test.limit.quick);
test.run('its manifest holds icon, label and intrinsic alone: no description', 0.2, function () {
  const m = manifest();
  return (!!m && JSON.stringify(Object.keys(m).sort()) === JSON.stringify(['icon', 'intrinsic', 'label'])) || false;
}, test.limit.quick);
test.run('its face is its element/script.js', 0.2, function () {
  return (partThere(PARTS.face) && fs.existsSync(FILE)) || false;
}, test.limit.quick);
test.run('it shows in the shell: spirit.isAppPath takes it, an app of the new format by its face', 0.2, function () {
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  return (S.isAppPath('spirit/app/starter', partThere, read) === true && !partThere('spirit/app/starter/starter.json')) || false;
}, test.limit.quick);
test.run('the node starts nothing for it: no server/script.js and no cgi/script.js', 0.2, function () {
  return (!!manifest() && !partThere(PARTS.server) && !partThere(PARTS.cgi)) || false;
}, test.limit.quick);
