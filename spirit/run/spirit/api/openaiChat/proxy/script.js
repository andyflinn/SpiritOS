'use strict';
// spirit/run/spirit/api/openaiChat/proxy/script.js
// WHAT IS THIS API'S OWN, RUN IN THE PROXY (goal/G49.47, box point 13): how a chat completion is asked in the OpenAI shape.
//
//   request(body, settings) -> { path, method, headers, body }   the path under the provider row's url, never a host
//
// THE BODY GOES AS GIVEN, its model the caller's (Andy: "throw out model and cost shit from the provider/api system").
function request(body) {
  return { path: '/chat/completions', method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
}

module.exports = { request: request };
