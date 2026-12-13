'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/route/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const routeOf = function (bytes) { let r = 'a'; while (r.length + 2 <= bytes) r += '.a'; return r.length < bytes ? r + 'b' : r; };

test.run('spirit/type/string/route/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "a", "spirit", "spirit.app.desk", "run.all", "lab.zz.card"', 0.4, function () {
  if (!T) return false;
  try { return ['a', 'spirit', 'spirit.app.desk', 'run.all', 'lab.zz.card'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('its first word is not demanded to be spirit', 0.4, function () {
  if (!T) return false;
  try { return (T.isValid('desk.chat.add') === true && T.isValid('doc.intro.part') === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "", ".", ".a", "a.", "a..b", "a b", "a/b", "a:b", "a.b.", 5, null, undefined, {}', 0.4, function () {
  if (!T) return false;
  return ['', '.', '.a', 'a.', 'a..b', 'a b', 'a/b', 'a:b', 'a.b.', 5, null, undefined, {}].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws for a capital in any step: "A", "app.Desk", "openaiChat", "spirit.publishData"', 0.4, function () {
  if (!T) return false;
  return ['A', 'app.Desk', 'openaiChat', 'spirit.publishData'].every(throws) || false;
}, test.limit.quick);
test.run('isValid throws for a digit, a dash or an underscore in any step: "lab1", "a.1", "bring-back", "a_b", "v2.x"', 0.4, function () {
  if (!T) return false;
  return ['lab1', 'a.1', 'bring-back', 'a_b', 'v2.x'].every(throws) || false;
}, test.limit.quick);
test.run('every step is a word: a step of 32 letters is valid and one of 33 letters throws', 0.4, function () {
  if (!T) return false;
  const w32 = 'a'.repeat(32);
  const w33 = 'a'.repeat(33);
  try { return (T.isValid(w32) === true && T.isValid('x.' + w32 + '.y') === true && throws(w33) && throws('x.' + w33) && throws(w33 + '.x')) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a route of 260 bytes is valid and one of 261 bytes throws', 0.4, function () {
  if (!T) return false;
  const at = routeOf(260);
  const over = routeOf(261);
  try { return (at.length === 260 && over.length === 261 && T.isValid(at) === true && throws(over)) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a route of 108 bytes is valid, the old limit of a path is not the limit of a route', 0.4, function () {
  if (!T) return false;
  try { const r = routeOf(108); return (r.length === 108 && T.isValid(r) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('its MAX_BYTES is 260 and its description says so', 0.4, function () {
  if (!T) return false;
  return (T.MAX_BYTES === 260 && /260/.test(T.ruleDescription())) || false;
}, test.limit.quick);
test.run('its defaultValue is a valid route', 0.4, function () {
  if (!T) return false;
  try { const d = T.defaultValue(); return (typeof d === 'string' && T.isValid(d) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a route is judged by the word type: a word the type refuses makes the route throw', 0.6, function () {
  if (!T) return false;
  const word = LOADER.requireScript('spirit/type/string/word/script.js');
  const real = word.isValid;
  let ok = false;
  try {
    word.isValid = function () { throw new Error('refused'); };
    ok = throws('spirit.app.desk');
  } catch (e) { ok = false; }
  word.isValid = real;
  return (ok && T.isValid('spirit.app.desk') === true) || false;
}, test.limit.quick);
