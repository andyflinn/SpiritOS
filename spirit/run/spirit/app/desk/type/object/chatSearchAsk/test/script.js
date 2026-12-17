'use strict';


const LOADER = require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/desk/type/object/chatSearchAsk/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"id":"spirit/app/desk/type/string/deskId/script.js","text":"spirit/type/string/descriptionSelect/script.js","by":"spirit/app/desk/type/string/wordSelect/script.js","since":"spirit/type/number/UTC/script.js","before":"spirit/type/number/UTC/script.js","scope":"spirit/app/desk/type/string/chatScope/script.js"};
const FULL = {"id":"goal/G1","text":"","by":"","since":1797492815284,"before":1797492815284,"scope":""};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/app/desk/type/object/chatSearchAsk/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of id, text, by, since, before, scope is refused', 0.2, function () {
  return (!!T && ["id","text","by","since","before","scope"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a id its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("id", {"x":1}))) || false;
}, test.limit.quick);
test.run('a text its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("text", {"x":1}))) || false;
}, test.limit.quick);
test.run('a by its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("by", {"x":1}))) || false;
}, test.limit.quick);
test.run('a since its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("since", {"x":1}))) || false;
}, test.limit.quick);
test.run('a before its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("before", {"x":1}))) || false;
}, test.limit.quick);
test.run('a scope its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("scope", {"x":1}))) || false;
}, test.limit.quick);
