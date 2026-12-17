'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/jobPublished/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"id":"spirit/type/string/path/script.js","kind":"spirit/type/string/word/script.js","status":"spirit/type/string/word/script.js","createdAt":"spirit/type/number/UTC/script.js","updatedAt":"spirit/type/number/UTC/script.js","log":[{"timestamp":"spirit/type/number/integer/script.js","message":"spirit/type/string/fileContent/script.js"}],"data":"spirit/type/object/payload/script.js","module":"spirit/type/string/path/script.js?","app":"spirit/type/object/payload/script.js?"};
const FULL = {"id":"spirit","kind":"word","status":"word","createdAt":1797490451776,"updatedAt":1797490451776,"log":[],"data":{},"module":"spirit","app":{}};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/jobPublished/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of id, kind, status, createdAt, updatedAt, log, data is refused', 0.2, function () {
  return (!!T && ["id","kind","status","createdAt","updatedAt","log","data"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a value without module, app passes, those members being optional', 0.2, function () {
  if (!T) return false;
  const r = full(); ["module","app"].forEach(function (k) { delete r[k]; });
  return valid(r) || false;
}, test.limit.quick);
test.run('a id its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("id", {"x":1}))) || false;
}, test.limit.quick);
test.run('a kind its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("kind", {"x":1}))) || false;
}, test.limit.quick);
test.run('a status its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("status", {"x":1}))) || false;
}, test.limit.quick);
test.run('a createdAt its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("createdAt", {"x":1}))) || false;
}, test.limit.quick);
test.run('a updatedAt its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("updatedAt", {"x":1}))) || false;
}, test.limit.quick);
test.run('a log its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("log", {"x":1}))) || false;
}, test.limit.quick);
test.run('a data its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("data", {"x":1}))) || false;
}, test.limit.quick);
test.run('a module its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("module", {"x":1}))) || false;
}, test.limit.quick);
test.run('a app its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("app", {"x":1}))) || false;
}, test.limit.quick);
