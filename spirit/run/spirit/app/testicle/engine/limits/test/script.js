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
test.run('a classification run gets no limit of its own: the module hands out no classifyMs, so it is held to the 5 s and 1 s of every run', 0.9, function () {
  return (!!E && !('classifyMs' in E) && Object.keys(E).sort().join(',') === 'betweenResultsMs,firstResultMs') || false;
}, test.limit.quick);
test.run('in debug, the nested testicle of the engine\'s own suite, both are 10 s', 0.4, function () {
  return (!!E && E.firstResultMs(true) === 10000 && E.betweenResultsMs(true) === 10000) || false;
}, test.limit.quick);
