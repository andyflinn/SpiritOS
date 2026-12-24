'use strict';


const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const verbRequest = LOADER.requireScript('spirit/testicle/verbRequest/script.js');
const RUN = spirit.runRoot;
const { scratchNode, until, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = 'spirit/peer/server/script.js';
const BRANCH = 'spirit/peer/script.js';
const NAME = 'spirit.peer';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
const HAND = new Proxy({}, { get: function (t, k) { return k === 'LIST' || k === 'JOB' ? { shape: true } : function () { return function () {}; }; } });
let M = null;
try { M = LOADER.requireScript(SUBJECT); } catch (e) { M = null; }
function handed(relay) {
  const S = globalThis.spirit;
  const was = S.IS_RELAY;
  try { S.IS_RELAY = relay; return M.verbs(HAND); } catch (e) { return null; } finally { S.IS_RELAY = was; }
}
async function ask(call, args) {
  if (!W.node || !W.node.up) return { status: 0, body: null };
  return labCall(W.node.port, call, args);
}
const auth = LOADER.requireScript('spirit/relayAuth/script.js');
const FOUND = auth.generateIdentity('zzFound').publicKey;
const AWAY = auth.generateIdentity('zzAway').publicKey;

const W = { declared: [], node: null, own: '', relays: [] };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) {  } });

test.run('spirit.requireScript of its path hands back verbs, and nothing else', 0.2, function () {
  return (!!M && typeof M.verbs === 'function' && same(Object.keys(M), ['verbs'])) || false;
}, test.limit.quick);
test.run('on a node it hands an answer for each verb spirit/peer/script.js declares, and for no other', 0.2, async function () {
  let branch = null;
  try { branch = await Promise.resolve(LOADER.requireScript(BRANCH)); } catch (e) { branch = null; }
  W.declared = Object.keys((branch && branch.verbs) || {}).sort();
  const got = handed(false);
  return (!!got && W.declared.length > 0 && same(Object.keys(got).sort(), W.declared)) || false;
}, test.limit.quick);
test.run('each answer it hands holds its handler, a function, and no request or reply of its own: those are its <verb>.json\'s', 0.2, function () {
  const got = handed(false) || {};
  const verbs = Object.keys(got);
  return (verbs.length > 0 && verbs.every(function (v) { return !!got[v] && typeof got[v].handler === 'function' && !('request' in got[v]) && !('reply' in got[v]); })) || false;
}, test.limit.quick);
test.run('on a relay it hands the same answers as on a node', 0.2, function () {
  const got = handed(true);
  const node = Object.keys(handed(false) || {}).sort();
  return (!!got && node.length > 0 && same(Object.keys(got).sort(), node)) || false;
}, test.limit.quick);

test.run('a scratch node comes up, its own key read from its card and its relays from its contact search', 0.2, async function () {
  W.node = await scratchNode();
  if (!W.node || !W.node.up) return false;
  W.own = String(((await ask('spirit.card', {})).body || {}).publicKey || '');
  const r = await ask('spirit.contact.search', { relay: true });
  W.relays = ((r.body && r.body.items) || []).map(function (i) { return (parsed(i.label) || {}).url; }).filter(Boolean);
  return (!!W.own && W.relays.length > 0) || false;
}, test.limit.long, { why: 'it starts a scratch node and asks its contacts' });
test.run('acquire adds a key to the contacts with its label, answering 201 {publicKey, publicLabel, keep: true}', 0.2, async function () {
  const r = await ask(NAME + '.acquire', { publicKey: FOUND, publicLabel: 'Zz Found' });
  return (r.status === 201 && same(r.body, { publicKey: FOUND, publicLabel: 'Zz Found', keep: true })) || false;
}, test.limit.quick);
test.run('a key acquired is then a contact: contact.get shows it kept, under the label it came with', 0.2, async function () {
  const g = await ask('spirit.contact.get', { key: FOUND });
  return (g.status === 200 && !!g.body.person && g.body.person.keep === true && g.body.person.publicLabel === 'Zz Found') || false;
}, test.limit.quick);
test.run('acquire without a publicKey is refused 400', 0.2, async function () {
  return ((await ask(NAME + '.acquire', {})).status === 400) || false;
}, test.limit.quick);
test.run('acquire with a publicLabel that breaks the name rule is refused 400', 0.2, async function () {
  return ((await ask(NAME + '.acquire', { publicKey: auth.generateIdentity('zzBad').publicKey, publicLabel: 'zz\u0000bad' })).status === 400) || false;
}, test.limit.quick);
test.run('acquire of this node\'s own key is refused 400', 0.8, async function () {
  if (!W.own) return false;
  return ((await ask(NAME + '.acquire', { publicKey: W.own, publicLabel: 'Zz Me' })).status === 400) || false;
}, test.limit.quick);
const { scratchRelay } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const nodeCard = LOADER.requireScript('spirit/nodeCard/script.js');

test.run('spirit/peer/script.js\'s post declares no via, nor does post.json\'s request', 0.2, async function () {
  let branch = null;
  try { branch = await Promise.resolve(LOADER.requireScript(BRANCH)); } catch (e) { branch = null; }
  let file = null;
  try { file = JSON.parse(require('fs').readFileSync(require('path').resolve(spirit.runRoot, 'spirit/peer/post.json'), 'utf8')); } catch (e) { file = null; }
  const post = branch && branch.verbs ? verbRequest.fieldsOf(branch.verbs.post) : null;
  const request = file ? verbRequest.fieldsOf(file.request) : null;
  return (!!post && !!file && !!request && !('via' in post) && !('via' in request) && 'to' in post && 'to' in request) || false;
}, test.limit.quick);
