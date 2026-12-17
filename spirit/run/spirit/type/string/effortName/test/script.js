'use strict';
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/effortName/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/effortName/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function') || false;
}, test.limit.quick);
test.run('isValid answers true for every effort name of every provider: off, on, low, medium, high, extraHigh, max', 0.6, function () {
  if (!T) return false;
  try { return ['off', 'on', 'low', 'medium', 'high', 'extraHigh', 'max'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid answers true for a name of 32 letters, and throws for one of 33', 0.4, function () {
  if (!T) return false;
  let ok = false;
  try { ok = T.isValid('a'.repeat(32)) === true; } catch (e) { ok = false; }
  return (ok && throws('a'.repeat(33))) || false;
}, test.limit.quick);
test.run('isValid throws for a capital first: "ExtraHigh", "High"', 0.4, function () {
  if (!T) return false;
  return ['ExtraHigh', 'High'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws for a digit, a space, a dot, an underscore or a dash: "x2", "extra high", "a.b", "extra_high", "extra-high"', 0.4, function () {
  if (!T) return false;
  return ['x2', 'extra high', 'a.b', 'extra_high', 'extra-high'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws for "", a letter outside a to z, a number and null', 0.4, function () {
  if (!T) return false;
  return ['', 'é', 5, null].every(throws) || false;
}, test.limit.quick);
test.run('its default value is itself an effort name, off', 0.2, function () {
  if (!T) return false;
  try { return T.defaultValue() === 'off' && T.isValid(T.defaultValue()) === true; } catch (e) { return false; }
}, test.limit.quick);
