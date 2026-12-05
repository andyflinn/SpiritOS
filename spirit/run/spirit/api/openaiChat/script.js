'use strict';
// spirit/run/spirit/api/openaiChat/script.js
// THE spirit.api.openaiChat BRANCH (goal/G49.47, box v18, point 14): chat completion in the OpenAI shape, the one api of this item.
// Which provider carries it out is a pairing of spirit.provider.offer; the call is made by the proxy
// (spirit/provider/proxy/script.js) with this folder's own code, ./proxy/script.js, and the settings ./proxy/settings.json types, none for this api.
//   complete {offer?, body}   offer names a pairing, none is the default; body is the OpenAI request, its model
//                             in it. The node streams the answer; what a caller gets of the whole is {status, body, finished}.
//   models {offer?}           the models that pairing's provider has (goal/G49.48), answered as complete is
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1).
if (typeof require === 'function') require('../../script.js').requireScript('spirit/api/openaiChat/client/script.js'); else window.spirit.requireScript('spirit/api/openaiChat/client/script.js');
module.exports = {
  verbs: ['complete', 'models'],
};
