'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/suiteSetAsk/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"script":"spirit/type/string/fileSelect/script.js","suite":"spirit/type/string/fileSelect/script.js","success":"spirit/type/boolean/script.js","reason":"spirit/type/string/word/script.js?","requires":"spirit/type/string/json/script.js?"};
const FULL = {"script":"","suite":"","success":false,"reason":"word","requires":"{}"};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/suiteSetAsk/script.js exists and loads', 0.2, function () {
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
test.run('a value holding every member passes', 0.2, function () {
  return (!!T && valid(full())) || false;
}, test.limit.quick);
test.run('a member it does not name is refused', 0.2, function () {
  return (!!T && throws(with_('zzNotAMember', 1))) || false;
}, test.limit.quick);
test.run('what is no object is refused: null, a list, a string, a number', 0.2, function () {
  return (!!T && throws(null) && throws([]) && throws('x') && throws(7)) || false;
}, test.limit.quick);
test.run('a value missing any of script, suite, success is refused', 0.2, function () {
  return (!!T && ["script","suite","success"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a value without reason, requires passes, those members being optional', 0.2, function () {
  if (!T) return false;
  const r = full(); ["reason","requires"].forEach(function (k) { delete r[k]; });
  return valid(r) || false;
}, test.limit.quick);
test.run('a script its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("script", {"x":1}))) || false;
}, test.limit.quick);
test.run('a suite its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("suite", {"x":1}))) || false;
}, test.limit.quick);
test.run('a success its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("success", {"x":1}))) || false;
}, test.limit.quick);
test.run('a reason its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("reason", {"x":1}))) || false;
}, test.limit.quick);
test.run('a requires its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("requires", {"x":1}))) || false;
}, test.limit.quick);
