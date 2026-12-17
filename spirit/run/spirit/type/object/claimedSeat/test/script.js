'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/claimedSeat/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"publicLabel":"spirit/type/string/label/script.js","publicKey":"spirit/type/string/IDNew/script.js","claimed":"spirit/type/number/UTC/script.js","card":"spirit/type/string/fileContent/script.js","mine":"spirit/type/boolean/script.js"};
const FULL = {"publicLabel":"new","publicKey":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","claimed":1797490451719,"card":"","mine":false};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/claimedSeat/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of publicLabel, publicKey, claimed, card, mine is refused', 0.2, function () {
  return (!!T && ["publicLabel","publicKey","claimed","card","mine"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a publicLabel its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("publicLabel", {"x":1}))) || false;
}, test.limit.quick);
test.run('a publicKey its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("publicKey", {"x":1}))) || false;
}, test.limit.quick);
test.run('a claimed its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("claimed", {"x":1}))) || false;
}, test.limit.quick);
test.run('a card its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("card", {"x":1}))) || false;
}, test.limit.quick);
test.run('a mine its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("mine", {"x":1}))) || false;
}, test.limit.quick);
