'use strict';
require('../../../script.js');


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/element/joinList/script.js';
const FILE = path.join(RUN, SUBJECT);
const EXPECTED = [
  { until: 'email', name: 'Join', icon: '✉️', text: 'Join a relay with your email, or add your email to the relay you are on.' },
  { until: 'contact', name: 'Find someone', icon: '🔍', optional: true, text: 'Find someone on the network and add them. You can skip this.' },
];
const OLD_STEPS = 'spirit/app/join/join.json';
const SRC = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';

const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

function box() {
  const host = { innerHTML: '', textContent: '', addEventListener: function () {}, contains: function () { return false; },
    querySelector: function () { return null; }, querySelectorAll: function () { return []; } };
  const c = { innerHTML: '', host: host, querySelector: function (s) { return s === '.join-list' ? host : null; } };
  return c;
}

function world(join) {
  const w = { watches: 0, released: 0, fns: [] };
  const job = { id: 'spirit', data: { join: join } };
  const win = {
    document: { activeElement: null },
    setTimeout: setTimeout, Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String,
    console: { log: function () {}, error: function () {} },
  };
  win.window = win;
  vm.createContext(win);
  const jobs = {
    job: function (id) { return id === 'spirit' ? job : null; },
    watch: function (fn) { w.watches += 1; w.fns.push(fn); return function () { w.released += 1; w.fns = w.fns.filter(function (f) { return f !== fn; }); }; },
  };
  w.publish = function (id, j) { w.fns.slice().forEach(function (fn) { fn(id, j); }); };
  win.spirit = {
    escapeHtml: function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); },
    readyPromise: Promise.resolve({}),
    requireScript: function (p) {
      if (p === 'spirit/job/script.js') return Promise.resolve({ client: jobs });
      if (p === 'spirit/fs/script.js') return Promise.resolve({ loadFile: function () { return Promise.reject(new Error('no file is handed to the join list')); } });
      return Promise.resolve({});
    },
  };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/element/joinSteps/script.js', SUBJECT] });
  if (SRC) win.spirit.requireScript(SUBJECT);
  w.win = win;
  w.L = (win.spirit.element || {}).joinList;
  return w;
}

let steps, w, c, made, first, second, late, lc;
test.run('spirit/element/joinList/script.js is there', 0.2, function () {
  return (!!SRC) ? true : false;
}, test.limit.quick);
test.run('the join list reads no join.json: its steps are its own', 0.2, function () {
  steps = EXPECTED;
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  return (!!code && code.indexOf(OLD_STEPS) === -1) ? true : false;
}, test.limit.quick);
test.run('it stands at spirit.element.joinList with create', 0.2, function () {
  w = world({ seated: false, contact: false });
  return (!!w.L && typeof w.L.create === 'function') ? true : false;
}, test.limit.quick);
test.run('until the job is read it says it waits for the node', 0.2, function () {
  c = box();
  made = w.L.create(c, {});
  return (/Waiting for this node/.test(c.innerHTML)) ? true : false;
}, test.limit.quick);
test.run('each step is drawn from its own list, Join then Find someone, with its name and its icon', 0.2, async function () {
  await settle();
  first = c.host.innerHTML;
  const at = steps.map(function (s) { return first.indexOf(s.name); });
  return (steps.every(function (s) { return first.indexOf(s.icon) !== -1 && first.indexOf(s.name) !== -1; }) && at[0] < at[1]) ? true : false;
}, test.limit.quick);
test.run('the open step, Join, shows its text, and Find someone says it is optional', 0.2, function () {
  return (first.indexOf(steps[0].text) !== -1 && /Find someone\s*<span[^>]*>\(optional\)/.test(first)) ? true : false;
}, test.limit.quick);
test.run('with nothing done, every step is marked ⬜', 0.2, function () {
  return (first.indexOf('⬜') !== -1 && first.indexOf('☑️') === -1) ? true : false;
}, test.limit.quick);
test.run('it watches the jobs branch\'s cache once', 0.2, function () {
  return (w.watches === 1) ? true : false;
}, test.limit.quick);
test.run('a new join on the spirit job, taken into the client of the job branch, redraws the steps', 0.2, async function () {
  w.publish('spirit', { id: 'spirit', data: { join: { seated: true, contact: false } } });
  await settle();
  second = c.host.innerHTML;
  return (second !== first && second.indexOf('☑️') !== -1) ? true : false;
}, test.limit.quick);
test.run('seated, Join is done and Find someone is the open step, its text shown', 0.2, function () {
  return (second.indexOf(steps[1].text) !== -1 && second.indexOf(steps[0].text) === -1) ? true : false;
}, test.limit.quick);
test.run('another job\'s change draws nothing', 0.2, async function () {
  w.publish('spirit.app.other', { id: 'spirit.app.other', data: { join: { seated: false } } });
  await settle();
  return (c.host.innerHTML === second) ? true : false;
}, test.limit.quick);
test.run('every step done, it says so, with ☑️', 0.2, async function () {
  w.publish('spirit', { id: 'spirit', data: { join: { seated: true, contact: true } } });
  await settle();
  return (/☑️ Every step is done\./.test(c.host.innerHTML)) ? true : false;
}, test.limit.quick);
test.run('destroy lets its watch go and empties its container', 0.2, function () {
  made.destroy();
  return (w.released === 1 && c.innerHTML === '') ? true : false;
}, test.limit.quick);
test.run('destroyed before the job is read, it keeps no watch and draws nothing', 0.2, async function () {
  late = world({ seated: false });
  lc = box();
  late.L.create(lc, {}).destroy();
  await settle();
  return (late.watches === late.released && lc.host.innerHTML === '') ? true : false;
}, test.limit.quick);
