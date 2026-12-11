'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/responseFormat/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const fault = function (v) { return LOADER.checkArgs('t', { v: SUBJECT }, { v: v }); };

test.run('spirit/type/object/responseFormat/script.js exists and loads, with the member type, defaultValue and ruleDescription', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && !!T.members && Object.keys(T.members).join(',') === 'type' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('its defaultValue and {type: json_object} pass the argument check', 0.4, function () {
  if (!T) return false;
  return (fault(T.defaultValue()) === null && fault({ type: 'json_object' }) === null) || false;
}, test.limit.quick);
test.run('a type that is no word, a missing type, an unnamed member and what is no object are refused', 0.4, function () {
  if (!T) return false;
  return (!!fault({ type: 1 }) && !!fault({}) && !!fault({ type: 'json_object', zzExtra: 1 }) && !!fault('json_object')) || false;
}, test.limit.quick);
