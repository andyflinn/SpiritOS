'use strict';


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SRC = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
const MANIFEST = path.join(__dirname, '..', '..', 'manifest.json');

const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

function node(tag) {
  let html = '';
  const n = { tag: tag || '', kids: [], className: '', own: '', style: {},
    get textContent() { return n.own + n.kids.map(function (k) { return k.textContent; }).join(''); },
    set textContent(v) { n.own = String(v); n.kids = []; },
    get innerHTML() { return html; },
    set innerHTML(v) { html = String(v); n.kids = []; n.own = ''; },
    appendChild: function (c) { n.kids.push(c); return c; },
  };
  return n;
}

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
    requireScript: function (p) { w.required.push(String(p)); return Promise.resolve(String(p) === 'spirit/script.js' ? branch : {}); },
  };
  S.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit);
  if (SRC) PAGE_LOAD.runAsPage(FILE, win, SRC);
  w.win = win;
  return w;
}

const W = {};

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

test.run('it asks spirit.card once', 0.2, async function () {
  if (!W.box) return false;
  await settle();
  return W.w.asked.length === 1 && W.w.asked[0].verb === 'spirit.card' ? true : false;
}, test.limit.quick);
test.run('it requires the spirit branch, and nothing else', 0.2, function () {
  if (!W.w) return false;
  return W.w.required.length >= 1 && W.w.required.every(function (p) { return p === 'spirit/script.js'; }) || false;
}, test.limit.quick);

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

test.run('a refused card draws a refused row with its error', 0.2, async function () {
  const r = world(new Error('no such verb'));
  const rbox = node('<div>');
  r.win.spirit.app.starter.element.create(rbox, {});
  await settle();
  return /refused: no such verb/.test(rbox.textContent) || false;
}, test.limit.quick);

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
