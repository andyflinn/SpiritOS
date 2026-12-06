'use strict';

// spirit/run/spirit/app/agent/type/number/temperature/test/script.js
// The tests of spirit/app/agent/type/number/temperature/script.js, and of no other module (spec: ./script.md). goal/G49.51, box v18, point 11:
// "of the type spirit.type.number.temperature, a number from 0 to 2, or -1 for none ... Unset is -1, what a new row holds; 0 is a value."

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/app/agent/type/number/temperature/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/app/agent/type/number/temperature/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for -1, 0, 0.3, 1, 2', 0.4, function () {
  if (!T) return false;
  try { return [-1, 0, 0.3, 1, 2].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for 3, 2.1, -0.5, -2, NaN, Infinity, "0.3", null', 0.4, function () {
  if (!T) return false;
  return [3, 2.1, -0.5, -2, NaN, Infinity, '0.3', null].every(throws) || false;
}, test.limit.quick);
test.run('its default is -1, none, and the default is valid', 0.4, function () {
  if (!T || typeof T.defaultValue !== 'function') return false;
  try { return (T.defaultValue() === -1 && T.isValid(T.defaultValue()) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('its rule description says a number from 0 to 2, or -1', 0.4, function () {
  if (!T || typeof T.ruleDescription !== 'function') return false;
  const d = String(T.ruleDescription());
  return (/0/.test(d) && /2/.test(d) && /-1/.test(d)) || false;
}, test.limit.quick);
