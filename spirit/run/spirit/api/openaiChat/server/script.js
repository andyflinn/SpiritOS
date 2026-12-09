'use strict';
require('../../../script.js');
const provider = spirit.requireScript('spirit/provider/server/script.js');
const offer = spirit.requireScript('spirit/provider/offer/server/script.js');

const API = 'spirit/api/openaiChat';

function verbs(node) {
  provider.startOnce(node, { job: offer.JOB, shown: offer.shown });
  function relayed(verb) {
    return { handler: function (req, res) { return node.readJsonBody(req).then(function (args) { provider.relay(API, verb, args, res); }); } };
  }
  return { 'complete': relayed('complete'), 'models': relayed('models') };
}

module.exports = { verbs: verbs };
