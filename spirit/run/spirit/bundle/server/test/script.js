'use strict';

// spirit/run/spirit/bundle/server/test/script.js
// The tests of spirit/bundle/server/script.js, the spirit.bundle branch's node work, and of no other module (spec: ./script.md).
// Its own test, owed since the rule "every production script has its own test" (goal/G47.1, box v72); the file is goal/G49.25's
// (Q5, Andy: "WHY THE FUCK WOULD IT NOT???" to "Does a branch's node work live at spirit/<branch>/server/script.js").
// verbs(node) -> { <verb>: { reply, handler } }: an answer for each verb the branch's script declares, the same on a relay. What
// it hands is judged in this process against spirit/bundle/script.js's verbs, read from it; what each answer does, on a scratch
// node at its one door, against that verb's own description, spirit/bundle/<verb>.json. The app server it names is the node's
// own, read from its app search.

// spirit.js, the loader, first and alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require('../../../script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
// What it judges, by its run-root path, the one place it is named (goal/G49.6), and its branch.
const SUBJECT = 'spirit/bundle/server/script.js';
const BRANCH = 'spirit/bundle/script.js';
const NAME = 'spirit.bundle';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const parsed = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
// What the node server hands every branch's node work (spirit/server/script.js, branchNode): here anything asked of it a
// function that makes a handler, its reply shapes objects.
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
    const out = { status: r.status, body: parsed(await r.text()) };
    // Every bundle an add made, whatever the test that asked it, for the search of every bundle: its label.
    if (call === NAME + '.add' && out.status === 200) W.made.push(String((args || {}).label || ''));
    return out;
  } catch (e) { return { status: 0, body: null }; }
}
const refused = function (r) { return !!r && r.status >= 400 && r.status < 500 && !!r.body && r.body.ok === false; };
const keysOf = function (r) { return ((r && r.body && r.body.items) || []).map(function (i) { return i.key; }); };

const W = { declared: [], node: null, made: [] };
test.after(async function () { try { if (W.node) await W.node.release(); } catch (e) { /* gone */ } });

// ── WHAT IT HANDS ──
test.run('spirit.requireScript of its path hands back verbs, and nothing else', 0.2, function () {
  return (!!M && typeof M.verbs === 'function' && same(Object.keys(M), ['verbs'])) || false;
}, test.limit.quick);
test.run('on a node it hands an answer for each verb spirit/bundle/script.js declares, and for no other', 0.2, async function () {
  let branch = null;
  try { branch = await Promise.resolve(LOADER.requireScript(BRANCH)); } catch (e) { branch = null; }
  W.declared = Object.keys((branch && branch.verbs) || {}).sort();
  const got = handed(false);
  return (!!got && W.declared.length > 0 && same(Object.keys(got).sort(), W.declared)) || false;
}, test.limit.quick);
// A HANDLER ALONE (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION. ASSERTED. NOW!"):
// a verb's request and reply are its <verb>.json's, which the node sets; the answer handed holds none of its own. Was: each answer
// held its reply (and request) beside its handler.
test.run('each answer it hands holds its handler, a function, and no request or reply of its own: those are its <verb>.json\'s', 0.2, function () {
  const got = handed(false) || {};
  const verbs = Object.keys(got);
  return (verbs.length > 0 && verbs.every(function (v) { return !!got[v] && typeof got[v].handler === 'function' && !('request' in got[v]) && !('reply' in got[v]); })) || false;
}, test.limit.quick);
// A RELAY IS A NODE (goal/G49.37; Andy: "THE RELAY IS A FUCKING NODE, WITH ONE BRANCH THAT'S ONLY ACTIVATED FOR spirit.IS_RELAY"):
// on a relay this branch hands the very answers it hands on a node.
test.run('on a relay it hands the same answers as on a node', 0.2, function () {
  const got = handed(true);
  const node = Object.keys(handed(false) || {}).sort();
  return (!!got && node.length > 0 && same(Object.keys(got).sort(), node)) || false;
}, test.limit.quick);

// ── WHAT EACH ANSWER DOES, ON A SCRATCH NODE ──
test.run('a scratch node comes up', 0.2, async function () {
  W.node = await scratchNode();
  return (!!W.node && W.node.up) || false;
}, test.limit.long, { why: 'it starts a scratch node' });
// add.json: "A new bundle ... {id}. Owned by node (an owner naming an app server is refused not-node-owned, an invalid// NO NUMBER NAMES A BUNDLE (goal/G49.39, box v12; Andy: "ANY REFERENCE TO A BRANCH OTHER THAN BY spirit-path is absolutely and
// profoundly IDIOTIC", "wsl wins, and it is equivalent to what exists without the fucking numbers"): a bundle is known by its owner
// and its label, a label unique per owner; nothing asked or answered carries a number.
const OWN = 'node';
const LABEL = 'Zz Quokka Bundle';
// A number anywhere in an answer: a value of type number, or a field named id.
function numbered(v) {
  if (typeof v === 'number') return true;
  if (!v || typeof v !== 'object') return false;
  return Object.keys(v).some(function (k) { return k === 'id' || numbered(v[k]); });
}
test.run('add makes a node-owned bundle known by owner and label, its answer carrying no number', 0.2, async function () {
  const r = await ask(NAME + '.add', { label: LABEL });
  return (r.status === 200 && !!r.body && !numbered(r.body)) || false;
}, test.limit.quick);
test.run('add of a label node already has is refused label-taken', 0.2, async function () {
  const r = await ask(NAME + '.add', { label: LABEL });
  return (refused(r) && r.body.code === 'label-taken') || false;
}, test.limit.quick);
test.run('add with an empty label is refused', 0.2, async function () {
  return refused(await ask(NAME + '.add', { label: '' })) || false;
}, test.limit.quick);
test.run('add naming an app server for its owner is refused not-node-owned', 0.2, async function () {
  const apps = await ask('spirit.app.search', {});
  const server = ((apps.body && apps.body.items) || []).map(function (i) { return parsed(i.label); }).filter(function (a) { return a && a.nodeMount === true; })[0];
  if (!server) return false;
  const r = await ask(NAME + '.add', { label: 'Zz Server Bundle', owner: server.key });
  return (refused(r) && r.body.code === 'not-node-owned') || false;
}, test.limit.quick);
test.run('get asked by owner and label answers the bundle, owner and label, with no number', 0.2, async function () {
  const r = await ask(NAME + '.get', { owner: OWN, label: LABEL });
  return (r.status === 200 && !!r.body && r.body.owner === OWN && r.body.label === LABEL && !numbered(r.body)) || false;
}, test.limit.quick);
test.run('get by a number is refused: a number is no argument of it', 0.2, async function () {
  const r = await ask(NAME + '.get', { id: 1 });
  return (refused(r) && r.body.code === 'no-such-argument') || false;
}, test.limit.quick);
test.run('get of a label the owner has no bundle of is refused no-such-bundle', 0.2, async function () {
  const r = await ask(NAME + '.get', { owner: OWN, label: 'Zz No Such Bundle' });
  return (refused(r) && r.body.code === 'no-such-bundle') || false;
}, test.limit.quick);
test.run('search with no words answers every bundle as {items, more}, keyed and labelled without a number', 0.2, async function () {
  await ask(NAME + '.add', { label: 'Zz Other Bundle' });
  const r = await ask(NAME + '.search', {});
  const items = (r.body && r.body.items) || [];
  const labels = items.map(function (i) { return (parsed(i.label) || {}).label; }).filter(Boolean);
  return (r.status === 200 && typeof r.body.more === 'boolean' && W.made.every(function (l) { return labels.indexOf(l) !== -1; }) &&
    items.every(function (i) { return !/^[0-9]+$/.test(String(i.key)) && !numbered(parsed(i.label)); })) || false;
}, test.limit.quick);
test.run('search by text ranks the bundle its words name first', 0.2, async function () {
  const items = ((await ask(NAME + '.search', { text: 'Quokka' })).body || {}).items || [];
  return (items.length > 0 && (parsed(items[0].label) || {}).label === LABEL) || false;
}, test.limit.quick);
test.run("search narrowed by an owner answers that owner's bundles alone", 0.2, async function () {
  const node = ((await ask(NAME + '.search', { owner: OWN })).body || {}).items || [];
  const none = await ask(NAME + '.search', { owner: 'zzNoSuchOwner' });
  return (node.length > 0 && node.every(function (i) { return (parsed(i.label) || {}).owner === OWN; }) && none.status === 200 && same(keysOf(none), [])) || false;
}, test.limit.quick);
test.run('delete by owner and label takes the bundle and every entry of it, the other bundle kept', 0.2, async function () {
  const e = await ask(NAME + '.entry.add', { owner: OWN, label: LABEL, path: NAME });
  if (e.status !== 200) return false;
  const r = await ask(NAME + '.delete', { owner: OWN, label: LABEL });
  const gone = await ask(NAME + '.get', { owner: OWN, label: LABEL });
  const entryGone = await ask(NAME + '.entry.get', { owner: OWN, label: LABEL, path: NAME });
  const kept = await ask(NAME + '.get', { owner: OWN, label: 'Zz Other Bundle' });
  return (r.status === 200 && refused(gone) && refused(entryGone) && kept.status === 200) || false;
}, test.limit.quick);
test.run('delete of a label the owner has no bundle of is refused no-such-bundle', 0.2, async function () {
  const r = await ask(NAME + '.delete', { owner: OWN, label: 'Zz No Such Bundle' });
  return (refused(r) && r.body.code === 'no-such-bundle') || false;
}, test.limit.quick);
