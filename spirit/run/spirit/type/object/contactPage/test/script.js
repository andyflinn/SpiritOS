'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/contactPage/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"items":["spirit/type/object/contactRow/script.js"],"more":"spirit/type/boolean/script.js"};
const FULL = {"items":[{"key":"MCowBQYDK2VwAyEA7E6c8qfgIuMDpxLicAJYLYr8rf7vqj9qvMqjTnrZYqw=","label":"{}","person":{"publicKey":"MCowBQYDK2VwAyEA7E6c8qfgIuMDpxLicAJYLYr8rf7vqj9qvMqjTnrZYqw=","publicLabel":"","caption":"","myLabel":"","keep":false,"mine":false,"relay":false,"blocked":false,"seated":false,"faceable":false,"present":false,"url":"","bytesHeld":0,"ambiguous":false},"relay":{"url":"","label":"","status":0,"owned":false,"services":{"sendMail":false,"face":false},"claimed":false,"key":"","mine":false,"faceable":false,"ownerLabel":"","ownerKey":"","roll":{"owner":"","ownerKey":"","relayKey":"","relayLabel":"","myLabel":""},"claimedLabel":"","face":{"name":"","email":""},"error":""}}],"more":false};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/contactPage/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of items, more is refused', 0.2, function () {
  return (!!T && ["items","more"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a items its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("items", "x"))) || false;
}, test.limit.quick);
test.run('a more its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("more", {"x":1}))) || false;
}, test.limit.quick);
