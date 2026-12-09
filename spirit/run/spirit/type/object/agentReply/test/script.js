'use strict';
require('../../../../script.js');

// spirit/run/spirit/type/object/agentReply/test/script.js
// The tests of spirit/type/object/agentReply/script.js, and of no other module (spec: ./script.md). goal/G49.58, box v16; Andy,
// 2026-12-08 10:19: "the callback argument must be defined as type, and it includes meta info about with provider and model took
// how long to execute the job?". The name agentReply and the head and reply are cw's proposal in the box, which Andy has not
// changed: the reply is the answer text, the head the meta. This asserts what Andy named, the provider, the model and how long it
// took, in the head beside the reply text, judged by the one argument check (spirit.checkArgs), and nothing he did not.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/agentReply/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
// What the one argument check says of a value of this type: null when it takes it, else the refusal.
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
test.run('a missing reply is refused, and a member the type does not name is refused', 0.4, function () {
  if (!T) return false;
  const missing = fault({ head: Object.assign({}, HEAD) });
  const extra = Object.assign(good(), { zzExtra: 1 });
  const r = fault(extra);
  return (!!missing && missing.code === 'bad-request' && !!r && r.code === 'no-such-argument') || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.4, function () {
  if (!T) return false;
  return [null, ['a'], 'a', 5].every(function (v) { const r = fault(v); return !!r && r.code === 'bad-request'; }) || false;
}, test.limit.quick);
