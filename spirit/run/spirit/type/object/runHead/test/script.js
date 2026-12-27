'use strict';
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/runHead/script.js';
const fault = function (v) { return spirit.checkArgs('t', { v: SUBJECT }, { v: v }); };
const good = function () { return { job: 'spirit/app/desk/cognitive/job/review.json', model: 'a-model', provider: 'a-provider', mode: 'answered', startTime: Date.UTC(2026, 11, 25, 10, 0, 0), executionTime: 1234, tokensIn: 5, tokensOut: 7 }; };
let T = null;

test.run('spirit/type/object/runHead/script.js loads, with members, defaultValue and ruleDescription', 0.2, function () {
  try { T = spirit.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
});
test.run('a head with the job, model, provider, mode, times and tokens passes, and so does its defaultValue, and one with no tokens', 0.4, function () {
  if (!T) return false;
  const bare = good();
  delete bare.tokensIn;
  delete bare.tokensOut;
  return (fault(good()) === null && fault(T.defaultValue()) === null && fault(bare) === null) || false;
});
test.run('a head lacking the model, the provider, the mode or the time it took is refused', 0.5, function () {
  if (!T) return false;
  return ['model', 'provider', 'mode', 'executionTime'].every(function (k) { const v = good(); delete v[k]; return !!fault(v); }) || false;
});
test.run('a mode other than answered, cut short or not answered is refused', 0.5, function () {
  if (!T) return false;
  const v = good();
  v.mode = 'maybe';
  return !!fault(v) || false;
});
test.run('a member it does not name is refused', 0.5, function () {
  if (!T) return false;
  const v = good();
  v.extra = 'x';
  return !!fault(v) || false;
});
