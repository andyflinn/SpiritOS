'use strict';
// spirit/run/spirit/api/openaiChat/proxy/script.js
// WHAT IS THIS API'S OWN, RUN IN THE PROXY (goal/G49.47, box v18, point 13): how a chat completion is asked in the OpenAI shape and
// where its answer says what it used.
//
//   request(body, settings) -> { path, method, headers, body }   the path under the provider row's url, never a host
//   cost(answer, settings)  -> what the answer cost, by the pairing's prices per million tokens; 0 when it says no usage
//
// A STREAMED ANSWER SAYS ITS USE ONLY WHEN ASKED (stream_options.include_usage), so a streamed request asks.
function request(body, settings) {
  const sent = Object.assign({}, body, { model: settings.model });
  if (sent.stream === true) sent.stream_options = Object.assign({}, sent.stream_options, { include_usage: true });
  return { path: '/chat/completions', method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(sent) };
}
function parsed(text) { try { return JSON.parse(text); } catch (e) { return null; } }
// The usage an answer says: the whole json's, or the last a stream's data lines carry.
function usageOf(answer) {
  const whole = parsed(answer);
  if (whole) return whole.usage || null;
  return String(answer).split('\n').reduce(function (last, line) {
    const m = /^data:\s*(\{.*\})\s*$/.exec(line);
    const part = m ? parsed(m[1]) : null;
    return part && part.usage ? part.usage : last;
  }, null);
}
function cost(answer, settings) {
  const u = usageOf(answer);
  if (!u) return 0;
  return ((Number(u.prompt_tokens) || 0) * (Number(settings.priceIn) || 0) + (Number(u.completion_tokens) || 0) * (Number(settings.priceOut) || 0)) / 1e6;
}

module.exports = { request: request, cost: cost };
