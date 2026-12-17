'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/labSlot/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"id":"spirit/type/string/word/script.js","state":"spirit/type/string/word/script.js","holder":"spirit/type/string/fileContent/script.js","port":"spirit/type/number/count/script.js","folder":"spirit/type/string/fileContent/script.js","since":"spirit/type/number/UTC/script.js"};
const FULL = {"id":"word","state":"word","holder":"","port":0,"folder":"","since":1797490451483};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/labSlot/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of id, state, holder, port, folder, since is refused', 0.2, function () {
  return (!!T && ["id","state","holder","port","folder","since"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a id its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("id", {"x":1}))) || false;
}, test.limit.quick);
test.run('a state its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("state", {"x":1}))) || false;
}, test.limit.quick);
test.run('a holder its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("holder", {"x":1}))) || false;
}, test.limit.quick);
test.run('a port its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("port", {"x":1}))) || false;
}, test.limit.quick);
test.run('a folder its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("folder", {"x":1}))) || false;
}, test.limit.quick);
test.run('a since its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("since", {"x":1}))) || false;
}, test.limit.quick);
