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
const callback = function () { return { call: 'spirit.zzNoBranch.nothing', args: {}, into: 'text' }; };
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
  const two = R.run({ values: { word: 'w' }, callback: callback() }, JOB);
  return (!!one.run && !!two.run && one.run !== two.run) || false;
}, test.limit.quick);
// "A callback given up on is published as news of agent's server job" (box v7, point 3).
test.run('a callback that names no verb is given up, and published as news naming it', 0.4, async function () {
  if (!R) return false;
  const until = Date.now() + 5000;
  while (published.length < 2 && Date.now() < until) await new Promise(function (r) { setTimeout(r, 50); });
  await new Promise(function (r) { setTimeout(r, 200); });
  const n = published.filter(function (x) { return x.agentGaveUp && x.agentGaveUp.call === 'spirit.zzNoBranch.nothing' && /no verb/.test(x.agentGaveUp.why); });
  // A refused callback is followed once (point 12), so a run may publish two, never more, and none after.
  return (n.length === published.length && published.length >= 2 && published.length <= 4) || false;
}, test.limit.slow, { why: 'the given-up callbacks are waited for' });
