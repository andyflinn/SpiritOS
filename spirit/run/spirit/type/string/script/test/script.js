'use strict';

require('../../../../script.js');
// spirit/run/spirit/type/string/script/test/script.js
// The tests of spirit/type/string/script/script.js, and of no other module (goal/G49.58, step 5, red 3). Andy, 2026-12-08 14:02: "if there IS
// already a spirit/element/search/script/ why is that not the one specified in spirit/type/string/script/": spirit.type.string.script, a
// production script, one string, its path from the run folder as spirit.type.string.file takes it; the element that gives it a face is
// the script selector that exists, spirit/element/search/script, named by the type's member face (optional on any type; Andy 13:41).
// What a production script is stays the testicle's: a .js file of the tree, not a test's (a path with a test/ folder in it).

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6).
const SUBJECT = 'spirit/type/string/script/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/script/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "spirit/app/desk/script.js", "spirit/fs/script.js"', 0.4, function () {
  if (!T) return false;
  try { return ['spirit/app/desk/script.js', 'spirit/fs/script.js'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for a json file, a test script, "../up.js", "/abs.js", "", a backslash path, 5, {}', 0.4, function () {
  if (!T) return false;
  return ['spirit/app/desk/item.get.json', 'spirit/app/desk/test/script.js', '../up.js', '/abs.js', '', 'a' + String.fromCharCode(92) + 'b.js', 5, {}].every(throws) || false;
}, test.limit.quick);
test.run('its face is the script selector that exists, spirit/element/search/script/script.js', 0.2, function () {
  if (!T) return false;
  return (T.face === 'spirit/element/search/script/script.js' && fs.existsSync(path.join(RUN, T.face))) || false;
}, test.limit.quick);
test.run('it has a default value and a description, as every type has, and the default is one it takes', 0.2, function () {
  if (!T) return false;
  try { return (typeof T.ruleDescription() === 'string' && T.ruleDescription() !== '' && T.isValid(T.defaultValue()) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
