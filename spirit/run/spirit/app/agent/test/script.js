'use strict';

// spirit/run/spirit/app/agent/test/script.js
// The tests of spirit/app/agent/script.js, and of no other module (spec: ./api.md): the agent's branch at the app's top, one
// <verb>.json beside it for each verb, and no file naming the folder it left (goal/G43.27, requirements 1, 3 and 4). Andy:
// "spirit/app/<name>/ folders are now ALMOST the same shape as spirit/jobs/ and other system api-branches, EXCEPT, api.js
// sits in a folder ./api.js", "i think the shape needs alignment.". The tree read as it is, comments stripped.
// One test.run per test (goal/G47.2).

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
const NOW = VERBS.concat(['subscribe', 'unsubscribe']);
test.run('spirit/app/agent/script.js is there, in git, with provider, model, persona and job, subscribe and unsubscribe', 0.2, function () {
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
test.run('provider.json describes the provider verb', 0.2, function () { return describes(verbJson('provider')) ? true : false; }, test.limit.quick);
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
  ['table/provider/server.js', 'provider/script.js'], ['table/provider/test/server.js', 'provider/test/script.js'],
  ['provider/anthropic/anthropic.js', 'provider/anthropic/script.js'], ['provider/anthropic/test/anthropic.js', 'provider/anthropic/test/script.js'],
  ['provider/openai/openai.js', 'provider/openai/script.js'], ['provider/openai/test/openai.js', 'provider/openai/test/script.js'],
  ['element/chatPane.js', 'element/chatPane/script.js'], ['element/test/chatPane.js', 'element/chatPane/test/script.js'],
  ['element/table/row.js', 'element/table/row/script.js'], ['element/table/test/row.js', 'element/table/row/test/script.js'],
  ['element/table/list.js', 'element/table/list/script.js'], ['element/table/test/list.js', 'element/table/list/test/script.js'],
].concat(['job', 'model', 'persona', 'provider'].reduce(function (all, t) {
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
test.run('providerOp and secret stand at spirit/app/agent/type/string/<name>/script.js, each with its test', 0.2, function () {
  return OWN_TYPES.every(function (t) { return there('type/string/' + t + '/script.js') && there('type/string/' + t + '/test/script.js'); }) || false;
}, test.limit.quick);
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
