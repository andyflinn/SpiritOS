'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const VR = LOADER.requireScript('spirit/testicle/verbRequest/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
require(path.join(RUN, 'spirit', 'script.js'));
const spirit = globalThis.spirit;

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };
const KEY = LOADER.requireScript('spirit/type/string/ID/script.js').defaultValue();
const NOT_KEY = 'not-a-key';

function mounted() {
  const table = LOADER.requireScript('spirit/peer/server/script.js').verbs({});
  if (!isPlain(table)) return null;
  const verbs = {};
  Object.keys(table).forEach(function (v) {
    const req = table[v] && table[v].request;
    verbs[v] = isPlain(req) ? Object.keys(req) : null;
  });
  return verbs;
}

const W = { api: null, verbs: {}, names: [], mounted: null };
const call = function (verb, args) { return spirit.checkArgs('peer.' + verb, W.verbs[verb], args); };
const passes = function (verb, args) { return !!W.verbs[verb] && call(verb, args) === null; };
const refusedAs = function (verb, args) { if (!W.verbs[verb]) return null; const r = call(verb, args); return r ? r.code : null; };

test.run('api.js loads as spirit.js runs it on a page: its text run with module, exports and spirit.requireScript of the page', 0.2, function () {
  try {
    const m = { exports: {} };
    W.asked = [];
    new Function('module', 'exports', 'window', fs.readFileSync(FILE, 'utf8'))(m, m.exports, { spirit: { requireScript: function (p) { W.asked.push(String(p)); return Promise.resolve({}); } } });
    W.api = m.exports;
  } catch (e) { return false; }
  W.names = W.api && Array.isArray(W.api.verbs) ? W.api.verbs.slice() : [];
  return true;
}, test.limit.quick);
test.run('it lists its verbs by name, and spirit.requireScript hands it with each one\'s request from its <verb>.json', 0.2, async function () {
  if (!W.names.length || !W.names.every(function (n) { return typeof n === 'string'; })) return false;
  let b = null; try { b = await LOADER.requireScript('spirit/peer/script.js'); } catch (e) { return false; }
  if (!b || !isPlain(b.verbs)) return false;
  W.verbs = {};
  Object.keys(b.verbs).forEach(function (v) { W.verbs[v] = VR.shapeOf(RUN, b.verbs[v]); });
  if (JSON.stringify(Object.keys(W.verbs).sort()) !== JSON.stringify(W.names.slice().sort())) return false;
  return W.names.every(function (v) { let j = null; try { j = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'peer', v + '.json'), 'utf8')); } catch (e) { return false; } return !!j && JSON.stringify(VR.shapeOf(RUN, j.request)) === JSON.stringify(W.verbs[v]); }) || false;
}, test.limit.quick);
test.run('it asks for its companion data.js, spirit/peer/client/script.js, and for nothing else', 0.2, function () {
  if (!W.asked) return false;
  return W.asked.length === 1 && W.asked[0] === 'spirit/peer/client/script.js' ? true : false;
}, test.limit.quick);
test.run('the peer branch\'s node work, spirit/peer/server/script.js, hands the node a table of verbs', 0.2, function () {
  try { W.mounted = mounted(); } catch (e) { return false; }
  return !!W.mounted || false;
}, test.limit.quick);

test.run('it exports its verbs and nothing else: it names no branch of its own', 0.2, function () {
  if (!W.api) return false;
  return Object.keys(W.api).join() === 'verbs' || false;
}, test.limit.quick);
test.run('every verb\'s arguments are a plain object, each rule one of spirit.js\'s standard rules, \'?\' optional', 0.2, function () {
  if (!W.api) return false;
  if (!isPlain(W.verbs)) return false;
  if (!W.names.length) return false;
  const bad = W.names.filter(function (v) {
    if (!isPlain(W.verbs[v])) return true;
    return Object.keys(W.verbs[v]).some(function (arg) {
      const raw = String(W.verbs[v][arg]);
      const rule = raw.charAt(raw.length - 1) === '?' ? raw.slice(0, -1) : raw;
      return (spirit.ruleNames.indexOf(rule) === -1 && !/^spirit\/type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(rule));
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);

test.run('it declares every verb the node mounts for the branch, and no other', 0.2, function () {
  if (!W.api) return false;
  if (!W.mounted) return false;
  const node = Object.keys(W.mounted).sort();
  const here = W.names.slice().sort();
  if (!node.length) return false;
  return JSON.stringify(node) === JSON.stringify(here) || false;
}, test.limit.quick);
test.run('its node work hands each verb a handler and no request or reply of its own: those are its <verb>.json\'s', 0.2, function () {
  if (!W.api) return false;
  let work = null; try { work = LOADER.requireScript('spirit/peer/server/script.js').verbs({}); } catch (e) { return false; }
  if (!isPlain(work) || !W.names.length) return false;
  return W.names.every(function (v) { const e = work[v]; return isPlain(e) && typeof e.handler === 'function' && !('request' in e) && !('reply' in e); }) || false;
}, test.limit.quick);

test.run('post names the peer by its key and carries JSON text; patienceMs and kind may be left out', 0.2, function () {
  if (!W.api) return false;
  const hi = JSON.stringify('hi');
  return (passes('post', { to: KEY, text: hi }) && passes('post', { to: KEY, text: '{}', patienceMs: 3000, kind: 'background' }) && refusedAs('post', { to: NOT_KEY, text: hi }) === 'bad-request' && refusedAs('post', { to: KEY }) === 'bad-request' && refusedAs('post', { to: KEY, text: 'hi' }) === 'bad-request' && refusedAs('post', { to: KEY, text: hi, patienceMs: '3000' }) === 'bad-request') || false;
}, test.limit.quick);
test.run('post takes no via, refused no-such-argument', 0.2, function () {
  if (!W.api) return false;
  return refusedAs('post', { to: KEY, text: '{}', via: 'https://relay.example' }) === 'no-such-argument' || false;
}, test.limit.quick);
test.run('acquire names the key, with a label and an address it may be given', 0.2, function () {
  if (!W.api) return false;
  return (passes('acquire', { publicKey: KEY }) && passes('acquire', { publicKey: KEY, publicLabel: 'Bob', url: 'https://relay.example' }) && refusedAs('acquire', { publicKey: NOT_KEY }) === 'bad-request' && refusedAs('acquire', { publicKey: KEY, url: 'relay.example' }) === 'bad-request') || false;
}, test.limit.quick);
test.run('acquire takes no via: how a key arrived went with acquiredVia', 0.2, function () {
  if (!W.api) return false;
  return refusedAs('acquire', { publicKey: KEY, via: 'relay' }) === 'no-such-argument' || false;
}, test.limit.quick);
