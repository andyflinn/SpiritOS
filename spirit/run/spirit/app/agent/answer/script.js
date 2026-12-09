'use strict';
(function () {
  function onNode(branch, call) {
    var S = typeof window !== 'undefined' && window.spirit ? window.spirit : spirit;
    return S.callOutcome(Promise.resolve(branch).then(function (b) { return call(b); }));
  }
  function whyOf(r) { var b = (r && r.body) || {}; return String((b.extra && b.extra.why) || b.error || (r && r.status ? 'refused with ' + r.status : 'the node did not answer')); }
  function within(ms, answer) {
    var timer = null;
    var late = new Promise(function (done) { timer = setTimeout(function () { done({ status: 0, body: { error: 'the provider did not answer in time' } }); }, ms); });
    return Promise.race([answer, late]).finally(function () { clearTimeout(timer); });
  }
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
  function saidBy(text) {
    var body = null;
    try { body = JSON.parse(text); } catch (e) { body = null; }
    var said = body && body.error ? body.error.message || body.error : body && (body.detail || body.message);
    return String(typeof said === 'string' ? said : text || '').slice(0, 300);
  }
  function wordsOf(r) {
    if (!(r.status >= 200 && r.status < 300)) throw new Error('the provider answered ' + r.status + (saidBy(r.body) ? ': ' + saidBy(r.body) : ''));
    var body = null;
    try { body = JSON.parse(r.body); } catch (e) { throw new Error(r.finished ? 'the provider\'s answer is not JSON' : 'the answer was cut short'); }
    var message = body && body.choices && body.choices[0] && body.choices[0].message;
    if (!message || typeof message.content !== 'string') throw new Error('the provider\'s answer holds no words');
    return message.content;
  }

  function atTokenLimit(r) {
    try { return JSON.parse(r.body).choices[0].finish_reason === 'length'; } catch (e) { return false; }
  }

  function usageOf(r) {
    try {
      var u = JSON.parse(r.body).usage;
      var inn = u && u.prompt_tokens, out = u && u.completion_tokens;
      return Number.isInteger(inn) && Number.isInteger(out) && inn >= 0 && out >= 0 ? { tokensIn: inn, tokensOut: out } : {};
    } catch (e) { return {}; }
  }

  module.exports = { onNode: onNode, whyOf: whyOf, within: within, loadedIn: loadedIn, saidBy: saidBy, wordsOf: wordsOf, atTokenLimit: atTokenLimit, usageOf: usageOf };
}());
