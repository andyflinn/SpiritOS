'use strict';


const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const C = S.requireScript('spirit/api/openaichat/client/script.js');
test.run('loading the branch puts the client at spirit.api.openaichat.client', 0.2, function () {
  S.requireScript('spirit/api/openaichat/script.js');
  return (!!S.api && !!S.api.openaichat && S.api.openaichat.client === C && typeof C === 'object') || false;
}, test.limit.quick);
