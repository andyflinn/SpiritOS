'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/descriptionSelect/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/descriptionSelect/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "", "two words", "a".repeat(128)', 0.4, function () {
  if (!T) return false;
  try { return ['', 'two words', 'a'.repeat(128)].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "a".repeat(129), "   " (a description is not empty), 5, {}', 0.4, function () {
  if (!T) return false;
  return ['a'.repeat(129), '   ', 5, {}].every(throws) || false;
}, test.limit.quick);
test.run('its description says empty for all, then the description of its sibling', 0.2, function () {
  if (!T) return false;
  const sib = LOADER.requireScript('spirit/type/string/description/script.js');
  return T.ruleDescription() === 'empty for all, else ' + sib.ruleDescription() || false;
}, test.limit.quick);
