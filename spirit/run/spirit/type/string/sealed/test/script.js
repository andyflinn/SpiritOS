'use strict';

// spirit/run/spirit/type/string/sealed/test/script.js
// The tests of spirit/type/string/sealed/script.js, and of no other module (spec: ./script.md). goal/G49.52, new types (cw: "name
// faceCall's request type spirit.type.string.sealed"): relay faceCall's request, a call sealed for the face, bytes the relay passes on and does not read, so a text and
// nothing the relay looks into. A type script.js is an object of static functions (goal/G48.4): defaultValue() passes its own check,
// isValid(v) answers true or throws.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/sealed/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/sealed/script.js exists and loads, with defaultValue, isValid and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T.defaultValue === 'function' && typeof T.isValid === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for a text of sealed bytes', 0.4, function () {
  if (!T) return false;
  try { return ['c2VhbGVk', 'AAAA'.repeat(100)].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('it refuses what is no string: an object, a list, a number, null, undefined, and the empty string', 0.4, function () {
  if (!T) return false;
  return [{ a: 1 }, ['x'], 5, null, undefined, ''].every(throws) || false;
}, test.limit.quick);
test.run('its defaultValue passes its own isValid, and ruleDescription is a sentence', 0.4, function () {
  if (!T) return false;
  try { return T.isValid(T.defaultValue()) === true && typeof T.ruleDescription() === 'string' && T.ruleDescription().length > 10; } catch (e) { return false; }
}, test.limit.quick);
