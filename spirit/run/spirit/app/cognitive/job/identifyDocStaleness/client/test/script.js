'use strict';


const SPIRIT = require('../../../../../../script.js');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');
const HOME_KEY = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';
const rowsHeld = function (X) { const d = X && Object.getOwnPropertyDescriptor(X, '_store'); const T = d && d.value ? d.value.tables : null; return T ? Object.keys(T).reduce(function (n, t) { return n + Object.keys(T[t]).length; }, 0) : -1; };

function world() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  const D = PAGE_LOAD.runAsPage(SPIRIT_DATA, win);
  PAGE_LOAD.pageSpirit(win.spirit, { 'spirit/client/script.js': D });
  PAGE_LOAD.runAsPage(FILE, win);
  const B = ((((((win.spirit || {}).app || {}).cognitive || {}).job || {}).identifyDocStaleness || {}).client);
  return { win: win, D: D, B: B && typeof B === 'object' ? B : null };
}
const W = {};

test.run('in a window, beside the real store, it stands at its path, spirit.app.cognitive.job.identifyDocStaleness.client', 0.2, function () {
  try { Object.assign(W, world()); } catch (e) { return false; }
  return !!W.B || false;
}, test.limit.quick);
test.run('it writes nothing: after it loads and a job of the app on the stream, its client\'s store holds nothing', 0.2, function () {
  if (!W.B) return false;
  const w = world();
  w.D.takeJob({ id: 'j1', module: 'spirit.app.cognitive.job.identifyDocStaleness', data: {}, app: { job: { state: 'done', text: 'asked 1 of 1' } } }, HOME_KEY);
  return rowsHeld(w.B) === 0 || false;
}, test.limit.quick);
