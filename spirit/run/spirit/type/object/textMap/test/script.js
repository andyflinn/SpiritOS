'use strict';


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
