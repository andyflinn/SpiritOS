'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/result/script.js';

let R = null;
const row = function (verified, ms, more) { return Object.assign({ verified: verified ? 1 : 0, ms: ms, judged: 's1', suiteHash: 'u1', testHash: 't1' }, more || {}); };
const sent = function (verified, runMs, more) { return Object.assign({ verified: verified, runMs: runMs, scriptHash: 's1', suiteHash: 'u1', testHash: 't1' }, more || {}); };

test.run('spirit/app/testicle/engine/result/script.js loads, handing out landing', 0.4, function () {
  try { R = LOADER.requireScript(SUBJECT); } catch (e) { R = null; }
  return (!!R && typeof R.landing === 'function') || false;
}, test.limit.quick);
test.run('a red reported again stays on its row, so the severity just sent, a lower one too, is the one it holds', 0.8, function () {
  return (!!R && R.landing(row(false, 0), sent(false, 0)).same === true) || false;
}, test.limit.quick);
test.run('a red flipping to green starts a new row, which holds the green\'s severity', 0.8, function () {
  return (!!R && R.landing(row(false, 0), sent(true, 0)).same === false && R.landing(null, sent(true, 0)).same === false) || false;
}, test.limit.quick);
test.run('a green result sent with ms keeps the best of its own and the row\'s, on unchanged code', 0.8, function () {
  if (!R) return false;
  return (R.landing(row(true, 40), sent(true, 90)).ms === 40 && R.landing(row(true, 90), sent(true, 40)).ms === 40) || false;
}, test.limit.quick);
test.run('a red result sent with ms keeps its own time, and a green after a red starts the best time again from its own', 0.8, function () {
  if (!R) return false;
  return (R.landing(row(true, 40), sent(false, 90)).ms === 90 && R.landing(row(false, 20), sent(true, 70)).ms === 70) || false;
}, test.limit.quick);
test.run('a changed script, suite or test body starts the best time again from the green just sent', 0.8, function () {
  if (!R) return false;
  return [{ scriptHash: 's2' }, { suiteHash: 'u2' }, { testHash: 't2' }].every(function (c) { return R.landing(row(true, 40), sent(true, 90, c)).ms === 90; }) || false;
}, test.limit.quick);
test.run('a result sent with no time keeps the row\'s time, and 0 with no row', 0.6, function () {
  if (!R) return false;
  return (R.landing(row(true, 40), sent(false, 0)).ms === 40 && R.landing(null, sent(true, 0)).ms === 0) || false;
}, test.limit.quick);
