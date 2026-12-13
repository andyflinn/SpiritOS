'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/hex/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/hex/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "0", "a", "f", "09af", "deadbeef", a 7 character commit id and 64 characters', 0.4, function () {
  if (!T) return false;
  try { return ['0', 'a', 'f', '09af', 'deadbeef', '1a2b3c4', 'f'.repeat(64)].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "", 65 characters, a non string (5, null, undefined, {})', 0.4, function () {
  if (!T) return false;
  return ['', 'a'.repeat(65), 5, null, undefined, {}].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for upper case: "A", "DEADBEEF", "deadBEEF"', 0.4, function () {
  if (!T) return false;
  return ['A', 'DEADBEEF', 'deadBEEF'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a letter past f: "g", "z", "deadbeeg"', 0.4, function () {
  if (!T) return false;
  return ['g', 'z', 'deadbeeg'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a space, a colon, a dash, a dot or a newline: "de ad", "12:ab", "a-b", "a.b", "ab\\n"', 0.4, function () {
  if (!T) return false;
  return ['de ad', '12:ab', 'a-b', 'a.b', 'ab\n'].every(throws) || false;
}, test.limit.quick);
test.run('a hash is not a word: the digit "9" is hex and not a word, the letter "g" is a word and not hex', 0.4, function () {
  if (!T) return false;
  const W = LOADER.requireScript('spirit/type/string/word/script.js');
  const ok = function (t, v) { try { return t.isValid(v) === true; } catch (e) { return false; } };
  return (ok(T, '9') && !ok(W, '9') && ok(W, 'g') && !ok(T, 'g')) || false;
}, test.limit.quick);
test.run('the default value of the type is itself valid hex', 0.2, function () {
  if (!T) return false;
  try { return T.isValid(T.defaultValue()) === true; } catch (e) { return false; }
}, test.limit.quick);
