'use strict';

require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const VR = LOADER.requireScript('spirit/testicle/verbRequest/script.js');
const SUBJECT = 'spirit/type/string/file/script/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/file/script/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for "spirit/app/desk/script.js", "spirit/fs/script.js"', 0.4, function () {
  if (!T) return false;
  try { return ['spirit/app/desk/script.js', 'spirit/fs/script.js'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('a test script is a script too: isValid takes a test of a module, a general rule module and a runner', 0.8, function () {
  if (!T) return false;
  try { return ['spirit/app/desk/test/script.js', 'spirit/testicle/test/any/branchFileRules/script.js', 'spirit/testicle/run/none/script.js'].every(function (v) { return T.isValid(v) === true; }) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for a json file, "../up.js", "/abs.js", "", a backslash path, 5, {}', 0.4, function () {
  if (!T) return false;
  return ['spirit/app/desk/item.get.json', '../up.js', '/abs.js', '', 'a' + String.fromCharCode(92) + 'b.js', 5, {}].every(throws) || false;
}, test.limit.quick);
test.run('its face is the script selector that exists, spirit/element/search/script/script.js', 0.2, function () {
  if (!T) return false;
  return (T.face === 'spirit/element/search/script/script.js' && fs.existsSync(path.join(RUN, T.face))) || false;
}, test.limit.quick);
test.run('the old place of the type, spirit/type/string/script/, is gone', 0.6, function () {
  return !fs.existsSync(path.join(RUN, 'spirit', 'type', 'string', 'script', 'script.js'));
}, test.limit.quick);
test.run('the doc job\'s callback takes its script by this type, so a script in a test folder is not refused', 0.8, function () {
  const req = VR.shapeOf(RUN, JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'cognitive', 'job', 'gaps', 'complain.json'), 'utf8')).request);
  return (!!req && req.script === SUBJECT) || false;
}, test.limit.quick);
test.run('it has a default value and a description, as every type has, and the default is one it takes', 0.2, function () {
  if (!T) return false;
  try { return (typeof T.ruleDescription() === 'string' && T.ruleDescription() !== '' && T.isValid(T.defaultValue()) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
