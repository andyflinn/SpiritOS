'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/cognitive/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const head = function () { return Object.assign(LOADER.requireScript('spirit/type/object/agentReply/script.js').defaultValue().head, { job: 'spirit/app/testicle/cognitive/job/gaps/cognitive/job/gaps.json', model: 'm', provider: 'p', mode: 'answered', startTime: 5, executionTime: 7 }); };
const said = function () {
  return {
    job: 'spirit.app.testicle.cognitive.job.gaps',
    hash: 'a'.repeat(64),
    head: head(),
    gaps: [{ sentence: 'the md says nothing of the refusal', severity: 0.7, confidence: 0.8, quote: 'refuses' }, { sentence: 'a second gap', severity: 0, confidence: 1, quote: '' }]
  };
};
const without = function (key) { const f = said(); delete f[key]; return f; };
const withGap = function (gap) { const f = said(); f.gaps = [gap]; return f; };

test.run('spirit/type/object/cognitive/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('a judgement as the gaps job files it passes, with gaps or with none, and so does its default value', 0.2, function () {
  if (!T) return false;
  return (valid(said()) && valid(Object.assign(said(), { gaps: [] })) && valid(T.defaultValue())) || false;
}, test.limit.quick);
test.run('a job, a hash, a head and a gaps list are each required', 0.2, function () {
  if (!T) return false;
  return ['job', 'hash', 'head', 'gaps'].every(function (k) { return throws(without(k)); }) || false;
}, test.limit.quick);
test.run('a gap with no sentence, an empty sentence, a severity or a confidence outside 0 to 1, or no quote member is refused', 0.2, function () {
  if (!T) return false;
  const g = { sentence: 's', severity: 0.5, confidence: 0.5, quote: 'q' };
  return (throws(withGap({ severity: 0.5, confidence: 0.5, quote: 'q' })) && throws(withGap(Object.assign({}, g, { sentence: '' }))) && throws(withGap(Object.assign({}, g, { severity: 1.2 }))) && throws(withGap(Object.assign({}, g, { confidence: -0.1 }))) && throws(withGap({ sentence: 's', severity: 0.5, confidence: 0.5 }))) || false;
}, test.limit.quick);
test.run('a gap holding a member it does not hold, and gaps that is no list, are refused', 0.2, function () {
  if (!T) return false;
  return (throws(withGap({ sentence: 's', severity: 0.5, confidence: 0.5, quote: 'q', why: 'x' })) && throws(Object.assign(said(), { gaps: 'none' }))) || false;
}, test.limit.quick);
test.run('a head that is no object and a member the judgement does not hold are refused', 0.2, function () {
  if (!T) return false;
  return (throws(Object.assign(said(), { head: 'answered' })) && throws(Object.assign(said(), { extra: 1 })) && throws(null) && throws([said()])) || false;
}, test.limit.quick);
test.run('a head lacking the model, the provider or the time it took, or holding a time that is a word, is refused', 0.4, function () {
  if (!T) return false;
  const lacking = ['model', 'provider', 'executionTime', 'mode'].every(function (k) { const j = said(); delete j.head[k]; return throws(j); });
  return (valid(said()) && lacking && throws(Object.assign(said(), { head: Object.assign(head(), { executionTime: 'slow' }) }))) || false;
}, test.limit.quick);
const attempt = function () { return { script: 'spirit/fs/script.js', at: 1797000000000, state: 'failed', by: 'the agent app, refusing the run', why: 'busy' }; };
test.run('a failed try noted beside a judgement passes, and so does one noted alone, with the why left out', 0.4, function () {
  if (!T) return false;
  const bare = attempt();
  delete bare.why;
  return (valid(Object.assign(said(), { attempt: attempt() })) && valid({ attempt: attempt() }) && valid({ attempt: bare })) || false;
}, test.limit.quick);
test.run('an attempt lacking its script, its time, its state or who refused is refused, so is one holding a member it does not hold, and an attempt that is no object', 0.4, function () {
  if (!T) return false;
  const lacking = ['script', 'at', 'state', 'by'].every(function (k) { const a = attempt(); delete a[k]; return throws({ attempt: a }); });
  return (lacking && throws({ attempt: Object.assign(attempt(), { extra: 1 }) }) && throws({ attempt: Object.assign(attempt(), { at: 'now' }) }) && throws({ attempt: 'failed' })) || false;
}, test.limit.quick);
