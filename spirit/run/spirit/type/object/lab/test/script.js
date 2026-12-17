'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const L = LOADER.requireScript('spirit/limits/script.js');
const SUBJECT = 'spirit/type/object/lab/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const free = function (n) { return { id: 'lab' + String.fromCharCode(96 + n), state: 'free', holder: '', port: 0, folder: '/tmp/lab' + n, since: 0 }; };
const held = function (n) { return { id: 'lab' + String.fromCharCode(96 + n), state: 'held', holder: '4242', port: 45600 + n, folder: '/tmp/lab' + n, since: 1797073698655 }; };
const slots = function (n) { const a = []; for (let i = 1; i <= n; i++) a.push(free(i)); return a; };

test.run('spirit/type/object/lab/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('a lab of free slots and held slots passes, and so does the default value', 0.2, function () {
  if (!T) return false;
  return (valid(slots(3)) && valid([held(1), free(2), held(3)]) && valid(T.defaultValue())) || false;
}, test.limit.quick);
test.run('a lab of exactly MAX_LAB_NODES slots passes and one more is refused', 0.2, function () {
  if (!T) return false;
  return (valid(slots(L.MAX_LAB_NODES)) && throws(slots(L.MAX_LAB_NODES + 1))) || false;
}, test.limit.quick);
test.run('a slot missing any of its six members is refused', 0.2, function () {
  if (!T) return false;
  return ['id', 'state', 'holder', 'port', 'folder', 'since'].every(function (m) {
    const s = free(1);
    delete s[m];
    return throws([s]);
  }) || false;
}, test.limit.quick);
test.run('a slot with a member of the wrong type is refused', 0.2, function () {
  if (!T) return false;
  const bad = function (m, v) { return throws([Object.assign(free(1), { [m]: v })]); };
  return (bad('id', 5) && bad('state', 1) && bad('holder', 4242) && bad('port', 'none') && bad('port', -1) && bad('folder', null) && bad('since', 'now') && bad('since', -1)) || false;
}, test.limit.quick);
test.run('a slot with a state other than free or held is refused', 0.2, function () {
  if (!T) return false;
  return (throws([Object.assign(free(1), { state: 'busy' })]) && throws([Object.assign(free(1), { state: '' })])) || false;
}, test.limit.quick);
test.run('a slot with a member the type does not name is refused', 0.2, function () {
  if (!T) return false;
  return throws([Object.assign(free(1), { pid: 4242 })]) || false;
}, test.limit.quick);
test.run('what is no array of slots is refused', 0.2, function () {
  if (!T) return false;
  return (throws(null) && throws('lab') && throws({ lab1: free(1) }) && throws([null]) && throws(['lab1'])) || false;
}, test.limit.quick);
