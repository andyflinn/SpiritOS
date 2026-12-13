'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/word/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/word/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "a", "z", "card", "abcdefghijklmnopqrstuvwxyz" and "a".repeat(32)', 0.4, function () {
  if (!T) return false;
  try { return ['a', 'z', 'card', 'abcdefghijklmnopqrstuvwxyz', 'a'.repeat(32)].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "", "a".repeat(33), "two words", "a/b", 5, null', 0.4, function () {
  if (!T) return false;
  return ['', 'a'.repeat(33), 'two words', 'a/b', 5, null].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a capital: "Card", "cardA", "DEBUG"', 0.4, function () {
  if (!T) return false;
  return ['Card', 'cardA', 'DEBUG'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a digit: "lab1", "1", "v2x"', 0.4, function () {
  if (!T) return false;
  return ['lab1', '1', 'v2x'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a dot, an underscore or a dash: "a.b", "set_name", "bring-back"', 0.4, function () {
  if (!T) return false;
  return ['a.b', 'set_name', 'bring-back'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws an error for a letter outside a to z: "é", "ß", "я"', 0.4, function () {
  if (!T) return false;
  return ['é', 'ß', 'я'].every(throws) || false;
}, test.limit.quick);
test.run('the default value of the type is itself a word', 0.2, function () {
  if (!T) return false;
  try { return T.isValid(T.defaultValue()) === true; } catch (e) { return false; }
}, test.limit.quick);
