'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const S = spirit;
const REPO = path.resolve(RUN, '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const SELF = /spirit\/app\/agent\/test\/script\.(js|md|json)$/;

function read(rel) { const f = path.join(RUN, rel); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : ''; }

const X = { tracked: null, verbs: [] };

test.run('the tracked files on disk are read', 0.2, function () {
  X.tracked = jobRun.output({ command: 'git', args: ['ls-files'], cwd: REPO }).split('\n').filter(Boolean).filter(function (f) { return fs.existsSync(path.join(REPO, f)); });
  return X.tracked.length > 100 ? true : false;
}, test.limit.quick);

const top = path.join(RUN, 'spirit', 'app', 'agent', 'script.js');
const NOW = ['persona.add', 'persona.set', 'persona.delete', 'persona.get', 'persona.search',
  'model.add', 'model.set', 'model.delete', 'model.get', 'model.search', 'model.fill',
  'job.run'];
test.run('spirit/app/agent/script.js is there, in git, with a verb for each action of persona and model, job.run, and no other', 0.2, function () {
  if (!X.tracked) return false;
  try { delete require.cache[top]; const v = require(top).verbs; X.verbs = Array.isArray(v) ? v.slice() : []; } catch (e) { X.verbs = []; }
  return X.tracked.indexOf('spirit/run/spirit/app/agent/script.js') !== -1 && JSON.stringify(X.verbs.slice().sort()) === JSON.stringify(NOW.slice().sort())
    ? true : false;
}, test.limit.quick);
test.run('spirit/app/agent/api/ is gone', 0.2, function () {
  return !fs.existsSync(path.join(RUN, 'spirit', 'app', 'agent', 'api')) ? true : false;
}, test.limit.quick);
test.run('no app keeps an ./api/ folder', 0.2, function () {
  if (!X.tracked) return false;
  const sub = X.tracked.filter(function (f) { return (/^spirit\/run\/spirit\/app\/[^/]+\/api\//).test(f); });
  return !sub.length ? true : false;
}, test.limit.quick);

test.run('spirit/job/get.json is there to serve as the shape', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'job', 'get.json')) ? true : false;
}, test.limit.quick);
function membersOf(spec) { if (typeof spec !== 'string') return spec; try { return S.requireScript(spec.replace(/\?$/, '')).members || {}; } catch (e) { return null; } }
function verbJson(v) { let d = null; try { d = JSON.parse(read('spirit/app/agent/' + v + '.json')); d.request = membersOf(d.request); d.reply = membersOf(d.reply); } catch (e) { d = null; } return d; }
function describes(d) { return !!d && typeof d.description === 'string' && d.description.trim().length > 0; }
const NEED = true, MAY = false;
function asked(want, got) {
  if (!got || typeof got !== 'object' || Array.isArray(got)) return false;
  if (JSON.stringify(Object.keys(got).sort()) !== JSON.stringify(Object.keys(want).sort())) return false;
  return Object.keys(want).every(function (k) {
    if (typeof want[k] === 'object') return asked(want[k], got[k]);
    if (typeof got[k] === 'object') return want[k] === NEED;
    return /\?$/.test(got[k]) === !want[k];
  });
}
function declares(v, request, reply, exact) {
  const d = verbJson(v);
  if (!describes(d) || !asked(request, d.request) || !d.reply || typeof d.reply !== 'object') return false;
  const has = Object.keys(d.reply);
  return exact ? JSON.stringify(has.sort()) === JSON.stringify(reply.slice().sort()) : reply.every(function (k) { return has.indexOf(k) !== -1; });
}
test.run('the verb persona.add declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('persona.add', { icon: NEED, label: NEED, persona: MAY, model: MAY, temperature: MAY }, ['id'], true);
}, test.limit.quick);
test.run('the verb persona.set declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('persona.set', { id: NEED, icon: MAY, label: MAY, persona: MAY, model: MAY, temperature: MAY }, ['id'], true);
}, test.limit.quick);
test.run('the verb persona.delete declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('persona.delete', { id: NEED }, ['id'], true);
}, test.limit.quick);
test.run('the verb persona.get declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('persona.get', { id: NEED }, ['id', 'icon', 'label', 'persona', 'model', 'temperature'], false);
}, test.limit.quick);
test.run('the verb persona.search declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('persona.search', { text: MAY, icon: MAY, label: MAY, persona: MAY, model: MAY, temperature: MAY }, ['items', 'more'], true);
}, test.limit.quick);
test.run('the verb model.add declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('model.add', { icon: MAY, label: MAY, offer: MAY, capabilities: MAY, task: MAY, useProbability: MAY }, ['id'], true);
}, test.limit.quick);
test.run('the verb model.set declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('model.set', { id: NEED, icon: MAY, label: MAY, offer: MAY, capabilities: MAY, task: MAY, useProbability: MAY }, ['id'], true);
}, test.limit.quick);
test.run('the verb model.delete declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('model.delete', { id: NEED }, ['id'], true);
}, test.limit.quick);
test.run('the verb model.get declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('model.get', { id: NEED }, ['id', 'icon', 'label', 'offer', 'capabilities', 'task', 'useProbability'], false);
}, test.limit.quick);
test.run('the verb model.search declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('model.search', { text: MAY, icon: MAY, label: MAY, offer: MAY, capabilities: MAY, task: MAY, useProbability: MAY }, ['items', 'more'], true);
}, test.limit.quick);
test.run('the verb model.fill declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('model.fill', { provider: MAY }, ['added', 'removed', 'failed'], true);
}, test.limit.quick);
test.run('the verb job.run declares in its own file its request, field by field, and its reply', 0.2, function () {
  return declares('job.run', { job: NEED, values: NEED, files: NEED, timeBudget: MAY, json: MAY, callback: { call: NEED, args: NEED, into: NEED } }, ['run'], true);
}, test.limit.quick);
const PROB = 'spirit/type/number/probability/script.js';
test.run('model.add, model.set and model.search declare useProbability as the type spirit.type.number.probability, a key the call may leave out', 0.2, function () {
  return ['model.add', 'model.set', 'model.search'].every(function (v) { const d = verbJson(v); return !!d && !!d.request && d.request.useProbability === PROB + '?'; }) ? true : false;
}, test.limit.quick);
test.run('model.get declares useProbability, the type spirit.type.number.probability, in its reply', 0.2, function () {
  const d = verbJson('model.get');
  return !!d && !!d.reply && d.reply.useProbability === PROB ? true : false;
}, test.limit.quick);
test.run('no job verb names a model in its request or its reply', 0.2, function () {
  return ['job.run'].every(function (v) { const d = verbJson(v); return !!d && !('model' in (d.request || {})) && !('model' in (d.reply || {})); }) ? true : false;
}, test.limit.quick);
const TEMP = 'spirit/type/number/temperature/script.js';
test.run('persona.add, persona.set and persona.search declare temperature as the type spirit.type.number.temperature, a key the call may leave out', 0.2, function () {
  return ['persona.add', 'persona.set', 'persona.search'].every(function (v) { const d = verbJson(v); return !!d && !!d.request && d.request.temperature === TEMP + '?'; }) ? true : false;
}, test.limit.quick);
test.run('persona.get declares temperature, the type spirit.type.number.temperature, in their reply', 0.2, function () {
  return ['persona.get'].every(function (v) { const d = verbJson(v); return !!d && !!d.reply && d.reply.temperature === TEMP; }) ? true : false;
}, test.limit.quick);
test.run('persona.add and persona.set still declare a model', 0.2, function () {
  return ['persona.add', 'persona.set'].every(function (v) { const d = verbJson(v); return !!d && !!d.request && /^spirit\/type\/string\/IDNew\/script\.js\??$/.test(String(d.request.model || '')); }) ? true : false;
}, test.limit.quick);
test.run('job.run takes what it takes today, and its description says agent picks the model and into takes the wrapped reply', 0.2, function () {
  const d = verbJson('job.run');
  return describes(d) && /picks the model/i.test(d.description) && /wrapped reply/i.test(d.description) && !/to its model/i.test(d.description) ? true : false;
}, test.limit.quick);
test.run('the old verbs persona, model and job are gone, their verb files with them', 0.2, function () {
  return X.verbs.length > 0 && ['persona', 'model', 'job'].every(function (v) { return X.verbs.indexOf(v) === -1 && !fs.existsSync(path.join(RUN, 'spirit', 'app', 'agent', v + '.json')); }) ? true : false;
}, test.limit.quick);
test.run('the op types tableOp, modelOp and jobOp are gone', 0.2, function () {
  return ['tableOp', 'modelOp', 'jobOp'].every(function (t) { return !fs.existsSync(path.join(RUN, 'spirit', 'app', 'agent', 'type', 'string', t, 'script.js')); }) ? true : false;
}, test.limit.quick);

test.run('no file names spirit/app/agent/api/', 0.2, function () {
  if (!X.tracked) return false;
  const REPORT = /^platform\/README\.md$|^platform\/(windows|wsl|ubuntu)\/[^/]+$/;
  const naming = X.tracked.filter(function (f) { return !SELF.test(f) && !REPORT.test(f) && /\.(js|md|json|html|txt)$/.test(f); })
    .filter(function (f) { return (/spirit\/app\/agent\/api\/|app\/agent\/api\b(?!\.js)|'agent', 'api'/).test(fs.readFileSync(path.join(REPO, f), 'utf8')); });
  return !naming.length ? true : false;
}, test.limit.slow, { why: 'it reads every tracked file of the repo' });

const A = 'spirit/app/agent/';
const MOVED = [
  ['agent.json', 'manifest.json'],
  ['server/server.js', 'engine/script.js'], ['server/test/server.js', 'engine/test/script.js'],
  ['agent.js', 'server/script.js'], ['test/agent.js', 'server/test/script.js'],
  ['data.js', 'client/script.js'], ['test/data.js', 'client/test/script.js'],
  ['api.js', 'script.js'], ['test/api.js', 'test/script.js'],
  ['element.js', 'element/script.js'], ['test/element.js', 'element/test/script.js'],
  ['table/rowTable.js', 'row/script.js'], ['table/test/rowTable.js', 'row/test/script.js'],
  ['table/model/server.js', 'model/script.js'], ['table/model/test/server.js', 'model/test/script.js'],
  ['table/persona/server.js', 'persona/script.js'], ['table/persona/test/server.js', 'persona/test/script.js'],
];
const there = function (rel) { return fs.existsSync(path.join(RUN, A + rel)); };
test.run('every file v19 moves is gone from its old place in spirit/app/agent', 0.2, function () {
  return MOVED.every(function (m) { return !there(m[0]); }) || false;
}, test.limit.quick);
test.run('every file v19 moves stands at its new place in spirit/app/agent', 0.2, function () {
  return MOVED.every(function (m) { return there(m[1]); }) || false;
}, test.limit.quick);
test.run('each moved test\'s .md stands beside it, as script.md, and none is left at the old place', 0.2, function () {
  const tests = MOVED.filter(function (m) { return /\/test\//.test('/' + m[0]); });
  return tests.every(function (m) { return there(m[1].replace(/script\.js$/, 'script.md')) && !there(m[0].replace(/\.js$/, '.md')); }) || false;
}, test.limit.quick);
test.run('spirit/app/agent/manifest.json is the box\'s: icon 🤖, label Agent, intrinsic true, and a valid manifest', 0.2, function () {
  let m = null;
  try { m = JSON.parse(read(A + 'manifest.json')); } catch (e) { m = null; }
  let valid = false;
  try { valid = S.requireScript('spirit/type/object/manifest/script.js').isValid(m) === true; } catch (e) { valid = false; }
  return (!!m && m.icon === '🤖' && m.label === 'Agent' && m.intrinsic === true && valid) || false;
}, test.limit.quick);
test.run('spirit.isAppPath takes spirit/app/agent by its folders, with no agent.json in it', 0.2, function () {
  const has = function (p) { return fs.existsSync(path.join(RUN, p)); };
  const readOf = function (p) { return read(p) || null; };
  return (!has(A + 'agent.json') && S.isAppPath('spirit/app/agent', has, readOf) === true) || false;
}, test.limit.quick);
const OWN_TYPES = ['providerOp', 'secret'];
test.run('providerOp and secret are gone from spirit/type/string/', 0.2, function () {
  return OWN_TYPES.every(function (t) { return !fs.existsSync(path.join(RUN, 'spirit', 'type', 'string', t)); }) || false;
}, test.limit.quick);
test.run('no tracked file names spirit/type/string/providerOp or spirit/type/string/secret any more', 0.2, function () {
  let tracked = [];
  try { tracked = jobRun.output({ command: 'git', args: ['ls-files', '--', 'spirit/run'], cwd: REPO }).split('\n').filter(Boolean); } catch (e) { return false; }
  const old = /spirit\/type\/string\/(providerOp|secret)\//;
  return (tracked.length > 0 && !tracked.filter(function (f) { return /\.(js|json|md)$/.test(f) && !SELF.test(f) && fs.existsSync(path.join(REPO, f)); })
    .some(function (f) { return old.test(fs.readFileSync(path.join(REPO, f), 'utf8')); })) || false;
}, test.limit.slow, { why: 'it reads every tracked file of the run folder' });

const { providedNode, until, labCall } = S.requireScript('spirit/testicle/headLessChrome/script.js');
const { planter } = S.requireScript('spirit/testicle/planter/script.js');
const N = { node: null, one: '', other: '', p: '', q: '', persona: '' };

const STAND = { server: null, port: 0, asked: [], refuse: '', slow: '', held: [], lists: { '/v1/models': ['m-one', 'm-two'], '/other/v1/models': ['m-other'] } };
const parsedBody = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
function standIn(q, s) {
  let raw = '';
  q.setEncoding('utf8');
  q.on('data', function (d) { raw += d; });
  q.on('end', function () {
    const b = parsedBody(raw) || {};
    STAND.asked.push({ url: q.url, body: b });
    if (STAND.refuse === q.url || (STAND.refuse === '*' && /models$/.test(q.url))) { s.writeHead(401, { 'content-type': 'application/json' }); s.end(JSON.stringify({ detail: 'Not authenticated' })); return; }
    if (STAND.slow === q.url) { STAND.held.push(s); return; }
    s.writeHead(200, { 'content-type': 'application/json' });
    if (STAND.lists[q.url]) { s.end(JSON.stringify({ object: 'list', data: STAND.lists[q.url].map(function (id) { return typeof id === 'string' ? { id: id } : id; }) })); return; }
    const said = Array.isArray(b.messages) && b.messages.length ? String(b.messages[b.messages.length - 1].content) : '';
    const n = STAND.asked.filter(function (x) { return /completions$/.test(x.url); }).length;
    const answer = function () { s.end(JSON.stringify({ choices: [{ index: 0, message: { role: 'assistant', content: 'replyword' + n }, finish_reason: 'stop' }] })); };
    answer();
  });
}

const letGo = function () { STAND.held.splice(0).forEach(function (s) { try { s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify({ object: 'list', data: [{ id: 'm-late' }] })); } catch (e) {  } }); };
const AGENT_DB = ['spirit/state/app/agent/data/agent.db', 'spirit/state/app/agent/data/agent.db-wal', 'spirit/state/app/agent/data/agent.db-shm'];
const offerDefault = async function () {
  const r = await call('spirit.provider.offer.search', { text: '', api: 'spirit/api/openaichat' });
  const d = ((ok(r) && r.body.items) || []).map(shownRow).filter(function (x) { return x && x.default; })[0];
  return d ? d.id : '';
};
test.after(async function () {
  letGo();
  try { if (STAND.server) STAND.server.close(); } catch (e) {  }
  if (!N.node || !N.node.run) return;
  if (N.oldDefault) await call('spirit.provider.offer.set', { id: N.oldDefault, default: true });
  for (const id of [N.one, N.other]) if (id) await call('spirit.provider.offer.delete', { id: id });
  for (const id of [N.p, N.q]) if (id) await call('spirit.provider.delete', { id: id });
  await agentOff();
  if (N.planted) N.planted.restore();
  await agentOn();
});
async function call(name, args) {
  if (!N.node || !N.node.up) return { status: 0, body: null };
  return labCall(N.node.port, name, args);
}
const ok = function (r) { return r.status === 200 && !!r.body && r.body.ok !== false; };
const pipeGone = function () {
  const at = spirit.requireScript('spirit/app/adapter/script.js').pipePathFor(N.node.run, 'spirit/app/agent', process.platform);
  return new Promise(function (r) { const c = require('net').connect(at); c.once('connect', function () { c.destroy(); r(false); }); c.once('error', function () { r(true); }); });
};
const agentOff = async function () {
  await call('spirit.app.active', { key: 'spirit.app.agent', active: false });
  return until(pipeGone, 30000);
};
const agentOn = async function () {
  await call('spirit.app.active', { key: 'spirit.app.agent', active: true });
  return until(async function () { return ok(await agent('debug', {})); }, 30000);
};
const idOf = function (r) { return ok(r) && typeof r.body.id === 'string' ? r.body.id : ''; };
const agent = function (verb, args) { return call('spirit.app.agent.' + verb, args); };
const refused = function (r) { return !!r.body && r.status >= 400 && r.status < 500; };
const shownRow = function (i) { let o = {}; try { o = JSON.parse(i.label); } catch (e) { o = {}; } return Object.assign({ id: i.key }, o); };
async function models() {
  const r = await agent('model.search', { text: '' });
  if (!ok(r) || !Array.isArray(r.body.items)) return null;
  const out = {};
  for (const i of r.body.items.map(shownRow)) { const g = await agent('model.get', { id: i.id }); if (ok(g)) out[g.body.label] = Object.assign({ found: i }, g.body); }
  return out;
}
const names = function (m) { return m ? Object.keys(m).sort().join(',') : null; };
const askFill = function (provider) { return agent('model.fill', provider === undefined ? {} : { provider: provider }); };
const counts = function (r) { return ok(r) && Array.isArray(r.body.failed) ? r.body.added + '+' + r.body.removed + '-' + r.body.failed.length : ''; };
async function fill(provider) { return counts(await askFill(provider)); }
const names1 = function (r, label, why) { const f = ok(r) && r.body.failed; return Array.isArray(f) && f.length === 1 && String(f[0]).indexOf(label) !== -1 && why.test(String(f[0])); };
const failed = function (r) { return !!r.body && r.body.code === 'provider-failed'; };
const whyOf = function (r) { const b = r.body || {}; return String((b.extra && b.extra.why) || b.error || ''); };

test.run('the provided node is up with the agent on, its agent table new, and two pairings of a stand-in provider', 0.2, async function () {
  STAND.server = require('http').createServer(standIn);
  await new Promise(function (r) { STAND.server.listen(0, '127.0.0.1', r); });
  const at = 'http://127.0.0.1:' + STAND.server.address().port;
  N.node = await providedNode({ servers: ['spirit.app.agent'] });
  if (!N.node || !N.node.up || !N.node.run) return false;
  if (!(await agentOff())) return false;
  N.planted = planter(N.node.run, test);
  AGENT_DB.forEach(function (rel) { N.planted.remove(rel); });
  if (!(await agentOn())) return false;
  N.oldDefault = await offerDefault();
  const up = await until(async function () { return ok(await agent('debug', {})); }, 30000);
  const p = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'zalpha', url: at + '/v1' }));
  const q = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'zbeta', url: at + '/other/v1' }));
  N.p = p; N.q = q;
  N.one = idOf(await call('spirit.provider.offer.add', { api: 'spirit/api/openaichat', provider: p, icon: '🅰', label: 'one', default: true }));
  N.other = idOf(await call('spirit.provider.offer.add', { api: 'spirit/api/openaichat', provider: q, icon: '🅱', label: 'two' }));
  return (!!up && N.one !== '' && N.other !== '') || false;
}, test.limit.long, { why: 'it restarts the provided node with a new agent table and waits for the agent server' });
test.run('the agent answers no provider verb any more', 0.2, async function () {
  const up = ok(await agent('debug', {}));
  return (up && refused(await agent('provider.search', { text: '' }))) || false;
}, test.limit.slow, { why: 'the first asks after the node restarted: the agent server answers them cold, past 500 ms on Windows' });
test.run('fill of a picked provider adds its models alone, and answers added, removed and no failure', 0.2, async function () {
  const said = await fill(N.p);
  return (said === '2+0-0' && names(await models()) === 'm-one,m-two') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('fill of the other provider adds its models and leaves the first\'s', 0.2, async function () {
  const said = await fill(N.q);
  return (said === '1+0-0' && names(await models()) === 'm-one,m-other,m-two') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('a model row keeps offer, the pairing it came from, and no providerId', 0.2, async function () {
  const m = await models();
  return (!!m && !!m['m-one'] && !!m['m-other'] && m['m-one'].offer === N.one && m['m-other'].offer === N.other && !('providerId' in m['m-one'])) || false;
}, test.limit.quick);
test.run('a model shown in a search carries offerIcon, its pairing\'s icon', 0.2, async function () {
  const m = await models();
  return (!!m && !!m['m-one'] && !!m['m-other'] && m['m-one'].found.offerIcon === '🅰' && m['m-other'].found.offerIcon === '🅱') || false;
}, test.limit.quick);
test.run('a second fill with the same list adds and removes nothing', 0.2, async function () {
  const was = await models();
  const said = await fill(N.p);
  const is = await models();
  return (said === '0+0-0' && !!was && !!is && !!was['m-one'] && !!is['m-one'] && was['m-one'].id === is['m-one'].id) || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('a model the picked provider no longer lists is removed by fill', 0.2, async function () {
  STAND.lists['/v1/models'] = ['m-one'];
  const said = await fill(N.p);
  return (said === '0+1-0' && names(await models()) === 'm-one,m-other') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('fill asks no other provider than the picked one', 0.2, async function () {
  const from = STAND.asked.length;
  const said = await fill(N.p);
  const asked = STAND.asked.slice(from).map(function (x) { return x.url; });
  return (said === '0+0-0' && asked.join(',') === '/v1/models') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('a provider that lists no model keeps the models it had', 0.2, async function () {
  STAND.lists['/v1/models'] = [];
  const said = await fill(N.p);
  STAND.lists['/v1/models'] = ['m-one'];
  return (said === '0+0-0' && names(await models()) === 'm-one,m-other') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('fill with nothing picked asks every chat provider, and adds what each lists', 0.2, async function () {
  STAND.lists['/v1/models'] = ['m-one', 'm-more'];
  STAND.lists['/other/v1/models'] = ['m-other', 'm-extra'];
  const from = STAND.asked.length;
  const said = await fill();
  const asked = STAND.asked.slice(from).map(function (x) { return x.url; }).sort();
  const have = names(await models());
  STAND.lists['/v1/models'] = ['m-one'];
  STAND.lists['/other/v1/models'] = ['m-other'];
  const back = await fill();
  return (said === '2+0-0' && asked.join(',') === '/other/v1/models,/v1/models' && have === 'm-extra,m-more,m-one,m-other' && back === '0+2-0') || false;
}, test.limit.slow, { why: 'the providers are asked' });
test.run('a fill naming no provider of the chat api is refused, provider-failed', 0.2, async function () {
  const stray = S.requireScript('spirit/relayAuth/script.js').generateIdentity('').publicKey;
  return failed(await askFill(stray)) || false;
}, test.limit.quick);
test.run('a picked provider that refuses is refused provider-failed, saying why, its models kept', 0.2, async function () {
  STAND.refuse = '/v1/models';
  const r = await askFill(N.p);
  STAND.refuse = '';
  return (failed(r) && /401|authenticated/i.test(whyOf(r)) && names(await models()) === 'm-one,m-other') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('a second Ask while one is in flight is refused at once, 409 already-in-flight, the seconds left in its words and in extra.seconds', 0.2, async function () {
  STAND.slow = '/v1/models';
  const first = askFill(N.p);
  await until(function () { return Promise.resolve(STAND.held.length > 0); }, 5000);
  const second = await askFill(N.p);
  STAND.slow = '';
  STAND.held.splice(0).forEach(function (s) { try { s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify({ object: 'list', data: STAND.lists['/v1/models'].map(function (id) { return { id: id }; }) })); } catch (e) {  } });
  await first;
  return (!!second.body && second.status === 409 && second.body.code === 'already-in-flight' && /already in flight, wait \d+ seconds/.test(whyOf(second)) && !!second.body.extra && second.body.extra.seconds > 0 && second.body.extra.seconds <= 60 && names(await models()) === 'm-one,m-other') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('with the agent\'s DEBUG on, Ask gives up on a silent provider after 600 ms, not 60 s: it is refused provider-failed, saying why, its models kept', 0.2, async function () {
  await agent('debug', { on: true });
  STAND.slow = '/v1/models';
  const t0 = Date.now();
  const r = await askFill(N.p);
  const took = Date.now() - t0;
  STAND.slow = '';
  letGo();
  await agent('debug', { on: false });
  return (failed(r) && whyOf(r).length > 0 && took >= 600 && took < 1000 && names(await models()) === 'm-one,m-other') || false;
}, test.limit.slow, { why: 'it waits out a silent provider for 600 ms' });
test.run('with nothing picked, a provider that refuses is named in failed with why, its models kept, and the others\' arrive', 0.2, async function () {
  STAND.refuse = '/v1/models';
  STAND.lists['/other/v1/models'] = ['m-other', 'm-extra'];
  const r = await askFill();
  STAND.refuse = '';
  const have = names(await models());
  STAND.lists['/other/v1/models'] = ['m-other'];
  const back = await fill();
  return (names1(r, 'zalpha', /401|authenticated/i) && r.body.added === 1 && r.body.removed === 0 && have === 'm-extra,m-one,m-other' && back === '0+1-0') || false;
}, test.limit.slow, { why: 'the providers are asked' });
test.run('with nothing picked and none answering, fill is refused provider-failed, saying why, the models kept', 0.2, async function () {
  STAND.refuse = '*';
  const r = await askFill();
  STAND.refuse = '';
  return (failed(r) && /401|authenticated/i.test(whyOf(r)) && names(await models()) === 'm-one,m-other') || false;
}, test.limit.slow, { why: 'the providers are asked' });
const IMG = { id: 'm-img', task: 'text-to-image' };
test.run('a model keeps the task its provider names for it, empty when it names none', 0.2, async function () {
  STAND.lists['/v1/models'] = ['m-one', IMG];
  const said = await fill(N.p);
  const m = await models();
  return (said === '1+0-0' && !!m && !!m['m-img'] && !!m['m-one'] && m['m-img'].task === 'text-to-image' && m['m-one'].task === '') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('a model shown in a search carries task', 0.2, async function () {
  const m = await models();
  return (!!m && !!m['m-img'] && !!m['m-one'] && m['m-img'].found.task === 'text-to-image' && m['m-one'].found.task === '') || false;
}, test.limit.quick);
test.run('a task the provider names for a model already listed is written by the next Ask, the row kept', 0.2, async function () {
  const was = await models();
  STAND.lists['/v1/models'] = [{ id: 'm-one', task: 'text-generation' }, IMG];
  const said = await fill(N.p);
  const is = await models();
  return (said === '0+0-0' && !!was && !!is && !!was['m-one'] && !!is['m-one'] && is['m-one'].id === was['m-one'].id && is['m-one'].task === 'text-generation') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('a task the provider names no more is emptied by the next Ask', 0.2, async function () {
  STAND.lists['/v1/models'] = ['m-one', IMG];
  await fill(N.p);
  const m = await models();
  return (!!m && !!m['m-one'] && m['m-one'].task === '' && !!m['m-img'] && m['m-img'].task === 'text-to-image') || false;
}, test.limit.slow, { why: 'the provider is asked' });
const dbFile = function (dir) {
  for (const e of require('fs').readdirSync(dir, { withFileTypes: true })) {
    const p = require('path').join(dir, e.name);
    if (e.isDirectory()) { const f = dbFile(p); if (f) return f; } else if (e.name === 'agent.db') return p;
  }
  return '';
};
const columns = function (db) { return db.prepare('PRAGMA table_info("model")').all().map(function (c) { return c.name; }); };
test.run('an agent table made before task gets the column at start, its rows kept with nothing in it', 0.2, async function () {
  const was = await models();
  if (!was || !was['m-img']) return false;
  if (!(await agentOff())) return false;
  const file = dbFile(require('path').join(N.node.run, 'spirit', 'state'));
  if (!file) return false;
  const { DatabaseSync } = require('node:sqlite');
  let db = new DatabaseSync(file);
  if (columns(db).indexOf('task') !== -1) db.exec('ALTER TABLE "model" DROP COLUMN task');
  db.close();
  await agentOn();
  const is = await models();
  db = new DatabaseSync(file, { readOnly: true });
  const has = columns(db).indexOf('task') !== -1;
  db.close();
  return (has && !!is && !!is['m-img'] && is['m-img'].id === was['m-img'].id && is['m-img'].task === '') || false;
}, test.limit.long, { why: 'the agent is switched off and on' });
test.run('the next Ask writes the task into it', 0.2, async function () {
  const said = await fill(N.p);
  const m = await models();
  const has = !!m && !!m['m-img'] && m['m-img'].task === 'text-to-image';
  STAND.lists['/v1/models'] = ['m-one'];
  const back = await fill(N.p);
  return (said === '0+0-0' && has && back === '0+1-0') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('a persona takes a model', 0.2, async function () {
  const m = await models();
  if (!m || !m['m-other']) return false;
  N.persona = idOf(await agent('persona.add', { icon: '🧙', label: 'zz', persona: 'zz', model: m['m-other'].id }));
  const g = await agent('persona.get', { id: N.persona });
  return (N.persona !== '' && ok(g) && g.body.model === m['m-other'].id) || false;
}, test.limit.quick);
test.run('every model a fill added has useProbability 0', 0.2, async function () {
  const m = await models();
  return (!!m && Object.keys(m).length > 0 && Object.keys(m).every(function (k) { return m[k].useProbability === 0; })) || false;
}, test.limit.quick);
test.run('a model keeps the useProbability it is set, and get and search both answer it', 0.2, async function () {
  const m = await models();
  if (!m || !m['m-one']) return false;
  const set = await agent('model.set', { id: m['m-one'].id, useProbability: 0.75 });
  const got = await agent('model.get', { id: m['m-one'].id });
  const found = await agent('model.search', { text: 'm-one' });
  const row = ok(found) ? found.body.items.map(shownRow).filter(function (r) { return r.id === m['m-one'].id; })[0] : null;
  return (ok(set) && ok(got) && got.body.useProbability === 0.75 && !!row && row.useProbability === 0.75) || false;
}, test.limit.quick);
test.run('a useProbability below 0, above 1 or no number is refused, and the model keeps the one it had', 0.2, async function () {
  const m = await models();
  if (!m || !m['m-one']) return false;
  const bad = [];
  for (const v of [-0.1, 1.5, 'high']) bad.push(await agent('model.set', { id: m['m-one'].id, useProbability: v }));
  const got = await agent('model.get', { id: m['m-one'].id });
  return (bad.every(refused) && ok(got) && got.body.useProbability === 0.75) || false;
}, test.limit.quick);
test.run('a model added with no useProbability starts at 0, and keeps the one it is added with', 0.2, async function () {
  const plain = idOf(await agent('model.add', { label: 'zz-prob-plain' }));
  const rated = idOf(await agent('model.add', { label: 'zz-prob-rated', useProbability: 1 }));
  const a = plain ? await agent('model.get', { id: plain }) : null;
  const b = rated ? await agent('model.get', { id: rated }) : null;
  if (plain) await agent('model.delete', { id: plain });
  if (rated) await agent('model.delete', { id: rated });
  return (!!a && !!b && a.body.useProbability === 0 && b.body.useProbability === 1) || false;
}, test.limit.quick);

test.run('a persona naming a provider is refused', 0.2, async function () {
  return (N.persona !== '' && refused(await agent('persona.set', { id: N.persona, provider: N.persona }))) || false;
}, test.limit.quick);
test.run('a deleted pairing leaves its model listed until the next fill', 0.2, async function () {
  const d = await call('spirit.provider.offer.delete', { id: N.other });
  const m = await models();
  return (ok(d) && !!m && !!m['m-other']) || false;
}, test.limit.quick);
test.run('the next fill, of another provider, removes the models of what is gone', 0.2, async function () {
  const said = await fill(N.p);
  return (said === '0+1-0' && names(await models()) === 'm-one') || false;
}, test.limit.slow, { why: 'the provider is asked' });
test.run('with no chat provider left, fill with nothing picked removes the gone models', 0.2, async function () {
  const d = await call('spirit.provider.offer.delete', { id: N.one });
  const said = await fill();
  return (ok(d) && said === '0+1-0' && names(await models()) === '') || false;
}, test.limit.quick);

const asOld = async function (change) {
  if (!(await agentOff())) return false;
  const file = dbFile(require('path').join(N.node.run, 'spirit', 'state'));
  if (!file) return false;
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(file);
  try { change(db); } finally { db.close(); }
  return agentOn();
};
test.run('an agent model table made before useProbability gets the column at start, its rows kept, at 0', 0.2, async function () {
  const id = idOf(await agent('model.add', { label: 'zz-old-model', useProbability: 0.5 }));
  if (!id) return false;
  const came = await asOld(function (db) { if (columns(db).indexOf('useProbability') !== -1) db.exec('ALTER TABLE "model" DROP COLUMN useProbability'); });
  const got = came ? await agent('model.get', { id: id }) : null;
  const { DatabaseSync } = require('node:sqlite');
  const look = new DatabaseSync(dbFile(require('path').join(N.node.run, 'spirit', 'state')), { readOnly: true });
  const has = columns(look).indexOf('useProbability') !== -1;
  look.close();
  return (has && !!got && ok(got) && got.body.label === 'zz-old-model' && got.body.useProbability === 0) || false;
}, test.limit.long, { why: 'the agent is switched off and on' });

const TEMP_OF = { job: { icon: '🧰', job: 'zz' }, persona: { icon: '🧙', persona: 'zz' } };
test.run('a persona added with no temperature holds -1, and get answers it', 0.2, async function () {
  const p = idOf(await agent('persona.add', { icon: '🧙', label: 'zz-temp-plain-persona', persona: 'zz' }));
  const b = p ? await agent('persona.get', { id: p }) : null;
  return (!!b && ok(b) && b.body.temperature === -1) || false;
}, test.limit.slow, { why: 'the first asks after the node restarted: the agent server answers them cold, past 500 ms on Windows' });
test.run('a persona keeps the temperature it is added with and set to, 0 and -1 included, and get and search answer it', 0.2, async function () {
  const out = [];
  for (const kind of ['persona']) {
    const id = idOf(await agent(kind + '.add', Object.assign({ label: 'zz-temp-' + kind, temperature: 0.3 }, TEMP_OF[kind])));
    const first = id ? await agent(kind + '.get', { id: id }) : null;
    const seen = [];
    for (const t of [0, 2, -1, 1.5]) {
      const set = id ? await agent(kind + '.set', { id: id, temperature: t }) : null;
      const got = set && ok(set) ? await agent(kind + '.get', { id: id }) : null;
      seen.push(!!got && ok(got) && got.body.temperature === t);
    }
    const found = id ? await agent(kind + '.search', { text: 'zz-temp-' + kind }) : null;
    const row = found && ok(found) ? found.body.items.map(shownRow).filter(function (r) { return r.id === id; })[0] : null;
    out.push(!!first && ok(first) && first.body.temperature === 0.3 && seen.every(Boolean) && !!row && row.temperature === 1.5);
  }
  return out.every(Boolean) || false;
}, test.limit.slow, { why: 'the first asks after the node restarted: the agent server answers them cold, past 500 ms on Windows' });
test.run('a temperature of 3 or below 0 other than -1, or no number, is refused naming the field, by add and by set, and the persona keeps its own', 0.2, async function () {
  const out = [];
  for (const kind of ['persona']) {
    const id = idOf(await agent(kind + '.add', Object.assign({ label: 'kk9keep-' + kind, temperature: 0.7 }, TEMP_OF[kind])));
    if (!id) { out.push(false); continue; }
    const bad = [];
    for (const v of [3, 2.1, -0.5, -2, 'hot']) {
      bad.push(await agent(kind + '.set', { id: id, temperature: v }));
      bad.push(await agent(kind + '.add', Object.assign({ label: 'rr9bad-' + kind, temperature: v }, TEMP_OF[kind])));
    }
    const got = await agent(kind + '.get', { id: id });
    const none = await agent(kind + '.search', { text: 'rr9bad-' + kind });
    out.push(bad.every(function (r) { return refused(r) && JSON.stringify(r.body).indexOf('temperature') !== -1; }) && ok(got) && got.body.temperature === 0.7 && ok(none) && !none.body.items.some(function (i) { return JSON.stringify(i).indexOf('rr9bad-' + kind) !== -1; }));
  }
  return out.every(Boolean) || false;
}, test.limit.slow, { why: 'the first asks after the node restarted: the agent server answers them cold, past 500 ms on Windows' });
test.run('a persona table made before temperature gets the column at start, its rows kept, at -1', 0.2, async function () {
  const p = idOf(await agent('persona.add', { icon: '🧙', label: 'zz-old-temp-persona', persona: 'zz', temperature: 1 }));
  if (!p) return false;
  const came = await asOld(function (db) {
    for (const t of ['persona']) {
      if (db.prepare('PRAGMA table_info("' + t + '")').all().some(function (c) { return c.name === 'temperature'; })) db.exec('ALTER TABLE "' + t + '" DROP COLUMN temperature');
    }
  });
  const b = came ? await agent('persona.get', { id: p }) : null;
  const { DatabaseSync } = require('node:sqlite');
  const look = new DatabaseSync(dbFile(require('path').join(N.node.run, 'spirit', 'state')), { readOnly: true });
  const has = ['persona'].every(function (t) { return look.prepare('PRAGMA table_info("' + t + '")').all().some(function (c) { return c.name === 'temperature'; }); });
  look.close();
  return (has && !!b && ok(b) && b.body.label === 'zz-old-temp-persona' && b.body.temperature === -1) || false;
}, test.limit.long, { why: 'the agent is switched off and on' });

test.run('The Agent app\'s manifest says intrinsic: true', 0.2, function () {
  let manifest = {};
  try { manifest = JSON.parse(read('spirit/app/agent/manifest.json')); } catch (e) { manifest = {}; }
  return manifest.intrinsic === true || false;
}, test.limit.quick);

test.run('the agent has no job verb but run: job.add, set, delete, get and search have no verb file and are not in its verbs, and job.run stays', 0.5, function () {
  const verbs = (/verbs: \[([^\]]*)\]/.exec(read('spirit/app/agent/script.js')) || [])[1] || '';
  const gone = ['add', 'set', 'delete', 'get', 'search'];
  return (gone.every(function (v) { return !fs.existsSync(path.join(RUN, 'spirit/app/agent/job.' + v + '.json')) && verbs.indexOf("'job." + v + "'") === -1; })
    && fs.existsSync(path.join(RUN, 'spirit/app/agent/job.run.json')) && verbs.indexOf("'job.run'") !== -1) || false;
}, test.limit.quick);
test.run('the agent has no job table: its job module is gone', 0.5, function () {
  return !fs.existsSync(path.join(RUN, 'spirit/app/agent/job/script.js')) || false;
}, test.limit.quick);
test.run('the Agent app shows no Jobs tab, and the Jobs list and row elements are gone', 0.5, function () {
  const tabs = read('spirit/app/agent/element/script.js');
  return (tabs.indexOf("name: 'job'") === -1 && !fs.existsSync(path.join(RUN, 'spirit/element/table/job'))) || false;
}, test.limit.quick);
