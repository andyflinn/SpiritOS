'use strict';
const vm = require('vm');
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
let W = null;
try { W = spirit.requireScript('spirit/testicle/testWatch/script.js'); } catch (e) { W = null; }

function fakeRoot() {
  const asked = [];
  const root = { setTimeout: function (fn, ms) { asked.push(ms); fn(); return asked.length; } };
  return { root: root, asked: asked };
}
function inPage(root) {
  const ctx = vm.createContext({ window: root, Symbol: Symbol, Date: Date, Error: Error, JSON: JSON, Array: Array, Number: Number, String: String, Object: Object });
  vm.runInContext(W.pageSource(), ctx);
  return { read: function (since) { return JSON.parse(vm.runInContext(W.pageRead(since), ctx)); } };
}

test.run('it hands out inNode, pageSource and pageRead, all functions, and LIMIT_MS 100', 0.2, function () {
  return (!!W && ['inNode', 'pageSource', 'pageRead'].every(function (k) { return typeof W[k] === 'function'; }) && W.LIMIT_MS === 100) || false;
});
test.run('in a page, a timer of 100 ms or more that fires is kept with its ms, its time and the stack that set it; one under 100 ms is not', 0.8, function () {
  if (!W) return false;
  const f = fakeRoot();
  const page = inPage(f.root);
  const from = Date.now();
  f.root.setTimeout(function () {}, 150);
  f.root.setTimeout(function () {}, 50);
  const rows = page.read(from);
  return (rows.length === 1 && rows[0].ms === 150 && rows[0].at >= from && /Error/.test(rows[0].stack) && f.asked.join(',') === '150,50') || false;
});
test.run('read from a time after a timer fired, the page answers none of it', 0.6, function () {
  if (!W) return false;
  const f = fakeRoot();
  const page = inPage(f.root);
  f.root.setTimeout(function () {}, 200);
  return page.read(Date.now() + 1000).length === 0 || false;
});
test.run('put into a page twice, it wraps the page\'s timer once', 0.6, function () {
  if (!W) return false;
  const f = fakeRoot();
  const page = inPage(f.root);
  const wrapped = f.root.setTimeout;
  inPage(f.root);
  f.root.setTimeout(function () {}, 300);
  return (f.root.setTimeout === wrapped && page.read(0).length === 1) || false;
});
test.run('in node it keeps its record under a symbol and adds no name to the object it watches', 0.8, function () {
  if (!W) return false;
  const f = fakeRoot();
  const watch = W.inNode(f.root);
  f.root.setTimeout(function () {}, 120);
  return (Object.getOwnPropertyNames(f.root).join(',') === 'setTimeout' && watch.timers(0).length === 1 && W.inNode(f.root) === watch) || false;
});
function fakePage() {
  const fetched = [];
  const heard = {};
  const root = { setTimeout: function (fn) { fn(); return 1; }, document: {}, fetch: function (u) { fetched.push(String(u)); return 'answered'; }, addEventListener: function (n, f) { heard[n] = f; } };
  return { root: root, fetched: fetched, heard: heard };
}
function pageReads(root) {
  const ctx = vm.createContext({ window: root, Symbol: Symbol, Date: Date, Error: Error, JSON: JSON, Array: Array, Number: Number, String: String, Object: Object });
  vm.runInContext(W.pageSource(), ctx);
  return function (since, what) { return JSON.parse(vm.runInContext(W.pageRead(since, what), ctx)); };
}
test.run('in a page, an uncaught error and an unhandled rejection are kept with their time and text', 0.8, function () {
  if (!W) return false;
  const f = fakePage();
  const read = pageReads(f.root);
  const from = Date.now();
  f.heard.error({ message: 'zz page error' });
  f.heard.unhandledrejection({ reason: new Error('zz page rejection') });
  const rows = read(from, 'errors');
  return (rows.length === 2 && rows[0].what === 'zz page error' && /zz page rejection/.test(rows[1].what) && rows.every(function (r) { return r.at >= from; })) || false;
});
test.run('in a page, a fetch of a file of a test folder is kept with its path and the stack that asked, any other fetch is not, and every fetch still goes through', 0.8, function () {
  if (!W) return false;
  const f = fakePage();
  const read = pageReads(f.root);
  const a = f.root.fetch('http://127.0.0.1:9/spirit/zz/test/helper.js?x=1');
  const b = f.root.fetch('/spirit/zz/script.js');
  const rows = read(0, 'loads');
  return (rows.length === 1 && rows[0].file === 'spirit/zz/test/helper.js' && /Error/.test(rows[0].stack) && a === 'answered' && b === 'answered' && f.fetched.length === 2) || false;
});
test.run('in node it watches no fetch and hears no error: both lists stay empty and the root keeps its own fetch', 0.6, function () {
  if (!W) return false;
  const own = function () { return 'own'; };
  const root = { setTimeout: function (fn) { fn(); return 1; }, fetch: own };
  const watch = W.inNode(root);
  root.fetch('/spirit/zz/test/helper.js');
  return (root.fetch === own && watch.errors(0).length === 0 && watch.loads(0).length === 0) || false;
});
