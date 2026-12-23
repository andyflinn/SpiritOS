'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/order/script.js';

let O = null;
const NONE = 'spirit/testicle/run/none/script.js', NODE = 'spirit/testicle/run/node/script.js', BROWSER = 'spirit/testicle/run/browser/script.js';
const row = function (script, suite, outcome, ms) { return { script: script, suite: suite, outcome: outcome || 'green', ms: ms || 0 }; };
const order = function (rows) { return O.ordered(rows).map(function (r) { return r.script + '|' + r.suite; }); };

test.run('spirit/app/testicle/engine/order/script.js loads, handing out ordered, isGeneral and runnerRank', 0.4, function () {
  try { O = LOADER.requireScript(SUBJECT); } catch (e) { O = null; }
  return (!!O && typeof O.ordered === 'function' && typeof O.isGeneral === 'function' && typeof O.runnerRank === 'function') || false;
}, test.limit.quick);
test.run('the general tests run before the own tests', 0.8, function () {
  if (!O) return false;
  return order([row('spirit/a/script.js', 'spirit/a/test/script.js'), row('spirit/a/script.js', NONE)]).join(',') === 'spirit/a/script.js|' + NONE + ',spirit/a/script.js|spirit/a/test/script.js';
}, test.limit.quick);
test.run('of the runners none runs first, then node, then browser', 0.8, function () {
  if (!O) return false;
  return order([row('spirit/a/script.js', BROWSER), row('spirit/a/script.js', NODE), row('spirit/a/script.js', NONE)]).map(function (k) { return k.split('|')[1]; }).join(',') === [NONE, NODE, BROWSER].join(',');
}, test.limit.quick);
test.run('the red one\'s own test runs first, before the green own tests', 0.8, function () {
  if (!O) return false;
  return order([row('spirit/a/script.js', 'spirit/a/test/script.js', 'green', 1), row('spirit/b/script.js', 'spirit/b/test/script.js', 'red', 900)])[0] === 'spirit/b/script.js|spirit/b/test/script.js';
}, test.limit.quick);
test.run('among the greens the quicker runs first, and a suite never timed counts as quickest', 0.8, function () {
  if (!O) return false;
  return order([row('spirit/slow/script.js', 'spirit/slow/test/script.js', 'green', 3000), row('spirit/quick/script.js', 'spirit/quick/test/script.js', 'green', 40), row('spirit/new/script.js', 'spirit/new/test/script.js', 'green', 0)]).map(function (k) { return k.split('/')[1]; }).join(',') === 'new,quick,slow';
}, test.limit.quick);
test.run('rows alike in all else run by suite path, then by script path', 0.6, function () {
  if (!O) return false;
  return order([row('spirit/b/script.js', NONE), row('spirit/a/script.js', NONE), row('spirit/z/script.js', 'spirit/c/test/script.js'), row('spirit/z/script.js', 'spirit/b/test/script.js')]).join(',') ===
    ['spirit/a/script.js|' + NONE, 'spirit/b/script.js|' + NONE, 'spirit/z/script.js|spirit/b/test/script.js', 'spirit/z/script.js|spirit/c/test/script.js'].join(',');
}, test.limit.quick);
test.run('ordered answers a new list and leaves the one handed as it was', 0.4, function () {
  if (!O) return false;
  const rows = [row('spirit/a/script.js', 'spirit/a/test/script.js'), row('spirit/a/script.js', NONE)];
  const out = O.ordered(rows);
  return (out !== rows && rows[0].suite === 'spirit/a/test/script.js' && out[0].suite === NONE) || false;
}, test.limit.quick);
