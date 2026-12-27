'use strict';
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/callback/script.js';
const fault = function (v) { return spirit.checkArgs('t', { v: SUBJECT }, { v: v }); };
const HEAD = { job: 'spirit/app/desk/cognitive/job/review.json', model: 'a-model', provider: 'a-provider', mode: 'answered', startTime: Date.UTC(2026, 11, 25, 10, 0, 0), executionTime: 1234 };
const DERIVED = ['spirit/app/desk/type/object/plainTextCallback/script.js', 'spirit/type/object/gapsCallback/script.js'];
let T = null;

test.run('spirit/type/object/callback/script.js loads, with members, defaultValue, ruleDescription and isValid', 0.2, function () {
  try { T = spirit.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function' && typeof T.isValid === 'function') || false;
});
test.run('its members are the run\'s head, a runHead, and an open answer, optional, nothing else', 0.4, function () {
  if (!T) return false;
  return JSON.stringify(T.members) === JSON.stringify({ head: 'spirit/type/object/runHead/script.js', answer: 'spirit/type/object/payload/script.js?' }) || false;
});
test.run('a head with an answer of any shape passes, so does a head alone and its defaultValue', 0.4, function () {
  if (!T) return false;
  return (fault({ head: Object.assign({}, HEAD), answer: { text: 'x' } }) === null && fault({ head: Object.assign({}, HEAD), answer: { gaps: [] } }) === null && fault({ head: Object.assign({}, HEAD, { mode: 'not answered', why: 'busy' }) }) === null && fault(T.defaultValue()) === null) || false;
});
test.run('a callback with no head, or a member beside head and answer, is refused', 0.6, function () {
  if (!T) return false;
  return (!!fault({ answer: { text: 'x' } }) && !!fault({ head: Object.assign({}, HEAD), reply: 'x' })) || false;
});
test.run('plainTextCallback and gapsCallback derive from it: the same members, the same head, the answer a type script of their own', 0.6, function () {
  if (!T) return false;
  return DERIVED.every(function (p) {
    const m = spirit.requireScript(p).members;
    return JSON.stringify(Object.keys(m).sort()) === JSON.stringify(Object.keys(T.members).sort()) && m.head === T.members.head && /^spirit\/(?:[A-Za-z0-9]+\/)*type\/(?:[A-Za-z0-9]+\/)*script\.js\?$/.test(m.answer) && m.answer !== T.members.answer;
  }) || false;
});
