'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/gap/script.js';
const { mock } = require('node:test');

let G = null;
const onClock = function (body) {
  mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try { return body(function (ms) { mock.timers.tick(ms); }) || false; } finally { mock.timers.reset(); }
};
const run = function () {
  const j = { killed: 0 };
  j.kill = function (x) { x.killed += 1; };
  j.start = function () { return G.arm(j, 5000, j.kill); };
  j.result = function () { return G.arm(j, 1000, j.kill); };
  return j;
};

test.run('spirit/app/testicle/engine/gap/script.js loads, handing out arm, written and reasonOf', 0.4, function () {
  try { G = LOADER.requireScript(SUBJECT); } catch (e) { G = null; }
  return (!!G && ['arm', 'written', 'reasonOf'].every(function (k) { return typeof G[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('a result 1,001 ms after the one before is written red, and the run is not killed for it', 0.9, function () {
  if (!G) return false;
  return onClock(function (tick) {
    const j = run();
    j.start();
    tick(100);
    const first = j.result();
    tick(1001);
    const late = j.result();
    j.timer.stop();
    return first === true && late === false && G.written(true, late, false) === false && j.killed === 0 && !j.timedOut;
  });
}, test.limit.quick);
test.run('the run goes on after a late result: the next, 500 ms later, is in time and written green', 0.9, function () {
  if (!G) return false;
  return onClock(function (tick) {
    const j = run();
    j.start();
    tick(100);
    j.result();
    tick(1001);
    j.result();
    tick(500);
    const next = j.result();
    j.timer.stop();
    return next === true && G.written(true, next, false) === true && j.killed === 0;
  });
}, test.limit.quick);
test.run('a run silent for 5 s after a result is killed once, timed out, and its reason is hung', 0.9, function () {
  if (!G) return false;
  return onClock(function (tick) {
    const j = run();
    j.start();
    tick(100);
    j.result();
    tick(4999);
    const before = j.killed;
    tick(1);
    tick(10000);
    return before === 0 && j.killed === 1 && j.timedOut === true && G.reasonOf(j) === 'hung';
  });
}, test.limit.quick);
test.run('a run started and given no result is killed 5 s after its start, not before', 0.9, function () {
  if (!G) return false;
  return onClock(function (tick) {
    const j = run();
    j.start();
    tick(4999);
    const before = j.killed;
    tick(1);
    return before === 0 && j.killed === 1;
  });
}, test.limit.quick);
test.run('a failed check, or a late answer of a killed run, is written red even in time', 0.6, function () {
  return (!!G && G.written(false, true, false) === false && G.written(true, true, true) === false && G.written(true, true, false) === true) || false;
}, test.limit.quick);
test.run('a run that ended without its verdict and was not killed by its clock crashed', 0.6, function () {
  return (!!G && G.reasonOf({ timedOut: false }) === 'crashed') || false;
}, test.limit.quick);
