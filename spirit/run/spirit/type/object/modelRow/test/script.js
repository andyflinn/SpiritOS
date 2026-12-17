'use strict';


const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/modelRow/script.js';
const FILE = path.join(RUN, SUBJECT);
const MEMBERS = {"id":"spirit/type/string/IDNew/script.js","sealPublicKey":"spirit/type/string/fileContent/script.js","icon":"spirit/type/string/glyphSelect/script.js","label":"spirit/type/string/descriptionSelect/script.js","offer":"spirit/type/string/IDNewSelect/script.js","capabilities":["spirit/type/string/fileContent/script.js"],"task":"spirit/type/string/fileContent/script.js","offerIcon":"spirit/type/string/glyphSelect/script.js","useProbability":"spirit/type/number/probability/script.js"};
const FULL = {"id":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","sealPublicKey":"","icon":"","label":"","offer":"","capabilities":[],"task":"","offerIcon":"","useProbability":0};

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const full = function () { return JSON.parse(JSON.stringify(FULL)); };
const with_ = function (k, v) { const r = full(); r[k] = v; return r; };
const without = function (k) { const r = full(); delete r[k]; return r; };

test.run('spirit/type/object/modelRow/script.js exists and loads', 0.2, function () {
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
test.run('a value missing any of id, sealPublicKey, icon, label, offer, capabilities, task, offerIcon, useProbability is refused', 0.2, function () {
  return (!!T && ["id","sealPublicKey","icon","label","offer","capabilities","task","offerIcon","useProbability"].every(function (k) { return throws(without(k)); })) || false;
}, test.limit.quick);
test.run('a id its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("id", {"x":1}))) || false;
}, test.limit.quick);
test.run('a sealPublicKey its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("sealPublicKey", {"x":1}))) || false;
}, test.limit.quick);
test.run('a icon its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("icon", {"x":1}))) || false;
}, test.limit.quick);
test.run('a label its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("label", {"x":1}))) || false;
}, test.limit.quick);
test.run('a offer its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("offer", {"x":1}))) || false;
}, test.limit.quick);
test.run('a capabilities its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("capabilities", {"x":1}))) || false;
}, test.limit.quick);
test.run('a task its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("task", {"x":1}))) || false;
}, test.limit.quick);
test.run('a offerIcon its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("offerIcon", {"x":1}))) || false;
}, test.limit.quick);
test.run('a useProbability its type refuses is refused', 0.2, function () {
  return (!!T && throws(with_("useProbability", {"x":1}))) || false;
}, test.limit.quick);
