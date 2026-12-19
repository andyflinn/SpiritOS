'use strict';


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/helper/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const helperOf = function (bytes) { let r = 'a'; while (r.length + 2 <= bytes) r += '.a'; return r.length < bytes ? r + 'b' : r; };

test.run('spirit/type/string/helper/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for a dotted name of lower case steps: "a", "spirit", "spirit.app.desk"', 0.4, function () {
  if (!T) return false;
  try { return ['a', 'spirit', 'spirit.app.desk'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid answers true for steps with capitals, as a branch folder, a file and a member have them: "spirit.element.rowForm.create", "spirit.zzclassify.pageSide.title", "spirit.UpperCase"', 0.4, function () {
  if (!T) return false;
  try { return ['spirit.element.rowForm.create', 'spirit.zzclassify.pageSide.title', 'spirit.UpperCase', 'A'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid answers true for a digit after the first letter of the last step, a function is allowed digits: "spirit.numberToBase26", "spirit.base26ToNumber", "spirit.a1"', 0.4, function () {
  if (!T) return false;
  try { return ['spirit.numberToBase26', 'spirit.base26ToNumber', 'spirit.a1'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('its first step is not demanded to be spirit', 0.4, function () {
  if (!T) return false;
  try { return (T.isValid('desk.chat.add') === true && T.isValid('rowForm.create') === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "", ".", ".a", "a.", "a..b", "a b", "a/b", "a:b", "a.b.", 5, null, undefined, {}', 0.4, function () {
  if (!T) return false;
  return ['', '.', '.a', 'a.', 'a..b', 'a b', 'a/b', 'a:b', 'a.b.', 5, null, undefined, {}].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws for a step that starts with a digit: "1a", "spirit.2x", "a.1"', 0.4, function () {
  if (!T) return false;
  return ['1a', 'spirit.2x', 'a.1'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws for a dash, a curly brace, an accented letter or a step starting with an underscore: "bring-back", "a.{b}", "spirit.café", "spirit._a"', 0.4, function () {
  if (!T) return false;
  return ['bring-back', 'a.{b}', 'spirit.café', 'spirit._a'].every(throws) || false;
}, test.limit.quick);
test.run('an upper-case constant with underscores passes, in the last step and before it: "spirit.MIME_TYPES", "spirit.type.string.hex.MAX_BYTES", "spirit.path.STAND_IN"', 0.4, function () {
  if (!T) return false;
  return ['spirit.MIME_TYPES', 'spirit.type.string.hex.MAX_BYTES', 'spirit.path.STAND_IN'].every(function (v) { return !throws(v); }) || false;
}, test.limit.quick);
test.run('a digit is allowed in the last step only, the leaf of a function, not in a folder step before it: "spirit.dir2.x", "a1.b" throw, "spirit.dir.base26" is valid', 0.4, function () {
  if (!T) return false;
  try { return (throws('spirit.dir2.x') && throws('a1.b') && throws('spirit.element2.rowForm.create') && T.isValid('spirit.dir.base26') === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a helper of 260 bytes is valid and one of 261 bytes throws', 0.4, function () {
  if (!T) return false;
  const at = helperOf(260);
  const over = helperOf(261);
  try { return (at.length === 260 && over.length === 261 && T.isValid(at) === true && throws(over)) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('its MAX_BYTES is 260 and its description says so and names the capitals', 0.4, function () {
  if (!T) return false;
  return (T.MAX_BYTES === 260 && /260/.test(T.ruleDescription()) && /capital|camel/i.test(T.ruleDescription())) || false;
}, test.limit.quick);
test.run('it is a different type from route and path: the route type still throws for a capital and a digit', 0.4, function () {
  const R = LOADER.requireScript('spirit/type/string/route/script.js');
  const bad = function (v) { try { R.isValid(v); return false; } catch (e) { return true; } };
  return (bad('spirit.rowForm') && bad('spirit.a1')) || false;
}, test.limit.quick);
