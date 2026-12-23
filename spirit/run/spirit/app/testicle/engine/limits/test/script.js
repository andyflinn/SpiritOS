'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/limits/script.js';

let E = null;
test.run('spirit/app/testicle/engine/limits/script.js loads, handing out firstResultMs and betweenResultsMs', 0.4, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.firstResultMs === 'function' && typeof E.betweenResultsMs === 'function') || false;
}, test.limit.quick);
test.run('a suite run gets no more than 5 s for its first result', 0.9, function () {
  return (!!E && E.firstResultMs(false) === 5000) || false;
}, test.limit.quick);
test.run('after a result a suite run gets no more than 1 s for the next', 0.9, function () {
  return (!!E && E.betweenResultsMs(false) === 1000) || false;
}, test.limit.quick);
test.run('a classification run gets no limit of its own: the module hands out only firstResultMs, betweenResultsMs and the clock every run uses', 0.9, function () {
  return (!!E && Object.keys(E).sort().join(',') === 'betweenResultsMs,clock,firstResultMs') || false;
}, test.limit.quick);
test.run('in debug, the nested testicle of the engine\'s own suite, the limits are the same 5 s and 1 s: no exception', 0.9, function () {
  return (!!E && E.firstResultMs(true) === 5000 && E.betweenResultsMs(true) === 1000) || false;
}, test.limit.quick);
const { mock } = require('node:test');
const onClock = function (body) {
  mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try { return body(function (ms) { mock.timers.tick(ms); }) || false; } finally { mock.timers.reset(); }
};
test.run('the clock of a run started and given no result kills it 5 s after its start, not before', 0.9, function () {
  if (!E) return false;
  return onClock(function (tick) {
    let killed = 0;
    const c = E.clock(function () { killed += 1; });
    c.start();
    tick(4999);
    const before = killed;
    tick(1);
    return before === 0 && killed === 1;
  });
}, test.limit.quick);
test.run('after a result the clock kills the run 5 s later, not before, when no next result comes', 0.9, function () {
  if (!E) return false;
  return onClock(function (tick) {
    let killed = 0;
    const c = E.clock(function () { killed += 1; });
    c.start();
    tick(3000);
    c.result();
    tick(4999);
    const before = killed;
    tick(1);
    return before === 0 && killed === 1;
  });
}, test.limit.quick);
test.run('a result later than 1 s after the one before is said late and the run goes on: not killed, and the next result 0.5 s after it is in time', 0.9, function () {
  if (!E) return false;
  return onClock(function (tick) {
    let killed = 0;
    const c = E.clock(function () { killed += 1; });
    c.start();
    tick(100);
    const first = c.result();
    tick(1001);
    const late = c.result();
    tick(500);
    const next = c.result();
    return first === true && late === false && next === true && killed === 0;
  });
}, test.limit.quick);
test.run('a run giving a result every 900 ms for a minute is never killed and every result is in time, and it is killed 5 s after its results stop', 0.9, function () {
  if (!E) return false;
  return onClock(function (tick) {
    let killed = 0;
    let late = 0;
    const c = E.clock(function () { killed += 1; });
    c.start();
    for (let t = 0; t < 60000; t += 900) { tick(900); if (!c.result()) late += 1; }
    const alive = killed === 0;
    tick(5000);
    return alive && late === 0 && killed === 1;
  });
}, test.limit.quick);
test.run('a stopped clock kills nothing, a killed run is killed once, and a result before the start arms nothing', 0.6, function () {
  if (!E) return false;
  return onClock(function (tick) {
    let a = 0, b = 0, d = 0;
    const one = E.clock(function () { a += 1; }); one.start(); tick(100); one.stop(); tick(10000);
    const two = E.clock(function () { b += 1; }); two.start(); tick(5000); two.result(); two.start(); tick(10000);
    const three = E.clock(function () { d += 1; }); three.result(); tick(10000);
    return a === 0 && b === 1 && d === 0;
  });
}, test.limit.quick);
