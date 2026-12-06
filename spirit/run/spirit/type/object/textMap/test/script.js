'use strict';

// spirit/run/spirit/type/object/textMap/test/script.js
// The tests of spirit/type/object/textMap/script.js, and of no other module (spec: ./script.md). goal/G49.52, box v17, new types:
// "spirit.type.object.textMap (names to texts)": job.run's values, net fetch's headers, provider add and set's secrets. A type
// script.js is an object of static functions (goal/G48.4): defaultValue() passes its own check, isValid(v) answers true or throws.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/textMap/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/object/textMap/script.js exists and loads, with defaultValue, isValid and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T.defaultValue === 'function' && typeof T.isValid === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for an empty map and for names each with its text', 0.4, function () {
  if (!T) return false;
  try { return [{}, { a: 'x' }, { 'Content-Type': 'text/plain', who: '' }].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('it refuses a value that is no text: a number, a boolean, null, a list or an object', 0.4, function () {
  if (!T) return false;
  return [{ a: 1 }, { a: true }, { a: null }, { a: ['x'] }, { a: { b: 'x' } }, { a: 'x', b: 2 }].every(throws) || false;
}, test.limit.quick);
test.run('it refuses what is no object: null, a list, a string, a number, undefined', 0.4, function () {
  if (!T) return false;
  return [null, ['a'], 'a', 5, undefined].every(throws) || false;
}, test.limit.quick);
test.run('its defaultValue is the empty map and passes its own isValid, and ruleDescription is a sentence', 0.4, function () {
  if (!T) return false;
  try { return JSON.stringify(T.defaultValue()) === '{}' && T.isValid(T.defaultValue()) === true && typeof T.ruleDescription() === 'string' && T.ruleDescription().length > 10; } catch (e) { return false; }
}, test.limit.quick);
