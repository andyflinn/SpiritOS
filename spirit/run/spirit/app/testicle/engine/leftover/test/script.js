'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/leftover/script.js';
const { mock } = require('node:test');

let L = null;
const RUN = { script: 'spirit/x/script.js', suite: 'spirit/x/test/script.js', kid: { pid: 7 } };
const watch = function (left) {
  const w = { ended: [], written: [] };
  w.find = function () { return Promise.resolve(left); };
  w.end = function (pids) { w.ended = w.ended.concat(pids); };
  w.write = function (j, clean) { w.written.push(clean); };
  return w;
};

test.run('spirit/app/testicle/engine/leftover/script.js loads, handing out judged and look', 0.4, function () {
  try { L = LOADER.requireScript(SUBJECT); } catch (e) { L = null; }
  return (!!L && typeof L.judged === 'function' && typeof L.look === 'function') || false;
}, test.limit.quick);
test.run('a run of one script\'s suite gets the look; a classification run, a batch, a stopped run or one with no process gets none', 0.8, function () {
  if (!L) return false;
  const not = [{ classify: true }, { batch: true }, { stopped: true }, { kid: null }];
  return (L.judged(RUN) === true && not.every(function (o) { return L.judged(Object.assign({}, RUN, o)) === false; })) || false;
}, test.limit.quick);
test.run('processes the run left are ended and the check is written red', 0.9, function () {
  if (!L) return Promise.resolve(false);
  const w = watch([11, 12]);
  return L.look(RUN, w.find, w.end, w.write).then(function () {
    return (w.ended.join(',') === '11,12' && w.written.length === 1 && w.written[0] === false) || false;
  });
}, test.limit.quick);
test.run('a run that left nothing ends nothing and is written green', 0.8, function () {
  if (!L) return Promise.resolve(false);
  const w = watch([]);
  return L.look(RUN, w.find, w.end, w.write).then(function () {
    return (w.ended.length === 0 && w.written.length === 1 && w.written[0] === true) || false;
  });
}, test.limit.quick);
test.run('the look waits on no timer: with the clock held still, the leftover is ended and written', 0.9, function () {
  if (!L) return Promise.resolve(false);
  mock.timers.enable({ apis: ['setTimeout', 'setInterval', 'Date'] });
  const w = watch([13]);
  return L.look(RUN, w.find, w.end, w.write).then(function () {
    mock.timers.reset();
    return (w.ended.join(',') === '13' && w.written[0] === false) || false;
  }, function () { mock.timers.reset(); return false; });
}, test.limit.quick);
test.run('a run without the look writes nothing and ends nothing', 0.8, function () {
  if (!L) return Promise.resolve(false);
  const w = watch([14]);
  return L.look(Object.assign({}, RUN, { batch: true }), w.find, w.end, w.write).then(function () {
    return (w.ended.length === 0 && w.written.length === 0) || false;
  });
}, test.limit.quick);
