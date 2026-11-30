'use strict';

// spirit/run/spirit/app/publishData/client/test/script.js
// The tests of spirit/app/publishData/client/script.js, and of no other module (spec: ./script.md). Its own test, owed since the rule "every
// production script has its own test" (goal/G47.1, box v72).
// What a client knows of publishData: nothing of its own (goal/G49.32, box v7: a cgi app's client/script.js is "a branch with no reads";
// what its runs did goes out on its app's job), so it keeps nothing and writes nothing. It runs as a page runs it: in a window of its own beside
// the real store, spirit.client (spirit/client/script.js), which it writes into. In node it comes with its branch's interface,
// spirit/app/publishData/script.js (goal/G49.32), the one script that requires it. One test.run per test (goal/G47.2).

const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
// A page script run as the page's loader runs it, in a module box (goal/G49.9).
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

// The node's public key, base64 with a + and a / in it, as a node's key is.
const HOME_KEY = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';
// THE ROWS A CLIENT HOLDS, ON ITS OWN STORE (goal/G49.39, box v12: "a branch's rows live at spirit.<branch path>.client, as table and
// row"; no level per node): every row of every table of the store the client object carries, -1 when it carries none.
const rowsHeld = function (X) { const d = X && Object.getOwnPropertyDescriptor(X, '_store'); const T = d && d.value ? d.value.tables : null; return T ? Object.keys(T).reduce(function (n, t) { return n + Object.keys(T[t]).length; }, 0) : -1; };

// A window of its own, the real store in it, then this file.
function world() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  // THE STORE AS THE PAGE'S LOADER HANDS IT BACK (goal/G49.23: no spirit.required), and handed as spirit.requireScript's
  // answer, at once, to the client that asks for it.
  const D = PAGE_LOAD.runAsPage(SPIRIT_DATA, win);
  PAGE_LOAD.pageSpirit(win.spirit, { 'spirit/client/script.js': D });
  PAGE_LOAD.runAsPage(FILE, win);
  // The branch is the app's id (goal/G49.19), its branch at <node>/spirit.app.publishData/; its reads at its client's path,
  // spirit.app.publishData.client, where the page's loader puts a new app's client/script.js (goal/G49.23, box v22 Part 1: "they stand at
  // <branch path>.client"; goal/G49.31: data.js --> client/script.js).
  const B = (((win.spirit || {}).app || {}).publishData || {}).client;
  return { win: win, D: D, B: B && typeof B === 'object' ? B : null };
}

const W = {};

test.run('in a window, beside the real store, it stands at its path, spirit.app.publishData.client', 0.2, function () {
  try { Object.assign(W, world()); } catch (e) { return false; }
  return !!W.B || false;
}, test.limit.quick);
test.run('it keeps nothing: it puts out no keep, status, watch or branch', 0.2, function () {
  if (!W.B) return false;
  return ['keep', 'status', 'watch', 'branch'].every(function (f) { return !(f in W.B); }) || false;
}, test.limit.quick);
test.run('its branch hands out an empty object: no read, kept or watched, in its code', 0.2, function () {
  const own = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
  return (/makeStore\(\s*OUT\s*,\s*'spirit\.app\.publishData'\s*,\s*function\s*\(\)\s*\{\s*return\s*\{\s*\}\s*;?\s*\}\s*\)/.test(own) && !/\.(?:set|get|watch|del)\(/.test(own)) || false;
}, test.limit.quick);
test.run('it writes nothing: after it loads and a job of the app on the stream, its client\'s store holds nothing', 0.2, function () {
  if (!W.B) return false;
  const w = world();
  w.D.takeJob({ id: 'j1', module: 'spirit.app.publishData', data: {}, app: { job: { state: 'done', text: 'publishData: ok' } } }, HOME_KEY);
  return rowsHeld(w.B) === 0 || false;
}, test.limit.quick);

// ── in node, brought by its branch's interface, the one script that requires it ──
test.run('in node, requiring the interface spirit/app/publishData/script.js brings it, and it stands at its path, spirit.app.publishData.client', 0.2, async function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const s = globalThis.spirit;
  try { await Promise.resolve(s.requireScript('spirit/app/publishData/script.js')); } catch (e) { return false; }
  // Its client/script.js where the loader placed it (goal/G49.23: the store hands out no branch by name).
  const B = s.app && s.app.publishData && s.app.publishData.client;
  return (!!B && typeof B === 'object') || false;
}, test.limit.quick);
