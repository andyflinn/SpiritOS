'use strict';

// spirit/run/spirit/type/object/thinking/test/script.js
// The tests of spirit/type/object/thinking/script.js, and of no other module (spec: ./script.md). goal/G49.54, box v9: a chat's
// thinking is {effort?, budget?}, each member given or left out, judged by the one argument check (spirit.checkArgs). Which
// effort names a provider holds is its plugin's, not this type's.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/thinking/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
// What the one argument check says of a value of this type: null when it takes it, else the refusal.
const fault = function (v) { return LOADER.checkArgs('t', { v: SUBJECT }, { v: v }); };

test.run('spirit/type/object/thinking/script.js exists and loads, with the members effort and budget, defaultValue and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.members === 'object' && !Array.isArray(T.members) && Object.keys(T.members).sort().join(',') === 'budget,effort' &&
    typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('its defaultValue passes the argument check', 0.4, function () {
  if (!T) return false;
  return fault(T.defaultValue()) === null || false;
}, test.limit.quick);
test.run('each member is left out or given: {}, {effort}, {budget} and {effort, budget} pass', 0.4, function () {
  if (!T) return false;
  return (fault({}) === null && fault({ effort: 'high' }) === null && fault({ budget: 2000 }) === null && fault({ effort: 'high', budget: 2000 }) === null) || false;
}, test.limit.quick);
test.run('an effort that is no word and a budget that is no whole number are refused, naming them', 0.4, function () {
  if (!T) return false;
  const e = fault({ effort: 1 });
  const b = fault({ budget: 'a lot' });
  const f = fault({ budget: 1.5 });
  return (!!e && e.code === 'bad-request' && /v\.effort/.test(e.message) && !!b && b.code === 'bad-request' && /v\.budget/.test(b.message) && !!f && f.code === 'bad-request') || false;
}, test.limit.quick);
test.run('a member the type does not name is refused', 0.4, function () {
  if (!T) return false;
  const r = fault({ effort: 'high', zzExtra: 1 });
  return (!!r && r.code === 'no-such-argument') || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.4, function () {
  if (!T) return false;
  return [null, ['a'], 'a', 5].every(function (v) { const r = fault(v); return !!r && r.code === 'bad-request'; }) || false;
}, test.limit.quick);
