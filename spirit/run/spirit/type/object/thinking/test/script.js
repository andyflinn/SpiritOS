'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/thinking/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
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
test.run('an effort named in camel case passes: extraHigh, the Anthropic plugin\'s, as off and on, the proxy\'s', 0.6, function () {
  if (!T) return false;
  return (fault({ effort: 'extraHigh' }) === null && fault({ effort: 'off' }) === null && fault({ effort: 'on' }) === null) || false;
}, test.limit.quick);
test.run('an effort that is no effort name and a budget that is no whole number are refused, naming them', 0.4, function () {
  if (!T) return false;
  const e = fault({ effort: 1 });
  const d = fault({ effort: 'extra-high' });
  const b = fault({ budget: 'a lot' });
  const f = fault({ budget: 1.5 });
  return (!!e && e.code === 'bad-request' && /v\.effort/.test(e.message) && !!d && d.code === 'bad-request' && !!b && b.code === 'bad-request' && /v\.budget/.test(b.message) && !!f && f.code === 'bad-request') || false;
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
