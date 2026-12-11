'use strict';


const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const DIR = 'spirit/server/app/verbs';
const FIVE = ['DEBUG', 'listener', 'remote', 'subscribe', 'unsubscribe'];
const at = function (rel) { return path.join(RUN, DIR, rel); };
function listed() { try { return require(at('script.js')).verbs; } catch (e) { return null; } }
function described(v) { try { return JSON.parse(fs.readFileSync(at(v + '.json'), 'utf8')); } catch (e) { return null; } }
function typed(d) {
  if (typeof d === 'string') {
    try { return /^spirit\/type\//.test(d) && !!SPIRIT.requireScript(d.replace(/\?$/, '')); } catch (e) { return false; }
  }
  if (Array.isArray(d)) return d.length === 1 && typed(d[0]);
  return !!d && typeof d === 'object' && Object.keys(d).every(function (k) { return typed(d[k]); });
}
function takes(v, args) { const j = described(v); return !!j && !SPIRIT.checkArgs('spirit.zz.' + v, j.request, args); }
function refuses(v, args) { const j = described(v); return !!j && !!SPIRIT.checkArgs('spirit.zz.' + v, j.request, args); }

test.run('its script.js lists DEBUG, listener, remote, subscribe and unsubscribe, and nothing else', 0.6, function () {
  const v = listed();
  const names = Array.isArray(v) ? v.slice() : Object.keys(v || {});
  return JSON.stringify(names.sort()) === JSON.stringify(FIVE.slice().sort());
}, test.limit.quick);
test.run('each of the five has its <verb>.json, its request and its reply described by spirit.type paths', 0.6, function () {
  return FIVE.every(function (v) {
    const j = described(v);
    return !!j && !!j.request && typed(j.request) && Object.prototype.hasOwnProperty.call(j, 'reply') && typed(j.reply);
  });
}, test.limit.quick);
test.run('DEBUG takes nothing or on, a true or false', 0.4, function () {
  return takes('DEBUG', {}) && takes('DEBUG', { on: true }) && refuses('DEBUG', { on: 'yes' }) && refuses('DEBUG', { zz: 1 });
}, test.limit.quick);
test.run('listener takes json, a JSON string, and requires it', 0.4, function () {
  return takes('listener', { json: '[]' }) && refuses('listener', {}) && refuses('listener', { json: 5 });
}, test.limit.quick);
test.run('remote takes nothing or id, a node\'s key', 0.4, function () {
  return takes('remote', {}) && takes('remote', { id: 'MCowBQYDK2VwAyEA' + 'A'.repeat(43) + '=' }) && refuses('remote', { id: 'abc' }) && refuses('remote', { id: 5 }) && refuses('remote', { zz: 1 });
}, test.limit.quick);
test.run('subscribe takes branch, and run and since beside it or not', 0.4, function () {
  return takes('subscribe', { branch: 'spirit.app.desk' }) && takes('subscribe', { branch: 'spirit.app.desk', run: 'a1', since: 3 }) &&
    refuses('subscribe', {}) && refuses('subscribe', { branch: 'spirit.app.desk', since: 'x' });
}, test.limit.quick);
test.run('unsubscribe takes nothing', 0.4, function () {
  return takes('unsubscribe', {}) && refuses('unsubscribe', { zz: 1 });
}, test.limit.quick);
test.run('it has no client script and is no branch', 0.6, function () {
  return fs.existsSync(at('script.js')) && !fs.existsSync(at('client/script.js')) &&
    SPIRIT.isBranchPath(DIR, function (q) { return fs.existsSync(path.join(RUN, q)); }) === false;
}, test.limit.quick);
