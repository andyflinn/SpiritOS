'use strict';

require('../../../../../../script.js');

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/file/script/testicle/script.js';

let T = null;
const takes = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/file/script/testicle/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(path.join(RUN, SUBJECT))) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('it takes a script under a test folder: a module\'s own test and every general rule module', 0.8, function () {
  return (!!T && ['spirit/app/desk/test/script.js', 'spirit/type/string/file/script/test/script.js', 'spirit/testicle/test/any/branchFileRules/script.js'].every(takes)) || false;
}, test.limit.quick);
test.run('it takes the three runners and the doc job\'s folder, which testicle also runs to judge other scripts', 0.8, function () {
  return (!!T && ['spirit/testicle/run/none/script.js', 'spirit/testicle/run/node/script.js', 'spirit/testicle/run/browser/script.js',
    'spirit/app/cognitive/job/identifyDocStaleness/script.js', 'spirit/app/cognitive/job/identifyDocStaleness/cgi/script.js'].every(takes)) || false;
}, test.limit.quick);
test.run('it refuses every other script: spirit.js, testicle\'s engine, a runner-named product file, a type', 0.8, function () {
  return (!!T && ['spirit/script.js', 'spirit/app/testicle/engine/script.js', 'spirit/app/desk/script.js', 'spirit/testicle/testReport/script.js', 'spirit/type/string/file/script/script.js'].every(throws)) || false;
}, test.limit.quick);
test.run('it asks its parent first: a spec under a test folder, a path leaving the run folder and a number are refused', 0.6, function () {
  return (!!T && ['spirit/app/desk/test/script.md', '../test/script.js', '/test/script.js', 5].every(throws)) || false;
}, test.limit.quick);
test.run('underTest says whether a test folder is anywhere above a path: a module\'s test and a rule module yes, a product script no', 0.8, function () {
  if (!T || typeof T.underTest !== 'function') return false;
  return (T.underTest('spirit/app/desk/test/script.js') === true && T.underTest('spirit/testicle/test/any/branchFileRules/script.js') === true &&
    T.underTest('spirit/app/desk/test/script.md') === true && T.underTest('spirit/app/testicle/engine/script.js') === false && T.underTest('test.js') === false) || false;
}, test.limit.quick);
test.run('ownTest says whether a file sits directly in a test folder: a module\'s test yes, a rule module deeper under one no', 0.8, function () {
  if (!T || typeof T.ownTest !== 'function') return false;
  return (T.ownTest('spirit/app/desk/test/script.js') === true && T.ownTest('spirit/testicle/test/any/branchFileRules/test/script.js') === true &&
    T.ownTest('spirit/testicle/test/any/branchFileRules/script.js') === false && T.ownTest('spirit/app/desk/script.js') === false) || false;
}, test.limit.quick);
test.run('it has a default value and a description, as every type has, and the default is one it takes', 0.2, function () {
  if (!T) return false;
  try { return (typeof T.ruleDescription() === 'string' && T.ruleDescription() !== '' && T.isValid(T.defaultValue()) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
