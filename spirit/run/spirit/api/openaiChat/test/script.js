'use strict';

// spirit/run/spirit/api/openaiChat/test/script.js
// The tests of the chat completion api, spirit.api.openaiChat, and of no other module (spec: ./script.md; goal/G49.47). Each
// one asks a scratch node at its one door.

const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const API = 'spirit/api/openaiChat';
const BRANCH = 'spirit.api.openaiChat';
const W = { node: null, provider: '', offer: '', before: null };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) { /* gone */ } });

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
// Whether the branch list names it, null when the list was not answered.
async function listed() {
  const r = await call('spirit.branch', {});
  return ok(r) && Array.isArray(r.body.branches) && r.body.branches.length > 0 ? r.body.branches.indexOf(BRANCH) !== -1 : null;
}

test.run('a scratch node comes up', 0.2, async function () {
  W.node = await scratchNode();
  W.before = await listed();
  return (!!W.node && W.node.up === true && W.before !== null) || false;
}, test.limit.slow, { why: 'a node is started' });

test.run('with a default pairing, the api is in the branch list, and without one it was not', 0.2, async function () {
  W.provider = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'local', url: 'http://127.0.0.1:8888/v1' }));
  W.offer = idOf(await call('spirit.provider.offer.add', { api: API, provider: W.provider, icon: '💬', label: 'chat', default: true }));
  const after = await listed();
  return (W.offer !== '' && W.before === false && after === true) || false;
}, test.limit.quick);
test.run('the branch holds the verbs complete and models', 0.2, async function () {
  const r = await call('spirit.verb', { branch: BRANCH, which: '' });
  return (ok(r) && Array.isArray(r.body.verbs) && r.body.verbs.slice().sort().join(',') === 'complete,models') || false;
}, test.limit.quick);
test.run('once its last pairing is deleted, the api leaves the branch list', 0.2, async function () {
  const d = await call('spirit.provider.offer.delete', { id: W.offer });
  const after = await listed();
  return (W.offer !== '' && ok(d) && after === false) || false;
}, test.limit.quick);
test.run('a call to an api with no pairing is refused', 0.2, async function () {
  const r = await call(BRANCH + '.complete', { body: { messages: [{ role: 'user', content: 'hello' }] } });
  return (W.offer !== '' && !!r.body && r.status >= 400 && r.status < 500) || false;
}, test.limit.quick);

// ── complete, AS ANY CALLER MAKES IT ──
// A process of the scratch tree loads the branch's own script and calls complete; what it resolves to is read with
// spirit.callOutcome. The provider is a stand-in of this test's own on this machine, speaking the OpenAI shape.
const KEY = 'sk-chat-red-0123456789abcdef';
const WRONG = 'sk-chat-spoiled-000000000000';
const USAGE = { prompt_tokens: 1000, completion_tokens: 500, total_tokens: 1500 };
const X = { server: null, port: 0, asked: [], local: '', paid: '', one: '', two: '', first: null };
test.after(function () { try { if (X.server) X.server.close(); } catch (e) { /* gone */ } });

const LOCALLIST = JSON.stringify({ object: 'list', data: [{ id: 'listed-one' }, { id: 'listed-two' }] });
const PAIDLIST = JSON.stringify({ object: 'list', data: [{ id: 'listed-paid' }] });
function standIn(q, s) {
  let raw = '';
  q.setEncoding('utf8');
  q.on('data', function (d) { raw += d; });
  q.on('end', function () {
    const b = parsed(raw) || {};
    X.asked.push({ method: q.method, url: q.url, auth: q.headers.authorization || '', body: b, size: raw.length });
    if (q.headers.authorization !== 'Bearer ' + KEY) { s.writeHead(401, { 'content-type': 'application/json' }); s.end('{"error":{"message":"bad key"}}'); return; }
    if (/\/models$/.test(q.url)) { s.writeHead(200, { 'content-type': 'application/json' }); s.end(q.url.indexOf('/paid/') === 0 ? PAIDLIST : LOCALLIST); return; }
    const word = q.url.indexOf('/paid/') === 0 ? 'paidword' : 'localword';
    if (b.stream !== true) {
      s.writeHead(200, { 'content-type': 'application/json' });
      s.end(JSON.stringify({ model: b.model, choices: [{ index: 0, message: { role: 'assistant', content: word }, finish_reason: 'stop' }], usage: USAGE }));
      return;
    }
    s.writeHead(200, { 'content-type': 'text/event-stream' });
    s.write('data: ' + JSON.stringify({ choices: [{ index: 0, delta: { content: word } }] }) + '\n\n');
    s.end('data: [DONE]\n\n');
  });
}
// ask(args, verb), complete when none is named, from a process of the scratch tree: {status, body} as callOutcome reads it, and the text printed.
function complete(args, verb) {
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
const answerOf = function (r) { return r.out && r.out.status === 200 && r.out.body ? r.out.body : null; };
const noTotal = async function (verb, id) { const r = await call(verb, { id: id }); return ok(r) && !('spent' in r.body) && !('spentSince' in r.body); };
const hello = function (more) { return { body: Object.assign({ model: 'caller-model', messages: [{ role: 'user', content: 'answer with the word ready' }] }, more || {}) }; };

test.run('a stand-in provider is up, with a default pairing on one row and a second pairing on another', 0.2, async function () {
  X.server = require('http').createServer(standIn);
  await new Promise(function (r) { X.server.listen(0, '127.0.0.1', r); });
  X.port = X.server.address().port;
  const at = 'http://127.0.0.1:' + X.port;
  X.local = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'local', url: at + '/v1', secrets: { key: KEY } }));
  X.paid = idOf(await call('spirit.provider.add', { icon: '☁', label: 'paid', url: at + '/paid/v1', secrets: { key: KEY } }));
  X.one = idOf(await call('spirit.provider.offer.add', { api: API, provider: X.local, icon: '💬', label: 'local chat', default: true }));
  X.two = idOf(await call('spirit.provider.offer.add', { api: API, provider: X.paid, icon: '💬', label: 'paid chat' }));
  return (X.local !== '' && X.paid !== '' && X.one !== '' && X.two !== '') || false;
}, test.limit.quick);

test.run('complete naming no row asks the default row\'s url for a chat completion, on this machine', 0.2, async function () {
  X.asked = [];
  X.first = await complete(hello());
  const a = X.asked[0];
  return (X.asked.length === 1 && !!a && a.method === 'POST' && a.url === '/v1/chat/completions') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
// THE MODEL IS THE CALL'S OWN (goal/G49.47; Andy: "throw out model and cost shit from the provider/api system").
test.run('the body goes as the caller gave it, its model and its messages', 0.2, function () {
  const a = X.asked[0];
  return (!!a && a.body.model === 'caller-model' && Array.isArray(a.body.messages) && a.body.messages.length === 1 && a.body.messages[0].content === 'answer with the word ready') || false;
}, test.limit.quick);
test.run('the row\'s key is sent the way the OpenAI shape takes it', 0.2, function () {
  return (!!X.asked[0] && X.asked[0].auth === 'Bearer ' + KEY) || false;
}, test.limit.quick);
test.run('what complete resolves to holds the provider\'s status and its whole answer as text, finished', 0.2, function () {
  const b = X.first && answerOf(X.first);
  return (!!b && b.status === 200 && typeof b.body === 'string' && b.body.indexOf('localword') !== -1 && b.finished === true) || false;
}, test.limit.quick);
test.run('what complete resolves to holds no cost', 0.2, function () {
  const b = X.first && answerOf(X.first);
  return (!!b && !('cost' in b)) || false;
}, test.limit.quick);
test.run('the key is nowhere in what the caller gets', 0.2, function () {
  return (!!X.first && !!answerOf(X.first) && X.first.text.indexOf(KEY) === -1) || false;
}, test.limit.quick);
test.run('after a call neither the pairing nor its provider holds a total', 0.2, async function () {
  return (!!X.first && !!answerOf(X.first) && await noTotal('spirit.provider.offer.get', X.one) && await noTotal('spirit.provider.get', X.local)) || false;
}, test.limit.quick);

test.run('complete naming a row goes to that row\'s url', 0.2, async function () {
  X.asked = [];
  const r = await complete(Object.assign({ offer: X.two }, hello()));
  const a = X.asked[0];
  const b = answerOf(r);
  return (!!a && a.url === '/paid/v1/chat/completions' && !!b && b.body.indexOf('paidword') !== -1) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('a body that names no model is sent with none', 0.2, async function () {
  X.asked = [];
  await complete({ body: { messages: [{ role: 'user', content: 'hello' }] } });
  return (!!X.asked[0] && !('model' in X.asked[0].body)) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('a streamed answer is collected whole, and nothing is added to the request', 0.2, async function () {
  X.asked = [];
  const r = await complete(hello({ stream: true }));
  const b = answerOf(r);
  const a = X.asked[0];
  return (!!a && !('stream_options' in a.body) && !!b && b.status === 200 && b.body.indexOf('localword') !== -1 && b.finished === true) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
// ── thinking (goal/G49.54, box v9, points 2, 3, 5 to 7): effort and budget in the body, the thinking text in the reply, and a
// provider that takes no such field never sent one ──
test.run('complete.json says the body\'s thinking as the type thinking, left out or given, whose members are effort and budget, and the reply\'s thinking', 0.2, function () {
  const v = parsed(require('fs').readFileSync(require('path').join(__dirname, '..', 'complete.json'), 'utf8'));
  const t = v && v.request && v.request.body && v.request.body.thinking;
  const T = typeof t === 'string' && t === 'spirit/type/object/thinking/script.js?' ? LOADER.requireScript('spirit/type/object/thinking/script.js') : null;
  return (!!T && !!T.members && 'effort' in T.members && 'budget' in T.members && !!v.reply && typeof v.reply.thinking === 'string') || false;
}, test.limit.quick);
test.run('effort.json in the api\'s proxy folder lists the default names, off and on', 0.2, function () {
  const file = require('path').join(__dirname, '..', 'proxy', 'effort.json');
  const names = require('fs').existsSync(file) ? parsed(require('fs').readFileSync(file, 'utf8')) : null;
  return (Array.isArray(names) && names.join(',') === 'off,on') || false;
}, test.limit.quick);
test.run('a row of no plugin is sent no thinking field and no budget, effort on as reasoning_effort medium, and the reply\'s thinking is empty', 0.2, async function () {
  X.asked = [];
  const r = await complete(hello({ thinking: { effort: 'on', budget: 5000 } }));
  const a = X.asked[0];
  const b = answerOf(r);
  return (X.asked.length === 1 && !!a && a.url === '/v1/chat/completions' && !('thinking' in a.body) && !('budget' in a.body) && !('budget_tokens' in a.body) &&
    a.body.reasoning_effort === 'medium' && !!b && b.status === 200 && b.thinking === '') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('effort off sends a row of no plugin nothing of thinking, and the chat works', 0.2, async function () {
  X.asked = [];
  const r = await complete(hello({ thinking: { effort: 'off' } }));
  const a = X.asked[0];
  const b = answerOf(r);
  return (X.asked.length === 1 && !!a && !('thinking' in a.body) && !('reasoning_effort' in a.body) && !!b && b.status === 200 && b.body.indexOf('localword') !== -1 && b.thinking === '') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('a chat with no thinking is sent exactly as before, and its reply\'s thinking is empty', 0.2, async function () {
  X.asked = [];
  const r = await complete(hello());
  const a = X.asked[0];
  const b = answerOf(r);
  return (!!a && !('thinking' in a.body) && !('reasoning_effort' in a.body) && !!b && b.thinking === '') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('an effort name the default list, off and on, does not hold is refused naming the effort, and nothing goes to the provider', 0.2, async function () {
  X.asked = [];
  const r = await complete(hello({ thinking: { effort: 'high' } }));
  return (X.asked.length === 0 && !answerOf(r) && JSON.stringify(r.out || '').toLowerCase().indexOf('effort') !== -1) || false;
}, test.limit.slow, { why: 'a process is started and the call is refused' });

// ── models (goal/G49.48; Andy: "the openaiChat DOES need a verb to fetch model lists"; the box: models {offer?} "answers like
// complete, {status, body, finished}: body is the provider's list as it sends it") ──
test.run('models naming no row asks the default row\'s url for its model list, with its key', 0.2, async function () {
  X.asked = [];
  X.listed = await complete({}, 'models');
  const a = X.asked[0];
  return (X.asked.length === 1 && !!a && a.method === 'GET' && a.url === '/v1/models' && a.auth === 'Bearer ' + KEY) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('models answers the provider\'s status and its list as it sends it, finished', 0.2, function () {
  const b = X.listed && answerOf(X.listed);
  return (!!b && b.status === 200 && b.body === LOCALLIST && b.finished === true) || false;
}, test.limit.quick);
test.run('the key is nowhere in what models answers', 0.2, function () {
  return (!!X.listed && !!answerOf(X.listed) && X.listed.text.indexOf(KEY) === -1) || false;
}, test.limit.quick);
test.run('models naming a row asks that row\'s url', 0.2, async function () {
  X.asked = [];
  const r = await complete({ offer: X.two }, 'models');
  const b = answerOf(r);
  return (!!X.asked[0] && X.asked[0].url === '/paid/v1/models' && !!b && b.body === PAIDLIST) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });

test.run('moving the default sends the same call to the other row', 0.2, async function () {
  await call('spirit.provider.offer.set', { id: X.two, default: true });
  X.asked = [];
  await complete(hello());
  return (!!X.asked[0] && X.asked[0].url === '/paid/v1/chat/completions') || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('a request of 200 KB is taken and sent whole', 0.2, async function () {
  X.asked = [];
  const long = new Array(200 * 1024 + 1).join('a');
  const r = await complete({ body: { messages: [{ role: 'user', content: long }] } });
  return (!!answerOf(r) && !!X.asked[0] && X.asked[0].body.messages[0].content.length === long.length) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });

test.run('with a spoiled key the provider\'s refusal comes back, and no key with it', 0.2, async function () {
  await call('spirit.provider.set', { id: X.paid, secrets: { key: WRONG } });
  X.asked = [];
  const r = await complete(hello());
  const status = r.out && r.out.body && typeof r.out.body.status === 'number' ? r.out.body.status : r.out && r.out.status;
  return (X.asked.length === 1 && status === 401 && r.text.indexOf(WRONG) === -1) || false;
}, test.limit.slow, { why: 'a process is started and the call goes out and back' });
test.run('the provider that refused is flagged unusable', 0.2, async function () {
  const r = await call('spirit.provider.get', { id: X.paid });
  return (ok(r) && !!r.body.unusable && r.text.indexOf(WRONG) === -1) || false;
}, test.limit.quick);
