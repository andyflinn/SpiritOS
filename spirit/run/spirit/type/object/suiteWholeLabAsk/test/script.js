'use strict';


const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/suiteWholeLabAsk/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"suite":"spirit/type/string/fileSelect/script.js"};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };

test.run('spirit/type/object/suiteWholeLabAsk/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('it holds its members under the one name members, as its verbs ask them', 0.2, function () {
  return (!!T && JSON.stringify(T.members) === JSON.stringify(MEMBERS)) || false;
}, test.limit.quick);
test.run('its defaultValue passes its own isValid', 0.2, function () {
  return (!!T && valid(T.defaultValue())) || false;
}, test.limit.quick);
test.run('a suite alone passes', 0.2, function () {
  return (!!T && valid({ suite: 'spirit/app/testicle/job/publishdata/measure/test/script.js' })) || false;
}, test.limit.quick);
test.run('a value without suite is refused, and so is one with a member it does not name', 0.2, function () {
  return (!!T && throws({}) && throws({ suite: '', script: '' })) || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.2, function () {
  return (!!T && throws(null) && throws([]) && throws('x') && throws(7)) || false;
}, test.limit.quick);
test.run('a suite its type refuses is refused', 0.2, function () {
  return (!!T && throws({ suite: { x: 1 } })) || false;
}, test.limit.quick);
