'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/linklabel/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/linklabel/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "Andy", "the intro", "a  b", "a".repeat(64), "link: the intro; see 2"', 0.4, function () {
  if (!T) return false;
  try { return ['Andy', 'the intro', 'a  b', 'a'.repeat(64), 'link: the intro; see 2'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for what a label refuses: "", "   ", "a".repeat(65), "a\\u200db", 5, null, undefined', 0.4, function () {
  if (!T) return false;
  return ['', '   ', 'a'.repeat(65), 'a‍b', 'a\u0007b', 5, null, undefined].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a curly brace anywhere: "{", "}", "a{b", "a}b", "{link:x:y}", "a }"', 0.4, function () {
  if (!T) return false;
  return ['{', '}', 'a{b', 'a}b', '{link:x:y}', 'a }', '{a'].every(throws) || false;
}, test.limit.quick);
test.run('the limit is in bytes: 32 two-byte characters are valid and 33 throw', 0.4, function () {
  if (!T) return false;
  try { return (T.isValid('é'.repeat(32)) === true && throws('é'.repeat(33))) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('its MAX_BYTES is 64 and its description says so', 0.4, function () {
  if (!T) return false;
  return (T.MAX_BYTES === 64 && /64/.test(T.ruleDescription())) || false;
}, test.limit.quick);
test.run('its description names the curly brace', 0.4, function () {
  if (!T) return false;
  return /brace|curly|\{|\}/i.test(T.ruleDescription()) || false;
}, test.limit.quick);
test.run('its defaultValue is a valid link label', 0.4, function () {
  if (!T) return false;
  try { const d = T.defaultValue(); return (typeof d === 'string' && T.isValid(d) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a link label is judged through the label type: a label the type refuses makes it throw, at ask time', 0.6, function () {
  if (!T) return false;
  const label = LOADER.requireScript('spirit/type/string/label/script.js');
  const real = label.isValid;
  let ok = false;
  try {
    label.isValid = function () { throw new Error('refused'); };
    ok = throws('Andy');
  } catch (e) { ok = false; }
  label.isValid = real;
  return (ok && T.isValid('Andy') === true) || false;
}, test.limit.quick);
