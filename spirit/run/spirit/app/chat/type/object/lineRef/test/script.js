'use strict';

// spirit/run/spirit/app/chat/type/object/lineRef/test/script.js
// The tests of spirit/app/chat/type/object/lineRef/script.js, and of no other module (spec: ./script.md). goal/G49.55: an object type
// holds its members, each a name and a type path, and is judged by the one argument check (spirit.checkArgs): a line reference: writer and seq.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/chat/type/object/lineRef/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
// What the one argument check says of a value of this type: null when it takes it, else the refusal.
const fault = function (v) { return LOADER.checkArgs('t', { v: SUBJECT }, { v: v }); };

test.run('spirit/app/chat/type/object/lineRef/script.js exists and loads, with members, defaultValue and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.members === 'object' && !Array.isArray(T.members) && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('its defaultValue passes the argument check, and a good value does too', 0.4, function () {
  if (!T) return false;
  return (fault(T.defaultValue()) === null && fault({ writer: 'MCowBQYDK2VwAyEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', seq: 2 }) === null) || false;
}, test.limit.quick);
test.run('a member of the wrong type is refused, naming it', 0.4, function () {
  if (!T) return false;
  const r = fault({ writer: 1, seq: 1 });
  return (!!r && r.code === 'bad-request' && /v\.writer/.test(r.message)) || false;
}, test.limit.quick);
test.run('a missing member is refused, and a member the type does not name is refused', 0.4, function () {
  if (!T) return false;
  const missing = fault({ writer: 'MCowBQYDK2VwAyEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=' });
  const extra = fault(Object.assign({}, T.defaultValue(), { zzExtra: 1 }));
  return (!!missing && missing.code === 'bad-request' && !!extra && extra.code === 'no-such-argument') || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.4, function () {
  if (!T) return false;
  return [null, ['a'], 'a', 5].every(function (v) { const r = fault(v); return !!r && r.code === 'bad-request'; }) || false;
}, test.limit.quick);
