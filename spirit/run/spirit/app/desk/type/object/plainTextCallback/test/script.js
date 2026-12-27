'use strict';
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/desk/type/object/plainTextCallback/script.js';
const fault = function (v) { return spirit.checkArgs('t', { v: SUBJECT }, { v: v }); };
const HEAD = { job: 'spirit/app/desk/cognitive/job/review.json', model: 'a-model', provider: 'a-provider', mode: 'answered', startTime: Date.UTC(2026, 11, 25, 10, 0, 0), executionTime: 1234, tokensIn: 5, tokensOut: 7 };
const good = function () { return { head: Object.assign({}, HEAD), answer: { text: 'the answer' } }; };
let T = null;

test.run('spirit/app/desk/type/object/plainTextCallback/script.js loads, with members, defaultValue and ruleDescription', 0.2, function () {
  try { T = spirit.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
});
test.run('its members are the run\'s head, a runHead, and the answer, the agent\'s plainText, optional, nothing else', 0.4, function () {
  if (!T) return false;
  return JSON.stringify(T.members) === JSON.stringify({ head: 'spirit/type/object/runHead/script.js', answer: 'spirit/type/object/plainText/script.js?' }) || false;
});
test.run('a head with an answer text passes, so does a head alone, a run not answered, and its defaultValue', 0.4, function () {
  if (!T) return false;
  const alone = { head: Object.assign({}, HEAD, { mode: 'not answered', why: 'busy' }) };
  return (fault(good()) === null && fault(alone) === null && fault(T.defaultValue()) === null) || false;
});
test.run('a loose reply text beside the head is refused: the text goes in the answer', 0.6, function () {
  if (!T) return false;
  return !!fault({ head: Object.assign({}, HEAD), reply: 'the answer' }) || false;
});
test.run('an answer of another shape is refused: no text, a text that is no string, a member it does not name', 0.5, function () {
  if (!T) return false;
  const none = good(); none.answer = {};
  const number = good(); number.answer.text = 5;
  const extra = good(); extra.answer.gaps = [];
  return (!!fault(none) && !!fault(number) && !!fault(extra)) || false;
});
test.run('a head whose mode is not answered, cut short or not answered is refused', 0.5, function () {
  if (!T) return false;
  const v = good();
  v.head.mode = 'maybe';
  return !!fault(v) || false;
});
