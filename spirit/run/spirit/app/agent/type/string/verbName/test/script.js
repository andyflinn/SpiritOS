'use strict';

// spirit/run/spirit/app/agent/type/string/verbName/test/script.js
// The tests of spirit/app/agent/type/string/verbName/script.js, and of no other module (spec: ./script.md). goal/G49.52, box v17, new types:
// "spirit.type.string.verbName (a whole verb name, at least two folders after spirit)": job.run's callback.call, a verb said by its whole
// name, which the path type does not say (it takes spirit alone). A type script.js is an object of static functions (goal/G48.4):
// defaultValue() passes its own check, isValid(v) answers true or throws.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/agent/type/string/verbName/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/app/agent/type/string/verbName/script.js exists and loads, with defaultValue, isValid and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T.defaultValue === 'function' && typeof T.isValid === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for spirit.app.desk.chat.reply, spirit.job.get and spirit.app.agent.job.run', 0.4, function () {
  if (!T) return false;
  try { return ['spirit.app.desk.chat.reply', 'spirit.job.get', 'spirit.app.agent.job.run'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('it refuses spirit alone and spirit.app, the name of a folder and no verb: at least two folders after spirit', 0.4, function () {
  if (!T) return false;
  return (throws('spirit') && throws('spirit.app')) || false;
}, test.limit.quick);
test.run('it refuses a name not starting with spirit, a slashed path, spaces, an empty part, a trailing dot and the empty string', 0.4, function () {
  if (!T) return false;
  return ['app.desk.chat', 'spirit/app/desk', 'spirit.app desk.chat', 'spirit..app.x', 'spirit.app.x.', '', '.spirit.app.x'].every(throws) || false;
}, test.limit.quick);
test.run('it refuses what is no string: a number, null, a list, an object, undefined', 0.4, function () {
  if (!T) return false;
  return [5, null, ['spirit.a.b'], { a: 1 }, undefined].every(throws) || false;
}, test.limit.quick);
test.run('it refuses a name over 1024 bytes, the path type\'s limit', 0.4, function () {
  if (!T) return false;
  return throws('spirit.app.' + 'a'.repeat(1100)) || false;
}, test.limit.quick);
test.run('its defaultValue passes its own isValid, and ruleDescription is a sentence', 0.4, function () {
  if (!T) return false;
  try { return T.isValid(T.defaultValue()) === true && typeof T.ruleDescription() === 'string' && T.ruleDescription().length > 10; } catch (e) { return false; }
}, test.limit.quick);
