'use strict';
// spirit/run/spirit/api/openaiChat/proxy/script.js
// WHAT IS THIS API'S OWN, RUN IN THE PROXY (goal/G49.47, box point 13): how each of its verbs is asked in the OpenAI shape.
//
//   request(verb, args, settings) -> { path, method, headers, body }   the path under the provider row's url, never a host
//
// THE BODY GOES AS GIVEN, its model the caller's (Andy: "throw out model and cost shit from the provider/api system").
// models (goal/G49.48; Andy: "the openaiChat DOES need a verb to fetch model lists"): the provider's list, asked and
// answered as it sends it.
(function () {
  function request(verb, args) {
    if (verb === 'models') return { path: '/models', method: 'GET', headers: {} };
    return { path: '/chat/completions', method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(args.body) };
  }
  module.exports = { request: request };
}());
