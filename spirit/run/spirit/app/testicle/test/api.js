'use strict';

// spirit/run/spirit/app/testicle/test/api.js
// The tests of spirit/app/testicle/api.js, and of no other module (spec: ./api.md). Its own test, owed since the rule "every
// production script has its own test" (goal/G47.1, box v72).
// The testicle server's family interface (goal/G32.3), where 'spirit/app/testicle/api.js' finds it: every verb it serves,
// each argument with its rule. Required as the node reads it; every verb is checked by spirit.js's own check
// (spirit.checkArgs). The server's source (testicle.js) and appServer.js are read as text only, to find each verb's handler.
// One test.run per test (goal/G47.2).

const S = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'api.js');
const spirit = globalThis.spirit;

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };

const W = { api: null, verbs: {}, names: [] };
const passes = function (verb, args) { return !!W.verbs[verb] && spirit.checkArgs('testicle.' + verb, W.verbs[verb], args) === null; };
const refusedAs = function (verb, args) { if (!W.verbs[verb]) return null; const r = spirit.checkArgs('testicle.' + verb, W.verbs[verb], args); return r ? r.code : ''; };
// suite.success since box v129-131 (Andy: "the reporter reporting fucking success/failure of the suite through a new verb
// testicle.suite.success").
const VERBS = ['busy', 'preferences', 'script.get', 'script.classify', 'suite.search', 'testicle.set', 'testicle.title', 'suite.success', 'testicle.search', 'red', 'run', 'hold', 'subscribe', 'unsubscribe'];
// No analyze among them (goal/G49.6, box v15; Andy: "analyze, the verb goes, and analyze becomes a tool script at
// spirit/app/testicle/job/analyze/script.js"): the list above is the whole interface, judged by its names below.
const SET = { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', test: 'a title', verified: true, severity: 0.2 };

test.run('testicle\'s api.js loads', 0.2, function () {
  try { W.api = require(FILE); } catch (e) { return false; }
  W.verbs = W.api.verbs || {};
  W.names = Object.keys(W.verbs);
  return true;
}, test.limit.quick);
test.run('testicle\'s api.js is spirit/app/testicle/api.js', 0.2, function () {
  return path.join(RUN, 'spirit/app/testicle/api.js') === FILE || false;
}, test.limit.quick);

// ── its shape ──
test.run('api.js exports a table of verbs and nothing else: it names no BRANCH of its own', 0.2, function () {
  if (!W.api) return false;
  return (Object.keys(W.api).join() === 'verbs' && isPlain(W.verbs)) || false;
}, test.limit.quick);
test.run('every rule is one of spirit.js\'s standard rules, a trailing question mark making it optional', 0.2, function () {
  if (!W.api) return false;
  if (!W.names.length) return false;
  let bad = 0;
  W.names.forEach(function (v) {
    if (!isPlain(W.verbs[v])) { bad++; return; }
    Object.keys(W.verbs[v]).forEach(function (arg) {
      const raw = String(W.verbs[v][arg]);
      const rule = raw.charAt(raw.length - 1) === '?' ? raw.slice(0, -1) : raw;
      // A rule may also name a type by its path (goal/G48.4, the box: "a type identifier is ALWAYS spirit.type.*").
      if ((spirit.ruleNames.indexOf(rule) === -1 && !/^spirit\/type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(rule))) bad++;
    });
  });
  return bad === 0 || false;
}, test.limit.quick);
test.run('api.js names exactly testicle\'s verbs, no more and no fewer', 0.2, function () {
  if (!W.api) return false;
  return W.names.slice().sort().join() === VERBS.slice().sort().join() || false;
}, test.limit.quick);
// "Written by hand from the handlers in testicle.js; a verb added to the server is added here, in the same commit."
// subscribe and unsubscribe are appServer's streamPublisher, which testicle.js asks for by its publisher.
test.run('each verb is a handler of testicle.js, or of appServer\'s streamPublisher, which testicle.js asks for', 0.2, function () {
  if (!W.api) return false;
  const own = fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'server', 'server.js'), 'utf8');
  const app = fs.readFileSync(path.join(RUN, 'spirit', 'server', 'app', 'script.js'), 'utf8');
  if (!/\n {2}publisher:\s*\{/.test(own)) return false;
  const esc = function (s) { return s.replace(/[.$]/g, '\\$&'); };
  const unserved = W.names.filter(function (v) {
    if (v === 'subscribe' || v === 'unsubscribe') return !new RegExp('\\ball\\.' + v + '\\s*=\\s*\\{').test(app);
    return !new RegExp('\\n {2}[\'"]?' + esc(v) + '[\'"]?:\\s*\\{\\s*\\n\\s*request:').test(own);
  });
  return unserved.length === 0 || false;
}, test.limit.quick);
test.run('testicle.js serves no verb that api.js does not list', 0.2, function () {
  if (!W.api) return false;
  const own = fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'server', 'server.js'), 'utf8');
  const served = []; const re = /\n {2}'?([a-zA-Z.]+)'?:\s*\{\s*\n\s*request:/g; let m;
  while ((m = re.exec(own))) served.push(m[1]);
  const unlisted = served.filter(function (v) { return W.names.indexOf(v) === -1; });
  return served.length > 0 && unlisted.length === 0 ? true : false;
}, test.limit.quick);

// ── each verb's arguments ──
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
test.run('red takes nothing', 0.2, function () {
  if (!W.api) return false;
  return (passes('red', {}) && refusedAs('red', { script: 'x' }) === 'no-such-argument') || false;
}, test.limit.quick);
test.run('script.get takes a name, which is a text and required', 0.2, function () {
  if (!W.api) return false;
  return (passes('script.get', { name: 'spirit/seal/script.js' }) && refusedAs('script.get', {}) === 'bad-request' && refusedAs('script.get', { name: 1 }) === 'bad-request') || false;
}, test.limit.quick);
test.run('suite.search takes its words, required, and a script, optional', 0.2, function () {
  if (!W.api) return false;
  return (passes('suite.search', { text: '' }) && passes('suite.search', { script: 'spirit/seal/script.js', text: '' }) && refusedAs('suite.search', { script: 'spirit/seal/script.js' }) === 'bad-request') || false;
}, test.limit.quick);
// goal/G47.1, the test-table cycle: one test's result, by itself (no bundling).
test.run('testicle.set takes one test\'s result, with script, suite, test, verified as true or false and severity as a number, all required', 0.2, function () {
  if (!W.api) return false;
  const without = Object.keys(SET).filter(function (k) { const a = Object.assign({}, SET); delete a[k]; return refusedAs('testicle.set', a) !== 'bad-request'; });
  return (passes('testicle.set', SET) && without.length === 0 && refusedAs('testicle.set', Object.assign({}, SET, { verified: 'yes' })) === 'bad-request'
    && refusedAs('testicle.set', Object.assign({}, SET, { severity: '0.2' })) === 'bad-request') || false;
}, test.limit.quick);
// goal/G49.6, box v18 (Andy: "i opt for the new testHash field"): "The reporter holds that function, so it sends the hash with
// each result; testicle.set takes it as an argument".
test.run('testicle.set takes testHash, the hash of the test\'s own block, beside its result', 0.4, function () {
  if (!W.api) return false;
  const v = W.verbs['testicle.set'] || {};
  return (Object.prototype.hasOwnProperty.call(v, 'testHash') && passes('testicle.set', Object.assign({}, SET, { testHash: 'a1b2c3' }))) || false;
}, test.limit.quick);
// goal/G49.7, box v6 (Andy: "green from me. verb approved. GO!"): "one new verb, testicle.hold {script, suite, test, holder?}";
// "script, suite and test, the testicle key as every testicle verb takes it ..., all three mandatory; and holder, optional".
test.run('hold takes script, suite and test, all three required, and holder, optional', 0.4, function () {
  if (!W.api) return false;
  const KEY = { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', test: 'a title' };
  const missing = ['script', 'suite', 'test'].filter(function (k) { const a = Object.assign({}, KEY); delete a[k]; return refusedAs('hold', a) !== 'bad-request'; });
  return (passes('hold', KEY) && passes('hold', Object.assign({}, KEY, { holder: 'MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=' })) && missing.length === 0
    && refusedAs('hold', Object.assign({}, KEY, { other: 'x' })) === 'no-such-argument') || false;
}, test.limit.quick);
test.run('testicle.set takes one test only and refuses a list of results', 0.2, function () {
  if (!W.api) return false;
  return refusedAs('testicle.set', Object.assign({}, SET, { tests: [] })) === 'no-such-argument' || false;
}, test.limit.quick);
test.run('testicle.search requires its words, takes script, suite, test and result as optional, and takes no from', 0.2, function () {
  if (!W.api) return false;
  return (passes('testicle.search', { text: '' }) && passes('testicle.search', { script: 'a', suite: 'b', test: 'c', result: 'red', text: '' })
    && refusedAs('testicle.search', { script: 'a' }) === 'bad-request' && refusedAs('testicle.search', { text: '', from: 10 }) === 'no-such-argument') || false;
}, test.limit.quick);
// goal/G47.1, box v129-131: {script, suite, success}, a suite's success or failure for one script.
test.run('suite.success takes script, suite and success as true or false, all required', 0.2, function () {
  if (!W.api) return false;
  const ok = { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', success: true };
  const without = Object.keys(ok).filter(function (k) { const a = Object.assign({}, ok); delete a[k]; return refusedAs('suite.success', a) !== 'bad-request'; });
  return (passes('suite.success', ok) && without.length === 0 && refusedAs('suite.success', Object.assign({}, ok, { success: 'yes' })) === 'bad-request') || false;
}, test.limit.quick);
// goal/G47.1, the run cycle: one suite run for one script, testicle (a test's title) to run up to it.
test.run('run takes a script and a suite, required, and a test\'s title, optional', 0.2, function () {
  if (!W.api) return false;
  return (passes('run', { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js' }) && passes('run', { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', testicle: 'a title' })
    && refusedAs('run', { script: 'spirit/seal/script.js' }) === 'bad-request') || false;
}, test.limit.quick);
test.run('subscribe takes the branch, a non-empty id, and optional run and since, and unsubscribe takes nothing', 0.2, function () {
  if (!W.api) return false;
  return (passes('subscribe', { branch: 'testicle' }) && passes('subscribe', { branch: 'testicle', run: 'r', since: 3 }) && refusedAs('subscribe', { branch: '' }) === 'bad-request'
    && passes('unsubscribe', {}) && refusedAs('unsubscribe', { branch: 'testicle' }) === 'no-such-argument') || false;
}, test.limit.quick);

// goal/G47.1, box v94, 1: "a new verb testicle.script.classify (arguments: script, browserOnly and nodeOnly)".
test.run('script.classify takes script, browserOnly and nodeOnly, and refuses one missing or of a wrong type', 0.2, function () {
  if (!W.api) return false;
  const ok = { script: 'spirit/seal/script.js', browserOnly: false, nodeOnly: true };
  const bad = [{ browserOnly: false, nodeOnly: true }, { script: 'spirit/seal/script.js', nodeOnly: true }, { script: 'spirit/seal/script.js', browserOnly: false }, { script: 'spirit/seal/script.js', browserOnly: 'no', nodeOnly: true }];
  return (passes('script.classify', ok) && bad.every(function (b) { return !passes('script.classify', b); })) || false;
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
  return (S.isAppPath('spirit/app/testicle', has, read) === true && !has('spirit/app/testicle/testicle.json') && S.isBranchPath('spirit/app/testicle', has) === true) || false;
}, test.limit.quick);
// "the node starts server/script.js itself": the app's facts, which the node reads to start a server, say a new-format app with a server.
test.run("testicle's facts, as the node reads them to start it, say the new format and a server", 0.4, function () {
  let facts = null;
  try { facts = S.requireScript('spirit/fs/coreFiles/script.js').appFacts(path.resolve(RUN, '..', '..'), 'spirit/app/testicle'); } catch (e) { return false; }
  return (!!facts && facts.format === 'new' && facts.server === true && facts.face === true) || false;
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
