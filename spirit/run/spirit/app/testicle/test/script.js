'use strict';
const S = spirit;


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(RUN, 'spirit', 'app', 'testicle', 'script.js');
const isVendored = spirit.requireScript('spirit/path/script.js').isVendored;

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };

const W = { api: null, verbs: {}, names: [] };
const passes = function (verb, args) { return !!W.verbs[verb] && spirit.checkArgs('testicle.' + verb, W.verbs[verb], args) === null; };
const refusedAs = function (verb, args) { if (!W.verbs[verb]) return null; const r = spirit.checkArgs('testicle.' + verb, W.verbs[verb], args); return r ? r.code : ''; };
const SHAPES = {
  'script.get': ['script', 'browserOnly changed deleted hash name nodeOnly reClassify'],
  'script.set': ['script browserOnly? nodeOnly? requires?', 'browserOnly changed deleted hash name nodeOnly reClassify'],
  'script.search': ['text?', 'items more'],
  'suite.search': ['script? text? result?', 'items more'],
  'suite.set': ['script suite success reason?', 'script success suite'],
  'testicle.search': ['script? suite? test? result? text? due?', 'items more'],
  'testicle.result': ['script suite test verified severity testHash? ms?', null],
  'testicle.rename': ['script suite oldTitle title', 'renamed'],
  'testicle.hold': ['script suite test holder?', 'holder'],
};
const TABLE_VERBS = Object.keys(SHAPES);
const LAB_SLOT = 'id state holder port folder since';
const LAB = { 'lab.hand': ['files', LAB_SLOT], 'lab.restart': ['id', LAB_SLOT], 'lab.give': ['id', LAB_SLOT] };
const LAB_VERBS = Object.keys(LAB);
const VERBS = TABLE_VERBS.concat(LAB_VERBS, ['suite.whole.lab', 'testicle.time.limit', 'run.limit.get', 'run.limit.set', 'red', 'run', 'run.all', 'run.red', 'script.json.clear', 'exposed.set', 'exposed.get', 'busy', 'preferences', 'run.all.cancel']);
const OLD = ['script', 'suite', 'testicle', 'hold', 'script.classify', 'suite.success', 'testicle.set', 'testicle.title'];
const KEY = { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', test: 'a title' };

test.run("testicle's interface script.js loads", 0.2, async function () {
  try { W.api = require(FILE); } catch (e) { return false; }
  W.keys = Object.keys(W.api).filter(function (k) { return k !== 'client' && k !== 'replies'; }).join();
  W.listed = Array.isArray(W.api.verbs) ? W.api.verbs.slice() : (isPlain(W.api.verbs) ? Object.keys(W.api.verbs) : null);
  W.names = W.listed || [];
  let b = null; try { b = await spirit.requireScript('spirit/app/testicle/script.js'); } catch (e) { b = null; }
  W.verbs = Object.keys((b && b.verbs) || {}).reduce(function (o, v) { o[v] = spirit.requireScript('spirit/testicle/verbRequest/script.js').shapeOf(b.verbs[v]); return o; }, {});
  return true;
}, test.limit.quick);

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
test.run('script.js names exactly the nine table verbs, lab.hand, lab.restart and lab.give, suite.whole.lab, the run limits, red, run, runAll, run.red, scriptJson.clear, exposed.set, exposed.get, busy, preferences and run.all.cancel', 0.2, function () {
  if (!W.api) return false;
  return W.names.slice().sort().join() === VERBS.slice().sort().join() || false;
}, test.limit.quick);
test.run('none of the old verbs is left: script, suite, testicle, red, hold, script.classify, suite.success, testicle.set, testicle.title', 0.2, function () {
  if (!W.api) return false;
  return OLD.every(function (v) { return !Object.prototype.hasOwnProperty.call(W.verbs, v); }) || false;
}, test.limit.quick);

const APP = path.join(RUN, 'spirit', 'app', 'testicle');
const membersOf = function (spec) { if (typeof spec !== 'string') return spec; try { return S.requireScript(spec.replace(/\?$/, '')).members || {}; } catch (e) { return null; } };
const jsonOf = function (v) { try { const j = JSON.parse(fs.readFileSync(path.join(APP, v + '.json'), 'utf8')); j.request = membersOf(j.request); j.reply = membersOf(j.reply); return j; } catch (e) { return null; } };
const said = function (o) { return Object.keys(o || {}).map(function (k) { return k + (typeof o[k] === 'string' && /\?$/.test(o[k]) ? '?' : ''); }).sort().join(' '); };
const declares = function (v) {
  const j = jsonOf(v); const want = SHAPES[v];
  if (!j || typeof j.description !== 'string' || said(j.request) !== want[0].split(' ').sort().join(' ')) return false;
  return want[1] === null ? Object.keys(j.reply || {}).length > 0 : said(j.reply) === want[1].split(' ').sort().join(' ');
};
test.run('script.get.json declares script, answering the script row', 0.4, function () { return declares('script.get'); }, test.limit.quick);
test.run('script.set.json declares script, browserOnly?, nodeOnly? and requires?, answering the script row', 0.4, function () { return declares('script.set'); }, test.limit.quick);
test.run('suite.search.json declares script?, text? and result?, answering items and more', 0.4, function () { return declares('suite.search'); }, test.limit.quick);
test.run('suite.set.json declares script, suite, success and reason?, answering script, suite and success', 0.4, function () { return declares('suite.set'); }, test.limit.quick);
test.run('suite.whole.lab.json declares suite, answering started', 0.4, function () {
  const j = jsonOf('suite.whole.lab');
  return (!!j && typeof j.description === 'string' && said(j.request) === 'suite' && said(j.reply) === 'started') || false;
}, test.limit.quick);
test.run('testicle.search.json declares script?, suite?, test?, result?, text? and due?, answering items and more', 0.4, function () { return declares('testicle.search'); }, test.limit.quick);
test.run('testicle.result.json declares script, suite, test, verified, severity, testHash? and ms?, and the test row it answers', 0.4, function () { return declares('testicle.result'); }, test.limit.quick);
test.run('testicle.rename.json declares script, suite, oldTitle and title, answering renamed', 0.4, function () { return declares('testicle.rename'); }, test.limit.quick);
test.run('testicle.hold.json declares script, suite, test and holder?, answering holder', 0.4, function () { return declares('testicle.hold'); }, test.limit.quick);
test.run('the script verbs take what classify and a reader hand them', 0.4, function () {
  if (!W.api) return false;
  return passes('script.get', { script: KEY.script }) && passes('script.set', { script: KEY.script, browserOnly: false, nodeOnly: true }) && passes('script.set', { script: KEY.script }) ? true : false;
}, test.limit.quick);
test.run('the suite verbs take a search and a success', 0.4, function () {
  if (!W.api) return false;
  return passes('suite.search', { text: '' }) && passes('suite.set', { script: KEY.script, suite: KEY.suite, success: true }) ? true : false;
}, test.limit.quick);
test.run('the testicle verbs take a search, a result, a title change and a hold', 0.4, function () {
  if (!W.api) return false;
  return passes('testicle.search', { text: '' }) && passes('testicle.result', { script: KEY.script, suite: KEY.suite, test: KEY.test, verified: true, severity: 0.2, testHash: 'a1b2c3' }) &&
    passes('testicle.rename', { script: KEY.script, suite: KEY.suite, oldTitle: 'a title', title: 'another title' }) &&
    passes('testicle.hold', { script: KEY.script, suite: KEY.suite, test: KEY.test, holder: 'MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=' }) ? true : false;
}, test.limit.quick);
test.run('no table verb takes an op', 0.4, function () {
  if (!W.api) return false;
  return TABLE_VERBS.every(function (v) { return refusedAs(v, { op: 'search' }) === 'no-such-argument' || refusedAs(v, { op: 'search' }) === 'bad-request'; }) &&
    TABLE_VERBS.every(function (v) { const j = jsonOf(v); return !!j && !('op' in (j.request || {})); }) ? true : false;
}, test.limit.quick);
test.run('the testicle op type is gone', 0.4, function () { return !fs.existsSync(path.join(RUN, 'spirit', 'type', 'string', 'testicleOp', 'script.js')); }, test.limit.quick);

test.run('busy takes nothing', 0.2, function () {
  if (!W.api) return false;
  return (passes('busy', {}) && refusedAs('busy', { now: true }) === 'no-such-argument') || false;
}, test.limit.quick);
test.run('preferences takes nothing, or one object, preferences, of the testiclePreferences type, and no other name', 0.2, function () {
  if (!W.api) return false;
  return (passes('preferences', {}) && passes('preferences', { preferences: { interactive: false } }) && passes('preferences', { preferences: { scriptJson: true } }) && refusedAs('preferences', { preferences: { interactive: 'no' } }) !== '' && refusedAs('preferences', { interactive: false }) === 'no-such-argument' && refusedAs('preferences', { auto: true }) === 'no-such-argument') || false;
}, test.limit.quick);
test.run('preferences.json holds one request member and one reply member, both preferences, of spirit/type/object/testiclePreferences/script.js', 0.4, function () {
  const j = jsonOf('preferences');
  return (!!j && JSON.stringify(Object.keys(j.request || {})) === '["preferences"]' && JSON.stringify(Object.keys(j.reply || {})) === '["preferences"]' &&
    j.request.preferences === 'spirit/type/object/testiclePreferences/script.js?' && j.reply.preferences === 'spirit/type/object/testiclePreferences/script.js') || false;
}, test.limit.quick);
test.run("run takes a script and a suite, required, and a test's title, optional", 0.2, function () {
  if (!W.api) return false;
  return (passes('run', { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js' }) && passes('run', { script: 'spirit/seal/script.js', suite: 'spirit/seal/test/script.js', testicle: 'a title' })
    && refusedAs('run', { script: 'spirit/seal/script.js' }) === 'bad-request') || false;
}, test.limit.quick);

const labDeclares = function (v) {
  const j = jsonOf(v);
  return (!!j && typeof j.description === 'string' && said(j.request) === LAB[v][0] && said(j.reply) === LAB[v][1].split(' ').sort().join(' ')) || false;
};
test.run('lab.hand.json declares files, a textMap of the files to plant, answering one slot of the lab', 0.4, function () {
  const j = jsonOf('lab.hand');
  return (labDeclares('lab.hand') && j.request.files === 'spirit/type/object/textMap/script.js') || false;
}, test.limit.quick);
test.run('lab.restart.json and lab.give.json declare id, a word, the slot asked for, answering that slot', 0.4, function () {
  const r = jsonOf('lab.restart'); const g = jsonOf('lab.give');
  return (labDeclares('lab.restart') && labDeclares('lab.give') && r.request.id === 'spirit/type/string/word/script.js' && g.request.id === 'spirit/type/string/word/script.js') || false;
}, test.limit.quick);
test.run('a lab slot answered by a lab verb is typed: id a word, port a count, since a UTC time', 0.4, function () {
  return LAB_VERBS.every(function (v) {
    const j = jsonOf(v);
    return !!j && j.reply && j.reply.id === 'spirit/type/string/word/script.js' && j.reply.state === 'spirit/type/string/word/script.js' && j.reply.port === 'spirit/type/number/count/script.js' && j.reply.since === 'spirit/type/number/UTC/script.js';
  }) || false;
}, test.limit.quick);
test.run('the lab verbs take what a suite process or a job hands them, and refuse an op or a name they do not hold', 0.4, function () {
  if (!W.api) return false;
  return (passes('lab.hand', { files: { 'a/b.js': 'x' } }) && passes('lab.restart', { id: 'laba' }) && passes('lab.give', { id: 'laba' }) &&
    LAB_VERBS.every(function (v) { return refusedAs(v, { op: 'hand' }) === 'no-such-argument' || refusedAs(v, { op: 'hand' }) === 'bad-request'; }) &&
    refusedAs('lab.give', {}) === 'bad-request' && refusedAs('lab.restart', { id: 'laba', port: 5 }) === 'no-such-argument') || false;
}, test.limit.quick);
test.run('lab.get is not a verb', 0.4, function () {
  if (!W.api) return false;
  return (W.names.indexOf('lab.get') === -1 && !jsonOf('lab.get')) || false;
}, test.limit.quick);
test.run('run.json, busy.json and preferences.json stay', 0.4, function () {
  return ['run', 'busy', 'preferences'].every(function (v) { return !!jsonOf(v); }) || false;
}, test.limit.quick);
test.run('no .json of an old verb is left: script, suite, testicle, red, hold, script.classify, suite.success, testicle.set, testicle.title', 0.4, function () {
  return OLD.every(function (v) { return !fs.existsSync(path.join(APP, v + '.json')); }) || false;
}, test.limit.quick);

const codeOf = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); } catch (e) { return null; } };
const sendsOp = function (c) { return /\bop\s*:\s*['"]/.test(c); };
test.run('spirit/testicle/testReport sends no op, and names testicle.result and suite.set', 0.4, function () {
  const c = codeOf('spirit/testicle/testReport/script.js');
  return (c !== null && !sendsOp(c) && /testicle\.result\b/.test(c) && /suite\.set\b/.test(c)) || false;
}, test.limit.quick);
test.run('spirit/testicle/scriptClassify sends no op, and names script.set', 0.4, function () {
  const c = codeOf('spirit/testicle/scriptClassify/script.js');
  return (c !== null && !sendsOp(c) && /script\.set\b/.test(c)) || false;
}, test.limit.quick);

const TESTICLE = path.join(RUN, 'spirit', 'app', 'testicle');
const at = function (rel) { try { return fs.statSync(path.join(TESTICLE, rel)).isFile(); } catch (e) { return false; } };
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
const GONE = ['testicle.js', 'test/testicle.js', 'test/testicle.md'];
const NEW = ['engine/script.js', 'engine/test/script.js', 'engine/test/script.md'];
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
  return (S.isAppPath('spirit/app/testicle', has, read) === true && S.isBranchPath('spirit/app/testicle', has) === true) || false;
}, test.limit.quick);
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
const manifestsUnder = function (dir) {
  const out = [];
  const walk = function (d) {
    let names = [];
    try { names = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (e) {
      if (e.isDirectory()) { if (e.name !== 'test' && !isVendored(path.join(d, e.name))) walk(path.join(d, e.name)); } else if (e.name === 'manifest.json') out.push(path.join(d, e.name));
    });
  };
  walk(dir);
  return out;
};
test.run('every app testicle owns, its jobs among them, is intrinsic: every manifest.json under spirit/app/testicle says intrinsic true (Andy: if owned by testicle, it is intrinsic)', 0.8, function () {
  const all = manifestsUnder(path.join(RUN, 'spirit', 'app', 'testicle'));
  const mine = all.map(function (f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } });
  const names = all.map(function (f) { return path.basename(path.dirname(f)); });
  return (['testicle', 'publishdata', 'gaps'].every(function (n) { return names.indexOf(n) !== -1; }) && mine.every(function (m) { return !!m && m.intrinsic === true; })) || false;
}, test.limit.quick);
