'use strict';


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
