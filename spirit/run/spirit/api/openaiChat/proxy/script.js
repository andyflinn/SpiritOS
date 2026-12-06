'use strict';
// spirit/run/spirit/api/openaiChat/proxy/script.js
// WHAT IS THIS API'S OWN, RUN IN THE PROXY (goal/G49.47, box point 13): how each of its verbs is asked in the OpenAI shape.
//
//   request(verb, args, settings) -> { path, method, headers, body }   the path under the provider row's url, never a host
//
// THE BODY GOES AS GIVEN, its model the caller's (Andy: "throw out model and cost shit from the provider/api system").
// models (goal/G49.48; Andy: "the openaiChat DOES need a verb to fetch model lists"): the provider's list, asked and
// answered as it sends it.
// THINKING (goal/G49.54, box v9, point 6): a row with no plugin takes the default list, effort.json beside this file (off, on). Off
// sends nothing of it; on sends the OpenAI shape's reasoning_effort at its middle, medium; a name the list does not hold is refused,
// naming it, and nothing goes out. The budget is dropped: this shape has none. The thinking field is never sent on as it is.
require('../../../script.js');
const fs = require('fs');
const path = require('path');
(function () {
  const EFFORTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'effort.json'), 'utf8'));
  function request(verb, args) {
    if (verb === 'models') return { path: '/models', method: 'GET', headers: {} };
    const body = Object.assign({}, args.body);
    const asked = body.thinking;
    delete body.thinking;
    const effort = asked && asked.effort !== undefined ? String(asked.effort) : '';
    if (effort !== '' && EFFORTS.indexOf(effort) === -1) return { refused: { code: 'bad-effort', why: 'the effort ' + effort + ' is not one of ' + EFFORTS.join(', ') } };
    if (effort === 'on') body.reasoning_effort = 'medium';
    return { path: '/chat/completions', method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), thinking: true };
  }
  module.exports = { api: 'spirit/api/openaiChat', request: request };
}());
