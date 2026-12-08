'use strict';

require('../../../../script.js');
// spirit/run/spirit/type/object/cognitiveJob/test/script.js
// The tests of spirit/type/object/cognitiveJob/script.js, and of no other module (spec: ./script.md). goal/G49.58, step 4, box v16;
// Andy, 2026-12-08 10:08: "every <branch> may have a sub-folder set <branch>/cognitive/job/ that contains <name>.json files for job,
// primarily the prompt. (optionally temparature and max_tokens", "the run verb accepts filenames for that format ... and defines
// that in spirit/type/*". The name cognitiveJob and its members prompt, temperature and maxTokens are cw's proposal in the box
// (Andy has not named them): the prompt, and optionally the temperature (spirit.type.number.temperature) and the token limit
// (spirit.type.number.integer, 0 for no limit, as the job table's maxTokens was). An object type holds its members, each a name and
// a type path, and is judged by the one argument check (spirit.checkArgs).

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/cognitiveJob/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
// What the one argument check says of a value of this type: null when it takes it, else the refusal.
const fault = function (v) { return LOADER.checkArgs('t', { v: SUBJECT }, { v: v }); };

test.run('spirit/type/object/cognitiveJob/script.js exists and loads, with members, defaultValue and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.members === 'object' && !Array.isArray(T.members) && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('its members are prompt, temperature and maxTokens, and no other', 0.5, function () {
  if (!T) return false;
  return (Object.keys(T.members).sort().join(',') === 'maxTokens,prompt,temperature') || false;
}, test.limit.quick);
test.run('a prompt alone passes the argument check, and so do a prompt with a temperature and a token limit, and its defaultValue', 0.4, function () {
  if (!T) return false;
  return (fault({ prompt: 'say hi' }) === null && fault({ prompt: 'say hi', temperature: 0.3, maxTokens: 100 }) === null && fault(T.defaultValue()) === null) || false;
}, test.limit.quick);
test.run('a missing prompt is refused, naming it', 0.4, function () {
  if (!T) return false;
  const r = fault({ temperature: 0.3 });
  return (!!r && r.code === 'bad-request' && /v\.prompt/.test(r.message)) || false;
}, test.limit.quick);
test.run('a temperature outside 0 to 2 and -1, and a token limit below 0, are refused, naming the member', 0.4, function () {
  if (!T) return false;
  const hot = fault({ prompt: 'x', temperature: 5 });
  const neg = fault({ prompt: 'x', maxTokens: -1 });
  return (!!hot && hot.code === 'bad-request' && /v\.temperature/.test(hot.message) && !!neg && neg.code === 'bad-request' && /v\.maxTokens/.test(neg.message)) || false;
}, test.limit.quick);
test.run('a member the type does not name is refused, and so is what is no object', 0.4, function () {
  if (!T) return false;
  const extra = fault({ prompt: 'x', zzExtra: 1 });
  return (!!extra && extra.code === 'no-such-argument' && [null, ['a'], 'a', 5].every(function (v) { const r = fault(v); return !!r && r.code === 'bad-request'; })) || false;
}, test.limit.quick);
