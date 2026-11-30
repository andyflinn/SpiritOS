'use strict';

// spirit/run/spirit/type/string/glyphSelect/test/script.js
// The tests of spirit/type/string/glyphSelect/script.js, and of no other module (spec: ./script.md). goal/G49.37, by the rule
// of goal/G48.4: spirit.type.string.glyphSelect, a glyph that may be left empty: "" for the app's own, else a glyph as
// spirit.type.string.glyph takes (Andy: "<type>Select.js FIRST checks for "", and returns true if the value is "", it otherwise
// it lets <type>.js handle the check"). What every type file keeps, and what every <type>Select.js keeps beside its sibling,
// the general rules judge; here, its values.

// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/type/string/glyphSelect/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/glyphSelect/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for the empty string, the default of an app icon', 0.4, function () {
  if (!T) return false;
  try { return T.isValid('') === true; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid answers true for one glyph as glyph takes it: a bed, a letter, a joined runner and a joined family', 0.4, function () {
  if (!T) return false;
  try { return ['🛌', 'a', '🏃‍♂️', '👨‍👩‍👧‍👦'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for a blank, two letters, two beds, one glyph of 41 bytes, 5 and null', 0.4, function () {
  if (!T) return false;
  return [' ', 'ab', '🛌🛌', '👨🏻‍👩🏻‍👧🏻‍👦🏻', 5, null].every(throws) || false;
}, test.limit.quick);
test.run('defaultValue is the empty string, and isValid takes it', 0.2, function () {
  if (!T) return false;
  try { return (T.defaultValue() === '' && T.isValid(T.defaultValue()) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
