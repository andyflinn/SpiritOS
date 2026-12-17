'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/testRow/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"key":"spirit/type/string/fileContent/script.js","id":"spirit/type/number/integer/script.js","script":"spirit/type/string/fileContent/script.js","suite":"spirit/type/string/fileContent/script.js","test":"spirit/type/string/fileContent/script.js","current":"spirit/type/boolean/script.js","verified":"spirit/type/boolean/script.js","tested":"spirit/type/number/integer/script.js","judged":"spirit/type/string/fileContent/script.js","suiteHash":"spirit/type/string/hex/script.js","severity":"spirit/type/number/probability/script.js","ms":"spirit/type/number/count/script.js","limitMs":"spirit/type/number/count/script.js"};
const FULL = {"key":"","id":0,"script":"","suite":"","test":"","current":false,"verified":false,"tested":0,"judged":"","suiteHash":"0","severity":0,"ms":0,"limitMs":0};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/testRow/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of key, id, script, suite, test, current, verified, tested, judged, suiteHash, severity, ms, limitMs is refused', 0.2, function () {
  return (!!T && ["key","id","script","suite","test","current","verified","tested","judged","suiteHash","severity","ms","limitMs"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a key its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("key", {"x":1}))) || false;
}, test.limit.quick);
test.run('a id its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("id", {"x":1}))) || false;
}, test.limit.quick);
test.run('a script its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("script", {"x":1}))) || false;
}, test.limit.quick);
test.run('a suite its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("suite", {"x":1}))) || false;
}, test.limit.quick);
test.run('a test its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("test", {"x":1}))) || false;
}, test.limit.quick);
test.run('a current its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("current", {"x":1}))) || false;
}, test.limit.quick);
test.run('a verified its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("verified", {"x":1}))) || false;
}, test.limit.quick);
test.run('a tested its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("tested", {"x":1}))) || false;
}, test.limit.quick);
test.run('a judged its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("judged", {"x":1}))) || false;
}, test.limit.quick);
test.run('a suiteHash its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("suiteHash", {"x":1}))) || false;
}, test.limit.quick);
test.run('a severity its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("severity", {"x":1}))) || false;
}, test.limit.quick);
test.run('a ms its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("ms", {"x":1}))) || false;
}, test.limit.quick);
test.run('a limitMs its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("limitMs", {"x":1}))) || false;
}, test.limit.quick);
