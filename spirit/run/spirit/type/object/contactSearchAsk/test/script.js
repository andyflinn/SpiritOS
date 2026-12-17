'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/contactSearchAsk/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"q":"spirit/type/string/descriptionSelect/script.js?","keep":"spirit/type/boolean/script.js?","mine":"spirit/type/boolean/script.js?","relay":"spirit/type/boolean/script.js?","seated":"spirit/type/boolean/script.js?","blocked":"spirit/type/boolean/script.js?"};
const FULL = {"q":"","keep":false,"mine":false,"relay":false,"seated":false,"blocked":false};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/contactSearchAsk/script.js exists and loads', 0.2, function () {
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
test.run('a value without q, keep, mine, relay, seated, blocked passes, those members being optional', 0.2, function () {
  if (!T) return false;
  const r = full(); ["q","keep","mine","relay","seated","blocked"].forEach(function (k) { delete r[k]; });
  return valid(r) || false;
}, test.limit.quick);
test.run('a q its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("q", {"x":1}))) || false;
}, test.limit.quick);
test.run('a keep its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("keep", {"x":1}))) || false;
}, test.limit.quick);
test.run('a mine its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("mine", {"x":1}))) || false;
}, test.limit.quick);
test.run('a relay its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("relay", {"x":1}))) || false;
}, test.limit.quick);
test.run('a seated its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("seated", {"x":1}))) || false;
}, test.limit.quick);
test.run('a blocked its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("blocked", {"x":1}))) || false;
}, test.limit.quick);
