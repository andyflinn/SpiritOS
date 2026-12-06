'use strict';

// spirit/run/spirit/provider/plugin/anthropic/test/script.js
// The tests of the Anthropic plugin, spirit/provider/plugin/anthropic/script.js, and of no other module (spec: ./script.md;
// goal/G49.54, box v9). A provider row whose plugin is anthropic is paired with spirit.api.openaiChat; complete and models go
// through the node to a stand-in of this test's own on this machine, which speaks Anthropic's native format and refuses what
// Anthropic refuses. What the stand-in was sent is what is judged.

const LOADER = require('../../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const API = 'spirit/api/openaiChat';
const KEY = 'sk-ant-red-0123456789abcdef';
const WRONG = 'sk-ant-spoiled-000000000000';
const NEWER = 'claude-opus-5-5';
const OLDER = 'claude-sonnet-4-5';
const THINK = 'thinkingtextofthemodel';
const ANSWER = 'anthword';
const W = { node: null, server: null, port: 0, asked: [], provider: '', offer: '' };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) { /* gone */ } });
test.after(function () { try { if (W.server) W.server.close(); } catch (e) { /* gone */ } });

const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
async function call(name, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null, text: '' };
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, body: parsed(text), text: text };
  } catch (e) { return { status: 0, body: null, text: '' }; }
}
const ok = function (r) { return r.status === 200 && !!r.body && r.body.ok !== false; };
const idOf = function (r) { return ok(r) && typeof r.body.id === 'string' ? r.body.id : ''; };

// Anthropic's native stand-in. It refuses what Anthropic refuses: a wrong key, a temperature changed with thinking on, a max_tokens
// not above the budget, a budget on a newer model.
function standIn(q, s) {
  let raw = '';
  q.setEncoding('utf8');
  q.on('data', function (d) { raw += d; });
  q.on('end', function () {
    const b = parsed(raw) || {};
    W.asked.push({ method: q.method, url: q.url, headers: q.headers, body: b });
    const json = function (code, o) { s.writeHead(code, { 'content-type': 'application/json' }); s.end(JSON.stringify(o)); };
    if (q.headers['x-api-key'] !== KEY) { json(401, { type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }); return; }
    if (/\/models$/.test(q.url)) { json(200, { data: [{ type: 'model', id: NEWER, display_name: 'Newer' }, { type: 'model', id: OLDER, display_name: 'Older' }], has_more: false }); return; }
    if (!/\/messages$/.test(q.url)) { json(404, { type: 'error', error: { type: 'not_found_error', message: 'no ' + q.url } }); return; }
    const on = !!b.thinking && b.thinking.type !== 'disabled';
    const bad = function (m) { json(400, { type: 'error', error: { type: 'invalid_request_error', message: m } }); };
    if (typeof b.max_tokens !== 'number') { bad('max_tokens: Field required'); return; }
    if (on && b.temperature !== undefined && b.temperature !== 1) { bad('temperature may only be set to 1 when thinking is enabled'); return; }
    if (b.thinking && b.thinking.type === 'enabled' && !(b.max_tokens > b.thinking.budget_tokens)) { bad('max_tokens must be greater than thinking.budget_tokens'); return; }
    if (b.model === NEWER && b.thinking && b.thinking.type === 'enabled') { bad('"thinking.type.enabled" is not supported for this model'); return; }
    if (b.model === 'empty-model') { json(200, { id: 'm', type: 'message', role: 'assistant', model: b.model, content: [], stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 0 } }); return; }
    const blocks = (on || (b.output_config && b.output_config.effort)) ? [{ type: 'thinking', thinking: THINK, signature: 'sig' }] : [];
    blocks.push({ type: 'text', text: ANSWER });
    json(200, { id: 'm', type: 'message', role: 'assistant', model: b.model, content: blocks, stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 } });
  });
}

// complete or models from a process of the scratch tree, as any caller makes it: {out, text}.
function ask(args, verb) {
  const code = "const a = JSON.parse(require('fs').readFileSync(0, 'utf8')); require('./spirit/script.js');" +
    "Promise.resolve(spirit.requireScript('spirit/api/openaiChat/script.js')).then(function (f) { return spirit.callOutcome(f['" + (verb || 'complete') + "'](a)); })" +
    ".then(function (o) { process.stdout.write(JSON.stringify(o), function () { process.exit(0); }); }, function () { process.exit(1); });";
  return new Promise(function (done) {
    if (!W.node || !W.node.up) { done({ out: null, text: '' }); return; }
    const c = require('child_process').spawn(process.execPath, ['-e', code], { cwd: W.node.run, stdio: ['pipe', 'pipe', 'ignore'] });
    let text = '';
    const timer = setTimeout(function () { c.kill(); }, 8000);
    c.stdout.setEncoding('utf8');
    c.stdout.on('data', function (d) { text += d; });
    c.on('close', function () { clearTimeout(timer); done({ out: parsed(text), text: text }); });
    c.stdin.on('error', function () { /* it ended early */ });
    c.stdin.end(JSON.stringify(args));
  });
}
// A chat with the Anthropic row: what was sent to the stand-in, and what the caller got.
async function chat(model, thinking, more) {
  W.asked = [];
  const body = Object.assign({ model: model, messages: [{ role: 'user', content: 'answer with the word ready' }] }, more || {});
  if (thinking) body.thinking = thinking;
  const r = await ask({ offer: W.offer, body: body });
  return { sent: W.asked[W.asked.length - 1] || null, count: W.asked.length, got: r.out && r.out.status === 200 ? r.out.body : null, r: r };
}
const refused = function (c) { return !c.got || c.got.status >= 400; };
// A request that is Anthropic's own: to its messages path, with the key in x-api-key.
const native = function (c) { return !!c.sent && /\/messages$/.test(c.sent.url) && c.sent.headers['x-api-key'] === KEY; };
const answered = function (c) { const o = c.got ? parsed(c.got.body) : null; return !!c.got && c.got.status === 200 && !!o && Array.isArray(o.choices) && o.choices[0].message.content === ANSWER; };

test.run('the plugin\'s script is a file of the tree, and it loads with something to say', 0.2, function () {
  const file = require('path').join(__dirname, '..', 'script.js');
  if (!require('fs').existsSync(file)) return false;
  const m = LOADER.requireScript('spirit/provider/plugin/anthropic/script.js');
  return (!!m && typeof m === 'object' && Object.keys(m).length > 0) || false;
}, test.limit.quick);

test.run('a scratch node comes up, and a stand-in Anthropic with a row of plugin anthropic and a pairing', 0.2, async function () {
  W.node = await scratchNode();
  W.server = require('http').createServer(standIn);
  await new Promise(function (r) { W.server.listen(0, '127.0.0.1', r); });
  W.port = W.server.address().port;
  W.provider = idOf(await call('spirit.provider.add', { icon: '🅰', label: 'anthropic', url: 'http://127.0.0.1:' + W.port + '/v1', plugin: 'anthropic', secrets: { key: KEY } }));
  W.offer = idOf(await call('spirit.provider.offer.add', { api: API, provider: W.provider, icon: '💬', label: 'anthropic chat', default: true }));
  return (!!W.node && W.node.up === true && W.provider !== '' && W.offer !== '') || false;
}, test.limit.slow, { why: 'a node is started' });

// ── the list of effort names the chat pane's slider is made of: a data file the page loads by path (box v9, point 3) ──
test.run('effort.json beside the plugin lists the names off, low, medium, high, extraHigh and max, in that order', 0.2, function () {
  const file = require('path').join(__dirname, '..', 'effort.json');
  const names = require('fs').existsSync(file) ? parsed(require('fs').readFileSync(file, 'utf8')) : null;
  return (Array.isArray(names) && names.join(',') === 'off,low,medium,high,extraHigh,max') || false;
}, test.limit.quick);

// ── models: the list agent's Fill reads ──
test.run('models asks the provider\'s model list with the key in x-api-key and an anthropic-version, and no Bearer', 0.2, async function () {
  W.asked = [];
  const r = await ask({ offer: W.offer }, 'models');
  const a = W.asked[0];
  const b = r.out && r.out.status === 200 ? r.out.body : null;
  return (W.asked.length === 1 && !!a && a.method === 'GET' && /\/models$/.test(a.url) && a.headers['x-api-key'] === KEY &&
    typeof a.headers['anthropic-version'] === 'string' && a.headers['anthropic-version'] !== '' && !a.headers.authorization &&
    !!b && b.status === 200 && b.body.indexOf(NEWER) !== -1) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });

// ── the native format ──
test.run('complete sends Anthropic\'s native message to its messages path, the key in x-api-key, the model and a max_tokens above 0', 0.2, async function () {
  const c = await chat(NEWER, null);
  const a = c.sent;
  return (c.count === 1 && !!a && a.method === 'POST' && /\/messages$/.test(a.url) && a.headers['x-api-key'] === KEY && !a.headers.authorization &&
    typeof a.headers['anthropic-version'] === 'string' && a.body.model === NEWER && typeof a.body.max_tokens === 'number' && a.body.max_tokens > 0 &&
    Array.isArray(a.body.messages) && a.body.messages.length === 1 && a.body.messages[0].role === 'user') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('a system message of the caller goes to Anthropic\'s top-level system, not into its messages', 0.2, async function () {
  const c = await chat(NEWER, null, { messages: [{ role: 'system', content: 'be brief' }, { role: 'user', content: 'hello' }] });
  const a = c.sent;
  return (!!a && JSON.stringify(a.body.system || '').indexOf('be brief') !== -1 && a.body.messages.every(function (m) { return m.role !== 'system'; }) && a.body.messages.length === 1) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('the caller\'s max_tokens goes as given when thinking is off', 0.2, async function () {
  const c = await chat(NEWER, null, { max_tokens: 77 });
  return (native(c) && c.sent.body.max_tokens === 77 && answered(c)) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('the answer comes back in the OpenAI shape, the model\'s text in choices[0].message.content', 0.2, async function () {
  const c = await chat(NEWER, null);
  const o = c.got ? parsed(c.got.body) : null;
  return (!!c.got && c.got.status === 200 && c.got.finished === true && !!o && Array.isArray(o.choices) && o.choices[0].message.content === ANSWER) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('the key is nowhere in what the caller gets', 0.2, async function () {
  const c = await chat(NEWER, null);
  return (answered(c) && c.r.text.indexOf(KEY) === -1) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });

// ── thinking off ──
test.run('effort off: no thinking and no effort are sent, and the thinking text comes back empty', 0.2, async function () {
  const c = await chat(NEWER, { effort: 'off' });
  return (!!c.sent && !('thinking' in c.sent.body) && !(c.sent.body.output_config && c.sent.body.output_config.effort) && !!c.got && c.got.thinking === '') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('a chat with no thinking field comes back with the thinking text empty', 0.2, async function () {
  const c = await chat(NEWER, null);
  return (!!c.got && c.got.thinking === '') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('effort off with a budget is off: nothing of thinking is sent', 0.2, async function () {
  const c = await chat(OLDER, { effort: 'off', budget: 2000 });
  return (!!c.sent && !('thinking' in c.sent.body) && !!c.got && c.got.thinking === '') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });

// ── a newer model takes the effort, adaptive ──
test.run('a newer model with effort high is sent adaptive thinking and the effort high, and the thinking text comes back', 0.2, async function () {
  const c = await chat(NEWER, { effort: 'high' });
  const a = c.sent;
  return (!!a && !!a.body.thinking && a.body.thinking.type === 'adaptive' && !!a.body.output_config && a.body.output_config.effort === 'high' && !!c.got && c.got.status === 200 && c.got.thinking === THINK) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('the answer\'s own text is still the answer when its thinking is read out', 0.2, async function () {
  const c = await chat(NEWER, { effort: 'high' });
  const o = c.got ? parsed(c.got.body) : null;
  return (!!o && o.choices[0].message.content === ANSWER && c.got.body.indexOf(THINK) === -1) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('the name extraHigh is sent as Anthropic\'s xhigh, and low, medium and max as they are', 0.2, async function () {
  const sent = {};
  for (const n of ['low', 'medium', 'extraHigh', 'max']) { const c = await chat(NEWER, { effort: n }); sent[n] = c.sent && c.sent.body.output_config ? c.sent.body.output_config.effort : null; }
  return (sent.low === 'low' && sent.medium === 'medium' && sent.extraHigh === 'xhigh' && sent.max === 'max') || false;
}, test.limit.slow, { why: 'four processes are started and each call goes out and back' });
test.run('a newer model is never sent a budget: effort with a budget gets the effort alone, and the answer comes', 0.2, async function () {
  const c = await chat(NEWER, { effort: 'high', budget: 3000 });
  const a = c.sent;
  return (!!a && !!a.body.thinking && a.body.thinking.type === 'adaptive' && !('budget_tokens' in a.body.thinking) && a.body.output_config.effort === 'high' && !!c.got && c.got.status === 200) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('thinking on, a temperature the caller gave is not sent changed, and the caller is not refused', 0.2, async function () {
  const c = await chat(NEWER, { effort: 'high' }, { temperature: 0.2 });
  const t = c.sent ? c.sent.body.temperature : null;
  return (!!c.sent && (t === undefined || t === 1) && !!c.got && c.got.status === 200) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });

// ── an older model takes the budget ──
test.run('an older model with a budget is sent enabled thinking with that budget, a max_tokens above it, and the thinking text comes back', 0.2, async function () {
  const c = await chat(OLDER, { budget: 2000 }, { max_tokens: 100 });
  const a = c.sent;
  return (!!a && !!a.body.thinking && a.body.thinking.type === 'enabled' && a.body.thinking.budget_tokens === 2000 && a.body.max_tokens > 2000 &&
    !!c.got && c.got.status === 200 && c.got.thinking === THINK) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('an older model with a temperature of the caller\'s and a budget is not refused, the temperature not sent changed', 0.2, async function () {
  const c = await chat(OLDER, { budget: 2000 }, { temperature: 0.2 });
  const t = c.sent ? c.sent.body.temperature : null;
  return (!!c.sent && (t === undefined || t === 1) && !!c.got && c.got.status === 200) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });

// ── what is refused ──
test.run('an effort name Anthropic\'s list does not hold is refused, and nothing goes to Anthropic', 0.2, async function () {
  const c = await chat(NEWER, { effort: 'on' });
  return (c.count === 0 && refused(c) && JSON.stringify(c.r.out || '').toLowerCase().indexOf('effort') !== -1) || false;
}, test.limit.slow, { why: 'a process is started and the call is refused' });
test.run('a wrong key is a refusal that names the key, not an empty answer, and no key with it', 0.2, async function () {
  await call('spirit.provider.set', { id: W.provider, secrets: { key: WRONG } });
  const c = await chat(NEWER, null);
  const said = JSON.stringify(c.r.out || '').toLowerCase();
  return (c.count === 1 && !!c.sent && /\/messages$/.test(c.sent.url) && c.sent.headers['x-api-key'] === WRONG && refused(c) && said.indexOf('key') !== -1 && c.r.text.indexOf(WRONG) === -1 && c.r.text.indexOf(KEY) === -1) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('a row with no key is a refusal that names the key, and nothing goes to Anthropic', 0.2, async function () {
  await call('spirit.provider.set', { id: W.provider, secrets: { key: '' } });
  const c = await chat(NEWER, null);
  const said = JSON.stringify(c.r.out || '').toLowerCase();
  return (c.count === 0 && refused(c) && said.indexOf('key') !== -1) || false;
}, test.limit.slow, { why: 'a process is started and the call is refused' });
test.run('an answer with nothing in it is a refusal with its reason, never an empty text', 0.2, async function () {
  await call('spirit.provider.set', { id: W.provider, secrets: { key: KEY } });
  const c = await chat('empty-model', null);
  return (c.count === 1 && native(c) && refused(c) && JSON.stringify(c.r.out || '').toLowerCase().indexOf('key') === -1) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('a provider that cannot be reached is a refusal, not an empty text', 0.2, async function () {
  const dead = idOf(await call('spirit.provider.add', { icon: '🅰', label: 'dead', url: 'http://127.0.0.1:1/v1', plugin: 'anthropic', secrets: { key: KEY } }));
  const off = idOf(await call('spirit.provider.offer.add', { api: API, provider: dead, icon: '💬', label: 'dead chat' }));
  const r = await ask({ offer: off, body: { model: NEWER, messages: [{ role: 'user', content: 'hi' }] } });
  const o = r.out;
  return (dead !== '' && off !== '' && !!o && (o.status >= 400 || (o.body && o.body.status >= 400) || !!o.refused || !!o.code)) || false;
}, test.limit.slow, { why: 'a process is started and the call is refused' });
