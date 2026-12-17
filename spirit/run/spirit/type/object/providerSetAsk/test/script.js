'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/providerSetAsk/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"id":"spirit/type/string/IDNew/script.js","icon":"spirit/type/string/glyph/script.js?","label":"spirit/type/string/label/script.js?","url":"spirit/type/string/URL/script.js?","plugin":"spirit/type/string/wordSelect/script.js?","secrets":"spirit/type/object/textMap/script.js?","refuseMultipleRequests":"spirit/type/boolean/script.js?"};
const FULL = {"id":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=","icon":"?","label":"new","url":"http://127.0.0.1:45441","plugin":"","secrets":{},"refuseMultipleRequests":false};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/providerSetAsk/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of id is refused', 0.2, function () {
  return (!!T && ["id"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a value without icon, label, url, plugin, secrets, refuseMultipleRequests passes, those members being optional', 0.2, function () {
  if (!T) return false;
  const r = full(); ["icon","label","url","plugin","secrets","refuseMultipleRequests"].forEach(function (k) { delete r[k]; });
  return valid(r) || false;
}, test.limit.quick);
test.run('a id its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("id", {"x":1}))) || false;
}, test.limit.quick);
test.run('a icon its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("icon", {"x":1}))) || false;
}, test.limit.quick);
test.run('a label its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("label", {"x":1}))) || false;
}, test.limit.quick);
test.run('a url its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("url", {"x":1}))) || false;
}, test.limit.quick);
test.run('a plugin its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("plugin", {"x":1}))) || false;
}, test.limit.quick);
test.run('a secrets its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("secrets", {"x":1}))) || false;
}, test.limit.quick);
test.run('a refuseMultipleRequests its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("refuseMultipleRequests", {"x":1}))) || false;
}, test.limit.quick);
