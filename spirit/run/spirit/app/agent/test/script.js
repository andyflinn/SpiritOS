'use strict';

// spirit/run/spirit/app/agent/test/script.js
// The tests of spirit/app/agent/script.js, and of no other module (spec: ./api.md): the agent's branch at the app's top, one
// <verb>.json beside it for each verb, and no file naming the folder it left (goal/G43.27, requirements 1, 3 and 4). Andy:
// "spirit/app/<name>/ folders are now ALMOST the same shape as spirit/jobs/ and other system api-branches, EXCEPT, api.js
// sits in a folder ./api.js", "i think the shape needs alignment.". The tree read as it is, comments stripped.
// One test.run per test (goal/G47.2).

// spirit.js first (goal/G47.1 box v73).
require('../../../script.js');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const REPO = path.resolve(RUN, '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
// The tree before the move: the commit the red was written on, which holds the agent's api.js one folder down.
const BASE = '8baa09c3';
const SELF = /spirit\/app\/agent\/test\/script\.(js|md)$/;

// Line ends aside: a Windows checkout (autocrlf) holds CRLF where git holds LF.
function read(rel) { const f = path.join(RUN, rel); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : ''; }

const VERBS = ['provider', 'model', 'persona', 'job'];
// What the tests make, for the tests after them.
const X = { tracked: null, verbs: [] };

// ── the world ──
test.run('before the move, the agent\'s api.js one folder down declared provider, model, persona and job', 0.2, function () {
  const was = execSync('git show ' + BASE + ':spirit/run/spirit/app/agent/api/api.js', { cwd: REPO, encoding: 'utf8' });
  return VERBS.every(function (v) { return new RegExp('\\n\\s+' + v + ':').test(was); }) ? true : false;
}, test.limit.quick);
test.run('the tracked files on disk are read', 0.2, function () {
  X.tracked = execSync('git ls-files', { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean).filter(function (f) { return fs.existsSync(path.join(REPO, f)); });
  return X.tracked.length > 100 ? true : false;
}, test.limit.quick);

// ── 1. the agent's branch at the app's top ──
const top = path.join(RUN, 'spirit', 'app', 'agent', 'script.js');
// The four tables' verbs, and the publisher's subscribe and unsubscribe (goal/G43.32; Andy: "for now, it needs to declare
// them in api.js").
// Without provider since goal/G49.48: agent's own provider table gave way to the provider system.
const NOW = ['model', 'persona', 'job', 'subscribe', 'unsubscribe'];
test.run('spirit/app/agent/script.js is there, in git, with model, persona and job, subscribe and unsubscribe', 0.2, function () {
  if (!X.tracked) return false;
  // Its verbs by name since goal/G49.42 (the one place: each verb's request and reply are in its <verb>.json, which the loader reads).
  try { delete require.cache[top]; const v = require(top).verbs; X.verbs = Array.isArray(v) ? v.slice() : []; } catch (e) { X.verbs = []; }
  return X.tracked.indexOf('spirit/run/spirit/app/agent/script.js') !== -1 && JSON.stringify(X.verbs) === JSON.stringify(NOW)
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

// ── 3. one <verb>.json for each of the agent's verbs, as spirit/job/ has ──
test.run('spirit/job/get.json is there to serve as the shape', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'job', 'get.json')) ? true : false;
}, test.limit.quick);
// One check per verb, each its own plain title (goal/G45.6).
function verbJson(v) { let d = null; try { d = JSON.parse(read('spirit/app/agent/' + v + '.json')); } catch (e) { d = null; } return d; }
function describes(d) { return !!d && typeof d.description === 'string' && d.description.trim().length > 0; }
test.run('model.json describes the model verb', 0.2, function () { return describes(verbJson('model')) ? true : false; }, test.limit.quick);
test.run('persona.json describes the persona verb', 0.2, function () { return describes(verbJson('persona')) ? true : false; }, test.limit.quick);
test.run('job.json describes the job verb', 0.2, function () { return describes(verbJson('job')) ? true : false; }, test.limit.quick);

// ── 4. no file names the old api/ folder ──
test.run('no file names spirit/app/agent/api/', 0.2, function () {
  if (!X.tracked) return false;
  // NOT THE REPORTS (goal/G49.42): the files publishData rewrites into platform/ from testicle's rows at every publish (platform/README.md
  // and a platform folder's own files, spirit/app/publishData/cgi/script.js PUBLISHED) quote this test's own title; they name no folder.
  const REPORT = /^platform\/README\.md$|^platform\/(windows|wsl|ubuntu)\/[^/]+$/;
  const naming = X.tracked.filter(function (f) { return !SELF.test(f) && !REPORT.test(f) && /\.(js|md|json|html|txt)$/.test(f); })
    .filter(function (f) { return (/spirit\/app\/agent\/api\/|app\/agent\/api\b(?!\.js)|'agent', 'api'/).test(fs.readFileSync(path.join(REPO, f), 'utf8')); });
  return !naming.length ? true : false;
}, test.limit.quick);

// ── THE AGENT IN THE NEW APP FORMAT (goal/G49.30, box v19, Andy's Go) ──
// Each script of the box at its new place and gone from its old one, the manifest the box gives, and the app taken by its
// folders (spirit.isAppPath), no json named after it. The tests go with their scripts (box v19: "they fucking move according to
// rules"): <its new folder>/test/script.js, its .md beside it.
const A = 'spirit/app/agent/';
const MOVED = [
  ['agent.json', 'manifest.json'],
  ['server/server.js', 'engine/script.js'], ['server/test/server.js', 'engine/test/script.js'],
  ['agent.js', 'server/script.js'], ['test/agent.js', 'server/test/script.js'],
  ['data.js', 'client/script.js'], ['test/data.js', 'client/test/script.js'],
  ['api.js', 'script.js'], ['test/api.js', 'test/script.js'],
  ['element.js', 'element/script.js'], ['test/element.js', 'element/test/script.js'],
  ['table/rowTable.js', 'row/script.js'], ['table/test/rowTable.js', 'row/test/script.js'],
  ['table/job/server.js', 'job/script.js'], ['table/job/test/server.js', 'job/test/script.js'],
  ['table/model/server.js', 'model/script.js'], ['table/model/test/server.js', 'model/test/script.js'],
  ['table/persona/server.js', 'persona/script.js'], ['table/persona/test/server.js', 'persona/test/script.js'],
  ['element/chatPane.js', 'element/chatPane/script.js'], ['element/test/chatPane.js', 'element/chatPane/test/script.js'],
  ['element/table/row.js', 'element/table/row/script.js'], ['element/table/test/row.js', 'element/table/row/test/script.js'],
  ['element/table/list.js', 'element/table/list/script.js'], ['element/table/test/list.js', 'element/table/list/test/script.js'],
].concat(['job', 'model', 'persona'].reduce(function (all, t) {
  return all.concat(['row', 'list'].reduce(function (two, e) {
    return two.concat([['element/table/' + t + '/' + e + '.js', 'element/table/' + t + '/' + e + '/script.js'],
      ['element/table/' + t + '/test/' + e + '.js', 'element/table/' + t + '/' + e + '/test/script.js']]);
  }, []));
}, []));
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
test.run('spirit/app/agent/manifest.json is the box\'s: icon 🤖, label Agent, intrinsic false, and a valid manifest', 0.2, function () {
  let m = null;
  try { m = JSON.parse(read(A + 'manifest.json')); } catch (e) { m = null; }
  let valid = false;
  try { valid = S.requireScript('spirit/type/object/manifest/script.js').isValid(m) === true; } catch (e) { valid = false; }
  return (!!m && m.icon === '🤖' && m.label === 'Agent' && m.intrinsic === false && valid) || false;
}, test.limit.quick);
test.run('spirit.isAppPath takes spirit/app/agent by its folders, with no agent.json in it', 0.2, function () {
  const has = function (p) { return fs.existsSync(path.join(RUN, p)); };
  const readOf = function (p) { return read(p) || null; };
  return (!has(A + 'agent.json') && S.isAppPath('spirit/app/agent', has, readOf) === true) || false;
}, test.limit.quick);
// THE AGENT'S OWN TYPES (box v20: "non-intrinsic apps have their own <app>/type/* tree"; Andy: "how else can apps ever ship
// separately???? from separate repos??"): the two only the agent uses, providerOp and secret, in its own type tree with their
// tests, gone from spirit/type/, and nothing of the tree naming their old paths.
const OWN_TYPES = ['providerOp', 'secret'];
test.run('providerOp and secret are gone from spirit/type/string/', 0.2, function () {
  return OWN_TYPES.every(function (t) { return !fs.existsSync(path.join(RUN, 'spirit', 'type', 'string', t)); }) || false;
}, test.limit.quick);
test.run('no tracked file names spirit/type/string/providerOp or spirit/type/string/secret any more', 0.2, function () {
  let tracked = [];
  try { tracked = execSync('git ls-files -- spirit/run', { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean); } catch (e) { return false; }
  const old = /spirit\/type\/string\/(providerOp|secret)\//;
  return (tracked.length > 0 && !tracked.filter(function (f) { return /\.(js|json|md)$/.test(f) && !SELF.test(f) && fs.existsSync(path.join(REPO, f)); })
    .some(function (f) { return old.test(fs.readFileSync(path.join(REPO, f), 'utf8')); })) || false;
}, test.limit.slow, { why: 'it reads every tracked file of the run folder' });

// ── THE AGENT ON THE PROVIDER SYSTEM (goal/G49.48, box v7, Andy's Go) ──
// A scratch node with the agent switched on, and a stand-in provider of this test's own on this machine: the agent's verbs asked
// at the node's door.
const { scratchNode, until } = S.requireScript('spirit/testicle/headLessChrome/script.js');
const N = { node: null, one: '', other: '', p: '', q: '', persona: '' };

const STAND = { server: null, port: 0, asked: [], refuse: '', slow: '', lists: { '/v1/models': ['m-one', 'm-two'], '/other/v1/models': ['m-other'] } };
const parsedBody = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
function standIn(q, s) {
  let raw = '';
  q.setEncoding('utf8');
  q.on('data', function (d) { raw += d; });
  q.on('end', function () {
    const b = parsedBody(raw) || {};
    STAND.asked.push({ url: q.url, body: b });
    if (STAND.refuse === q.url || (STAND.refuse === '*' && /models$/.test(q.url))) { s.writeHead(401, { 'content-type': 'application/json' }); s.end(JSON.stringify({ detail: 'Not authenticated' })); return; }
    if (STAND.slow === q.url) { const late = setTimeout(function () { s.writeHead(200, { 'content-type': 'application/json' }); s.end(JSON.stringify({ object: 'list', data: [{ id: 'm-late' }] })); }, 15000); late.unref(); return; }
    s.writeHead(200, { 'content-type': 'application/json' });
    if (STAND.lists[q.url]) { s.end(JSON.stringify({ object: 'list', data: STAND.lists[q.url].map(function (id) { return typeof id === 'string' ? { id: id } : id; }) })); return; }
    const said = Array.isArray(b.messages) && b.messages.length ? String(b.messages[b.messages.length - 1].content) : '';
    const n = STAND.asked.filter(function (x) { return /completions$/.test(x.url); }).length;
    const answer = function () { s.end(JSON.stringify({ choices: [{ index: 0, message: { role: 'assistant', content: 'replyword' + n }, finish_reason: 'stop' }] })); };
    if (said.indexOf('slowline') !== -1) setTimeout(answer, 2500); else answer();
  });
}

test.after(async function () { try { if (STAND.server) STAND.server.close(); } catch (e) { /* gone */ } try { if (N.node) await N.node.release(); } catch (e) { /* gone */ } });
async function call(name, args) {
  if (!N.node || !N.node.up) return { status: 0, body: null };
  try {
    const r = await fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    return { status: r.status, body: parsedBody(await r.text()) };
  } catch (e) { return { status: 0, body: null }; }
}
const ok = function (r) { return r.status === 200 && !!r.body && r.body.ok !== false; };
const idOf = function (r) { return ok(r) && typeof r.body.id === 'string' ? r.body.id : ''; };
const agent = function (verb, args) { return call('spirit.app.agent.' + verb, args); };
const refused = function (r) { return !!r.body && r.status >= 400 && r.status < 500; };
// A search answers each row as {key, label}, the label the shown fields in JSON text, as the agent's tables always have.
const shownRow = function (i) { let o = {}; try { o = JSON.parse(i.label); } catch (e) { o = {}; } return Object.assign({ id: i.key }, o); };
// The model rows by their names, each read whole; null when the table was not answered.
async function models() {
  const r = await agent('model', { op: 'search', text: '' });
  if (!ok(r) || !Array.isArray(r.body.items)) return null;
  const out = {};
  for (const i of r.body.items.map(shownRow)) { const g = await agent('model', { op: 'get', id: i.id }); if (ok(g)) out[g.body.label] = Object.assign({ found: i }, g.body); }
  return out;
}
const names = function (m) { return m ? Object.keys(m).sort().join(',') : null; };
const askFill = function (provider) { return agent('model', provider === undefined ? { op: 'fill' } : { op: 'fill', provider: provider }); };
// What a fill answered, as added+removed-failed; empty when refused or not so shaped.
const counts = function (r) { return ok(r) && Array.isArray(r.body.failed) ? r.body.added + '+' + r.body.removed + '-' + r.body.failed.length : ''; };
async function fill(provider) { return counts(await askFill(provider)); }
// The one text in failed names the provider by its label and says why.
const names1 = function (r, label, why) { const f = ok(r) && r.body.failed; return Array.isArray(f) && f.length === 1 && String(f[0]).indexOf(label) !== -1 && why.test(String(f[0])); };
const failed = function (r) { return !!r.body && r.body.code === 'provider-failed'; };
const whyOf = function (r) { const b = r.body || {}; return String((b.extra && b.extra.why) || b.error || ''); };

test.run('a scratch node comes up with the agent on and two pairings of a stand-in provider', 0.2, async function () {
  STAND.server = require('http').createServer(standIn);
  await new Promise(function (r) { STAND.server.listen(0, '127.0.0.1', r); });
  const at = 'http://127.0.0.1:' + STAND.server.address().port;
  N.node = await scratchNode({ servers: ['spirit.app.agent'] });
  if (!N.node || !N.node.up) return false;
  const up = await until(async function () { return ok(await agent('DEBUG', {})); }, 30000);
  const p = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'zalpha', url: at + '/v1' }));
  const q = idOf(await call('spirit.provider.add', { icon: '🦙', label: 'zbeta', url: at + '/other/v1' }));
  N.p = p; N.q = q;
  N.one = idOf(await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: p, icon: '🅰', label: 'one', default: true }));
  N.other = idOf(await call('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: q, icon: '🅱', label: 'two' }));
  return (!!up && N.one !== '' && N.other !== '') || false;
}, test.limit.slow, { why: 'a node and the agent server are started' });
test.run('the agent answers no provider verb any more', 0.2, async function () {
  const up = ok(await agent('DEBUG', {}));
  return (up && refused(await agent('provider', { op: 'search', text: '' }))) || false;
}, test.limit.quick);
// THE PROVIDER PICKED, OR ALL (goal/G49.48, box v10, point 11: "? [provider dropdown] [Ask]"; "spirit.app.agent.model with op
// fill takes provider, a provider row's id, or nothing for all, and answers {added, removed, failed}").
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
// FILLED AS BEFORE (box point 2): a provider that answers with no model takes none away (goal/G41.18; Andy: "only if a provider
// answers with a list of more than 0 models").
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
test.run('a picked provider whose list is not in within a few seconds is refused provider-failed, saying why, its models kept', 0.2, async function () {
  STAND.slow = '/v1/models';
  const r = await askFill(N.p);
  STAND.slow = '';
  return (failed(r) && whyOf(r).length > 0 && names(await models()) === 'm-one,m-other') || false;
}, test.limit.long, { why: 'it waits out a provider that does not answer in time' });
// ONE THAT FAILS IS NAMED, THE OTHERS' MODELS ARRIVE (box v10, test 1).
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
test.run('with nothing picked, a provider too slow is named in failed, its models kept, and the others\' arrive', 0.2, async function () {
  STAND.slow = '/v1/models';
  STAND.lists['/other/v1/models'] = ['m-other', 'm-extra'];
  const r = await askFill();
  STAND.slow = '';
  const have = names(await models());
  STAND.lists['/other/v1/models'] = ['m-other'];
  const back = await fill();
  return (names1(r, 'zalpha', /./) && r.body.added === 1 && have === 'm-extra,m-one,m-other' && back === '0+1-0') || false;
}, test.limit.long, { why: 'it waits out a provider that does not answer in time' });
test.run('with nothing picked and none answering, fill is refused provider-failed, saying why, the models kept', 0.2, async function () {
  STAND.refuse = '*';
  const r = await askFill();
  STAND.refuse = '';
  return (failed(r) && /401|authenticated/i.test(whyOf(r)) && names(await models()) === 'm-one,m-other') || false;
}, test.limit.slow, { why: 'the providers are asked' });
// THE KIND OF TASK (goal/G49.48, box v13, point 14: "A model keeps the kind of task its provider names for it, such as
// text-to-image"; field task, "empty when it gives none, written by Ask").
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
// AN OLD TABLE GETS THE COLUMN (box v13: "An agent table made before the task field gets the column added at start, with
// nothing in it"). The scratch node's own agent.db is made old: the column dropped while the node is stopped.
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
  await N.node.stop();
  const file = dbFile(require('path').join(N.node.run, 'spirit', 'state'));
  if (!file) return false;
  const { DatabaseSync } = require('node:sqlite');
  let db = new DatabaseSync(file);
  if (columns(db).indexOf('task') !== -1) db.exec('ALTER TABLE "model" DROP COLUMN task');
  db.close();
  await N.node.start();
  await until(async function () { return ok(await agent('DEBUG', {})); }, 30000);
  const is = await models();
  db = new DatabaseSync(file, { readOnly: true });
  const has = columns(db).indexOf('task') !== -1;
  db.close();
  return (has && !!is && !!is['m-img'] && is['m-img'].id === was['m-img'].id && is['m-img'].task === '') || false;
}, test.limit.long, { why: 'the node is restarted' });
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
  N.persona = idOf(await agent('persona', { op: 'add', icon: '🧙', label: 'zz', persona: 'zz', model: m['m-other'].id }));
  const g = await agent('persona', { op: 'get', id: N.persona });
  return (N.persona !== '' && ok(g) && g.body.model === m['m-other'].id) || false;
}, test.limit.quick);
test.run('a job takes a model', 0.2, async function () {
  const m = await models();
  if (!m || !m['m-one']) return false;
  const id = idOf(await agent('job', { op: 'add', icon: '🧰', label: 'zz', job: 'zz', model: m['m-one'].id }));
  const g = await agent('job', { op: 'get', id: id });
  return (id !== '' && ok(g) && g.body.model === m['m-one'].id) || false;
}, test.limit.quick);
test.run('a persona naming a provider is refused', 0.2, async function () {
  return (N.persona !== '' && refused(await agent('persona', { op: 'set', id: N.persona, provider: N.persona }))) || false;
}, test.limit.quick);
test.run('a job naming a provider is refused', 0.2, async function () {
  const m = await models();
  return (!!m && !!m['m-one'] && refused(await agent('job', { op: 'add', icon: '🧰', label: 'yy', provider: m['m-one'].id }))) || false;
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
