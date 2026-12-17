'use strict';


const S = require('../../../../script.js');
const test = S.requireScript('spirit/testicle/testReport/script.js');
let R = null;
const published = [];
const JOB = { label: 'Bare', job: 'say &word' };
const callback = function (n) { return { call: 'spirit.zznobranch.nothing' + (n || ''), args: {}, into: 'text' }; };
const refusal = function (a, job) { try { R.run(a, job || JOB); return ''; } catch (e) { return e.refusal === 'bad-request' ? String(e.message) : ''; } };

test.run('it hands out runs, whose answer runs a job', 0.2, function () {
  const M = S.requireScript('spirit/app/agent/run/script.js');
  if (!M || typeof M.runs !== 'function') return false;
  R = M.runs({ db: null, publish: function (x) { published.push(x); } });
  return (!!R && typeof R.run === 'function') || false;
}, test.limit.quick);
const fs = require('fs');
const path = require('path');
const FILEJ = require('path').join(__dirname, '..', '..', 'job.run.json');
const SOURCE = fs.readFileSync(require('path').join(__dirname, '..', 'script.js'), 'utf8');
const REQUEST = S.requireScript('spirit/testicle/verbRequest/script.js').shapeOf(path.resolve(__dirname, '..', '..', '..', '..', '..'), JSON.parse(fs.readFileSync(FILEJ, 'utf8')).request);
const ID = 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=';
const judged = function (a) { return S.checkArgs('job.run', REQUEST, Object.assign({ job: 'spirit/zz/cognitive/job/x.json', values: { word: 'w' }, callback: callback() }, a)); };
test.run('job.run.json declares values by the textMap type and callback.call by the route type', 0.2, function () {
  return (REQUEST.values === 'spirit/type/object/textMap/script.js' && !!REQUEST.callback && REQUEST.callback.call === 'spirit/type/string/route/script.js') || false;
}, test.limit.quick);
test.run('values that are no names with their texts are refused by the verb file\'s check', 0.4, function () {
  return [undefined, [], 'x', { word: 5 }].every(function (v) { const c = judged({ values: v }); return !!c && c.code === 'bad-request'; }) || false;
}, test.limit.quick);
test.run('a callback that is not {call, args, into}, a verb by its route, is refused by the verb file\'s check', 0.4, function () {
  const bad = [undefined, {}, { call: 'chat/add', args: {}, into: 'text' }, { call: 'spirit.a.B', args: {}, into: 'text' }, { call: 'spirit.a.b', args: [], into: 'text' }, { call: 'spirit.a.b', args: {}, into: '' }];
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
  const two = R.run({ values: { word: 'w' }, callback: callback('two') }, JOB);
  return (!!one.run && !!two.run && one.run !== two.run) || false;
}, test.limit.quick);
test.run('a callback that names no verb is given up, and published as news naming it', 0.4, async function () {
  if (!R) return false;
  const until = Date.now() + 5000;
  while (published.length < 2 && Date.now() < until) await new Promise(function (r) { setTimeout(r, 50); });
  await new Promise(function (r) { setTimeout(r, 200); });
  const n = published.filter(function (x) { return x.agentGaveUp && /^spirit\.zznobranch\.nothing(two)?$/.test(x.agentGaveUp.call) && /no verb/.test(x.agentGaveUp.why); });
  return (n.length === published.length && published.length >= 2 && published.length <= 4) || false;
}, test.limit.slow, { why: 'the given-up callbacks are waited for' });

{
const NODE = S.requireScript('spirit/testicle/headLessChrome/script.js');
const { providedNode, until, sleep, freePort } = NODE;
const N = { node: null, goal: '', models: {}, quick: null, tag: 0 };
const KEPT = function () { return path.join(N.node.run, 'spirit', 'sink', 'kept.jsonl'); };
const SINK = "'use strict';\nconst fs = require('fs');\nconst path = require('path');\n" +
  "module.exports = { verbs: { keep: {} }, keep: function (a) { fs.appendFileSync(path.join(__dirname, 'kept.jsonl'), JSON.stringify(a) + '\\n'); return {}; } };\n";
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
    if (said.indexOf('bigjob') !== -1) words = 'bigword '.repeat(4000);
    if (said.indexOf('bigword bigword') !== -1) words = 'condensedword';
    if (said.indexOf('hugejob') !== -1 || said.indexOf('\u3042\u3042\u3042') !== -1) words = '\u3042'.repeat(30000);
    if (said.indexOf('listjob') !== -1) words = JSON.stringify({ gaps: Array.from({ length: 400 }, function (_, n) { return { sentence: 'gap number ' + n, severity: 0.5, confidence: 0.5, quote: 'quote of gap number ' + n + ' padded out' }; }) });
    if (said.indexOf('fencedlistjob') !== -1) words = '```json\n' + JSON.stringify({ gaps: Array.from({ length: 400 }, function (_, n) { return { sentence: 'gap number ' + n, severity: 0.5, confidence: 0.5, quote: 'quote of gap number ' + n + ' padded out' }; }) }) + '\n```';
    if (said.indexOf('smalllistjob') !== -1) words = JSON.stringify({ gaps: [{ sentence: 'small gap', severity: 0.1, confidence: 0.2, quote: 'q' }] });
    if (said.indexOf('longjob') !== -1) words = 'longword '.repeat(400);
    if (said.indexOf('jsonask') !== -1) words = '{"ok":1}';
    if (said.indexOf('jsonprose') !== -1 && !/^\/second\//.test(q.url)) words = 'plain prose, no JSON at all';
    if (said.indexOf('jsonallprose') !== -1) words = 'plain prose, no JSON at all';
    if (said.indexOf('jsonbare') !== -1) words = '42';
    if (said.indexOf('jsonfenced') !== -1) words = '```json\n{"ok":1}\n```';
    if (said.indexOf('typedgood') !== -1) words = '{"ok":"yes"}';
    if (said.indexOf('typedwrongfirst') !== -1) words = /^\/second\//.test(q.url) ? '{"ok":"yes"}' : '{"ok":1}';
    if (said.indexOf('typedallwrong') !== -1) words = '{"ok":1}';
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
const rate = async function (ratings) {
  for (const n of Object.keys(N.models)) await door('spirit.app.agent.model.set', { id: N.models[n], useProbability: ratings[n] || 0 });
};
const newItem = async function () { const r = await door('spirit.app.desk.item.add', { goal: N.goal, title: 'a spare item' }); return r.body.id || ''; };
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
const oneRun = async function (label, header, more) {
  const item = await newItem();
  const job = await newJob(label, header, more);
  if (!item || !job) return { ran: null, line: '', item: item };
  const ran = await runInto(job, item, {});
  return { ran: ran, line: ran.ok ? await jobLine(item) : '', item: item };
};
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
  try { if (STAND.server) STAND.server.close(); } catch (e) {  }
  try { if (N.node) await N.node.release(); } catch (e) {  }
});

test.run('a scratch node with the agent and the desk on, and a model of each of five stand-in pairings and a dead one', 0.2, async function () {
  STAND.server = require('http').createServer(standIn);
  await new Promise(function (r) { STAND.server.listen(0, '127.0.0.1', r); });
  const at = 'http://127.0.0.1:' + STAND.server.address().port;
  const dead = 'http://127.0.0.1:' + await freePort() + '/v1';
  N.node = await providedNode({ servers: ['spirit.app.agent', 'spirit.app.desk'], before: function (run) {
    fs.mkdirSync(path.join(run, 'spirit', 'sink'), { recursive: true });
    fs.writeFileSync(path.join(run, 'spirit', 'sink', 'script.js'), SINK);
  } });
  if (!N.node || !N.node.up) return false;
  await until(async function () { return (await door('spirit.app.agent.model.search', {})).ok && (await door('spirit.app.desk.item.get', { id: 'goal/G0' })).body.code !== 'app-not-running'; }, 30000);
  const pairings = [['local-run', at + '/v1', false], ['second-run', at + '/second/v1', false], ['busy-run', at + '/busy/v1', true], ['idle-run', at + '/idle/v1', false], ['dead-run', dead, false]];
  const offers = {};
  for (let i = 0; i < pairings.length; i++) {
    const p = await door('spirit.provider.add', { icon: '🦙', label: pairings[i][0], url: pairings[i][1], refuseMultipleRequests: pairings[i][2] });
    const o = await door('spirit.provider.offer.add', { api: 'spirit/api/openaichat', provider: p.body.id, icon: '🅰', label: pairings[i][0], default: i === 0 });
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
test.run('a job with maxTokens 5, run on a model that answers at length: the head says "cut short", and the reply is what came', 0.2, async function () {
  const k = await keptRun('Chop job', 'chopjob', { maxTokens: 5 });
  return (!!k && !!k.head && k.head.mode === 'cut short' && k.reply === 'chopped wor') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('the reply the callback is handed is {head, reply}: the head names job, model and provider, mode "answered", a UTC startTime and an integer executionTime of at least 0, and no why; reply is the answer', 0.2, async function () {
  const k = await keptRun('Sink job', 'sinkjob');
  const h = k && k.head;
  return (!!h && h.job === 'Sink job' && h.model === 'm-run' && h.provider === 'local-run' && h.mode === 'answered' && Number.isInteger(h.startTime) && h.startTime > 0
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
test.run('two models at the same useProbability: the one with the lower label is asked first', 0.2, async function () {
  await rate({ 'm-run': 0.5, 'm-second': 0.5 });
  const a = await oneRun('Tie job', 'tiejob');
  await rate({ 'm-busy': 0.5, 'm-second': 0.5 });
  const b = await oneRun('Tie job two', 'tietwojob');
  return (a.line === 'from: Tie job/m-run/local-run\n\nanswerword' && b.line === 'from: Tie job two/m-busy/busy-run\n\nanswerword') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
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
test.run('the higher model busy with a long request, run twice: the second says "not answered, busy" at once, and no other model was asked', 0.2, async function () {
  await rate({ 'm-busy': 0.9, 'm-second': 0.4 });
  const first = await oneRunStarted('Busy first', 'busyfirst slowjob');
  if (!first) return false;
  await until(function () { return Promise.resolve(wentTo('busyfirst').length > 0); }, 10000);
  const began = Date.now();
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
test.run('an answer too long for a chat line is followed by one line saying it was not delivered, and why', 0.2, async function () {
  const r = await oneRun('Long job', 'longjob');
  await sleep(4000);
  const all = (await lines(r.item)).filter(function (t) { return t.indexOf('from:') === 0; });
  return (all.length === 1 && all[0].indexOf('from: Long job/m-run/local-run\n\n') === 0 && all[0].indexOf('Not delivered') !== -1 && all[0].indexOf('longword') === -1 && completions('longjob').length === 1) || false;
}, test.limit.slow, { why: 'the call goes out and back, and a second line is waited for' });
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
async function oneRunStarted(label, header) {
  const item = await newItem();
  const job = await newJob(label, header);
  if (!item || !job) return null;
  const ran = await runInto(job, item, {});
  return ran.ok ? { item: item } : null;
}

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
  const files = S.requireScript('spirit/testicle/verbRequest/script.js').shapeOf(path.resolve(__dirname, '..', '..', '..', '..', '..'), JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'job.run.json'), 'utf8')).request).files;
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
test.run('the cut answer with its head, as the callback is handed them, fits the payload limit together', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Whole job', 'hugejob whole');
  return (!!k && typeof k.reply === 'string' && k.reply !== '' && Buffer.byteLength(JSON.stringify(k)) <= LIMITS.PAYLOAD_MAX) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
test.run('an answer that is valid JSON and longer than the payload limit stays valid JSON: its list is cut a whole element at a time, each element one the model gave', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('List job', 'listjob');
  let said = null;
  try { said = JSON.parse(k.reply); } catch (e) { said = null; }
  const list = said && Array.isArray(said.gaps) ? said.gaps : [];
  const whole = list.every(function (g) {
    const n = /^gap number (\d+)$/.exec(String(g && g.sentence));
    return !!n && JSON.stringify(g) === JSON.stringify({ sentence: 'gap number ' + n[1], severity: 0.5, confidence: 0.5, quote: 'quote of gap number ' + n[1] + ' padded out' });
  });
  return (!!k && list.length > 0 && list.length < 400 && whole && Buffer.byteLength(JSON.stringify(k)) <= LIMITS.PAYLOAD_MAX) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer that is valid JSON and too long is not sent back to the model to be shortened: one request only', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('List again job', 'listjob again');
  return (!!k && completions('listjob again').length === 1 && completions('gap number 7').length === 0) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer that is valid JSON and fits the payload limit is handed over byte for byte', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Small list job', 'smalllistjob');
  return (!!k && k.reply === JSON.stringify({ gaps: [{ sentence: 'small gap', severity: 0.1, confidence: 0.2, quote: 'q' }] })) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('an answer that is valid JSON wrapped in a code fence and longer than the payload limit is cut a whole list element at a time as well, and still reads as JSON once the fence is taken off', 0.5, async function () {
  await rate({ 'm-run': 0.5 });
  const k = await keptRunWith('Fenced job', 'fencedlistjob');
  const body = String((k && k.reply) || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  let said = null;
  try { said = JSON.parse(body); } catch (e) { said = null; }
  const list = said && Array.isArray(said.gaps) ? said.gaps : [];
  return (!!k && list.length > 0 && list.length < 400 && list.every(function (g) { return /^gap number \d+$/.test(String(g && g.sentence)); }) && Buffer.byteLength(JSON.stringify(k)) <= LIMITS.PAYLOAD_MAX) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('job.run.json declares json as an optional boolean, by the boolean type', 0.5, function () {
  return REQUEST.json === 'spirit/type/boolean/script.js?' || false;
}, test.limit.quick);
test.run('a json that is no boolean is refused by the verb file\'s check, true and false pass', 0.5, function () {
  const bad = ['yes', 1, {}, []].every(function (v) { const c = judged({ json: v }); return !!c && c.code === 'bad-request'; });
  return (bad && judged({ json: true }) === null && judged({ json: false }) === null) || false;
}, test.limit.quick);
test.run('json true, the first model answers prose and the second JSON: the reply is the second\'s, and both were asked', 0.5, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await keptRunWith('Json next job', 'jsonask jsonprosefirst', { json: true });
  return (!!k && k.reply === '{"ok":1}' && k.head.model === 'm-second' && k.head.mode === 'answered' && wentTo('jsonprosefirst').join(',') === ',/second') || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
test.run('json absent, the first model answers prose: the reply is the prose, and no other model was asked', 0.5, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await keptRunWith('Json absent job', 'jsonask jsonproseabsent');
  return (!!k && k.reply === 'plain prose, no JSON at all' && k.head.model === 'm-run' && wentTo('jsonproseabsent').join(',') === '') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('json false, the first model answers prose: the reply is the prose, as when json is absent', 0.5, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await keptRunWith('Json false job', 'jsonask jsonprosefalse', { json: false });
  return (!!k && k.reply === 'plain prose, no JSON at all' && k.head.model === 'm-run' && wentTo('jsonprosefalse').join(',') === '') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('json true, the model is asked for JSON: its request carries response_format of type json_object', 0.8, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await keptRunWith('Json mode job', 'jsonask jsonmodeon', { json: true });
  const asked = completions('jsonmodeon');
  const f = (asked[0] && asked[0].body && asked[0].body.response_format) || {};
  return (!!k && asked.length === 1 && f.type === 'json_object') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('json absent or false, the request carries no response_format', 0.6, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const a = await keptRunWith('Json mode absent job', 'jsonask jsonmodeabsent');
  const b = await keptRunWith('Json mode false job', 'jsonask jsonmodefalse', { json: false });
  const x = completions('jsonmodeabsent');
  const y = completions('jsonmodefalse');
  return (!!a && !!b && x.length === 1 && y.length === 1 && !('response_format' in x[0].body) && !('response_format' in y[0].body)) || false;
}, test.limit.slow, { why: 'two calls go out and back' });
test.run('the openaichat complete verb declares response_format in its body', 0.6, function () {
  const body = S.requireScript('spirit/testicle/verbRequest/script.js').shapeOf(path.resolve(__dirname, '..', '..', '..', '..', '..'), JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', '..', 'api', 'openaichat', 'complete.json'), 'utf8')).request).body;
  return ('response_format' in body) || false;
}, test.limit.quick);
test.run('json true, a reply wrapped in a code fence that holds a JSON object is taken, as the model gave it', 0.5, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await keptRunWith('Json fenced job', 'jsonfenced', { json: true });
  return (!!k && k.reply === '```json\n{"ok":1}\n```' && k.head.model === 'm-run' && k.head.mode === 'answered' && wentTo('jsonfenced').join(',') === '') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('json true, a reply that is a bare number is no answer: it is a failed call, the next model is asked', 0.5, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await keptRunWith('Json bare job', 'jsonbare', { json: true });
  return (!!k && k.head.mode === 'not answered' && k.reply === '' && wentTo('jsonbare').join(',') === ',/second') || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
test.run('json true and every model answers prose: not answered, and the why names each model that was asked', 0.5, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await keptRunWith('Json all prose job', 'jsonallprose', { json: true });
  const why = String((k && k.head && k.head.why) || '');
  return (!!k && k.head.mode === 'not answered' && k.reply === '' && why.indexOf('m-run') !== -1 && why.indexOf('m-second') !== -1) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
const TYPED = { replyType: 'spirit/type/object/textMap/script.js' };
const typedRun = async function (label, header) {
  const job = await newJob(label, header, TYPED);
  if (!job) return null;
  N.tag += 1;
  const tag = 'typed' + N.tag;
  const ran = await door('spirit.app.agent.job.run', { job: job, values: {}, json: true, callback: { call: 'spirit.sink.keep', args: { tag: tag }, into: 'reply' } });
  if (!ran.ok) return null;
  let got = null;
  await until(async function () {
    let raw = '';
    try { raw = fs.readFileSync(KEPT(), 'utf8'); } catch (e) { raw = ''; }
    got = raw.split('\n').filter(Boolean).map(function (l) { try { return JSON.parse(l); } catch (e) { return {}; } }).filter(function (r) { return r.tag === tag; })[0] || null;
    return !!got;
  }, 20000);
  return got ? got.reply : null;
};
test.run('a job file naming a replyType, run with json true, an answer that passes the type: the callback is handed the head and the answer object, and no reply text', 0.6, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await typedRun('Typed good job', 'jsonask typedgood');
  return (!!k && JSON.stringify(k.answer) === '{"ok":"yes"}' && !('reply' in k) && k.head.mode === 'answered' && k.head.model === 'm-run') || false;
}, test.limit.slow, { why: 'the call goes out and back' });
test.run('a replyType and an answer of the wrong shape is a failed call as a refusal is: the next model is asked, and its answer, if it passes, is the answer', 0.6, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await typedRun('Typed wrong job', 'jsonask typedwrongfirst');
  return (!!k && JSON.stringify(k.answer) === '{"ok":"yes"}' && k.head.model === 'm-second' && wentTo('typedwrongfirst').join(',') === ',/second') || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
test.run('a replyType and every model answering the wrong shape: not answered, no answer, and the why names each model asked', 0.6, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await typedRun('Typed all wrong job', 'jsonask typedallwrong');
  const why = String((k && k.head && k.head.why) || '');
  return (!!k && k.head.mode === 'not answered' && !('answer' in k) && why.indexOf('m-run') !== -1 && why.indexOf('m-second') !== -1) || false;
}, test.limit.slow, { why: 'the call goes out and back, twice' });
test.run('a job file naming no replyType gets a reply text and no answer, as it did', 0.6, async function () {
  await rate({ 'm-run': 0.9, 'm-second': 0.4 });
  const k = await keptRunWith('Untyped job', 'jsonask typedgood', { json: true });
  return (!!k && k.reply === '{"ok":"yes"}' && !('answer' in k)) || false;
}, test.limit.slow, { why: 'the call goes out and back' });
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
  const req = S.requireScript('spirit/testicle/verbRequest/script.js').shapeOf(path.resolve(__dirname, '..', '..', '..', '..', '..'), JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'job.run.json'), 'utf8')).request);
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
  const req = S.requireScript('spirit/testicle/verbRequest/script.js').shapeOf(path.resolve(__dirname, '..', '..', '..', '..', '..'), JSON.parse(fs.readFileSync(FILEJ, 'utf8')).request);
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
