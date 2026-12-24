'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/verdict/script.js';

let V = null;
const OWN_RUN = { batch: false, whole: false, killed: false, reason: '', ownSuite: true };

test.run('spirit/app/testicle/engine/verdict/script.js loads, handing out TITLES, OWN, isOwn, turnsRed, cleansUnheard and unheard', 0.4, function () {
  try { V = LOADER.requireScript(SUBJECT); } catch (e) { V = null; }
  return (!!V && !!V.TITLES && Array.isArray(V.OWN) && ['isOwn', 'turnsRed', 'cleansUnheard', 'unheard'].every(function (k) { return typeof V[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('the own checks are the eight the engine writes for every suite, each an own title', 0.6, function () {
  if (!V) return false;
  const want = ['it leaves nothing new in the run folder', 'it leaves no temp folder behind', 'it leaves no process behind', 'it ends on its own, neither hung nor crashed', 'the run node survives it: the same process from before, still answering', 'the run browser survives it: the same process from before, still answering', 'the app servers of the run node survive it: each the same process from before', 'it starts no node, browser or relay'];
  return (V.OWN.length === 8 && want.every(function (t) { return V.OWN.indexOf(t) !== -1 && V.isOwn(t); }) && !V.isOwn('a check of the suite')) || false;
}, test.limit.quick);
test.run('a red own check turns the verdict red; a green own check or a red of the suite does not', 0.6, function () {
  if (!V) return false;
  return (V.turnsRed(V.TITLES.LEFTOVER, false) === true && V.turnsRed(V.TITLES.LEFTOVER, true) === false && V.turnsRed('a check of the suite', false) === false) || false;
}, test.limit.quick);
test.run('unreported titles are deleted after a run of the own suite that ended on its own', 0.6, function () {
  return (!!V && V.cleansUnheard(OWN_RUN) === true) || false;
}, test.limit.quick);
test.run('unreported titles are deleted after a run of the own suite that went to its end with a check cut for time in it, hung but not killed', 0.6, function () {
  return (!!V && V.cleansUnheard(Object.assign({}, OWN_RUN, { reason: 'hung' })) === true) || false;
}, test.limit.quick);
test.run('no title is deleted after a batch, a whole-tree run, a killed or crashed run, or a suite not its own', 0.8, function () {
  if (!V) return false;
  const runs = [{ batch: true }, { whole: true }, { killed: true }, { killed: true, reason: 'hung' }, { reason: 'crashed' }, { ownSuite: false }];
  return runs.every(function (o) { return V.cleansUnheard(Object.assign({}, OWN_RUN, o)) === false; }) || false;
}, test.limit.quick);
test.run('the unreported titles are those tested before the run began, each once, the own checks left out', 0.8, function () {
  if (!V) return false;
  const rows = [{ test: 'old', tested: 5 }, { test: 'old', tested: 6 }, { test: 'new', tested: 20 }, { test: V.TITLES.ENDS, tested: 5 }];
  const got = V.unheard(rows, 10);
  return (got.length === 1 && got[0] === 'old') || false;
}, test.limit.quick);
test.run('with no start of the run known, no title is unreported', 0.6, function () {
  return (!!V && V.unheard([{ test: 'old', tested: 5 }], 0).length === 0) || false;
}, test.limit.quick);
