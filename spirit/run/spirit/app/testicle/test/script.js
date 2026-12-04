'use strict';
const S = require('../../../script.js');

// spirit/run/spirit/app/testicle/test/script.js (it moves to test/script.js with the interface, goal/G49.36)
// The tests of testicle's interface, spirit/app/testicle/script.js (api.js before goal/G49.36), and of no other module (spec:
// ./script.md). Its own test, owed since the rule "every production script has its own test" (goal/G47.1, box v72). Every verb it
// lists, each argument with its rule, checked by spirit.js's own check (spirit.checkArgs). One test.run per test (goal/G47.2).
//
// A REFACTORING LIKE AGENT (goal/G49.36, box v11; Andy: "i'm wondering if this app can't be organized like agent where each table
// gets its folder"): "each of script, suite and testicle is one folder of the app and one verb, op get, set or search: the server
// writes the rows from the tree, so no caller adds or deletes one"; "script: get, and set for what classify sets today; suite:
// search, and set for what success sets today; testicle: search, and set for what set, title and hold set today"; "red is no verb:
// it is a search for red rows"; "the app keeps its own verbs: run, busy, preferences, subscribe and unsubscribe"; "the op of the
// three tables by testicleOp, in spirit.type, taking get, set and search".

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(RUN, 'spirit', 'app', 'testicle', 'script.js');
const spirit = globalThis.spirit;

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };

const W = { api: null, verbs: {}, names: [] };
const passes = function (verb, args) { return !!W.verbs[verb] && spirit.checkArgs('testicle.' + verb, W.verbs[verb], args) === null; };
const refusedAs = function (verb, args) { if (!W.verbs[verb]) return null; const r = spirit.checkArgs('testicle.' + verb, W.verbs[verb], args); return r ? r.code : ''; };
const OP = 'spirit/type/string/testicleOp/script.js';
const TABLES = ['script', 'suite', 'testicle'];
const VERBS = TABLES.concat(['run', 'busy', 'preferences', 'subscribe', 'unsubscribe']);
// The verbs that go, each folded into a table verb or, for red, into a search (box v11).
const OLD = ['red', 'hold', 'script.get', 'script.classify', 'suite.search', 'suite.success', 'testicle.search', 'testicle.set', 'testicle.title'];
const KEY = { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', test: 'a title' };

// ITS FILE LISTS THE NAMES, THE LOADER PUTS THE TABLE FROM EACH <verb>.json IN THEIR PLACE (goal/G49.42, the one place): the names
// and the file's keys copied as read (the loader puts its table and replies on this same export), the table as every caller gets it.
test.run("testicle's interface script.js loads", 0.2, async function () {
  try { W.api = require(FILE); } catch (e) { return false; }
  W.keys = Object.keys(W.api).filter(function (k) { return k !== 'client'; }).join();
  W.listed = Array.isArray(W.api.verbs) ? W.api.verbs.slice() : null;
  W.names = W.listed || [];
  let b = null; try { b = await spirit.requireScript('spirit/app/testicle/script.js'); } catch (e) { b = null; }
  W.verbs = (b && b.verbs) || {};
  return true;
}, test.limit.quick);

// ── its shape ──
// The loader places client/script.js's object on the interface's own, at .client, once the client has loaded (the new app shape).
test.run('script.js exports the list of its verbs and nothing else, its client beside it once loaded', 0.2, function () {
  if (!W.api) return false;
  return (W.keys === 'verbs' && Array.isArray(W.listed)) || false;
}, test.limit.quick);
test.run("every rule is one of spirit.js's standard rules or a type's path, a trailing question mark making it optional", 0.2, function () {
  if (!W.api || !W.names.length) return false;
  let bad = 0;
  W.names.forEach(function (v) {
    if (!isPlain(W.verbs[v])) { bad++; return; }
    Object.keys(W.verbs[v]).forEach(function (arg) {
      const raw = String(W.verbs[v][arg]);
      const rule = raw.charAt(raw.length - 1) === '?' ? raw.slice(0, -1) : raw;
      if ((spirit.ruleNames.indexOf(rule) === -1 && !/^spirit\/type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(rule))) bad++;
    });
  });
  return bad === 0 || false;
}, test.limit.quick);
test.run('script.js names exactly script, suite, testicle, run, busy, preferences, subscribe and unsubscribe', 0.2, function () {
  if (!W.api) return false;
  return W.names.slice().sort().join() === VERBS.slice().sort().join() || false;
}, test.limit.quick);
test.run('none of the old verbs is left: red, hold, script.get, script.classify, suite.search, suite.success, testicle.search, testicle.set, testicle.title', 0.2, function () {
  if (!W.api) return false;
  return OLD.every(function (v) { return !Object.prototype.hasOwnProperty.call(W.verbs, v); }) || false;
}, test.limit.quick);

// ── the three table verbs ──
test.run('script, suite and testicle each take op, required, by testicleOp', 0.4, function () {
  if (!W.api) return false;
  return TABLES.every(function (v) { return !!W.verbs[v] && W.verbs[v].op === OP && refusedAs(v, {}) === 'bad-request'; }) || false;
}, test.limit.quick);
test.run('script, suite and testicle each refuse op add and op delete: no caller adds or deletes a row', 0.4, function () {
  if (!W.api) return false;
  return TABLES.every(function (v) { return ['add', 'delete'].every(function (op) { const c = refusedAs(v, { op: op }); return c !== null && c !== ''; }); }) || false;
}, test.limit.quick);
test.run('script takes op get with a script', 0.4, function () {
  if (!W.api) return false;
  return passes('script', { op: 'get', script: 'spirit/seal/script.js' }) || false;
}, test.limit.quick);
test.run('script takes op set with what classify sets today: script, browserOnly and nodeOnly', 0.4, function () {
  if (!W.api) return false;
  return passes('script', { op: 'set', script: 'spirit/seal/script.js', browserOnly: false, nodeOnly: true }) || false;
}, test.limit.quick);
test.run('suite takes op search with its words', 0.4, function () {
  if (!W.api) return false;
  return passes('suite', { op: 'search', text: '' }) || false;
}, test.limit.quick);
test.run('suite takes op set with what success sets today: script, suite and success', 0.4, function () {
  if (!W.api) return false;
  return passes('suite', { op: 'set', script: KEY.script, suite: KEY.suite, success: true }) || false;
}, test.limit.quick);
test.run('testicle takes op search with its words', 0.4, function () {
  if (!W.api) return false;
  return passes('testicle', { op: 'search', text: '' }) || false;
}, test.limit.quick);
test.run('testicle takes op set with one test result: script, suite, test, verified, severity and testHash', 0.4, function () {
  if (!W.api) return false;
  return passes('testicle', { op: 'set', script: KEY.script, suite: KEY.suite, test: KEY.test, verified: true, severity: 0.2, testHash: 'a1b2c3' }) || false;
}, test.limit.quick);
test.run('testicle takes op set with a title change: script, suite, oldTitle and title', 0.4, function () {
  if (!W.api) return false;
  return passes('testicle', { op: 'set', script: KEY.script, suite: KEY.suite, oldTitle: 'a title', title: 'another title' }) || false;
}, test.limit.quick);
test.run('testicle takes op set with a hold: script, suite, test and holder', 0.4, function () {
  if (!W.api) return false;
  return passes('testicle', { op: 'set', script: KEY.script, suite: KEY.suite, test: KEY.test, holder: 'MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=' }) || false;
}, test.limit.quick);

// ── the app's own verbs, as they were ──
// goal/G47.1, the box: "busy": true if it is doing any work, false if it is idle. It takes nothing.
test.run('busy takes nothing', 0.2, function () {
  if (!W.api) return false;
  return (passes('busy', {}) && refusedAs('busy', { now: true }) === 'no-such-argument') || false;
}, test.limit.quick);
// goal/G47.1, box v79, 4: preferences, multiplexed: {} answers them all; interactive, a boolean, sets it; nothing else.
test.run('preferences takes nothing, or interactive as a boolean, and no other name', 0.2, function () {
  if (!W.api) return false;
  return (passes('preferences', {}) && passes('preferences', { interactive: false }) && refusedAs('preferences', { interactive: 'no' }) !== '' && refusedAs('preferences', { auto: true }) === 'no-such-argument') || false;
}, test.limit.quick);
// goal/G47.1, the run cycle: one suite run for one script, testicle (a test's title) to run up to it.
test.run("run takes a script and a suite, required, and a test's title, optional", 0.2, function () {
  if (!W.api) return false;
  return (passes('run', { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js' }) && passes('run', { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', testicle: 'a title' })
    && refusedAs('run', { script: 'spirit/seal/script.js' }) === 'bad-request') || false;
}, test.limit.quick);
test.run('subscribe takes the branch, a non-empty id, and optional run and since, and unsubscribe takes nothing', 0.2, function () {
  if (!W.api) return false;
  return (passes('subscribe', { branch: 'testicle' }) && passes('subscribe', { branch: 'testicle', run: 'r', since: 3 }) && refusedAs('subscribe', { branch: '' }) === 'bad-request'
    && passes('unsubscribe', {}) && refusedAs('unsubscribe', { branch: 'testicle' }) === 'no-such-argument') || false;
}, test.limit.quick);

// ── one .json per verb beside script.js (box v11: "one .json per verb beside script.js") ──
const APP = path.join(RUN, 'spirit', 'app', 'testicle');
const jsonOf = function (v) { try { return JSON.parse(fs.readFileSync(path.join(APP, v + '.json'), 'utf8')); } catch (e) { return null; } };
test.run('script.json, suite.json and testicle.json stand beside script.js, each describing its verb and taking op by testicleOp', 0.4, function () {
  return TABLES.every(function (v) { const j = jsonOf(v); return !!j && typeof j.description === 'string' && !!j.request && j.request.op === OP; }) || false;
}, test.limit.quick);
test.run('run.json, busy.json, preferences.json, subscribe.json and unsubscribe.json stay', 0.4, function () {
  return ['run', 'busy', 'preferences', 'subscribe', 'unsubscribe'].every(function (v) { return !!jsonOf(v); }) || false;
}, test.limit.quick);
test.run('no .json of an old verb is left: red, hold, script.get, script.classify, suite.search, suite.success, testicle.search, testicle.set, testicle.title', 0.4, function () {
  return OLD.every(function (v) { return !fs.existsSync(path.join(APP, v + '.json')); }) || false;
}, test.limit.quick);

// ── the callers move with the verbs (box v11: "the two programs that call testicle by its verbs, spirit/testicle/testReport
// (results, suite success) and spirit/testicle/scriptClassify (classify), change in the same push as the verbs, so results keep
// arriving") ── their code, comments left out, asks for none of the old verbs by name, and each sends op set to its table verb.
const codeOf = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); } catch (e) { return null; } };
const asksOld = function (c) { return OLD.some(function (v) { return c.indexOf("'" + v + "'") !== -1 || c.indexOf('"' + v + '"') !== -1; }); };
test.run('spirit/testicle/testReport asks for none of the old verbs, and sends op set to testicle and to suite', 0.4, function () {
  const c = codeOf('spirit/testicle/testReport/script.js');
  return (c !== null && !asksOld(c) && /['"]testicle['"]/.test(c) && /['"]suite['"]/.test(c) && /\bop\s*:\s*['"]set['"]/.test(c)) || false;
}, test.limit.quick);
test.run('spirit/testicle/scriptClassify asks for none of the old verbs, and sends op set to script', 0.4, function () {
  const c = codeOf('spirit/testicle/scriptClassify/script.js');
  return (c !== null && !asksOld(c) && /['"]script['"]/.test(c) && /\bop\s*:\s*['"]set['"]/.test(c)) || false;
}, test.limit.quick);

// ── TESTICLE IN THE NEW APP SHAPE (goal/G49.36, box v11: "the new app shape, as the migrated apps have it: manifest.json, script.js
// declaring the verbs, server/script.js, client/script.js, element/, a script per folder"; "testicle.js, the old start script that
// only loads server/server.js, goes: the node starts server/script.js itself, and server/server.js becomes server/script.js"; "the
// engine work in that server, the queue, the runner and the database, moves out to engine/script.js" (Andy: "yes to
// engine/script.js"); "the npm test runner, testAll.js, moves into its own folder, testAll/script.js"; "the red-analysis tool stays
// where it is, job/analyze/script.js") ── Read from the run folder, so this suite judges the same wherever it stands: test/api.js
// moves to test/script.js. The status words, words.js, are judged with the elements (step 4).
const TESTICLE = path.join(RUN, 'spirit', 'app', 'testicle');
const at = function (rel) { try { return fs.statSync(path.join(TESTICLE, rel)).isFile(); } catch (e) { return false; } };
// The box's moves, each from --> to, the tests moving with their scripts (one test file per module).
const MOVED = [
  ['api.js', 'script.js'],
  ['data.js', 'client/script.js'],
  ['server/server.js', 'server/script.js'],
  ['element.js', 'element/script.js'],
  ['testAll.js', 'testAll/script.js'],
  ['test/api.js', 'test/script.js'], ['test/api.md', 'test/script.md'],
  ['test/data.js', 'client/test/script.js'], ['test/data.md', 'client/test/script.md'],
  ['server/test/server.js', 'server/test/script.js'], ['server/test/server.md', 'server/test/script.md'],
  ['test/element.js', 'element/test/script.js'], ['test/element.md', 'element/test/script.md'],
  ['test/testAll.js', 'testAll/test/script.js'], ['test/testAll.md', 'testAll/test/script.md'],
];
// What goes with nothing in its place: the start script and its test.
const GONE = ['testicle.js', 'test/testicle.js', 'test/testicle.md'];
// What is new: the engine, its test with it.
const NEW = ['engine/script.js', 'engine/test/script.js', 'engine/test/script.md'];
// What stays: the analysis tool, and the AGENTS.md of a branch.
const STAY = ['job/analyze/script.js', 'AGENTS.md'];
test.run("none of testicle's old files is left where it stood", 0.4, function () {
  return MOVED.every(function (m) { return !at(m[0]); }) || false;
}, test.limit.quick);
test.run("each of testicle's files stands where the box moves it", 0.4, function () {
  return MOVED.every(function (m) { return at(m[1]); }) || false;
}, test.limit.quick);
test.run('the old start script testicle.js and its test are gone', 0.4, function () {
  return GONE.every(function (g) { return !at(g); }) || false;
}, test.limit.quick);
test.run("testicle's engine stands in engine/script.js, its test beside it", 0.4, function () {
  return NEW.every(at) || false;
}, test.limit.quick);
test.run('the analysis tool job/analyze/script.js and the AGENTS.md stay where they are', 0.4, function () {
  return STAY.every(at) || false;
}, test.limit.quick);
test.run('spirit.isAppPath takes testicle for a new-format app, and spirit.isBranchPath for a branch', 0.4, function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  // testicle.json is the testicle verb's argument file, kept beside script.json and suite.json (goal/G49.36), no old manifest.
  return (S.isAppPath('spirit/app/testicle', has, read) === true && S.isBranchPath('spirit/app/testicle', has) === true) || false;
}, test.limit.quick);
// "the node starts server/script.js itself": the app's facts, which the node reads to start a server, say a server and a face. No
// format field since the old format went (goal/G49.38): every app is the one format.
test.run("testicle's facts, as the node reads them to start it, say a server and a face", 0.4, function () {
  let facts = null;
  try { facts = S.requireScript('spirit/fs/coreFiles/script.js').appFacts(path.resolve(RUN, '..', '..'), 'spirit/app/testicle'); } catch (e) { return false; }
  return (!!facts && facts.server === true && facts.face === true) || false;
}, test.limit.quick);
test.run("the engine's work is not left in the server: server/script.js requires engine/script.js", 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(TESTICLE, 'server', 'script.js'), 'utf8'); } catch (e) { return false; }
  return c.indexOf('spirit/app/testicle/engine/script.js') !== -1 || false;
}, test.limit.quick);
test.run("no production file of the tree names testicle's old paths", 0.4, function () {
  let files = [];
  try { files = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean).map(function (x) { return x.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  const olds = ['spirit/app/testicle/testicle.json', 'spirit/app/testicle/testicle.js', 'spirit/app/testicle/api.js', 'spirit/app/testicle/data.js', 'spirit/app/testicle/element.js', 'spirit/app/testicle/server/server.js', 'spirit/app/testicle/testAll.js'];
  return files.filter(function (x) { return /\.(js|json|html|md)$/.test(x) && !/(^|\/)test\//.test(x) && fs.existsSync(path.join(RUN, x)); }).every(function (x) {
    let t = ''; try { t = fs.readFileSync(path.join(RUN, x), 'utf8'); } catch (e) { return true; }
    return olds.every(function (o) { return t.indexOf(o) === -1; });
  }) || false;
}, test.limit.slow, { why: 'it reads every file of the tree' });
