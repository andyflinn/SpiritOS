'use strict';

// spirit/run/spirit/api/openaiChat/proxy/test/script.js
// The tests of spirit/api/openaiChat/proxy/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// WHAT IS THE CHAT API'S OWN, RUN IN THE PROXY (goal/G49.47, point 13; its models verb, goal/G49.48).

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const API = S.requireScript('spirit/api/openaiChat/proxy/script.js');
const BODY = { model: 'zmodel', messages: [{ role: 'user', content: 'a "quoted" line' }], temperature: 0.5 };
test.run('complete posts to /chat/completions as JSON', 0.2, function () {
  const r = API.request('complete', { body: BODY }, {});
  return (r.path === '/chat/completions' && r.method === 'POST' && r.headers['content-type'] === 'application/json') || false;
}, test.limit.quick);
test.run('the body goes as given, nothing added and nothing taken', 0.2, function () {
  return JSON.stringify(JSON.parse(API.request('complete', { body: BODY }, { model: 'other' }).body)) === JSON.stringify(BODY) || false;
}, test.limit.quick);
test.run('models gets /models with no body', 0.2, function () {
  const r = API.request('models', {}, {});
  return (r.path === '/models' && r.method === 'GET' && r.body === undefined) || false;
}, test.limit.quick);
test.run('neither names a host nor puts in a key', 0.2, function () {
  return ['complete', 'models'].every(function (v) { const r = API.request(v, { body: BODY }, { key: 'zk' }); return r.path.charAt(0) === '/' && r.path.indexOf('//') === -1 && !('authorization' in r.headers); }) || false;
}, test.limit.quick);
