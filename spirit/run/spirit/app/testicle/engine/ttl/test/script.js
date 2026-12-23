'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/ttl/script.js';

let T = null;
const CLS = 'spirit/testicle/scriptClassify/script.js', NONE = 'spirit/testicle/run/none/script.js';
const timed = function (suite, ms) { return { script: 'spirit/x/script.js', suite: suite, ms: ms }; };

test.run('spirit/app/testicle/engine/ttl/script.js loads, handing out averages and scaled', 0.4, function () {
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T.averages === 'function' && typeof T.scaled === 'function') || false;
}, test.limit.quick);
test.run('a suite never timed is guessed from the average of its kind: own tests from own tests, a runner from that runner, the classifier left out', 0.8, function () {
  if (!T) return false;
  const guess = T.averages([timed('spirit/a/test/script.js', 100), timed('spirit/b/test/script.js', 300), timed(NONE, 1000), timed(CLS, 99999)], CLS, function () { return 7; });
  return (guess('spirit/new/test/script.js') === 200 && guess(NONE) === 1000) || false;
}, test.limit.quick);
test.run('with none of its kind timed, a suite is guessed from all, and with nothing timed from the fallback, asked once', 0.6, function () {
  if (!T) return false;
  let asked = 0;
  const some = T.averages([timed('spirit/a/test/script.js', 100), timed(NONE, 300)], CLS, function () { asked += 1; return 7; });
  const none = T.averages([], CLS, function () { asked += 1; return 7; });
  return (some('spirit/testicle/run/node/script.js') === 200 && none(NONE) === 7 && none('spirit/a/test/script.js') === 7 && asked === 1) || false;
}, test.limit.quick);
test.run('a run slower than its stored times streams a time left above what those times add up to', 0.8, function () {
  return (!!T && T.scaled({ base: 4000, took: 6000, expected: 3000, quietMs: 0 }).ttl === 8000) || false;
}, test.limit.quick);
test.run('the ratio is held between half and thirty times, so no time left is far above what is left', 0.8, function () {
  if (!T) return false;
  return (T.scaled({ base: 1000, took: 900000, expected: 2000, quietMs: 0 }).ttl === 30000 && T.scaled({ base: 1000, took: 2000, expected: 90000, quietMs: 0 }).ttl === 500) || false;
}, test.limit.quick);
test.run('below 2 s of stored work the ratio is 1 and the quiet time is taken off, never below 0', 0.6, function () {
  if (!T) return false;
  const a = T.scaled({ base: 1500, took: 5000, expected: 1000, quietMs: 400 });
  const b = T.scaled({ base: 300, took: 0, expected: 0, quietMs: 900 });
  return (a.ttl === 1100 && a.spent === 400 && b.ttl === 0 && b.spent === 300) || false;
}, test.limit.quick);
