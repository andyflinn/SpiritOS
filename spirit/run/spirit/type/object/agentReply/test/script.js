'use strict';
require('../../../../script.js');


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/agentReply/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const fault = function (v) { return LOADER.checkArgs('t', { v: SUBJECT }, { v: v }); };
const HEAD = { job: 'spirit/app/desk/cognitive/job/review.json', model: 'a-model', provider: 'a-provider', mode: 'answered', why: '', startTime: Date.UTC(2026, 11, 8, 10, 0, 0), executionTime: 1234, tokensIn: 5, tokensOut: 7 };
const good = function () { return { head: Object.assign({}, HEAD), reply: 'the answer' }; };

test.run('spirit/type/object/agentReply/script.js exists and loads, with members, defaultValue and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.members === 'object' && !Array.isArray(T.members) && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('a head with the provider, the model and the time it took, and a reply text, pass the argument check, and so does its defaultValue', 0.4, function () {
  if (!T) return false;
  return (fault(good()) === null && fault(T.defaultValue()) === null) || false;
}, test.limit.quick);
test.run('a head lacking the provider, the model or the time it took is refused', 0.5, function () {
  if (!T) return false;
  return ['provider', 'model', 'executionTime'].every(function (k) {
    const v = good();
    delete v.head[k];
    const r = fault(v);
    return !!r && r.code === 'bad-request';
  }) || false;
}, test.limit.quick);
test.run('a reply that is no text is refused, naming the member', 0.4, function () {
  if (!T) return false;
  const v = good();
  v.reply = 5;
  const r = fault(v);
  return (!!r && r.code === 'bad-request' && /v\.reply/.test(r.message)) || false;
}, test.limit.quick);
const holds = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
test.run('a reply with a head and an answer object and no reply text passes, so does a head with a reply text and no answer', 0.4, function () {
  if (!T) return false;
  const answered = { head: Object.assign({}, HEAD), answer: { gaps: [] } };
  return (fault(answered) === null && holds(answered) && fault(good()) === null && holds(good())) || false;
}, test.limit.quick);
test.run('a reply with both the reply text and an answer is refused, and so is one with neither', 0.4, function () {
  if (!T) return false;
  const both = Object.assign(good(), { answer: { gaps: [] } });
  const neither = { head: Object.assign({}, HEAD) };
  return (!holds(both) && !holds(neither)) || false;
}, test.limit.quick);
test.run('an answer that is no object is refused: a string, a number, a list', 0.4, function () {
  if (!T) return false;
  return fault({ head: Object.assign({}, HEAD), answer: { gaps: [] } }) === null && ['text', 5, [1]].every(function (a) { const r = fault({ head: Object.assign({}, HEAD), answer: a }); return !!r && r.code === 'bad-request'; }) || false;
}, test.limit.quick);
test.run('a member the type does not name is refused', 0.4, function () {
  if (!T) return false;
  const r = fault(Object.assign(good(), { zzExtra: 1 }));
  return (!!r && r.code === 'no-such-argument') || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.4, function () {
  if (!T) return false;
  return [null, ['a'], 'a', 5].every(function (v) { const r = fault(v); return !!r && r.code === 'bad-request'; }) || false;
}, test.limit.quick);
