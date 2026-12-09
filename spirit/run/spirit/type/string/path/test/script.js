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
test.run('a path of 107 bytes is valid and one of 108 bytes throws', 0.4, function () {
  if (!T) return false;
  const at = pathOf(107);
  const over = pathOf(108);
  try { return (at.length === 107 && over.length === 108 && T.isValid(at) === true && throws(over)) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('its MAX_BYTES is 107 and its description says so', 0.4, function () {
  if (!T) return false;
  return (T.MAX_BYTES === 107 && /107/.test(T.ruleDescription())) || false;
}, test.limit.quick);
