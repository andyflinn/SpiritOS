'use strict';

// spirit/run/spirit/api/openaiChat/client/test/script.js
// The tests of spirit/api/openaiChat/client/script.js, and of no other module (spec: ./script.md). Its own test, owed since goal/G49.47.
// IT KEEPS NOTHING (goal/G49.47: complete answers one call to an outside service, never a row anyone reads again). In node.

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const C = S.requireScript('spirit/api/openaiChat/client/script.js');
test.run('loading the branch puts the client at spirit.api.openaiChat.client', 0.2, function () {
  S.requireScript('spirit/api/openaiChat/script.js');
  return (!!S.api && !!S.api.openaiChat && S.api.openaiChat.client === C && typeof C === 'object') || false;
}, test.limit.quick);
test.run('it keeps no rows: it has no row, rows or watch', 0.2, function () {
  return (!!C && C.row === undefined && C.rows === undefined && C.watch === undefined) || false;
}, test.limit.quick);
