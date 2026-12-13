'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/path/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/path/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "spirit", "spirit.app.desk"', 0.4, function () {
  if (!T) return false;
  try { return ['spirit', 'spirit.app.desk'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "app.desk", "spirit/app", "", "spirit..app", "spirit.app.", 5, null', 0.4, function () {
  if (!T) return false;
  return ['app.desk', 'spirit/app', '', 'spirit..app', 'spirit.app.', 5, null].every(throws) || false;
}, test.limit.quick);
const pathOf = function (bytes) { let p = 'spirit'; while (p.length + 2 <= bytes) p += '.a'; return p.length < bytes ? p + 'b' : p; };
test.run('a path of 260 bytes is valid and one of 261 bytes throws', 0.4, function () {
  if (!T) return false;
  const at = pathOf(260);
  const over = pathOf(261);
  try { return (at.length === 260 && over.length === 261 && T.isValid(at) === true && throws(over)) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a path of 108 bytes is valid, the old limit of 107 is replaced', 0.4, function () {
  if (!T) return false;
  try { const p = pathOf(108); return (p.length === 108 && T.isValid(p) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('its MAX_BYTES is 260 and its description says so', 0.4, function () {
  if (!T) return false;
  return (T.MAX_BYTES === 260 && /260/.test(T.ruleDescription())) || false;
}, test.limit.quick);
test.run('every step of a path is a word: no capital, digit, dash or underscore, and no step of 33 letters', 0.4, function () {
  if (!T) return false;
  return ['spirit.openaiChat', 'spirit.publishData', 'spirit.lab1', 'spirit.bring-back', 'spirit.a_b', 'spirit.' + 'a'.repeat(33)].every(throws) || false;
}, test.limit.quick);
test.run('a step of 32 letters is valid', 0.4, function () {
  if (!T) return false;
  try { return T.isValid('spirit.' + 'a'.repeat(32)) === true || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a path is a route whose first word is spirit: isValid throws for a valid route that does not start with spirit', 0.4, function () {
  if (!T) return false;
  const route = LOADER.requireScript('spirit/type/string/route/script.js');
  return (route.isValid('app.desk') === true && throws('app.desk')) || false;
}, test.limit.quick);
test.run('a path is judged through the route type: a route the type refuses makes the path throw', 0.6, function () {
  if (!T) return false;
  const route = LOADER.requireScript('spirit/type/string/route/script.js');
  const real = route.isValid;
  let ok = false;
  try {
    route.isValid = function () { throw new Error('refused'); };
    ok = throws('spirit.app.desk');
  } catch (e) { ok = false; }
  route.isValid = real;
  return (ok && T.isValid('spirit.app.desk') === true) || false;
}, test.limit.quick);
