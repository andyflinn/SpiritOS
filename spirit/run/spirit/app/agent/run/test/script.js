'use strict';

// spirit/run/spirit/app/agent/run/test/script.js
// The tests of spirit/app/agent/run/script.js, and of no other module (spec: ./script.md; goal/G49.49): one run of a job,
// asked on its own with no node: what it refuses before it answers, and what it publishes when a callback is given up. A run
// with a model, a provider and a callback that lands is asked of a scratch node, in ../../job/test/.

const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
let R = null;
const published = [];
// A job holds no model (goal/G49.51, box v15, point 2); with no database to read a rated model from, its run reaches the callback
// without asking anything of a node.
const JOB = { label: 'Bare', job: 'say &word' };
// A callback verb that is active refuses another run (goal/G49.58, step 5), so the tests that send two runs give each its own verb: n names it.
const callback = function (n) { return { call: 'spirit.zzNoBranch.nothing' + (n || ''), args: {}, into: 'text' }; };
const refusal = function (a, job) { try { R.run(a, job || JOB); return ''; } catch (e) { return e.refusal === 'bad-request' ? String(e.message) : ''; } };

test.run('it hands out runs, whose answer runs a job', 0.2, function () {
  const M = S.requireScript('spirit/app/agent/run/script.js');
  if (!M || typeof M.runs !== 'function') return false;
  R = M.runs({ db: null, publish: function (x) { published.push(x); } });
  return (!!R && typeof R.run === 'function') || false;
}, test.limit.quick);
// goal/G49.52 (box v17, the verbs that change: job.run): values is declared by the textMap type and callback.call by the verbName
// type in job.run.json, the argument check of the verb's file judges them, and the run holds no hand check of either.
const fs = require('fs');
const path = require('path');
const FILEJ = require('path').join(__dirname, '..', '..', 'job.run.json');
const SOURCE = fs.readFileSync(require('path').join(__dirname, '..', 'script.js'), 'utf8');
const REQUEST = JSON.parse(fs.readFileSync(FILEJ, 'utf8')).request;
const ID = 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=';
const judged = function (a) { return S.checkArgs('job.run', REQUEST, Object.assign({ job: 'spirit/zz/cognitive/job/x.json', values: { word: 'w' }, callback: callback() }, a)); };
test.run('job.run.json declares values by the textMap type and callback.call by the verbName type', 0.2, function () {
  return (REQUEST.values === 'spirit/type/object/textMap/script.js' && !!REQUEST.callback && REQUEST.callback.call === 'spirit/type/string/verbName/script.js') || false;
}, test.limit.quick);
test.run('values that are no names with their texts are refused by the verb file\'s check', 0.4, function () {
  return [undefined, [], 'x', { word: 5 }].every(function (v) { const c = judged({ values: v }); return !!c && c.code === 'bad-request'; }) || false;
}, test.limit.quick);
test.run('a callback that is not {call, args, into}, a verb by its whole name, is refused by the verb file\'s check', 0.4, function () {
  const bad = [undefined, {}, { call: 'chat.add', args: {}, into: 'text' }, { call: 'spirit.a', args: {}, into: 'text' }, { call: 'spirit.a.b', args: [], into: 'text' }, { call: 'spirit.a.b', args: {}, into: '' }];
  return bad.every(function (c) { const r = judged({ callback: c }); return !!r && (r.code === 'bad-request' || r.code === 'no-such-argument'); }) || false;
}, test.limit.quick);
test.run('a right values and a right callback pass the verb file\'s check', 0.4, function () { return judged({}) === null || false; }, test.limit.quick);
test.run('the run holds no hand check of values or of the callback\'s name: they were the file\'s to say', 0.2, function () {
  return (!/typeof a\.values\[k\]/.test(SOURCE) && !/\{2,\}\)\$\/\.test\(c\.call\)/.test(SOURCE) && !/function checked\(/.test(SOURCE)) || false;
}, test.limit.quick);
test.run('a variable given no value is refused, naming it', 0.4, function () {
  if (!R) return false;
  return refusal({ values: {}, callback: callback() }).indexOf('&word') !== -1 || false;
}, test.limit.quick);
test.run('a job with no text is refused', 0.4, function () {
  if (!R) return false;
  return /no text/.test(refusal({ values: {}, callback: callback() }, { label: 'Empty', job: '  ' })) || false;
}, test.limit.quick);
test.run('a run answers {run} at once, a new one each time', 0.4, function () {
  if (!R) return false;
  const one = R.run({ values: { word: 'w' }, callback: callback() }, JOB);
  const two = R.run({ values: { word: 'w' }, callback: callback('Two') }, JOB);
  return (!!one.run && !!two.run && one.run !== two.run) || false;
}, test.limit.quick);
// "A callback given up on is published as news of agent's server job" (box v7, point 3).
test.run('a callback that names no verb is given up, and published as news naming it', 0.4, async function () {
  if (!R) return false;
  const until = Date.now() + 5000;
  while (published.length < 2 && Date.now() < until) await new Promise(function (r) { setTimeout(r, 50); });
  await new Promise(function (r) { setTimeout(r, 200); });
  const n = published.filter(function (x) { return x.agentGaveUp && /^spirit\.zzNoBranch\.nothing(Two)?$/.test(x.agentGaveUp.call) && /no verb/.test(x.agentGaveUp.why); });
  // A refused callback is followed once (point 12), so a run may publish two, never more, and none after.
  return (n.length === published.length && published.length >= 2 && published.length <= 4) || false;
}, test.limit.slow, { why: 'the given-up callbacks are waited for' });

// ── A RUN (goal/G49.49, box v7; Andy: "i prefer the PUT-approach, it then must configure the return-call as well....") ──
// goal/G49.51, box v15: a job holds no model; agent picks one by the models' useProbability (the highest above 0 first, ties by label),
// a busy model ends the run, and the reply is wrapped, {head, reply}, for a callback whose into argument takes it.
// A scratch node with the agent and the desk on, a stand-in provider on this machine: judged by what the provider is asked and by the
// line the callback leaves in an item's chat (Desk's chat.reply, the wrapper into answer), and by what a stand-in callback of this
// test's own, spirit.sink.keep, is handed (planted in the lab tree before the node starts, answering nothing but keeping its argument).
{
const NODE = S.requireScript('spirit/testicle/headLessChrome/script.js');
const { scratchNode, until, sleep, freePort } = NODE;
const N = { node: null, goal: '', models: {}, quick: null, tag: 0 };
const KEPT = function () { return path.join(N.node.run, 'spirit', 'sink', 'kept.jsonl'); };
const SINK = "'use strict';\nconst fs = require('fs');\nconst path = require('path');\n" +
  "module.exports = { verbs: { keep: {} }, keep: function (a) { fs.appendFileSync(path.join(__dirname, 'kept.jsonl'), JSON.stringify(a) + '\\n'); return {}; } };\n";
// The model of a job whose header holds slowjob takes longer than the 12 seconds the node gives an app.
const STAND = { server: null, asked: [], lists: {
  '/v1/models': [{ id: 'm-run' }], '/second/v1/models': [{ id: 'm-second' }], '/busy/v1/models': [{ id: 'm-busy' }],
  '/idle/v1/models': [{ id: 'm-idle', loaded: false }, { id: 'm-held', loaded: true, status: 'loaded' }] } };
function standIn(q, s) {
  let raw = '';
  q.setEncoding('utf8');
  q.on('data', function (d) { raw += d; });
  q.on('end', function () {
    let b = {}; try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
    STAND.asked.push({ url: q.url, body: b });
    const send = function (status, o) { s.writeHead(status, { 'content-type': 'application/json' }); s.end(JSON.stringify(o)); };
    if (STAND.lists[q.url]) return send(200, { object: 'list', data: STAND.lists[q.url] });
    const said = Array.isArray(b.messages) && b.messages.length ? String(b.messages[b.messages.length - 1].content) : '';
    if (said.indexOf('chopjob') !== -1) return send(200, { choices: [{ index: 0, message: { role: 'assistant', content: 'chopped wor' }, finish_reason: 'length' }] });
    if (said.indexOf('failjob') !== -1) return send(500, { error: { message: 'boomword broke' } });
    let words = 'answerword';
    // goal/G49.58 step 3: bigjob answers over the payload limit, and a request carrying that answer back (the cap) is answered short;
    // hugejob answers over it in a multi-byte character, and so does the request carrying that answer back.
    if (said.indexOf('bigjob') !== -1) words = 'bigword '.repeat(4000);
    if (said.indexOf('bigword bigword') !== -1) words = 'condensedword';
    if (said.indexOf('hugejob') !== -1 || said.indexOf('\u3042\u3042\u3042') !== -1) words = '\u3042'.repeat(30000);
    if (said.indexOf('longjob') !== -1) words = 'longword '.repeat(400);
    if (said.indexOf('dirtyjob') !== -1) words = 'a​b\u0007c\nd\te';
    const answer = function () {
      const o = { choices: [{ index: 0, message: { role: 'assistant', content: words }, finish_reason: 'stop' }] };
      if (said.indexOf('tokjob') !== -1) o.usage = { prompt_tokens: 7, completion_tokens: 3, total_tokens: 10 };
      send(200, o);
    };
    if (said.indexOf('slowjob') !== -1) { setTimeout(answer, 14000).unref(); return; }
    answer();
  });
}
const completions = function (mark) { return STAND.asked.filter(function (x) { return /completions$/.test(x.url) && JSON.stringify(x.body).indexOf(mark) !== -1; }); };
// The pairings the completions of a job went to, as the stand-in's own prefixes: '' for the first, '/second', '/busy', '/idle'.
const wentTo = function (mark) { return completions(mark).map(function (x) { return x.url.replace(/\/v1\/chat\/completions$/, ''); }); };
async function door(name, args) {
  if (!N.node || !N.node.up) return { ok: false, body: {} };
  try {
    const r = await fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const body = await r.json().catch(function () { return {}; });
    return { ok: r.status === 200, body: body || {} };
  } catch (e) { return { ok: false, body: {} }; }
}
const found = async function (name) {
  const r = await door('spirit.app.agent.model.search', { text: name });
  const rows = (r.body.items || []).map(function (i) { return Object.assign({ id: i.key }, JSON.parse(i.label)); });
  const row = rows.filter(function (x) { return x.label === name; })[0];
  return row ? row.id : '';
};
// Every model rated as named (by name, to a number), the rest 0.
const rate = async function (ratings) {
  for (const n of Object.keys(N.models)) await door('spirit.app.agent.model.set', { id: N.models[n], useProbability: ratings[n] || 0 });
};
const newItem = async function () { const r = await door('spirit.app.desk.item.add', { goal: N.goal, title: 'a spare item' }); return r.body.id || ''; };
// A job is a file now (goal/G49.58, step 4): newJob plants one in the scratch node's run folder, named after its label, and answers its path.
const newJob = async function (label, header, more) {
  const rel = 'spirit/zz/cognitive/job/' + label + '.json';
  const at = path.join(N.node.run, rel);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, JSON.stringify(Object.assign({ prompt: header }, more || {})));
  return rel;
};
const runInto = function (job, item, values) { return door('spirit.app.agent.job.run', { job: job, values: values || {}, callback: { call: 'spirit.app.desk.chat.reply', args: { id: item }, into: 'answer' } }); };
const lines = async function (item) { const r = await door('spirit.app.desk.item.chat', { id: item }); return (r.body.chat || []).map(function (l) { return String(l.text); }); };
const jobLine = async function (item, ms) {
  let got = '';
  await until(async function () { got = (await lines(item)).filter(function (t) { return t.indexOf('from:') === 0; })[0] || ''; return got !== ''; }, ms || 20000);
  return got;
};
// One run of a job with that header on a fresh item: { ran, line, item }.
const oneRun = async function (label, header, more) {
  const item = await newItem();
  const job = await newJob(label, header, more);
  if (!item || !job) return { ran: null, line: '', item: item };
  const ran = await runInto(job, item, {});
  return { ran: ran, line: ran.ok ? await jobLine(item) : '', item: item };
};
// One run whose callback is the stand-in's: what it was handed, { head, reply }, or null.
const keptRun = async function (label, header, more) {
  const job = await newJob(label, header, more);
  if (!job) return null;
  N.tag += 1;
  const tag = 'run' + N.tag;
  const ran = await door('spirit.app.agent.job.run', { job: job, values: {}, callback: { call: 'spirit.sink.keep', args: { tag: tag }, into: 'reply' } });
  if (!ran.ok) return null;
  let got = null;
  await until(async function () {
    let raw = '';
    try { raw = require('fs').readFileSync(KEPT(), 'utf8'); } catch (e) { raw = ''; }
    got = raw.split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return {}; } }).filter(function (r) { return r.tag === tag; })[0] || null;
    return !!got;
  }, 20000);
  return got ? got.reply : null;
};
const dbOf = function (dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { const f = dbOf(p); if (f) return f; } else if (e.name === 'agent.db') return p;
  }
  return '';
};
test.after(async function () {
  try { if (STAND.server) STAND.server.close(); } catch (e) { /* gone */ }
  try { if (N.node) await N.node.release(); } catch (e) { /* gone */ }
});

test.run('a scratch node with the agent and the desk on, and a model of each of five stand-in pairings and a dead one', 0.2, async function () {
  STAND.server = require('http').createServer(standIn);
  await new Promise(function (r) { STAND.server.listen(0, '127.0.0.1', r); });
  const at = 'http://127.0.0.1:' + STAND.server.address().port;
  const dead = 'http://127.0.0.1:' + await freePort() + '/v1';
  N.node = await scratchNode({ servers: ['spirit.app.agent', 'spirit.app.desk'], before: function (run) {
    fs.mkdirSync(path.join(run, 'spirit', 'sink'), { recursive: true });
    fs.writeFileSync(path.join(run, 'spirit', 'sink', 'script.js'), SINK);
  } });
  if (!N.node || !N.node.up) return false;
  await until(async function () { return (await door('spirit.app.agent.model.search', {})).ok && (await door('spirit.app.desk.item.get', { id: 'goal/G0' })).body.code !== 'app-not-running'; }, 30000);
  const pairings = [['local-run', at + '/v1', false], ['second-run', at + '/second/v1', false], ['busy-run', at + '/busy/v1', true], ['idle-run', at + '/idle/v1', false], ['dead-run', dead, false]];
  const offers = {};
  for (let i = 0; i < pairings.length; i++) {
    const p = await door('spirit.provider.add', { icon: '🦙', label: pairings[i][0], url: pairings[i][1], refuseMultipleRequests: pairings[i][2] });
    const o = await door('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: p.body.id, icon: '🅰', label: pairings[i][0], default: i === 0 });
    offers[pairings[i][0]] = o.body.id;
  }
  await door('spirit.app.agent.model.fill', {});
  await door('spirit.app.agent.model.add', { label: 'm-dead', offer: offers['dead-run'] });
  const names = ['m-run', 'm-second', 'm-busy', 'm-idle', 'm-held', 'm-dead'];
  for (let i = 0; i < names.length; i++) N.models[names[i]] = await found(names[i]);
  const g = await door('spirit.app.desk.goal.add', { title: 'runs' });
  N.goal = g.body.id || '';
  return (names.every(function (n) { return !!N.models[n]; }) && N.goal !== '') || false;
}, test.limit.long, { why: 'a node and two app servers are started and five lists filled' });

// "A model that Fill adds starts at useProbability 0, so no new model gets work until Andy rates it." (point 4; test 6)
test.run('every model the fill added starts at useProbability 0', 0.2, async function () {
  const names = ['m-run', 'm-second', 'm-busy', 'm-idle', 'm-held'];
  const got = [];
  for (const n of names) got.push(await door('spirit.app.agent.model.get', { id: N.models[n] }));
  return (got.every(function (g) { return g.ok && g.body.useProbability === 0; })) || false;
}, test.limit.quick);

test.run('a run answers {run} at once, while its model still works', 0.2, async function () {
  await rate({ 'm-run': 0.5 });
  const item = await newItem();
  const job = await newJob('Box review', 'HEAD slowjob\nTitle: &title\nDescription:\n&box');
  if (!item || !job) return false;
  const began = Date.now();
  const ran = await runInto(job, item, { title: 'the title', box: 'box with &title and &nothing' });
  N.quick = { item: item, ran: ran };
  const quick = Date.now() - began < 5000;
  return (quick && ran.ok && !!ran.body.run && (await lines(item)).every(function (t) { return t.indexOf('from:') !== 0; })) || false;
}, test.limit.long, { why: 'a run that wrongly waits is waited for' });
test.run('the model is asked one message, the header with its variables filled, a value as it is; no history, no tools', 0.2, async function () {
  if (!N.quick || !N.quick.ran.ok) return false;
  await until(function () { return Promise.resolve(completions('slowjob').length > 0); }, 10000);
  const asked = completions('slowjob');
  const b = (asked[0] && asked[0].body) || {};
  const m = b.messages || [];
  return (asked.length === 1 && b.model === 'm-run' && m.length === 1 && m[0].role === 'user' && m[0].content === 'HEAD slowjob\nTitle: the title\nDescription:\nbox with &title and &nothing' && !b.tools) || false;
}, test.limit.slow, { why: 'the call goes out' });
test.run('when the model is done, longer than the node gives an app, the callback lands the line: from: job/model/provider, a blank line, the answer', 0.2, async function () {
  if (!N.quick || !N.quick.ran.ok) return false;
  return ((await jobLine(N.quick.item, 40000)) === 'from: Box review/m-run/local-run\n\nanswerword') || false;
}, test.limit.long, { why: 'the stand-in takes 14 seconds' });
test.run('a variable of the header that gets no value refuses the run, naming it, and the model is not asked', 0.2, async function () {
  const item = await newItem();
  const job = await newJob('Lacking', 'HEAD lackjob &title and &missingword');
  if (!item || !job) return false;
  const ran = await runInto(job, item, { title: 'the title' });
  await sleep(2000);
  return (!ran.ok && JSON.stringify(ran.body).indexOf('missingword') !== -1 && completions('lackjob').length === 0) || false;
}, test.limit.slow, { why: 'a call that must not go out is waited for' });
// goal/G49.49, point 11: "A run sends it to the model as max_tokens, and sends nothing when there is none."
test.run('a job with a token limit sends it to the model as max_tokens', 0.2, async function () {
  const r = await oneRun('Limit job', 'limitjob', { maxTokens: 50 });
  const asked = completions('limitjob');
  return (r.line !== '' && asked.length === 1 && asked[0].body.max_tokens === 50) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a job with none sends no max_tokens', 0.2, async function () {
  const r = await oneRun('Free job', 'freejob', { maxTokens: 0 });
  const asked = completions('freejob');
  return (r.line !== '' && asked.length === 1 && !('max_tokens' in asked[0].body)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer that ended by itself is written whole, from the head and the answer', 0.2, async function () {
  const r = await oneRun('Whole job', 'wholejob', { maxTokens: 50 });
  return (r.line === 'from: Whole job/m-run/local-run\n\nanswerword') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 7b: "A job with maxTokens 5, run on a model that answers at length: the reply's head.mode is "cut short", and the answer text is
// what came."
test.run('a job with maxTokens 5, run on a model that answers at length: the head says "cut short", and the reply is what came', 0.2, async function () {
  const k = await keptRun('Chop job', 'chopjob', { maxTokens: 5 });
  return (!!k && !!k.head && k.head.mode === 'cut short' && k.reply === 'chopped wor') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 7a, and point 10: "Every reply of a job is wrapped: {head, reply}. ... The callback's into argument takes this object, not a text."
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?(Z|[+-]\d\d:\d\d)$/;
test.run('the reply the callback is handed is {head, reply}: the head names job, model and provider, mode "answered", an ISO 8601 startTime and an integer executionTime of at least 0, and no why; reply is the answer', 0.2, async function () {
  const k = await keptRun('Sink job', 'sinkjob');
  const h = k && k.head;
  return (!!h && h.job === 'Sink job' && h.model === 'm-run' && h.provider === 'local-run' && h.mode === 'answered' && ISO.test(String(h.startTime)) && !isNaN(Date.parse(h.startTime))
    && Number.isInteger(h.executionTime) && h.executionTime >= 0 && !('why' in h) && k.reply === 'answerword') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('tokensIn and tokensOut are non-negative integers the provider reported, or both left out', 0.2, async function () {
  const plain = await keptRun('Plain job', 'plainjob');
  const counted = await keptRun('Counted job', 'tokjob');
  const h = plain && plain.head, c = counted && counted.head;
  return (!!h && !!c && ('tokensIn' in h) === ('tokensOut' in h) && c.tokensIn === 7 && c.tokensOut === 3) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('the head\'s mode is one of "answered", "cut short" and "not answered"', 0.2, async function () {
  const k = await keptRun('Words job', 'wordsjob');
  return (!!k && !!k.head && ['answered', 'cut short', 'not answered'].indexOf(k.head.mode) !== -1) || false;
}, test.limit.slow, { why: 'the call goes out and back' });

// ── which model a run asks (points 3, 5, 5a, 6 and 7; tests 1 to 4 and 7) ──
// Test 2: "A model at 0 is never used; with every model at 0 the line says "Not answered: no model is rated above 0"."
test.run('with every model at 0 the line says "Not answered: no model is rated above 0", and no model is asked', 0.2, async function () {
  await rate({});
  const r = await oneRun('Zero job', 'zerojob');
  return (r.line.indexOf('Not answered: no model is rated above 0') !== -1 && STAND.asked.filter(function (x) { return JSON.stringify(x.body).indexOf('zerojob') !== -1; }).length === 0) || false;
}, test.limit.slow, { why: 'the callback is waited for' });
test.run('with every model at 0 the head says "not answered" and why, "no model is rated above 0"', 0.2, async function () {
  const k = await keptRun('Zero sink job', 'zerosinkjob');
  return (!!k && !!k.head && k.head.mode === 'not answered' && /no model is rated above 0/.test(String(k.head.why))) || false;
}, test.limit.slow, { why: 'the callback is waited for' });
test.run('a model at 0 is never used: the one rated above 0 answers, and the others are not asked', 0.2, async function () {
  await rate({ 'm-second': 0.5 });
  const r = await oneRun('Only job', 'onlyjob');
  return (r.line === 'from: Only job/m-second/second-run\n\nanswerword' && wentTo('onlyjob').join(',') === '/second') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 1: "Rate two models differently, press Review on a Desk item with a job: the "from:" line names the higher one."
test.run('two models rated differently: the line names the higher one, and only it is asked', 0.2, async function () {
  await rate({ 'm-run': 0.3, 'm-second': 0.8 });
  const r = await oneRun('Higher job', 'higherjob');
  return (r.line === 'from: Higher job/m-second/second-run\n\nanswerword' && wentTo('higherjob').join(',') === '/second') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('the other way round, the line names the other one', 0.2, async function () {
  await rate({ 'm-run': 0.8, 'm-second': 0.3 });
  const r = await oneRun('Higher job two', 'highertwojob');
  return (r.line === 'from: Higher job two/m-run/local-run\n\nanswerword' && wentTo('highertwojob').join(',') === '') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 7: "Two models at the same useProbability: the one with the lower label is asked first." (point 6)
test.run('two models at the same useProbability: the one with the lower label is asked first', 0.2, async function () {
  await rate({ 'm-run': 0.5, 'm-second': 0.5 });
  const a = await oneRun('Tie job', 'tiejob');
  await rate({ 'm-busy': 0.5, 'm-second': 0.5 });
  const b = await oneRun('Tie job two', 'tietwojob');
  return (a.line === 'from: Tie job/m-run/local-run\n\nanswerword' && b.line === 'from: Tie job two/m-busy/busy-run\n\nanswerword') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Test 3: "The higher model unreachable: the line names the next one. Every rated model unreachable: the line says "Not answered: no
// rated model answered" and why each failed."
test.run('the higher model unreachable: the line names the next one', 0.2, async function () {
  await rate({ 'm-dead': 0.9, 'm-second': 0.4 });
  const r = await oneRun('Next job', 'nextjob');
  return (r.line === 'from: Next job/m-second/second-run\n\nanswerword' && wentTo('nextjob').join(',') === '/second') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a higher model the provider says is not loaded is followed by the next one', 0.2, async function () {
  await rate({ 'm-idle': 0.9, 'm-second': 0.4 });
  const r = await oneRun('Idle next job', 'idlenextjob');
  return (r.line === 'from: Idle next job/m-second/second-run\n\nanswerword' && wentTo('idlenextjob').join(',') === '/second') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('every rated model unreachable or not loaded: the line says "Not answered: no rated model answered", then each one\'s why, the loaded model named, and no completion is asked', 0.2, async function () {
  await rate({ 'm-dead': 0.9, 'm-idle': 0.8 });
  const r = await oneRun('Allfail job', 'allfailjob');
  return (r.line.indexOf('Not answered: no rated model answered') !== -1 && r.line.indexOf('m-held') !== -1 && completions('allfailjob').length === 0) || false;
}, test.limit.slow, { why: 'the callback is waited for' });
test.run('a rated model whose call fails: the line says "Not answered: no rated model answered", and why', 0.2, async function () {
  await rate({ 'm-run': 0.9 });
  const r = await oneRun('Fail job', 'failjob');
  return (r.line.indexOf('from:') === 0 && r.line.indexOf('Not answered: no rated model answered') !== -1 && /boomword|500/.test(r.line)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a model the provider says is not loaded is not switched to: the line names the loaded one', 0.2, async function () {
  await rate({ 'm-idle': 0.9 });
  const r = await oneRun('Idle job', 'idlejob');
  return (r.line.indexOf('from: Idle job') === 0 && r.line.indexOf('m-held') !== -1 && completions('idlejob').length === 0) || false;
}, test.limit.slow, { why: 'the provider is asked' });
// Test 4: "The higher model busy with a long request, Review pressed twice: the second line says "Not answered: busy" at once and no other
// model was asked." (point 5: "the run never moves on to a paid model")
test.run('the higher model busy with a long request, run twice: the second says "not answered, busy" at once, and no other model was asked', 0.2, async function () {
  await rate({ 'm-busy': 0.9, 'm-second': 0.4 });
  const first = await oneRunStarted('Busy first', 'busyfirst slowjob');
  if (!first) return false;
  await until(function () { return Promise.resolve(wentTo('busyfirst').length > 0); }, 10000);
  const began = Date.now();
  // The second run has a callback verb of its own: the first one's, Desk's chat.reply, is active, and the agent refuses a second run for it.
  const second = await keptRun('Busy second', 'busysecond');
  const at = Date.now() - began;
  N.busyFirst = first;
  return (!!second && second.head.mode === 'not answered' && second.head.why === 'busy' && at < 12000 && completions('busysecond').length === 0 && wentTo('busyfirst').join(',') === '/busy') || false;
}, test.limit.long, { why: 'the first request is long' });
test.run('the busy model\'s long request still answers when it is done', 0.2, async function () {
  if (!N.busyFirst) return false;
  return ((await jobLine(N.busyFirst.item, 40000)) === 'from: Busy first/m-busy/busy-run\n\nanswerword') || false;
}, test.limit.long, { why: 'the stand-in takes 14 seconds' });
test.run('characters a chat line refuses are taken out of the answer, line breaks and tabs kept', 0.2, async function () {
  await rate({ 'm-run': 0.9 });
  const r = await oneRun('Dirty job', 'dirtyjob');
  return (r.line === 'from: Dirty job/m-run/local-run\n\nabc\nd\te') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// goal/G49.49, point 12; Andy: "can a failure please post the failure in the chat?" and box v15, point 10: ""Not delivered" is the
// same" (a not-answered reply whose why says it).
test.run('an answer too long for a chat line is followed by one line saying it was not delivered, and why', 0.2, async function () {
  const r = await oneRun('Long job', 'longjob');
  await sleep(4000);
  const all = (await lines(r.item)).filter(function (t) { return t.indexOf('from:') === 0; });
  return (all.length === 1 && all[0].indexOf('from: Long job/m-run/local-run\n\n') === 0 && all[0].indexOf('Not delivered') !== -1 && all[0].indexOf('longword') === -1 && completions('longjob').length === 1) || false;
}, test.limit.slow, { why: 'the call goes out and back, and a second line is waited for' });
// "A callback that surely did not arrive, nothing answering at all, is tried again for a minute": the desk is off as the model
// answers, and on again some seconds later.
test.run('a callback that nothing answers is tried again, and lands when the app is back, the model asked once', 0.2, async function () {
  const item = await newItem();
  const job = await newJob('Late job', 'latejob');
  if (!item || !job) return false;
  await door('spirit.app.active', { key: 'spirit.app.desk', active: false });
  const ran = await runInto(job, item, {});
  await sleep(8000);
  await door('spirit.app.active', { key: 'spirit.app.desk', active: true });
  const line = ran.ok ? await jobLine(item, 45000) : '';
  return (line === 'from: Late job/m-run/local-run\n\nanswerword' && completions('latejob').length === 1) || false;
}, test.limit.long, { why: 'the desk is switched off and on' });
// THE TEMPERATURE OF A JOB (goal/G49.51, box v18, point 11 and test 10: "sent to the model as temperature only when set, by a job's run ...
// and left out of the request when not set, so the model's own default holds. Unset is -1, what a new row holds; 0 is a value."; "A job
// with temperature 0.3, run: the model is asked with temperature 0.3; a job with none: the request holds no temperature").
test.run('a job with temperature 0.3, run, asks the model with temperature 0.3', 0.2, async function () {
  const r = await keptRun('Warm job', 'warmjob', { temperature: 0.3 });
  const asked = completions('warmjob');
  return (r !== null && asked.length === 1 && asked[0].body.temperature === 0.3) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a job with temperature 0 asks with temperature 0, a value', 0.2, async function () {
  const r = await keptRun('Cold job', 'coldjob', { temperature: 0 });
  const asked = completions('coldjob');
  return (r !== null && asked.length === 1 && asked[0].body.temperature === 0) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a job with no temperature, or -1, asks the model with no temperature in the request', 0.2, async function () {
  const a = await keptRun('Plain temp job', 'plaintempjob', {});
  const b = await keptRun('Unset temp job', 'unsettempjob', { temperature: -1 });
  const x = completions('plaintempjob'), y = completions('unsettempjob');
  const warm = await keptRun('Warmer temp job', 'warmertempjob', { temperature: 0.8 });
  const w = completions('warmertempjob');
  return (a !== null && b !== null && warm !== null && x.length === 1 && y.length === 1 && w.length === 1 && w[0].body.temperature === 0.8 && !('temperature' in x[0].body) && !('temperature' in y[0].body)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// The wrapper's reply to a callback refused: nothing here.
// oneRunStarted: a run begun and not waited for, { item }.
async function oneRunStarted(label, header) {
  const item = await newItem();
  const job = await newJob(label, header);
  if (!item || !job) return null;
  const ran = await runInto(job, item, {});
  return ran.ok ? { item: item } : null;
}

// ── STEP 3 OF goal/G49.58 (box v16): the run takes files, caps and cuts a long answer, and its callback argument is a type ──
// Andy, 2026-12-08: the run names its files as a list of agentJobFile ({ word, file }, inside run://) beside its values; the mark of a
// file in the job text is @word, a string stays &word (09:57); "1) the job assembles a prompt (no tools nothing) 2) if the reply is
// too long it is sent to the local first choice for a cap (no job needed, done internally) 3) if the response is still too long
// then the first response is cut, brutally, by bytes, and send back via the callback" and "cut the ORIGINAL response at character"
// (09:55, 09:57); "the callback argument must be defined as type" (10:19). Too long is what the payload limit says, PAYLOAD_MAX.
const LIMITS = S.requireScript('spirit/limits/script.js');
const keptRunWith = async function (label, header, more) {
  const job = await newJob(label, header);
  if (!job) return null;
  N.tag += 1;
  const tag = 'step' + N.tag;
  const ran = await door('spirit.app.agent.job.run', Object.assign({ job: job, values: {}, callback: { call: 'spirit.sink.keep', args: { tag: tag }, into: 'reply' } }, more || {}));
  if (!ran.ok) return null;
  let got = null;
  await until(async function () {
    let raw = '';
    try { raw = require('fs').readFileSync(KEPT(), 'utf8'); } catch (e) { raw = ''; }
    got = raw.split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return {}; } }).filter(function (r) { return r.tag === tag; })[0] || null;
    return !!got;
  }, 20000);
  return got ? got.reply : null;
};
test.run('job.run.json declares files as a list of the agentJobFile type', 0.5, function () {
  const files = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'job.run.json'), 'utf8')).request.files;
  return (Array.isArray(files) && files.length === 1 && String(files[0]).indexOf('spirit/type/object/agentJobFile/script.js') === 0) || false;
}, test.limit.quick);
test.run('a file named in files is put in for its @word, and a value for its &word, in the one message the model is asked', 0.5, async function () {
  fs.mkdirSync(path.join(N.node.run, 'spirit', 'zz'), { recursive: true });
  fs.writeFileSync(path.join(N.node.run, 'spirit', 'zz', 'docs.md'), 'DOCSFILEBODY');
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Files job', 'filesjob Is @docs true of &code', { values: { code: 'CODEVALUE' }, files: [{ word: 'docs', file: 'spirit/zz/docs.md' }] });
  const asked = completions('filesjob');
  const m = (asked[0] && asked[0].body && asked[0].body.messages) || [];
  return (!!k && asked.length === 1 && m.length === 1 && m[0].content === 'filesjob Is DOCSFILEBODY true of CODEVALUE') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// Andy, 2026-12-09: "We have the agent run-job service ALWAYS strip the comments out of a *.js file, NOT DELETING THEM YET, and see what happens."
// "the only place that holds truth in a script is the code." A .js file named in files goes into the message without its comments, its code whole.
test.run('a .js file named in files is put in without its comments: whole-line, trailing and block gone, the code and a // inside a string kept', 0.5, async function () {
  fs.mkdirSync(path.join(N.node.run, 'spirit', 'zz'), { recursive: true });
  fs.writeFileSync(path.join(N.node.run, 'spirit', 'zz', 'code.js'), "// WHOLELINEGONE\nvar a = 'http://kept.example'; // TRAILINGGONE\n/* BLOCKGONE\n still BLOCKGONE */\nvar b = 1;\n");
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Js job', 'jsjob @code', { files: [{ word: 'code', file: 'spirit/zz/code.js' }] });
  const asked = completions('jsjob');
  const m = (asked[0] && asked[0].body && asked[0].body.messages) || [];
  const said = m.length === 1 ? String(m[0].content) : '';
  return (!!k && !!said && said.indexOf("var a = 'http://kept.example';") !== -1 && said.indexOf('var b = 1;') !== -1 && !/WHOLELINEGONE|TRAILINGGONE|BLOCKGONE/.test(said)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer that fits makes one request of the model, the cap is not asked', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Fits job', 'fitsjob');
  return (!!k && k.reply === 'answerword' && completions('fitsjob').length === 1) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer longer than the payload limit is sent to the first model of the rated list, and the callback gets what that said', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Big job', 'bigjob');
  const first = completions('bigjob')[0];
  const cap = completions('bigword bigword')[0];
  return (!!k && k.reply === 'condensedword' && !!first && !!cap && cap.url === first.url && completions('bigjob').length === 1) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
// Andy, 2026-12-08, Q1 of step 3, answer b: the cap goes to the first model of the rated list, not to the model that answered. The first
// model here (rated highest) is not loaded, so it is skipped for the answer and cannot cap; the model that answered must not stand in.
test.run('the cap goes to the first model of the rated list, not to the one that answered', 0.5, async function () {
  await rate({ 'm-idle': 0.9, 'm-second': 0.5 });
  const k = await keptRunWith('Second job', 'bigjob again');
  const capped = completions('bigword bigword');
  const text = k && typeof k.reply === 'string' ? k.reply : '';
  return (!!k && text.indexOf('bigword') === 0 && text !== 'condensedword' && !capped.some(function (x) { return /\/second\//.test(x.url); })) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer still too long after that is the original, cut at a whole character to fit the payload limit', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Huge job', 'hugejob');
  const text = k && typeof k.reply === 'string' ? k.reply : '';
  const original = 'あ'.repeat(30000);
  const bytes = Buffer.byteLength(text);
  return (text !== '' && original.indexOf(text) === 0 && text.indexOf('�') === -1 && bytes <= LIMITS.PAYLOAD_MAX && bytes > LIMITS.PAYLOAD_MAX / 2) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
// Andy, 2026-12-08, Q2 of step 3, answer a: the cut answer is made a bit smaller so the whole message, the answer with its head, fits.
test.run('the cut answer with its head, as the callback is handed them, fits the payload limit together', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Whole job', 'hugejob whole');
  return (!!k && typeof k.reply === 'string' && k.reply !== '' && Buffer.byteLength(JSON.stringify(k)) <= LIMITS.PAYLOAD_MAX) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
// ── STEP 4 OF goal/G49.58: a job is a file (Andy, 2026-12-08 10:08) ──
// "every <branch> may have a sub-folder set <branch>/cognitive/job/ that contains <name>.json files for job, primarily the prompt.
// (optionally temparature and max_tokens", "the run verb accepts filenames for that format */cognitive/job/<name>.json as a standard
// argument", "throw out the job table in agent". The argument is called job here, a file name in run:// (cw's box: run takes a job
// file instead of an id; the name job is mine and open). These tests plant their job files in the scratch node's run folder, so
// none of them uses the job table that goes.
const keptRunFile = async function (file, more) {
  N.tag += 1;
  const tag = 'file' + N.tag;
  const ran = await door('spirit.app.agent.job.run', Object.assign({ job: file, values: {}, callback: { call: 'spirit.sink.keep', args: { tag: tag }, into: 'reply' } }, more || {}));
  if (!ran.ok) return { refused: true, reply: null };
  let got = null;
  await until(async function () {
    let raw = '';
    try { raw = require('fs').readFileSync(KEPT(), 'utf8'); } catch (e) { raw = ''; }
    got = raw.split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return {}; } }).filter(function (r) { return r.tag === tag; })[0] || null;
    return !!got;
  }, 20000);
  return { refused: false, reply: got ? got.reply : null };
};
const plantJob = function (rel, o) {
  const at = path.join(N.node.run, rel);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, typeof o === 'string' ? o : JSON.stringify(o));
};
test.run('job.run.json takes a job file, named job, and no longer an id', 0.5, function () {
  const req = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'job.run.json'), 'utf8')).request;
  return (typeof req.job === 'string' && !('id' in req)) || false;
}, test.limit.quick);
test.run('a run of a job file asks the model its prompt with the values in, with the file\'s temperature and token limit', 0.5, async function () {
  plantJob('spirit/zz/cognitive/job/say.json', { prompt: 'filejob say &word', temperature: 0.3, maxTokens: 50 });
  await rate({ 'm-run': 0.5 });
  const k = await keptRunFile('spirit/zz/cognitive/job/say.json', { values: { word: 'WORDVALUE' } });
  const asked = completions('filejob');
  const b = (asked[0] && asked[0].body) || {};
  const m = b.messages || [];
  return (!k.refused && !!k.reply && k.reply.reply === 'answerword' && asked.length === 1 && m.length === 1 && m[0].content === 'filejob say WORDVALUE' && b.temperature === 0.3 && b.max_tokens === 50) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a job file with a prompt alone asks the model with no temperature and no token limit', 0.5, async function () {
  plantJob('spirit/zz/cognitive/job/bare.json', { prompt: 'barefilejob' });
  await rate({ 'm-run': 0.5 });
  const k = await keptRunFile('spirit/zz/cognitive/job/bare.json');
  const b = (completions('barefilejob')[0] || {}).body || {};
  return (!k.refused && !!k.reply && !('temperature' in b) && !('max_tokens' in b)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a right job file is taken, and a file that is no job file, a missing one, and one that is not a cognitiveJob are refused, and the model is asked nothing', 0.5, async function () {
  plantJob('spirit/zz/other/note.json', { prompt: 'notajobfile' });
  plantJob('spirit/zz/cognitive/job/empty.json', { temperature: 0.3 });
  // The run of a right job file is taken, so the refusals below are the file's and not the verb's refusal of everything.
  plantJob('spirit/zz/cognitive/job/right.json', { prompt: 'rightfilejob' });
  const right = await keptRunFile('spirit/zz/cognitive/job/right.json');
  const outside = await keptRunFile('spirit/zz/other/note.json');
  const missing = await keptRunFile('spirit/zz/cognitive/job/nothere.json');
  const invalid = await keptRunFile('spirit/zz/cognitive/job/empty.json');
  return (!right.refused && outside.refused && missing.refused && invalid.refused && completions('notajobfile').length === 0) || false;
}, test.limit.slow, { why: 'three runs are refused one after another' });
test.run('what the callback is handed passes the agentReply type', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Typed job', 'typedjob');
  return (!!k && S.checkArgs('t', { v: 'spirit/type/object/agentReply/script.js' }, { v: k }) === null) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
// ── STEP 5 OF goal/G49.58: job.run refuses a callback verb that is already active, and has a time budget ──
// Andy, 2026-12-08 12:55: "the agent app should instantly refuse any run request for a callback address that's already active."
// 12:56: "the args don't matter, the address is the callback verb". 13:01: "yes, put the timeout safeguards as well, 10 minutes sounds
// fine", the time budget part of the call. The box (v28): the optional argument timeBudget, whole seconds, default 600; when it runs
// out the callback is made as not answered, why too slow, with an empty reply, and the callback verb is free again; the refusal
// is named already-running (cw's name). An AGENT RUN is one call of job.run, one prompt.
const startKept = function (file, tag, more) {
  return door('spirit.app.agent.job.run', Object.assign({ job: file, values: {}, callback: { call: 'spirit.sink.keep', args: { tag: tag }, into: 'reply' } }, more || {}));
};
const keptReply = async function (tag, ms) {
  let got = null;
  await until(async function () {
    let raw = '';
    try { raw = fs.readFileSync(KEPT(), 'utf8'); } catch (e) { raw = ''; }
    got = raw.split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return {}; } }).filter(function (r) { return r.tag === tag; })[0] || null;
    return !!got;
  }, ms || 20000);
  return got ? got.reply : null;
};
test.run('job.run takes an optional timeBudget in whole seconds: none is right, 5 is right, 1.5 and a word are refused', 0.5, function () {
  const req = JSON.parse(fs.readFileSync(FILEJ, 'utf8')).request;
  const ok = function (a) { return S.checkArgs('job.run', req, Object.assign({ job: 'spirit/zz/cognitive/job/x.json', values: { word: 'w' }, callback: callback() }, a)); };
  return ('timeBudget' in req && ok({}) === null && ok({ timeBudget: 5 }) === null && ok({ timeBudget: 1.5 }) !== null && ok({ timeBudget: 'soon' }) !== null) || false;
}, test.limit.quick);
test.run('an agent run whose answer is not in when its time budget runs out makes its callback as not answered, too slow, with an empty reply, long before the model answers', 0.5, async function () {
  plantJob('spirit/zz/cognitive/job/budget.json', { prompt: 'budgetjob slowjob' });
  await rate({ 'm-run': 0.9 });
  const began = Date.now();
  const ran = await startKept('spirit/zz/cognitive/job/budget.json', 'budget1', { timeBudget: 2 });
  if (!ran.ok) return false;
  const reply = await keptReply('budget1', 12000);
  const took = Date.now() - began;
  return (!!reply && reply.head.mode === 'not answered' && /too slow/.test(String(reply.head.why)) && reply.reply === '' && took < 10000 && completions('budgetjob').length === 1) || false;
}, test.limit.slow, { why: 'the stand-in takes 14 seconds and the budget is 2' });
test.run('once the time budget has run out, the same callback verb takes an agent run again', 0.5, async function () {
  plantJob('spirit/zz/cognitive/job/after.json', { prompt: 'afterjob' });
  let taken = false;
  await until(async function () { N.tag += 1; const r = await startKept('spirit/zz/cognitive/job/after.json', 'after' + N.tag); taken = r.ok; return taken; }, 3000);
  return taken || false;
}, test.limit.slow, { why: 'a refused run is tried again for a few seconds' });
test.run('while an agent run\'s callback verb is active, another agent run for that verb, with other args, is refused at once as already-running, and its model is not asked', 0.5, async function () {
  plantJob('spirit/zz/cognitive/job/long.json', { prompt: 'activejob slowjob' });
  plantJob('spirit/zz/cognitive/job/second.json', { prompt: 'secondactivejob' });
  await rate({ 'm-run': 0.9 });
  // A time budget is not what ends the first here: it is the model, in 14 seconds, so this test holds without the budget.
  const first = await startKept('spirit/zz/cognitive/job/long.json', 'active1');
  if (!first.ok) return false;
  const began = Date.now();
  const second = await startKept('spirit/zz/cognitive/job/second.json', 'active2');
  const at = Date.now() - began;
  N.activeFirst = true;
  return (!second.ok && JSON.stringify(second.body).indexOf('already-running') !== -1 && at < 3000 && completions('secondactivejob').length === 0) || false;
}, test.limit.slow, { why: 'the first agent run is long' });
test.run('while that callback verb is active, an agent run for another callback verb is taken', 0.5, async function () {
  if (!N.activeFirst) return false;
  plantJob('spirit/zz/cognitive/job/other.json', { prompt: 'otherverbjob' });
  const item = await newItem();
  if (!item) return false;
  const ran = await door('spirit.app.agent.job.run', { job: 'spirit/zz/cognitive/job/other.json', values: {}, callback: { call: 'spirit.app.desk.chat.reply', args: { id: item }, into: 'answer' } });
  return ran.ok || false;
}, test.limit.slow, { why: 'a run is taken while another is active' });
test.run('once that agent run is done, the same callback verb takes an agent run again', 0.5, async function () {
  if (!N.activeFirst) return false;
  const reply = await keptReply('active1', 30000);
  if (!reply) return false;
  plantJob('spirit/zz/cognitive/job/again.json', { prompt: 'againjob' });
  let taken = false;
  await until(async function () { N.tag += 1; const r = await startKept('spirit/zz/cognitive/job/again.json', 'again' + N.tag); taken = r.ok; return taken; }, 3000);
  return taken || false;
}, test.limit.long, { why: 'the first agent run takes 14 seconds' });
}
