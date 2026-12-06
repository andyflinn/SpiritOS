'use strict';

// spirit/run/spirit/app/agent/answer/test/script.js
// The tests of spirit/app/agent/answer/script.js, and of no other module (spec: ./script.md; goal/G49.49): what the agent app
// reads out of an answer, for its model table, its job runs and its chat pane. One assertion per function it hands out.

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
let A = null;
const said = function (fn) { try { fn(); return ''; } catch (e) { return String(e.message); } };
const list = function (data) { return { status: 200, body: JSON.stringify({ data: data }) }; };
const chat = function (content) { return { status: 200, body: JSON.stringify({ choices: [{ message: { content: content } }] }), finished: true }; };

test.run('it hands out onNode, whyOf, within, loadedIn, saidBy, wordsOf, atTokenLimit and usageOf', 0.2, function () {
  A = S.requireScript('spirit/app/agent/answer/script.js');
  return (!!A && Object.keys(A).sort().join(',') === 'atTokenLimit,loadedIn,onNode,saidBy,usageOf,whyOf,within,wordsOf' && Object.keys(A).every(function (k) { return typeof A[k] === 'function'; })) || false;
}, test.limit.quick);
test.run('onNode answers status 200 with what the call answered, and the status a refused call came with', 0.4, async function () {
  if (!A) return false;
  const good = await A.onNode(Promise.resolve({ v: 7 }), function (b) { return Promise.resolve(b.v); });
  const bad = await A.onNode(Promise.resolve({}), function () { const e = new Error('no'); e.status = 404; e.body = { code: 'gone' }; return Promise.reject(e); });
  return (good.status === 200 && good.body === 7 && bad.status === 404 && bad.body.code === 'gone') || false;
}, test.limit.quick);
test.run('whyOf says the refusal\'s why, else its error, else the status, else that the node did not answer', 0.4, function () {
  if (!A) return false;
  return (A.whyOf({ status: 400, body: { extra: { why: 'because' }, error: 'e' } }) === 'because' && A.whyOf({ status: 404, body: { error: 'gone' } }) === 'gone' &&
    A.whyOf({ status: 500, body: null }) === 'refused with 500' && A.whyOf({ status: 0, body: null }) === 'the node did not answer') || false;
}, test.limit.quick);
test.run('within answers the call\'s answer in time, and status 0 saying so once the wait is over', 0.4, async function () {
  if (!A) return false;
  const quick = await A.within(500, Promise.resolve({ status: 200 }));
  const late = await A.within(20, new Promise(function (r) { setTimeout(function () { r({ status: 200 }); }, 300); }));
  return (quick.status === 200 && late.status === 0 && /in time/.test(late.body.error)) || false;
}, test.limit.quick);
test.run('loadedIn names what is loaded for a model said not to be, answers its size for one that may go, null with no list', 0.4, function () {
  if (!A) return false;
  const held = A.loadedIn(list([{ id: 'a', loaded: false }, { id: 'b', loaded: true }]), 'a');
  const none = A.loadedIn(list([{ id: 'a', loaded: false }]), 'a');
  const go = A.loadedIn(list([{ id: 'a', context_length: 900 }]), 'a');
  return (held.wait === 'b is loaded' && none.wait === 'nothing is loaded' && go.size === 900 && !go.wait &&
    A.loadedIn({ status: 500, body: '' }, 'a') === null && A.loadedIn({ status: 200, body: 'no json' }, 'a') === null) || false;
}, test.limit.quick);
test.run('saidBy gives the provider\'s own words, else the text as it stands, cut short', 0.4, function () {
  if (!A) return false;
  return (A.saidBy('{"error":{"message":"boom"}}') === 'boom' && A.saidBy('{"error":"flat"}') === 'flat' && A.saidBy('{"detail":"d"}') === 'd' && A.saidBy('x'.repeat(900)) === 'x'.repeat(300)) || false;
}, test.limit.quick);
test.run('wordsOf gives the answer\'s words, and refuses with why when there are none', 0.4, function () {
  if (!A) return false;
  return (A.wordsOf(chat('hello')) === 'hello' && /500: boom/.test(said(function () { A.wordsOf({ status: 500, body: '{"error":"boom"}' }); })) &&
    /cut short/.test(said(function () { A.wordsOf({ status: 200, body: '{"cho', finished: false }); })) &&
    /holds no words/.test(said(function () { A.wordsOf({ status: 200, body: '{}', finished: true }); }))) || false;
}, test.limit.quick);
test.run('atTokenLimit says whether the model stopped its answer at a limit of tokens', 0.4, function () {
  if (!A) return false;
  const at = function (reason) { return { status: 200, body: JSON.stringify({ choices: [{ finish_reason: reason }] }) }; };
  return (A.atTokenLimit(at('length')) === true && A.atTokenLimit(at('stop')) === false && A.atTokenLimit({ status: 200, body: 'no json' }) === false) || false;
}, test.limit.quick);
test.run('usageOf answers the tokens a provider counted, both whole numbers, and none when it counted none or counted oddly', 0.4, function () {
  if (!A) return false;
  const body = function (u) { return { status: 200, body: JSON.stringify({ usage: u }), finished: true }; };
  const two = A.usageOf(body({ prompt_tokens: 7, completion_tokens: 3 }));
  const none = [A.usageOf(body(undefined)), A.usageOf(body({ prompt_tokens: 7 })), A.usageOf(body({ prompt_tokens: -1, completion_tokens: 3 })), A.usageOf(body({ prompt_tokens: 1.5, completion_tokens: 3 })), A.usageOf({ status: 200, body: 'not json', finished: true })];
  return (two.tokensIn === 7 && two.tokensOut === 3 && none.every(function (n) { return Object.keys(n).length === 0; })) || false;
}, test.limit.quick);
