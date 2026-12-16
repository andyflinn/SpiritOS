'use strict';


const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = 'spirit/grant/server/script.js';
const BRANCH = 'spirit/grant/script.js';
const NAME = 'spirit.grant';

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
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: parsed(await r.text()) };
  } catch (e) { return { status: 0, body: null }; }
}
const refusedAs = function (r, status, code) { return !!r && r.status === status && !!r.body && r.body.ok === false && r.body.code === code; };
async function verbsOf(script) { try { const b = await Promise.resolve(LOADER.requireScript(script)); return Object.keys((b && b.verbs) || {}); } catch (e) { return []; } }

const MEMBER = LOADER.requireScript('spirit/relayAuth/script.js').generateIdentity('zzMember').publicKey;
const W = { declared: [], node: null, path: '', own: '' };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) {  } });

test.run('spirit.requireScript of its path hands back verbs, and nothing else', 0.2, function () {
  return (!!M && typeof M.verbs === 'function' && same(Object.keys(M), ['verbs'])) || false;
}, test.limit.quick);
test.run('on a node it hands an answer for each verb spirit/grant/script.js declares, and for no other', 0.2, async function () {
  W.declared = (await verbsOf(BRANCH)).sort();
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

test.run('a scratch node comes up, its own key read from its card', 0.2, async function () {
  W.node = await providedNode();
  if (!W.node || !W.node.up) return false;
  W.own = String(((await ask('spirit.card', {})).body || {}).publicKey || '');
  W.path = W.declared.length ? NAME + '.' + W.declared[0] : '';
  return (!!W.own && !!W.path) || false;
}, test.limit.long, { why: 'it starts a scratch node and asks its card' });
test.run('get of a path the key is not granted answers {allowed: false}', 0.2, async function () {
  const r = await ask(NAME + '.get', { key: MEMBER, path: W.path });
  return (r.status === 200 && same(r.body, { allowed: false })) || false;
}, test.limit.quick);
test.run('add grants the key the path, answering {key, label, path}, the label empty for a key nobody named', 0.2, async function () {
  const r = await ask(NAME + '.add', { key: MEMBER, path: W.path });
  return (r.status === 200 && same(r.body, { key: MEMBER, label: '', path: W.path })) || false;
}, test.limit.quick);
test.run('get of the path granted answers {allowed: true}', 0.2, async function () {
  const r = await ask(NAME + '.get', { key: MEMBER, path: W.path });
  return (r.status === 200 && same(r.body, { allowed: true })) || false;
}, test.limit.quick);
test.run('add of a path the key holds already is refused 409 already-granted', 0.2, async function () {
  return refusedAs(await ask(NAME + '.add', { key: MEMBER, path: W.path }), 409, 'already-granted') || false;
}, test.limit.quick);
async function grantedAndTaken(p) {
  const r = await ask(NAME + '.add', { key: MEMBER, path: p });
  const held = await ask(NAME + '.get', { key: MEMBER, path: p });
  const del = await ask(NAME + '.delete', { key: MEMBER, path: p });
  return r.status === 200 && same(r.body, { key: MEMBER, label: '', path: p }) && held.status === 200 && same(held.body, { allowed: true }) && del.status === 200;
}
test.run('add of spirit.fs, or a verb of it, grants it as any path', 0.8, async function () {
  const fsVerbs = await verbsOf('spirit/fs/script.js');
  if (!fsVerbs.length) return false;
  return ((await grantedAndTaken('spirit.fs')) && (await grantedAndTaken('spirit.fs.' + fsVerbs[0]))) || false;
}, test.limit.quick);
test.run('add of contact.faceable grants it as any path', 0.8, async function () {
  const contact = await verbsOf('spirit/contact/script.js');
  if (contact.indexOf('faceable') === -1) return false;
  return (await grantedAndTaken('spirit.contact.faceable')) || false;
}, test.limit.quick);
test.run('add of a path no server serves and no grant names is refused 404 unknown-path', 0.2, async function () {
  return refusedAs(await ask(NAME + '.add', { key: MEMBER, path: 'spirit.zzNoSuchBranch' }), 404, 'unknown-path') || false;
}, test.limit.quick);
test.run('search with no words answers every grant as {ok, items, more}', 0.2, async function () {
  const r = await ask(NAME + '.search', {});
  const keys = ((r.body && r.body.items) || []).map(function (i) { return i.key; });
  return (r.status === 200 && r.body.ok === true && typeof r.body.more === 'boolean' && same(keys, [MEMBER + '\n' + W.path])) || false;
}, test.limit.quick);
test.run('search by words answers the grant they name, its key the key, a newline and the path, its label {name, key, path}', 0.2, async function () {
  const r = await ask(NAME + '.search', { text: W.declared[0] || 'zz' });
  const items = (r.body && r.body.items) || [];
  return (r.status === 200 && items.length === 1 && items[0].key === MEMBER + '\n' + W.path && same(parsed(items[0].label), { name: '', key: MEMBER, path: W.path })) || false;
}, test.limit.quick);
test.run('delete takes the grant back, answering {revoked: true}: get then answers {allowed: false}', 0.2, async function () {
  const r = await ask(NAME + '.delete', { key: MEMBER, path: W.path });
  const g = await ask(NAME + '.get', { key: MEMBER, path: W.path });
  return (r.status === 200 && same(r.body, { revoked: true }) && g.status === 200 && same(g.body, { allowed: false })) || false;
}, test.limit.quick);
test.run('delete of a path a known key does not hold is refused 403 not-granted', 0.2, async function () {
  if (!W.own) return false;
  return refusedAs(await ask(NAME + '.delete', { key: W.own, path: W.path }), 403, 'not-granted') || false;
}, test.limit.quick);
