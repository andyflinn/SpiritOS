'use strict';


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { providedNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = 'spirit/app/server/script.js';
const BRANCH = 'spirit/app/script.js';
const NAME = 'spirit.app';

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
const refused = function (r, status) { return !!r && r.status === status && !!r.body && r.body.ok !== true; };
const rowsOf = function (r) { return (r && r.body && Array.isArray(r.body.items) ? r.body.items : []).map(function (i) { return { key: i.key, row: parsed(i.label) }; }); };
async function rowOf(key) {
  const one = rowsOf(await ask(NAME + '.search', {})).filter(function (x) { return x.key === key; })[0];
  return one ? one.row : null;
}

const W = { declared: [], node: null, rows: [], plain: null, intrinsic: null };
test.after(async function () { if (W.plain) await ask(NAME + '.active', { key: W.plain.key, active: W.plain.active === true }); });

test.run('spirit.requireScript of its path hands back verbs, and nothing else', 0.2, function () {
  return (!!M && typeof M.verbs === 'function' && same(Object.keys(M), ['verbs'])) || false;
}, test.limit.quick);
test.run('on a node it hands an answer for each verb spirit/app/script.js declares, and for no other', 0.2, async function () {
  let branch = null;
  try { branch = await Promise.resolve(LOADER.requireScript(BRANCH)); } catch (e) { branch = null; }
  W.declared = Object.keys((branch && branch.verbs) || {}).sort();
  const got = handed(false);
  return (!!got && W.declared.length > 0 && same(Object.keys(got).sort(), W.declared)) || false;
}, test.limit.quick);
test.run('each answer it hands holds its handler, a function, and no request or reply beside it', 0.2, function () {
  const got = handed(false) || {};
  const verbs = Object.keys(got);
  return (verbs.length > 0 && verbs.every(function (v) { return !!got[v] && typeof got[v].handler === 'function' && !('reply' in got[v]) && !('request' in got[v]); })) || false;
}, test.limit.quick);
test.run('on a relay it hands the same answers as on a node', 0.2, function () {
  const got = handed(true);
  const node = Object.keys(handed(false) || {}).sort();
  return (!!got && node.length > 0 && same(Object.keys(got).sort(), node)) || false;
}, test.limit.quick);

test.run('the provided node is up', 0.2, async function () {
  W.node = await providedNode();
  return (!!W.node && W.node.up) || false;
}, test.limit.quick);
test.run('search with no q answers the node\'s apps as {ok, items, more}, each label its row as JSON under the item\'s key', 0.2, async function () {
  const r = await ask(NAME + '.search', {});
  W.rows = rowsOf(r);
  W.plain = (W.rows.filter(function (x) { return x.row && !x.row.intrinsic && !x.row.nodeMount; })[0] || {}).row || null;
  W.intrinsic = (W.rows.filter(function (x) { return x.row && x.row.intrinsic === true && !x.row.nodeMount; })[0] || {}).row || null;
  return (r.status === 200 && r.body.ok === true && typeof r.body.more === 'boolean' && W.rows.length > 0 &&
    W.rows.every(function (x) { return !!x.row && x.row.key === x.key && typeof x.row.label === 'string'; })) || false;
}, test.limit.quick);
test.run('search with q seats every app as with no q, the app it names first', 0.2, async function () {
  const one = W.plain;
  if (!one) return false;
  const r = await ask(NAME + '.search', { q: one.label });
  const rows = rowsOf(r);
  return (r.status === 200 && rows.length > 0 && rows.length === W.rows.length && rows[0].key === one.key) || false;
}, test.limit.quick);
test.run('label sets the label search shows for that app, answering no rows', 0.2, async function () {
  const one = W.plain;
  if (!one) return false;
  const r = await ask(NAME + '.label', { key: one.key, label: 'Zz Quokka' });
  const now = await rowOf(one.key);
  return (r.status === 200 && !!r.body && r.body.ok === true && r.body.items === undefined && !!now && now.label === 'Zz Quokka') || false;
}, test.limit.quick);
test.run('label empty goes back to the app\'s own label', 0.2, async function () {
  const one = W.plain;
  if (!one) return false;
  const r = await ask(NAME + '.label', { key: one.key, label: '' });
  const now = await rowOf(one.key);
  return (r.status === 200 && !!now && now.label === one.label) || false;
}, test.limit.quick);
test.run('label of a key that is no app is refused 404', 0.2, async function () {
  return refused(await ask(NAME + '.label', { key: 'spirit.app.zzNoSuchApp', label: 'Zz' }), 404) || false;
}, test.limit.quick);
test.run('icon sets the icon search shows for that app, answering no rows', 0.2, async function () {
  const one = W.plain;
  if (!one) return false;
  const r = await ask(NAME + '.icon', { key: one.key, icon: '🦉' });
  const now = await rowOf(one.key);
  return (r.status === 200 && !!r.body && r.body.ok === true && r.body.items === undefined && !!now && now.icon === '🦉') || false;
}, test.limit.quick);
test.run('icon empty goes back to the app\'s own icon', 0.2, async function () {
  const one = W.plain;
  if (!one) return false;
  const r = await ask(NAME + '.icon', { key: one.key, icon: '' });
  const now = await rowOf(one.key);
  return (r.status === 200 && !!now && now.icon === one.icon) || false;
}, test.limit.quick);
test.run('icon of a key that is no app is refused', 0.2, async function () {
  const r = await ask(NAME + '.icon', { key: 'spirit.app.zzNoSuchApp', icon: '🦉' });
  return (r.status >= 400 && r.status < 500 && !!r.body && r.body.ok !== true) || false;
}, test.limit.quick);
test.run('active switches an app on and off, in its node.json and as search shows it, answering no rows', 0.2, async function () {
  const one = W.plain;
  if (!one) return false;
  const S = globalThis.spirit;
  const file = path.join(W.node.run, ...S.statePath(S.slashedPath(one.key)).split('/'), 'node.json');
  const on = await ask(NAME + '.active', { key: one.key, active: true });
  const onRow = await rowOf(one.key);
  const onFile = parsed(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
  const off = await ask(NAME + '.active', { key: one.key, active: false });
  const offRow = await rowOf(one.key);
  return (on.status === 200 && on.body.ok === true && on.body.items === undefined && !!onRow && onRow.active === true && !!onFile && onFile.active === true &&
    off.status === 200 && !!offRow && offRow.active === false) || false;
}, test.limit.quick);
test.run('active of a key that is no app is refused 404', 0.2, async function () {
  return refused(await ask(NAME + '.active', { key: 'spirit.app.zzNoSuchApp', active: true }), 404) || false;
}, test.limit.quick);
test.run('active of an intrinsic app is refused 409', 0.2, async function () {
  if (!W.intrinsic) return false;
  return refused(await ask(NAME + '.active', { key: W.intrinsic.key, active: false }), 409) || false;
}, test.limit.quick);
