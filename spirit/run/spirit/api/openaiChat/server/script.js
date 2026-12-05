'use strict';
// spirit/run/spirit/api/openaiChat/server/script.js
// THE spirit.api.openaiChat BRANCH'S NODE WORK (goal/G49.47, box v18): the node lists it, checks the call and hands it to the proxy,
// whose answer it writes as it comes. Nothing of the api runs here (point 13).
//
//   verbs(node) -> { complete: { handler }, models: { handler } }
//
// THE OWNER'S ALONE in this item: the peer door grants nothing under spirit.api (spirit/peer/door/script.js).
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
