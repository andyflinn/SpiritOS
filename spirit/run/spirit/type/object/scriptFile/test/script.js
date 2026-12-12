'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/scriptFile/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };

test.run('spirit/type/object/scriptFile/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('a script file with a name, a hash and a size passes', 0.2, function () {
  if (!T) return false;
  return valid({ name: 'spirit/fs/script.js', hash: 'a'.repeat(64), size: 120 }) || false;
}, test.limit.quick);
test.run('a missing member, a wrong type and a name it does not hold are refused', 0.2, function () {
  if (!T) return false;
  return (throws({ name: 'spirit/fs/script.js', hash: 'a', size: 'big' }) && throws({ name: 'spirit/fs/script.js', hash: 'a', size: 1, extra: true }) && throws({ hash: 'a', size: 1 })) || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string', 0.2, function () {
  if (!T) return false;
  return (throws(null) && throws([1]) && throws('spirit/fs/script.js')) || false;
}, test.limit.quick);
