'use strict';
// spirit/run/spirit/provider/plugin/anthropic/script.js
// THE ANTHROPIC PLUGIN (goal/G49.54, box v9; Andy: "i want an adapter that can take full advantage of frontier models"), run in the
// proxy for a provider row whose plugin is anthropic. It speaks Anthropic's native format and answers in the OpenAI shape, so the
// agent sees an openaiChat provider and learns nothing of Anthropic.
//
//   request(verb, args, secrets) -> { path, method, headers, body } | { refused: { code, why } }   the call as Anthropic takes it
//   answer(verb, status, text)   -> { status, body, thinking }                                      its answer, as openaiChat gives it
//   efforts                                                                                         the effort names of this provider, off first
//
// THE PLUGIN DOES ALL THE TRANSLATING (box, point 6): effort and budget become what Anthropic takes, by the model's age; the key
// goes in x-api-key and never into an answer. Effort wins and the budget is only a ceiling on it (point 5); budget with effort off is
// off. With thinking on Anthropic refuses a changed temperature, so none is sent, and it wants max_tokens above the budget, so it is
// raised past it (point 8). A failure is a refusal with its reason, never an empty text (point 9).
require('../../../script.js');
const fs = require('fs');
const path = require('path');
(function () {
  const EFFORTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'effort.json'), 'utf8'));
  // The name Anthropic knows each of ours by: extraHigh is its xhigh.
  const THEIRS = { low: 'low', medium: 'medium', high: 'high', extraHigh: 'xhigh', max: 'max' };
  // What an older model is given as its budget when only an effort was named, per name.
  const BUDGET_OF = { low: 1024, medium: 4096, high: 10000, extraHigh: 16000, max: 32000 };
  const LEAST_BUDGET = 1024;
  const HEADROOM = 1024;
  const DEFAULT_MAX_TOKENS = 4096;
  const VERSION = '2023-06-01';

  // A model older than 4.6 takes a token budget; from 4.6 on it takes adaptive thinking and an effort, and refuses a budget.
  function takesBudget(model) {
    const m = String(model || '');
    let major = null;
    let minor = 0;
    let at = /claude-(\d+)(?:-(\d{1,2})(?!\d))?-(?:opus|sonnet|haiku)/.exec(m);
    if (!at) at = /claude-(?:opus|sonnet|haiku)-(\d+)(?:-(\d{1,2})(?!\d))?/.exec(m);
    if (at) { major = Number(at[1]); minor = at[2] === undefined ? 0 : Number(at[2]); }
    if (major === null) return false;
    return major < 4 || (major === 4 && minor < 6);
  }

  function refused(code, why) { return { refused: { code: code, why: why } }; }

  function textOf(content) {
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) return content.map(function (p) { return p && typeof p.text === 'string' ? p.text : ''; }).join('');
    return '';
  }

  function request(verb, args, secrets) {
    const key = secrets && typeof secrets.key === 'string' ? secrets.key : '';
    if (!key) return refused('no-key', 'the provider row holds no key');
    const headers = { 'x-api-key': key, 'anthropic-version': VERSION };
    if (verb === 'models') return { path: '/models', method: 'GET', headers: headers };
    const given = (args && args.body) || {};
    const asked = given.thinking || {};
    const effort = asked.effort === undefined ? '' : String(asked.effort);
    if (effort !== '' && EFFORTS.indexOf(effort) === -1) return refused('bad-effort', 'the effort ' + effort + ' is not one of ' + EFFORTS.join(', '));
    const system = [];
    const messages = [];
    (given.messages || []).forEach(function (m) {
      if (m.role === 'system') system.push(textOf(m.content)); else messages.push({ role: m.role, content: m.content });
    });
    const body = { model: given.model, max_tokens: typeof given.max_tokens === 'number' ? given.max_tokens : DEFAULT_MAX_TOKENS, messages: messages };
    if (system.length) body.system = system.join('\n\n');
    // THINKING: effort off, or a budget with no effort named at all, is the only budget route; effort off is off.
    const off = effort === 'off';
    const budget = typeof asked.budget === 'number' ? asked.budget : 0;
    const named = effort !== '' && effort !== 'off';
    let on = false;
    if (!off && takesBudget(given.model)) {
      const b = named ? Math.max(LEAST_BUDGET, budget || BUDGET_OF[effort]) : (budget > 0 ? Math.max(LEAST_BUDGET, budget) : 0);
      if (b > 0) {
        on = true;
        body.thinking = { type: 'enabled', budget_tokens: b };
        if (!(body.max_tokens > b)) body.max_tokens = b + HEADROOM;
      }
    } else if (!off && (named || budget > 0)) {
      on = true;
      body.thinking = { type: 'adaptive' };
      if (named) body.output_config = { effort: THEIRS[effort] };
    }
    if (!on && typeof given.temperature === 'number') body.temperature = given.temperature;
    headers['content-type'] = 'application/json';
    return { path: '/messages', method: 'POST', headers: headers, body: JSON.stringify(body), thinking: true };
  }

  function parsed(text) { try { return JSON.parse(text); } catch (e) { return null; } }
  function failure(status, message) { return { status: status, body: JSON.stringify({ error: { message: message, type: 'provider_error' } }), thinking: '' }; }

  function answer(verb, status, text) {
    if (verb === 'models') return { status: status, body: text, thinking: '' };
    const o = parsed(text);
    if (status === 401 || status === 403) return failure(status, 'the provider refused the key');
    if (status < 200 || status >= 300) {
      const said = o && o.error && typeof o.error.message === 'string' ? o.error.message : 'the provider answered ' + status;
      return failure(status, said);
    }
    const blocks = o && Array.isArray(o.content) ? o.content : [];
    const said = blocks.filter(function (b) { return b && b.type === 'text'; }).map(function (b) { return b.text; }).join('');
    const thought = blocks.filter(function (b) { return b && b.type === 'thinking'; }).map(function (b) { return b.thinking; }).join('');
    if (!said) return failure(502, 'the provider answered with nothing in it');
    const used = (o && o.usage) || {};
    const reply = {
      id: o.id, object: 'chat.completion', model: o.model,
      choices: [{ index: 0, message: { role: 'assistant', content: said }, finish_reason: o.stop_reason === 'max_tokens' ? 'length' : 'stop' }],
      usage: { prompt_tokens: used.input_tokens || 0, completion_tokens: used.output_tokens || 0, total_tokens: (used.input_tokens || 0) + (used.output_tokens || 0) },
    };
    return { status: 200, body: JSON.stringify(reply), thinking: thought };
  }

  module.exports = { name: 'anthropic', request: request, answer: answer, efforts: EFFORTS, takesBudget: takesBudget };
}());
