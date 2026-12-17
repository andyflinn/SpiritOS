'use strict';


const LOADER = require('../../script.js');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const VR = LOADER.requireScript('spirit/testicle/verbRequest/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..');
const { scratchRelay, scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = 'spirit/relay/script.js';
const WORK = 'spirit/relay/server/script.js';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const ruleOf = function (r) { return String(r).replace(/\?$/, ''); };
const fieldsOf = function (side) { return VR.shapeOf(RUN, side) || {}; };
const required = function (side) { const args = fieldsOf(side); return Object.keys(args).filter(function (a) { return !/\?$/.test(String(args[a])); }); };
async function ask(base, call, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
    return { status: r.status, body: b };
  } catch (e) { return { status: 0, body: null }; }
}
async function upload(base, call) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'X-Spirit-Call': call }, body: 'x' });
    const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
    return { status: r.status, body: b };
  } catch (e) { return { status: 0, body: null }; }
}
const noVerb = function (r) { return !!r && !!r.body && r.body.code === 'no-such-verb'; };

const W = { branch: null, relay: null, node: null, at: {} };
test.after(async function () {
  try { if (W.relay) await W.relay.release(); } catch (e) {  }
  try { if (W.node) await W.node.release(); } catch (e) {  }
});

test.run('spirit.requireScript of its path hands back the branch, its verbs table among it', 0.2, async function () {
  try { W.branch = await Promise.resolve(LOADER.requireScript(SUBJECT)); } catch (e) { W.branch = null; }
  return (!!W.branch && !!W.branch.verbs && typeof W.branch.verbs === 'object' && Object.keys(W.branch.verbs).length > 0) || false;
}, test.limit.quick);
test.run('requiring it brings its client, at spirit.relay.client', 0.2, function () {
  const S = globalThis.spirit;
  return (!!W.branch && !!S.relay && !!S.relay.client && typeof S.relay.client === 'object' && W.branch.client === S.relay.client) || false;
}, test.limit.quick);
test.run('every argument of every verb is a spirit.type rule: its script answers isValid, and takes its own default value', 0.2, function () {
  const verbs = (W.branch && W.branch.verbs) || {};
  const rules = [];
  Object.keys(verbs).forEach(function (v) { const args = fieldsOf(verbs[v]); Object.keys(args).forEach(function (a) { rules.push(ruleOf(args[a])); }); });
  if (!rules.length) return false;
  return rules.every(function (r) {
    if (!/^spirit\/type\/.+\/script\.js$/.test(r)) return false;
    let T = null;
    try { T = LOADER.requireScript(r); } catch (e) { return false; }
    if (!T || typeof T.isValid !== 'function' || typeof T.defaultValue !== 'function') return false;
    try { return T.isValid(T.defaultValue()) === true; } catch (e) { return false; }
  }) || false;
}, test.limit.quick);
test.run('it declares exactly the verbs the relay\'s node work answers on a relay', 0.2, function () {
  const S = globalThis.spirit;
  const was = S.IS_RELAY;
  let mounted = null;
  try {
    S.IS_RELAY = true;
    const hand = new Proxy({}, { get: function () { return function () { return function () {}; }; } });
    mounted = LOADER.requireScript(WORK).verbs(hand);
  } catch (e) { mounted = null; } finally { S.IS_RELAY = was; }
  const declared = Object.keys((W.branch && W.branch.verbs) || {}).sort();
  return (!!mounted && declared.length > 0 && same(Object.keys(mounted).sort(), declared)) || false;
}, test.limit.quick);

test.run('a scratch relay comes up', 0.2, async function () {
  W.relay = await scratchRelay();
  return (!!W.relay && W.relay.up) || false;
}, test.limit.long, { why: 'it starts a scratch relay' });
test.run('every verb it declares is a verb at the relay\'s one door, as a call or as an upload', 0.2, async function () {
  if (!W.relay || !W.relay.up || !W.branch) return false;
  const verbs = Object.keys(W.branch.verbs);
  for (const v of verbs) {
    const name = 'spirit.relay.' + v;
    let r = await ask(W.relay.base, name, {});
    if (noVerb(r)) r = await upload(W.relay.base, name);
    W.at[v] = r;
    if (!r.status || noVerb(r)) return false;
  }
  return verbs.length > 0;
}, test.limit.long, { why: 'it calls every declared verb at the scratch relay' });
test.run('a verb it does not declare is no verb at the relay\'s door', 0.2, async function () {
  if (!W.relay || !W.relay.up) return false;
  return noVerb(await ask(W.relay.base, 'spirit.relay.zzNoSuchVerb', {})) || false;
}, test.limit.quick);
test.run('a verb called without its required arguments is refused 400, the refusal naming one it declares required', 0.2, function () {
  const verbs = (W.branch && W.branch.verbs) || {};
  const judged = Object.keys(verbs).filter(function (v) { return required(verbs[v]).length > 0; });
  if (!judged.length) return false;
  return judged.every(function (v) {
    const r = W.at[v];
    return !!r && r.status === 400 && !!r.body && r.body.code === 'bad-request' && required(verbs[v]).indexOf(r.body.argument) !== -1;
  }) || false;
}, test.limit.quick);
test.run('a verb that requires no argument is never refused for one', 0.2, function () {
  const verbs = (W.branch && W.branch.verbs) || {};
  const judged = Object.keys(verbs).filter(function (v) { return required(verbs[v]).length === 0; });
  if (!judged.length) return false;
  return judged.every(function (v) { const r = W.at[v]; return !!r && !!r.status && !(r.body && r.body.argument); }) || false;
}, test.limit.quick);
test.run('the scratch relay is let go', 0.2, async function () {
  try { if (W.relay) await W.relay.release(); } catch (e) { return false; }
  W.relay = null;
  return true;
}, test.limit.long, { why: 'it stops the scratch relay' });

test.run('a scratch node comes up', 0.2, async function () {
  W.node = await scratchNode();
  return (!!W.node && W.node.up) || false;
}, test.limit.long, { why: 'it starts a scratch node' });
test.run('on a node no verb it declares is served: each is no such verb at the node\'s door', 0.2, async function () {
  if (!W.node || !W.node.up || !W.branch) return false;
  const verbs = Object.keys(W.branch.verbs);
  for (const v of verbs) {
    const r = await ask(W.node.base, 'spirit.relay.' + v, {});
    if (!(r.status === 400 && r.body && /no such verb/.test(String(r.body.error || '')))) return false;
  }
  return verbs.length > 0;
}, test.limit.long, { why: 'it calls every declared verb at the scratch node' });
