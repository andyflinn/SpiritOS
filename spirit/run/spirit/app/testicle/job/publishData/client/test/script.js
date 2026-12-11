'use strict';


const SPIRIT = require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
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
  const B = (((((win.spirit || {}).app || {}).testicle || {}).job || {}).publishData || {}).client;
  return { win: win, D: D, B: B && typeof B === 'object' ? B : null };
}

const W = {};

test.run('in a window, beside the real store, it stands at its path, spirit.app.testicle.job.publishData.client', 0.2, function () {
  try { Object.assign(W, world()); } catch (e) { return false; }
  return !!W.B || false;
}, test.limit.quick);
test.run('it keeps nothing: it puts out no keep, status, watch or branch', 0.2, function () {
  if (!W.B) return false;
  return ['keep', 'status', 'watch', 'branch'].every(function (f) { return !(f in W.B); }) || false;
}, test.limit.quick);
test.run('its branch hands out an empty object: no read, kept or watched, in its code', 0.2, function () {
  const own = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  return (/makeStore\(\s*OUT\s*,\s*'spirit\.app\.testicle\.job\.publishData'\s*,\s*function\s*\(\)\s*\{\s*return\s*\{\s*\}\s*;?\s*\}\s*\)/.test(own) && !/\.(?:set|get|watch|del)\(/.test(own)) || false;
}, test.limit.quick);
test.run('it writes nothing: after it loads and a job of the app on the stream, its client\'s store holds nothing', 0.2, function () {
  if (!W.B) return false;
  const w = world();
  w.D.takeJob({ id: 'j1', module: 'spirit.app.testicle.job.publishData', data: {}, app: { job: { state: 'done', text: 'publishData: ok' } } }, HOME_KEY);
  return rowsHeld(w.B) === 0 || false;
}, test.limit.quick);

test.run('in node, requiring the interface spirit/app/testicle/job/publishData/script.js brings it, and it stands at its path, spirit.app.testicle.job.publishData.client', 0.2, async function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const s = globalThis.spirit;
  try { await Promise.resolve(s.requireScript('spirit/app/testicle/job/publishData/script.js')); } catch (e) { return false; }
  const B = s.app && s.app.testicle && s.app.testicle.job && s.app.testicle.job.publishData && s.app.testicle.job.publishData.client;
  return (!!B && typeof B === 'object') || false;
}, test.limit.quick);
