'use strict';
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/gapsCallback/script.js';
const fault = function (v) { return spirit.checkArgs('t', { v: SUBJECT }, { v: v }); };
const head = function (mode) { return { job: 'spirit/app/testicle/cognitive/job/gaps/cognitive/job/gaps.json', model: 'a-model', provider: 'a-provider', mode: mode || 'answered', startTime: Date.UTC(2026, 11, 25, 10, 0, 0), executionTime: 1234 }; };
const answered = function () { return { head: head(), answer: { gaps: [{ sentence: 'a gap', severity: 0.5, confidence: 0.5, quote: '' }] } }; };
let T = null;

test.run('spirit/type/object/gapsCallback/script.js loads, with members, defaultValue and ruleDescription', 0.2, function () {
  try { T = spirit.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
});
test.run('its members are the run\'s head, a runHead, and the answer, a gapsAnswer, optional', 0.4, function () {
  if (!T) return false;
  return JSON.stringify(T.members) === JSON.stringify({ head: 'spirit/type/object/runHead/script.js', answer: 'spirit/type/object/gapsAnswer/script.js?' }) || false;
});
test.run('an answered run with a gapsAnswer passes, and so does a not answered one, the head alone, and its defaultValue', 0.4, function () {
  if (!T) return false;
  return (fault(answered()) === null && fault({ head: head('not answered') }) === null && fault(T.defaultValue()) === null) || false;
});
test.run('an answer of another shape is refused: a gap with a confidence above 1, a text in place of the gaps list', 0.6, function () {
  if (!T) return false;
  const high = answered();
  high.answer.gaps[0].confidence = 2;
  const text = answered();
  text.answer = { gaps: 'none' };
  return (!!fault(high) && !!fault(text)) || false;
});
test.run('a loose reply text beside the head is refused: the agent hands a typed answer or none', 0.5, function () {
  if (!T) return false;
  return !!fault({ head: head('not answered'), reply: '' }) || false;
});
