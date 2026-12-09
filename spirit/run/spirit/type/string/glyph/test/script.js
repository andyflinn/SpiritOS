'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/glyph/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/glyph/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true for one glyph: a bed, a letter, a joined runner of 13 bytes and a joined branch of 25 bytes', 0.4, function () {
  if (!T) return false;
  try { return ['🛌', 'a', '🏃‍♂️', '👨‍👩‍👧‍👦'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for an empty string, two letters, two beds, one glyph of 41 bytes, 5 and null', 0.4, function () {
  if (!T) return false;
  return ['', 'ab', '🛌🛌', '👨🏻‍👩🏻‍👧🏻‍👦🏻', 5, null].every(throws) || false;
}, test.limit.quick);
