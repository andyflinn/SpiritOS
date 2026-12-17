'use strict';


const LOADER = require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/desk/type/object/itemAddAsk/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"goal":"spirit/app/desk/type/string/deskId/script.js","title":"spirit/type/string/label/script.js","blocks":"spirit/app/desk/type/string/deskIdSelect/script.js?"};
const FULL = {"goal":"goal/G1","title":"new","blocks":""};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/app/desk/type/object/itemAddAsk/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of goal, title is refused', 0.2, function () {
  return (!!T && ["goal","title"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a value without blocks passes, that member being optional', 0.2, function () {
  if (!T) return false;
  const r = full(); ["blocks"].forEach(function (k) { delete r[k]; });
  return valid(r) || false;
}, test.limit.quick);
test.run('a goal its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("goal", {"x":1}))) || false;
}, test.limit.quick);
test.run('a title its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("title", {"x":1}))) || false;
}, test.limit.quick);
test.run('a blocks its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("blocks", {"x":1}))) || false;
}, test.limit.quick);
