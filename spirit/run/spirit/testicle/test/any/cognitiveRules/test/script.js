'use strict';
const SPIRIT = require('../../../../../script.js');


const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/cognitiveRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const JUDGED = 'spirit/app/cognitive/job/identifyDocStaleness/judgedHash/script.js';
function hashOf(script) { try { return SPIRIT.requireScript(JUDGED).judgedHash(script, PLANT); } catch (e) { return null; } }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/cognitiveRules/script.js'); } catch (e) { return null; } }

const FIELD = 'documentationJudged';
const STATE = 'test/script.json';
const G = function (sentence, severity, confidence) { return { sentence: sentence, severity: severity, confidence: confidence === undefined ? 0.5 : confidence, quote: 'the line it rests on' }; };
const RUN_ = function (hash, gaps) { return { hash: hash, head: { job: 'j', model: 'm', provider: 'p', mode: 'answered', startTime: 1, executionTime: 1, tokensIn: 1, tokensOut: 1 }, gaps: gaps }; };
function script(name, filed, opts) {
  const o = opts || {};
  const rel = 'spirit/zz/' + name + '/script.js';
  const dir = 'spirit/zz/' + name + '/';
  plant(rel, "'use strict';\nmodule.exports = 1;\n");
  plant(dir + 'test/script.js', "'use strict';\n");
  if (!o.noSpec) plant(dir + 'test/script.md', '# it\n');
  if (filed === 'hash') plant(dir + STATE, JSON.stringify({ other: 1, [FIELD]: { runs: [RUN_(hashOf(rel), o.gaps || [])] } }));
  else if (filed) plant(dir + STATE, JSON.stringify(filed));
  return rel;
}

const NEVER = script('never', null);
const OLD = script('old', { staleDocumentation: 'script.md says it answers 3 rows; the code answers 5' });
const OTHER = script('other', { somethingElse: 'a field of another kind' });
const CLEAN = script('clean', 'hash', { gaps: [] });
const GAPS = script('gaps', 'hash', { gaps: [G('the doc says 3 rows, the code answers 5', 0.9, 0.8), G('no test exercises the empty case', 0.1, 0.5)] });
const REPEAT = script('repeat', 'hash', { gaps: [G('the same sentence', 0.3, 0.9), G('the same sentence', 0.8, 0.2)] });
const NOSPEC = script('nospec', null, { noSpec: true });
const BESIDE = 'spirit/zz/beside/script.js';
plant(BESIDE, "'use strict';\n");
plant('spirit/zz/beside/test/script.md', '# it\n');
plant('spirit/zz/beside/test/state.json', JSON.stringify({ [FIELD]: { runs: [RUN_('x', [G('a gap in the wrong place', 0.5)])] } }));
const INHAND = script('inHand', null);
plant('spirit/zz/inHand/test/script.json', JSON.stringify({ [FIELD]: { runs: [RUN_(hashOf(INHAND), [G('a gap in the person\'s file', 0.5)])] } }));
const OLDSHAPE = script('oldShape', null);
plant('spirit/zz/oldShape/' + STATE, JSON.stringify({ [FIELD]: { hash: hashOf(OLDSHAPE), gaps: [{ sentence: 'a gap in the old shape', severity: 0.5 }] } }));
const STALE_SCRIPT = script('staleScript', 'hash', { gaps: [G('an old gap of the script', 0.5)] });
fs.appendFileSync(path.join(PLANT, STALE_SCRIPT), 'module.exports = 3;\n');
const STALE_TEST = script('staleTest', 'hash', { gaps: [G('an old gap of the test', 0.5)] });
fs.appendFileSync(path.join(PLANT, 'spirit/zz/staleTest/test/script.js'), 'module.exports = 2;\n');
const STALE_SPEC = script('staleSpec', 'hash', { gaps: [G('an old gap of the spec', 0.5)] });
fs.appendFileSync(path.join(PLANT, 'spirit/zz/staleSpec/test/script.md'), 'one more line\n');
const FOREIGN = script('foreign', { [FIELD]: { runs: [RUN_('f'.repeat(64), [G('a gap under a hash of nothing', 0.5)])] } });
const MANY = script('many', null);
plant('spirit/zz/many/' + STATE, JSON.stringify({ [FIELD]: { runs: [RUN_('a'.repeat(64), [G('a gap of a newer run whose hash is of nothing', 0.5)]), RUN_(hashOf(MANY), [G('a gap of the older run that matches', 0.5)]), RUN_(hashOf(MANY), [G('a gap of an older run still', 0.5)])] } }));

async function said(scriptPath) {
  const RULE = module_();
  if (!RULE) return null;
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body, limit, opts) { kept.push({ title: t, severity: severity, body: body, opts: opts }); }, over: function (t, severity, files, judge) { kept.push({ title: t, severity: severity, body: async function () { return true; } }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const out = [];
  for (const k of kept) {
    let ok = null;
    try { ok = (await k.body()) === true; } catch (e) { ok = null; }
    out.push({ title: k.title, severity: k.severity, ok: ok, suite: k.opts && k.opts.suite });
  }
  return out;
}
const P = 'cognitive: ';
const titles = function (rows) { return (rows || []).map(function (r) { return r.title; }); };

test.run('it hands out appliesTo, its resource none, own false, its forbids and checks', 0.4, function () {
  const RULE = module_();
  return (!!RULE && typeof RULE.appliesTo === 'function' && RULE.resource === 'none' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a script never judged, with no test/script.json, files nothing', 0.5, async function () {
  const r = await said(NEVER);
  return (r !== null && r.length === 0) || false;
}, test.limit.quick);
test.run('a script whose test/script.json holds only the old staleDocumentation text files nothing: that text is no judgement', 0.5, async function () {
  const r = await said(OLD);
  return (r !== null && r.length === 0) || false;
}, test.limit.quick);
test.run('a script whose test/script.json holds fields of another kind only files nothing', 0.5, async function () {
  const r = await said(OTHER);
  return (r !== null && r.length === 0) || false;
}, test.limit.quick);
test.run('a state.json in the test folder, the place of an earlier build, is not read: nothing filed', 0.5, async function () {
  const r = await said(BESIDE);
  return (r !== null && r.length === 0) || false;
}, test.limit.quick);
test.run('the judgement lives in the test/script.json beside whatever else a person wrote there: the gap in it is filed', 0.5, async function () {
  const r = await said(INHAND);
  return (r !== null && r.length === 1 && r[0].title === P + 'a gap in the person\'s file') || false;
}, test.limit.quick);
test.run('a test/script.json in the old shape, hash and gaps straight under the field, is never judged: nothing filed', 0.5, async function () {
  const r = await said(OLDSHAPE);
  return (r !== null && r.length === 0) || false;
}, test.limit.quick);
test.run('the rows come from the newest run whose hash matches the three files, not from a newer run whose hash does not, and not from an older run behind it', 0.5, async function () {
  const r = await said(MANY);
  return (r !== null && r.length === 1 && r[0].title === P + 'a gap of the older run that matches') || false;
}, test.limit.quick);
test.run('a script judged with no gaps files ONE green row, "judged, nothing wrong"', 0.5, async function () {
  const r = await said(CLEAN);
  return (r !== null && r.length === 1 && r[0].title === P + 'judged, nothing wrong' && r[0].ok === true) || false;
}, test.limit.quick);
test.run('a script judged with two gaps files two reds, each titled by its gap', 0.5, async function () {
  const r = await said(GAPS);
  return (r !== null && r.length === 2 && r[0].title === P + 'the doc says 3 rows, the code answers 5' && r[1].title === P + 'no test exercises the empty case' && r[0].ok === false && r[1].ok === false) || false;
}, test.limit.quick);
test.run('each gap\'s red takes severity times confidence, to 2 decimals: 0.9 times 0.8 is 0.72 and 0.1 times 0.5 is 0.05', 0.5, async function () {
  const r = await said(GAPS);
  return (r !== null && r.length === 2 && r[0].severity === 0.72 && r[1].severity === 0.05) || false;
}, test.limit.quick);
test.run('a sentence the answer repeats is filed once, with the severity times confidence of its higher-severity entry', 0.5, async function () {
  const r = await said(REPEAT);
  return (r !== null && r.length === 1 && r[0].title === P + 'the same sentence' && r[0].severity === 0.16 && r[0].ok === false) || false;
}, test.limit.quick);
test.run('a script whose own text changed after it was judged files ONE red, "to be re-judged", and none of its old gaps (any change changes the hash: it is the whole file)', 0.5, async function () {
  const r = await said(STALE_SCRIPT);
  return (r !== null && r.length === 1 && r[0].title === P + 'to be re-judged' && r[0].ok === false) || false;
}, test.limit.quick);
test.run('a script whose test changed after it was judged files ONE red, "to be re-judged", and none of its old gaps', 0.5, async function () {
  const r = await said(STALE_TEST);
  return (r !== null && r.length === 1 && r[0].title === P + 'to be re-judged' && r[0].ok === false) || false;
}, test.limit.quick);
test.run('a script whose spec changed after it was judged files ONE red, "to be re-judged", and none of its old gaps', 0.5, async function () {
  const r = await said(STALE_SPEC);
  return (r !== null && r.length === 1 && r[0].title === P + 'to be re-judged' && r[0].ok === false) || false;
}, test.limit.quick);
test.run('a filed hash that is no hash of the script, its test and its spec files "to be re-judged" too', 0.5, async function () {
  const r = await said(FOREIGN);
  return (r !== null && r.length === 1 && r[0].title === P + 'to be re-judged' && r[0].ok === false) || false;
}, test.limit.quick);
test.run('a script with no test/script.md files ONE red, "no spec", even with no test/script.json', 0.5, async function () {
  const r = await said(NOSPEC);
  return (r !== null && r.length === 1 && r[0].title === P + 'no spec' && r[0].ok === false) || false;
}, test.limit.quick);
test.run('the gaps of one script do not make another script red', 0.5, async function () {
  const a = await said(CLEAN);
  const b = await said(GAPS);
  return (a !== null && b !== null && titles(a).indexOf(P + 'the doc says 3 rows, the code answers 5') === -1 && a.every(function (x) { return x.ok === true; }) && b.length === 2) || false;
}, test.limit.quick);
const SUITE = 'spirit/testicle/test/any/cognitiveRules/script.js';
test.run('every row it files is handed its own suite, the cognitiveRules script, so testicle can set them apart from the code\'s: a gap, "to be re-judged", "no spec" and "judged, nothing wrong" alike', 0.5, async function () {
  const all = [].concat(await said(GAPS) || [], await said(STALE_SCRIPT) || [], await said(NOSPEC) || [], await said(CLEAN) || []);
  return (all.length === 5 && all.every(function (r) { return r.suite === SUITE; })) || false;
}, test.limit.quick);
