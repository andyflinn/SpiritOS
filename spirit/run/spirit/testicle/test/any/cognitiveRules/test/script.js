'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/cognitiveRules/test/script.js
// THE COGNITIVE RULES MODULE ON A TREE OF ITS OWN (goal/G49.65, box v17; spec: ./script.md). The module ../script.js hands out the usual
// { appliesTo, resource, own, forbids, checks }. Given a script it reads the field documentationJudged of the test/script.json beside the script's
// test/script.js and test/script.md, {"hash", "gaps": [{sentence, severity}]}, and says one test for each thing it finds: one red per gap, titled by the
// gap's sentence, its severity the gap's; one green "judged, nothing wrong" for a script judged with no gaps; one red "to be re-judged", and no gap, when
// the filed hash is no longer the hash of the script, its test and its spec; one red "no spec" for a script with no test/script.md; and NOTHING for a
// script never judged (no field, no file, or the old staleDocumentation text, which is no judgement). A sentence the answer repeats is filed once, at the
// higher severity. The hash is the job's own judgedHash. Planted in a scratch run, the model's answer never asked: only files.

const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/any/cognitiveRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

// WHERE judgedHash LIVES: one constant, the module the job and this rule both call (box v17: ONE MAKER OF THE HASH).
const JUDGED = 'spirit/app/cognitive/job/identifyDocStaleness/judgedHash/script.js';
function hashOf(script) { try { return SPIRIT.requireScript(JUDGED).judgedHash(script, PLANT); } catch (e) { return null; } }
function module_() { try { return SPIRIT.requireScript('spirit/testicle/test/any/cognitiveRules/script.js'); } catch (e) { return null; } }

const FIELD = 'documentationJudged';
const G = function (sentence, severity) { return { sentence: sentence, severity: severity }; };
// A script of the planted run: its script, its test and its spec, then its test/script.json holding what the planting says.
function script(name, filed, opts) {
  const o = opts || {};
  const rel = 'spirit/zz/' + name + '/script.js';
  const dir = 'spirit/zz/' + name + '/';
  plant(rel, "'use strict';\nmodule.exports = 1;\n");
  plant(dir + 'test/script.js', "'use strict';\n");
  if (!o.noSpec) plant(dir + 'test/script.md', '# it\n');
  if (filed === 'hash') plant(dir + 'test/script.json', JSON.stringify({ other: 1, [FIELD]: { hash: hashOf(rel), gaps: o.gaps || [] } }));
  else if (filed) plant(dir + 'test/script.json', JSON.stringify(filed));
  return rel;
}

const NEVER = script('never', null);
const OLD = script('old', { staleDocumentation: 'script.md says it answers 3 rows; the code answers 5' });
const OTHER = script('other', { somethingElse: 'a field of another kind' });
const CLEAN = script('clean', 'hash', { gaps: [] });
const GAPS = script('gaps', 'hash', { gaps: [G('the doc says 3 rows, the code answers 5', 0.9), G('no test exercises the empty case', 0.1)] });
const REPEAT = script('repeat', 'hash', { gaps: [G('the same sentence', 0.3), G('the same sentence', 0.8)] });
const NOSPEC = script('nospec', null, { noSpec: true });
const BESIDE = 'spirit/zz/beside/script.js';
plant(BESIDE, "'use strict';\n");
plant('spirit/zz/beside/test/script.md', '# it\n');
plant('spirit/zz/beside/script.json', JSON.stringify({ [FIELD]: { hash: 'x', gaps: [G('a gap in the wrong place', 0.5)] } }));
// Judged, then a text changed: the script (by a comment only: the hash is of the WHOLE file), its test, its spec.
const STALE_SCRIPT = script('staleScript', 'hash', { gaps: [G('an old gap of the script', 0.5)] });
fs.appendFileSync(path.join(PLANT, STALE_SCRIPT), '// a comment, nothing else\n');
const STALE_TEST = script('staleTest', 'hash', { gaps: [G('an old gap of the test', 0.5)] });
fs.appendFileSync(path.join(PLANT, 'spirit/zz/staleTest/test/script.js'), 'module.exports = 2;\n');
const STALE_SPEC = script('staleSpec', 'hash', { gaps: [G('an old gap of the spec', 0.5)] });
fs.appendFileSync(path.join(PLANT, 'spirit/zz/staleSpec/test/script.md'), 'one more line\n');
// A filed hash that is no hash of these three texts.
const FOREIGN = script('foreign', { [FIELD]: { hash: 'f'.repeat(64), gaps: [G('a gap under a hash of nothing', 0.5)] } });

// What checks says for one script: each test it registered, its body run, kept and not reported. null when the module is not there.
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
test.run('a script.json beside the production script itself, not in its test folder, is not read: nothing filed', 0.5, async function () {
  const r = await said(BESIDE);
  return (r !== null && r.length === 0) || false;
}, test.limit.quick);
test.run('a script judged with no gaps files ONE green row, "judged, nothing wrong"', 0.5, async function () {
  const r = await said(CLEAN);
  return (r !== null && r.length === 1 && r[0].title === P + 'judged, nothing wrong' && r[0].ok === true) || false;
}, test.limit.quick);
test.run('a script judged with two gaps files two reds, each titled by its gap', 0.5, async function () {
  const r = await said(GAPS);
  return (r !== null && r.length === 2 && r[0].title === P + 'the doc says 3 rows, the code answers 5' && r[1].title === P + 'no test exercises the empty case' && r[0].ok === false && r[1].ok === false) || false;
}, test.limit.quick);
test.run('each gap\'s red takes the severity the gap was filed with', 0.5, async function () {
  const r = await said(GAPS);
  return (r !== null && r.length === 2 && r[0].severity === 0.9 && r[1].severity === 0.1) || false;
}, test.limit.quick);
test.run('a sentence the answer repeats is filed once, at the higher severity', 0.5, async function () {
  const r = await said(REPEAT);
  return (r !== null && r.length === 1 && r[0].title === P + 'the same sentence' && r[0].severity === 0.8 && r[0].ok === false) || false;
}, test.limit.quick);
test.run('a script whose own text changed after it was judged files ONE red, "to be re-judged", and none of its old gaps (a comment alone changes the hash: it is the whole file)', 0.5, async function () {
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
