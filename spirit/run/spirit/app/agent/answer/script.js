'use strict';
// spirit/run/spirit/app/agent/answer/script.js
// WHAT THE AGENT APP READS OUT OF AN ANSWER, in one place for its model table, its job runs and its chat pane: one call of a
// branch told apart by its status, and what the chat api's complete and models resolve to, {status, body, finished}. It asks
// nothing itself. The same file on the node and on a page.
(function () {
  // One call of a branch, {status, body}, status 0 when the node did not answer at all (spirit.callOutcome).
  function onNode(branch, call) {
    var S = typeof window !== 'undefined' && window.spirit ? window.spirit : spirit;
    return S.callOutcome(Promise.resolve(branch).then(function (b) { return call(b); }));
  }
  function whyOf(r) { var b = (r && r.body) || {}; return String((b.extra && b.extra.why) || b.error || (r && r.status ? 'refused with ' + r.status : 'the node did not answer')); }
  // A call's answer, or {status: 0} saying so once the wait is over.
  function within(ms, answer) {
    var timer = null;
    var late = new Promise(function (done) { timer = setTimeout(function () { done({ status: 0, body: { error: 'the provider did not answer in time' } }); }, ms); });
    return Promise.race([answer, late]).finally(function () { clearTimeout(timer); });
  }
  // What a provider's list says of a model, from what models resolves to: { size, wait } where wait names what is loaded and
  // the model is said not to be, { size } when the line may go, null when the answer holds no list.
  function loadedIn(r, name) {
    var list = null;
    try { list = r && r.status >= 200 && r.status < 300 ? JSON.parse(r.body).data : null; } catch (e) { list = null; }
    if (!Array.isArray(list)) return null;
    var mine = list.filter(function (m) { return m && m.id === name; })[0];
    var size = mine ? Number(mine.context_length || mine.max_context_length) || 0 : 0;
    if (!mine || mine.loaded !== false) return { size: size };
    var held = list.filter(function (m) { return m && m.loaded === true; }).map(function (m) { return m.id; });
    return { size: size, wait: held.length ? held.join(', ') + (held.length > 1 ? ' are' : ' is') + ' loaded' : 'nothing is loaded' };
  }
  // The provider's own words from a failed answer in the OpenAI shape, or its text as it stands, cut short.
  function saidBy(text) {
    var body = null;
    try { body = JSON.parse(text); } catch (e) { body = null; }
    var said = body && body.error ? body.error.message || body.error : body && (body.detail || body.message);
    return String(typeof said === 'string' ? said : text || '').slice(0, 300);
  }
  // The answer's words from what complete resolves to; refused with why when there are none.
  function wordsOf(r) {
    if (!(r.status >= 200 && r.status < 300)) throw new Error('the provider answered ' + r.status + (saidBy(r.body) ? ': ' + saidBy(r.body) : ''));
    var body = null;
    try { body = JSON.parse(r.body); } catch (e) { throw new Error(r.finished ? 'the provider\'s answer is not JSON' : 'the answer was cut short'); }
    var message = body && body.choices && body.choices[0] && body.choices[0].message;
    if (!message || typeof message.content !== 'string') throw new Error('the provider\'s answer holds no words');
    return message.content;
  }

  // Whether the model stopped its answer at a limit of tokens, finish_reason length in the OpenAI shape.
  function atTokenLimit(r) {
    try { return JSON.parse(r.body).choices[0].finish_reason === 'length'; } catch (e) { return false; }
  }

  // The tokens a provider counted for an answer, { tokensIn, tokensOut } both whole numbers, or {} when it counted none.
  function usageOf(r) {
    try {
      var u = JSON.parse(r.body).usage;
      var inn = u && u.prompt_tokens, out = u && u.completion_tokens;
      return Number.isInteger(inn) && Number.isInteger(out) && inn >= 0 && out >= 0 ? { tokensIn: inn, tokensOut: out } : {};
    } catch (e) { return {}; }
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { onNode: onNode, whyOf: whyOf, within: within, loadedIn: loadedIn, saidBy: saidBy, wordsOf: wordsOf, atTokenLimit: atTokenLimit, usageOf: usageOf };
}());
