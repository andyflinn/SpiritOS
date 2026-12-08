'use strict';
require('../../../../script.js');

// spirit/run/spirit/type/object/agentJobFile/test/script.js
// The tests of spirit/type/object/agentJobFile/script.js, and of no other module (spec: ./script.md). goal/G49.58, box v16; Andy,
// 2026-12-08 09:40: "spirit.type.object.agentJobFile already needs two members: - spirit.type.string.word: (for your @name stuff)
// - spirit.type.string.file: (for the file name". An object type holds its members, each a name and a type path, and is judged by
// the one argument check (spirit.checkArgs). This asserts those two members and what the argument check does with them, no more.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/agentJobFile/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
// What the one argument check says of a value of this type: null when it takes it, else the refusal.
const fault = function (v) { return LOADER.checkArgs('t', { v: SUBJECT }, { v: v }); };

test.run('spirit/type/object/agentJobFile/script.js exists and loads, with members, defaultValue and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && typeof T.members === 'object' && !Array.isArray(T.members) && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('its members are word, of the type spirit.type.string.word, and file, of the type spirit.type.string.file, and no other', 0.5, function () {
  if (!T) return false;
  const m = T.members;
  return (Object.keys(m).sort().join(',') === 'file,word' && m.word === 'spirit/type/string/word/script.js' && m.file === 'spirit/type/string/file/script.js') || false;
}, test.limit.quick);
test.run('a word and a file in run:// pass the argument check, and so does its defaultValue', 0.4, function () {
  if (!T) return false;
  return (fault({ word: 'docs', file: 'spirit/app/agent/script.md' }) === null && fault(T.defaultValue()) === null) || false;
}, test.limit.quick);
test.run('a word that is not one word is refused, naming the member', 0.4, function () {
  if (!T) return false;
  const r = fault({ word: 'two words', file: 'spirit/app/agent/script.md' });
  return (!!r && r.code === 'bad-request' && /v\.word/.test(r.message)) || false;
}, test.limit.quick);
test.run('a file that leaves the run folder is refused, naming the member', 0.4, function () {
  if (!T) return false;
  const r = fault({ word: 'docs', file: '../outside.md' });
  return (!!r && r.code === 'bad-request' && /v\.file/.test(r.message)) || false;
}, test.limit.quick);
test.run('a missing member is refused, and a member the type does not name is refused', 0.4, function () {
  if (!T) return false;
  const missing = fault({ word: 'docs' });
  const extra = fault({ word: 'docs', file: 'spirit/app/agent/script.md', zzExtra: 1 });
  return (!!missing && missing.code === 'bad-request' && !!extra && extra.code === 'no-such-argument') || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.4, function () {
  if (!T) return false;
  return [null, ['a'], 'a', 5].every(function (v) { const r = fault(v); return !!r && r.code === 'bad-request'; }) || false;
}, test.limit.quick);
