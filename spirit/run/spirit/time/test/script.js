'use strict';
// spirit/run/spirit/time/test/script.js: its own test (goal/G49.59). Run: node spirit/time/test/script.js (from spirit/run)
const S = require('../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const T = S.requireScript('spirit/time/script.js');

test.run('utc paints a time as UTC to the second, with the word UTC', 0.2, function () {
  return T.utc(Date.UTC(2026, 11, 9, 11, 2, 3)) === '2026-12-09 11:02:03 UTC';
}, test.limit.quick);
test.run('local paints the same time as the reader\'s own clock shows it', 0.2, function () {
  const d = new Date(2026, 11, 9, 13, 4, 5);
  return T.local(d.getTime()) === '2026-12-09 13:04:05';
}, test.limit.quick);
test.run('a value that is no time paints as an empty string, never as Invalid Date or NaN', 0.2, function () {
  return T.local(undefined) === '' && T.local(NaN) === '' && T.local('x') === '' && T.utc(null) === '';
}, test.limit.quick);
