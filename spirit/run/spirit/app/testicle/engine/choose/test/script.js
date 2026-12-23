'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/choose/script.js';

let C = null;
const CLS = 'spirit/testicle/scriptClassify/script.js', NONE = 'spirit/testicle/run/none/script.js';
const OWN = { script: 'spirit/a/script.js', suite: 'spirit/a/test/script.js', outcome: 'green', ms: 0 };
const state = function (o) {
  return Object.assign({ paused: false, interactive: false, runAll: false, front: [], classifier: CLS, classifyReady: true,
    owed: function () { return []; }, usable: function () { return true; }, flagged: function () { return []; },
    batchOf: function (suite) { return { batch: true, suite: suite }; }, wholeOwed: function () { return null; } }, o);
};

test.run('spirit/app/testicle/engine/choose/script.js loads, handing out choose', 0.4, function () {
  try { C = LOADER.requireScript(SUBJECT); } catch (e) { C = null; }
  return (!!C && typeof C.choose === 'function') || false;
}, test.limit.quick);
test.run('while a publishdata job runs nothing starts, a pressed suite neither, and the press is kept for after', 0.9, function () {
  if (!C) return false;
  const front = [{ script: OWN.script, suite: OWN.suite, title: '' }];
  return (C.choose(state({ paused: true, front: front, flagged: function () { return [OWN]; } })) === null && front.length === 1) || false;
}, test.limit.quick);
test.run('in auto the scripts owed a class are classified first, all in one job, before any flagged suite', 0.9, function () {
  if (!C) return false;
  const j = C.choose(state({ owed: function () { return [{ name: 'spirit/a/script.js', hash: 'h1' }, { name: 'spirit/b/script.js', hash: 'h2' }]; }, flagged: function () { return [OWN]; } }));
  return (!!j && j.classify === true && j.suite === CLS && j.scripts.join(',') === 'spirit/a/script.js,spirit/b/script.js' && j.hashes['spirit/b/script.js'] === 'h2') || false;
}, test.limit.quick);
test.run('manual at the start, nothing pressed: no run of any kind starts, the classifier neither', 0.9, function () {
  if (!C) return false;
  return C.choose(state({ interactive: true, owed: function () { return [{ name: 'spirit/a/script.js', hash: 'h' }]; }, flagged: function () { return [OWN]; } })) === null || false;
}, test.limit.quick);
test.run('a job started by hand in manual starts the classifier first, and the job after it', 0.9, function () {
  if (!C) return false;
  const front = [{ script: OWN.script, suite: OWN.suite, title: '' }];
  let owed = [{ name: 'spirit/a/script.js', hash: 'h' }];
  const s = state({ interactive: true, front: front, owed: function () { return owed; } });
  const first = C.choose(s);
  owed = [];
  const second = C.choose(s);
  return (!!first && first.classify === true && front.length === 0 && !!second && second.suite === OWN.suite) || false;
}, test.limit.quick);
test.run('manual, only the pressed job runs, never a flagged one, and a pressed pair no longer usable is dropped', 0.9, function () {
  if (!C) return false;
  const gone = { script: 'spirit/gone/script.js', suite: 'spirit/gone/test/script.js', title: '' };
  const front = [gone, { script: OWN.script, suite: OWN.suite, title: '' }];
  const s = state({ interactive: true, front: front, usable: function (script) { return script !== gone.script; }, flagged: function () { return [{ script: 'spirit/z/script.js', suite: 'spirit/z/test/script.js', outcome: 'red', ms: 0 }]; } });
  const j = C.choose(s);
  return (!!j && j.script === OWN.script && C.choose(s) === null) || false;
}, test.limit.quick);
test.run('a resumed general run comes back as its batch', 0.6, function () {
  if (!C) return false;
  const j = C.choose(state({ interactive: true, front: [{ resume: true, suite: NONE }] }));
  return (!!j && j.batch === true && j.suite === NONE) || false;
}, test.limit.quick);
test.run('a Run All in manual runs the flagged suites as auto does', 0.8, function () {
  if (!C) return false;
  const j = C.choose(state({ interactive: true, runAll: true, flagged: function () { return [OWN]; } }));
  return (!!j && j.script === OWN.script && j.suite === OWN.suite) || false;
}, test.limit.quick);
test.run('in auto the first flagged suite runs, a general one as the batch of its scripts', 0.8, function () {
  if (!C) return false;
  const j = C.choose(state({ flagged: function () { return [OWN, { script: 'spirit/a/script.js', suite: NONE, outcome: 'green', ms: 0 }]; } }));
  return (!!j && j.batch === true && j.suite === NONE) || false;
}, test.limit.quick);
test.run('with nothing flagged, a whole-tree run owed runs, and with none owed nothing does', 0.6, function () {
  if (!C) return false;
  const whole = { whole: true, suite: NONE };
  return (C.choose(state({ wholeOwed: function () { return whole; } })) === whole && C.choose(state({})) === null) || false;
}, test.limit.quick);
