'use strict';


const LOADER = require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/icons/type/object/iconAdded/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"added":"spirit/type/boolean/script.js","row":"spirit/type/object/iconRow/script.js","known":"spirit/type/string/glyph/script.js?"};
const FULL = {"added":false,"row":{"glyph":"?","keywords":[]},"known":"?"};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/app/icons/type/object/iconAdded/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of added, row is refused', 0.2, function () {
  return (!!T && ["added","row"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a value without known passes, those members being optional', 0.2, function () {
  if (!T) return false;
  const r = full(); ["known"].forEach(function (k) { delete r[k]; });
  return valid(r) || false;
}, test.limit.quick);
test.run('a added its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("added", {"x":1}))) || false;
}, test.limit.quick);
test.run('a row its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("row", {"x":1}))) || false;
}, test.limit.quick);
test.run('a known its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("known", {"x":1}))) || false;
}, test.limit.quick);
