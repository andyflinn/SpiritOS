'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/person/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"publicKey":"spirit/type/string/IDNew/script.js","publicLabel":"spirit/type/string/fileContent/script.js","caption":"spirit/type/string/fileContent/script.js","myLabel":"spirit/type/string/fileContent/script.js","keep":"spirit/type/boolean/script.js","mine":"spirit/type/boolean/script.js","relay":"spirit/type/boolean/script.js","blocked":"spirit/type/boolean/script.js","seated":"spirit/type/boolean/script.js","faceable":"spirit/type/boolean/script.js","present":"spirit/type/boolean/script.js?","url":"spirit/type/string/fileContent/script.js","bytesHeld":"spirit/type/number/integer/script.js","ambiguous":"spirit/type/boolean/script.js?"};
const FULL = {"publicKey":"MCowBQYDK2VwAyEA7E6c8qfgIuMDpxLicAJYLYr8rf7vqj9qvMqjTnrZYqw=","publicLabel":"","caption":"","myLabel":"","keep":false,"mine":false,"relay":false,"blocked":false,"seated":false,"faceable":false,"present":false,"url":"","bytesHeld":0,"ambiguous":false};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/person/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('it holds its members under the one name members, as its answer names them', 0.2, function () {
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
test.run('a value missing any of publicKey, publicLabel, caption, myLabel, keep, mine, relay, blocked, seated, faceable, url, bytesHeld is refused', 0.2, function () {
  return (!!T && ["publicKey","publicLabel","caption","myLabel","keep","mine","relay","blocked","seated","faceable","url","bytesHeld"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a value without present, ambiguous passes, those members being optional', 0.2, function () {
  if (!T) return false;
  const r = full(); ["present","ambiguous"].forEach(function (k) { delete r[k]; });
  return valid(r) || false;
}, test.limit.quick);
test.run('a publicKey its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("publicKey", {"x":1}))) || false;
}, test.limit.quick);
test.run('a publicLabel its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("publicLabel", {"x":1}))) || false;
}, test.limit.quick);
test.run('a caption its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("caption", {"x":1}))) || false;
}, test.limit.quick);
test.run('a myLabel its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("myLabel", {"x":1}))) || false;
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
test.run('a blocked its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("blocked", {"x":1}))) || false;
}, test.limit.quick);
test.run('a seated its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("seated", {"x":1}))) || false;
}, test.limit.quick);
test.run('a faceable its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("faceable", {"x":1}))) || false;
}, test.limit.quick);
test.run('a present its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("present", {"x":1}))) || false;
}, test.limit.quick);
test.run('a url its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("url", {"x":1}))) || false;
}, test.limit.quick);
test.run('a bytesHeld its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("bytesHeld", {"x":1}))) || false;
}, test.limit.quick);
test.run('a ambiguous its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("ambiguous", {"x":1}))) || false;
}, test.limit.quick);
