'use strict';
const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/testiclePreferences/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };

test.run('spirit/type/object/testiclePreferences/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('its defaultValue passes its own isValid', 0.2, function () {
  if (!T) return false;
  return valid(T.defaultValue()) || false;
}, test.limit.quick);
test.run('its defaultValue is interactive true and scriptJson false: testicle starts manual and touches no test json', 0.4, function () {
  if (!T) return false;
  const d = T.defaultValue();
  return (d.interactive === true && d.scriptJson === false) || false;
}, test.limit.quick);
test.run('interactive and scriptJson, both booleans, pass in every combination', 0.2, function () {
  if (!T) return false;
  return [true, false].every(function (i) { return [true, false].every(function (j) { return valid({ interactive: i, scriptJson: j }); }); }) || false;
}, test.limit.quick);
test.run('a preference that is not a boolean is refused: interactive "yes", scriptJson 1', 0.2, function () {
  if (!T) return false;
  return (throws({ interactive: 'yes', scriptJson: false }) && throws({ interactive: true, scriptJson: 1 })) || false;
}, test.limit.quick);
test.run('a name it does not hold is refused', 0.2, function () {
  if (!T) return false;
  return throws({ interactive: true, scriptJson: false, auto: true }) || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string', 0.2, function () {
  if (!T) return false;
  return (throws(null) && throws([true, false]) && throws('interactive')) || false;
}, test.limit.quick);
test.run('its preferences are interactive and scriptJson alone: the default holds those two, and a third member is refused (the hold of the lab nodes is testicle\'s own, read from publishdata\'s running job)', 0.8, function () {
  if (!T) return false;
  const d = T.defaultValue();
  return (JSON.stringify(Object.keys(d).sort()) === JSON.stringify(['interactive', 'scriptJson']) && valid({ interactive: true, scriptJson: false }) && throws({ interactive: true, zzOther: true })) || false;
}, test.limit.quick);

