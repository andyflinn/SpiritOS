'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/string/ID/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };

test.run('spirit/type/string/ID/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { require(path.join(RUN, 'spirit', 'script.js')); T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object') || false;
}, test.limit.quick);
test.run('isValid answers true, the boolean, for the own key of the node this tree holds, its default', 0.4, function () {
  if (!T) return false;
  try { const own = T.defaultValue(); return (/^MCowBQYDK2VwAyEA/.test(own) && T.isValid(own) === true) || false; } catch (e) { return false; }
}, test.limit.quick);
test.run('isValid throws an error for "goal/G48", "", a key cut short at either end, 5 and null', 0.4, function () {
  if (!T) return false;
  return ['goal/G48', '', 'MCowBQYDK2VwAyEA', 'MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lz', 5, null].every(throws) || false;
}, test.limit.quick);
test.run('its default is the node\'s own public key, once the node is known', 0.4, function () {
  if (!T) return false;
  const S = globalThis.spirit; const was = S.nodeFacts && S.nodeFacts.key;
  const own = 'MCowBQYDK2VwAyEA' + 'B'.repeat(43) + '=';
  S.nodeFacts = S.nodeFacts || {}; S.nodeFacts.key = own;
  try { return T.defaultValue() === own || false; } finally { S.nodeFacts.key = was; }
}, test.limit.quick);
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const N = {};
async function call(verb, args) {
  try {
    const r = await fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    return { status: r.status, body: await r.json() };
  } catch (e) { return { status: 0, body: null }; }
}
const typeRefused = function (r, arg) { arg = arg || 'key'; return !!r && r.status === 400 && !!r.body && r.body.code === 'bad-request' && (r.body.argument === arg || (r.body.extra && r.body.extra.argument === arg) || String(r.body.error || '').indexOf(arg) !== -1); };
test.run('a scratch node comes up and answers its card', 0.2, async function () {
  N.node = await H.providedNode({});
  if (!N.node || !N.node.up) return false;
  N.card = await call('spirit.card');
  return (N.card.status === 200 && typeof N.card.body.publicKey === 'string') || false;
}, test.limit.slow, { why: 'it starts a scratch node and asks its card' });
test.after(async function () {
  try { if (N.node) await N.node.release(); } catch (e) {  }
  try { if (N.node) H.freeTree(N.node); } catch (e) {  }
});
test.run('at the node, spirit.contact.label takes the node\'s own key past its argument check', 0.4, async function () {
  if (!N.card || N.card.status !== 200) return false;
  const r = await call('spirit.contact.label', { publicKey: N.card.body.publicKey, myLabel: 'zz own' });
  return (r.status !== 0 && !typeRefused(r, 'publicKey')) || false;
}, test.limit.slow, { why: 'it asks the scratch node over HTTP' });
let stranger = '';
test.run('at the node, spirit.contact.label refuses a well-formed key nobody there has seen, naming publicKey', 0.4, async function () {
  if (!N.card || N.card.status !== 200) return false;
  try { stranger = spirit.requireScript('spirit/relayAuth/script.js').generateIdentity('zz-stranger').publicKey; } catch (e) { return false; }
  const r = await call('spirit.contact.label', { publicKey: stranger, myLabel: 'zz stranger' });
  return typeRefused(r, 'publicKey') || false;
}, test.limit.slow, { why: 'it asks the scratch node over HTTP' });
test.run('at the node, spirit.contact.get takes that stranger\'s key and answers 404, not known', 0.4, async function () {
  if (!stranger) return false;
  const r = await call('spirit.contact.get', { key: stranger });
  return (r.status === 404 && !typeRefused(r)) || false;
}, test.limit.slow, { why: 'it asks the scratch node over HTTP' });
