'use strict';

// spirit/run/spirit/peer/door/test/script.js
// The tests of spirit/peer/door/script.js's gate, answer(servers, ask, caller), and of no other module (spec: ./script.md).
// A member's ask is handed to answer() as the door hands it, with a stand-in for the servers that records what
// reaches them, so a refusal is the gate's and never a server's.
//
// ONE SHAPE FOR A CALL (goal/G49.45, box v11, point 5; Andy: "this, "rides in a post of kind 'api' ({ branch: { verb: args } },"
// is a pretty dumb duplication....."): a call is { call: '<branch>.<verb>', args }, the envelope a node's own door takes, and the
// old nested { branch: { verb: args } } is read no more. The two asks (points 1, 2, 2b; Andy: "if you're at a branch spirit.bundle
// then you would only as for verbs, if you're at the door, wouldn't you only ask "branch"?", "the door it is."): spirit.branch {}
// answers { branches }, spirit.verb { branch, which } answers { verbs }, both sorted, which '' for all (cw's shapes, reviewed),
// answered to every known caller with no grant of its own, cut to its grants. The word 'api' asks nothing any more (point 4).
// The branch judged is spirit.contact, a core branch, its verbs read from its own script.js on disc as the door reads them.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { answer } = S.requireScript('spirit/peer/door/script.js');

// spirit.contact's verbs as its script.js names them, read fresh (the loader replaces the list on its own cached export).
const CONTACT = (function () {
  const at = path.join(RUN, 'spirit', 'contact', 'script.js');
  try { delete require.cache[require.resolve(at)]; const v = require(at).verbs; return Array.isArray(v) ? v.slice() : Object.keys(v || {}); } catch (e) { return []; }
}());
const C = 'spirit.contact';
// The stand-in for the servers: it records each ask that reaches it and answers ok.
function servers() {
  const reached = [];
  return { reached: reached, ask: function (ask) { reached.push(ask); return { status: 200, body: { ok: true } }; } };
}
function member(paths) { return { key: 'KEY-MEMBER', auth: { pathsOf: function () { return paths; } } }; }
const OWNER = { owner: true };
const branchAsk = function () { return { call: 'spirit.branch', args: {} }; };
const verbAsk = function (branch, which) { return { call: 'spirit.verb', args: { branch: branch, which: which } }; };
const callOf = function (verb, args) { return { call: C + '.' + verb, args: args || {} }; };
const bodyOf = async function (ask, caller) { const r = await answer(servers(), ask, caller); return r && r.status === 200 && r.body ? r.body : null; };

test.run('spirit.contact names its verbs get and faceable on disc, the branch these tests judge', 0.2, function () {
  return (CONTACT.indexOf('get') !== -1 && CONTACT.indexOf('faceable') !== -1) || false;
}, test.limit.quick);

// goal/G43.20: no FS set, and FS. names nothing of the owner's.
// Andy: "those owner only FS verbs are no longer needed, because not the api ID spirit.fs or spirit.api.desk ARE the path
// to all those files". FS. is no prefix the gate knows (and since goal/G49.25 no verb is hard-coded the owner's).
test.run('spirit/peer/door/script.js names no FS verb', 0.2, function () {
  return !/FS\./.test(fs.readFileSync(path.join(RUN, 'spirit', 'peer', 'door', 'script.js'), 'utf8').replace(/\/\/.*$/gm, '')) || false;
}, test.limit.quick);

// ── point 5: one shape for a call ──
test.run('a member granted spirit.contact, calling { call: \'spirit.contact.get\', args }, reaches the server once', 0.8, async function () {
  const s1 = servers();
  const r = await answer(s1, callOf('get', { key: 'K' }), member([C]));
  return (!!r && r.status === 200 && s1.reached.length === 1) || false;
}, test.limit.quick);
test.run('the old nested call { \'spirit.contact\': { get: args } } reaches no server, for a member granted the branch', 0.8, async function () {
  const s1 = servers();
  await answer(s1, { [C]: { get: { key: 'K' } } }, member([C]));
  return s1.reached.length === 0 || false;
}, test.limit.quick);
test.run('the old nested call reaches no server for the owner either', 0.8, async function () {
  const s1 = servers();
  await answer(s1, { [C]: { get: { key: 'K' } } }, OWNER);
  return s1.reached.length === 0 || false;
}, test.limit.quick);

// ── point 4: the word 'api' asks nothing ──
test.run('the ask \'api\' is not answered a list of branches', 0.8, async function () {
  const r = await answer(servers(), 'api', member([C]));
  return !(r && r.status === 200 && (Array.isArray(r.body) || (r.body && Array.isArray(r.body.branches)))) || false;
}, test.limit.quick);
test.run('the ask { api: { branch } } is not answered a list of verbs', 0.8, async function () {
  const r = await answer(servers(), { api: { branch: C } }, member([C]));
  return !(r && r.status === 200 && (Array.isArray(r.body) || (r.body && Array.isArray(r.body.verbs)))) || false;
}, test.limit.quick);

// ── points 1 and 2b: spirit.branch ──
test.run('a member granted spirit.contact, asking spirit.branch, is answered { branches } holding spirit.contact', 0.8, async function () {
  const b = await bodyOf(branchAsk(), member([C]));
  return (!!b && Array.isArray(b.branches) && b.branches.indexOf(C) !== -1) || false;
}, test.limit.quick);
test.run('a member granted nothing, asking spirit.branch, is answered, not refused: { branches: [] }', 0.8, async function () {
  const b = await bodyOf(branchAsk(), member([]));
  return (!!b && Array.isArray(b.branches) && b.branches.length === 0) || false;
}, test.limit.quick);
test.run('a member granted spirit.contact.get alone is named spirit.contact by spirit.branch, and no other branch', 0.8, async function () {
  const b = await bodyOf(branchAsk(), member([C + '.get']));
  return (!!b && JSON.stringify(b.branches) === JSON.stringify([C])) || false;
}, test.limit.quick);
test.run('spirit.branch answers its branches sorted', 0.8, async function () {
  const b = await bodyOf(branchAsk(), OWNER);
  return (!!b && Array.isArray(b.branches) && b.branches.length > 1 && JSON.stringify(b.branches) === JSON.stringify(b.branches.slice().sort())) || false;
}, test.limit.quick);
test.run('the owner asking spirit.branch is named spirit.contact', 0.2, async function () {
  const b = await bodyOf(branchAsk(), OWNER);
  return (!!b && Array.isArray(b.branches) && b.branches.indexOf(C) !== -1) || false;
}, test.limit.quick);

// spirit/app is a branch of its own, the one that switches the apps (search, active, label, icon), beside the apps under it: the
// node mounts it as any trunk branch, so the door names it as one too (point 1, "the door answers 'branch'").
const APP = (function () { const at = path.join(RUN, 'spirit', 'app', 'script.js'); try { delete require.cache[require.resolve(at)]; const v = require(at).verbs; return Array.isArray(v) ? v.slice() : Object.keys(v || {}); } catch (e) { return []; } }());
test.run('the owner asking spirit.branch is named spirit.app, a branch the node serves beside its apps', 0.8, async function () {
  const b = await bodyOf(branchAsk(), OWNER);
  return (APP.length > 0 && !!b && Array.isArray(b.branches) && b.branches.indexOf('spirit.app') !== -1) || false;
}, test.limit.quick);
test.run('the owner asking spirit.verb for spirit.app is answered every verb its script.js names', 0.8, async function () {
  const b = await bodyOf(verbAsk('spirit.app', ''), OWNER);
  return (APP.length > 0 && !!b && Array.isArray(b.verbs) && JSON.stringify(b.verbs.slice().sort()) === JSON.stringify(APP.slice().sort())) || false;
}, test.limit.quick);

// ── points 2 and 2b: spirit.verb { branch, which } ──
test.run('a member granted spirit.contact, asking spirit.verb with which \'\', is answered { verbs }: every verb spirit.contact names', 0.8, async function () {
  const b = await bodyOf(verbAsk(C, ''), member([C]));
  return (!!b && Array.isArray(b.verbs) && JSON.stringify(b.verbs.slice().sort()) === JSON.stringify(CONTACT.slice().sort())) || false;
}, test.limit.quick);
test.run('spirit.verb answers its verbs sorted', 0.8, async function () {
  const b = await bodyOf(verbAsk(C, ''), member([C]));
  return (!!b && Array.isArray(b.verbs) && b.verbs.length > 1 && JSON.stringify(b.verbs) === JSON.stringify(b.verbs.slice().sort())) || false;
}, test.limit.quick);
test.run('a member granted spirit.contact.get alone, asking spirit.verb with which \'\', is answered get alone', 0.8, async function () {
  const b = await bodyOf(verbAsk(C, ''), member([C + '.get']));
  return (!!b && JSON.stringify(b.verbs) === JSON.stringify(['get'])) || false;
}, test.limit.quick);
test.run('a member granted spirit.contact, asking spirit.verb with which \'faceable\', is answered faceable alone', 0.8, async function () {
  const b = await bodyOf(verbAsk(C, 'faceable'), member([C]));
  return (!!b && JSON.stringify(b.verbs) === JSON.stringify(['faceable'])) || false;
}, test.limit.quick);
test.run('a member granted spirit.contact.get alone, asking spirit.verb with which \'faceable\', is answered { verbs: [] }', 0.8, async function () {
  const b = await bodyOf(verbAsk(C, 'faceable'), member([C + '.get']));
  return (!!b && Array.isArray(b.verbs) && b.verbs.length === 0) || false;
}, test.limit.quick);
test.run('a member granted nothing, asking spirit.verb, is answered, not refused: { verbs: [] }', 0.8, async function () {
  const b = await bodyOf(verbAsk(C, ''), member([]));
  return (!!b && Array.isArray(b.verbs) && b.verbs.length === 0) || false;
}, test.limit.quick);
test.run('the door answers both asks itself: each answered, and neither reaches a server', 0.8, async function () {
  const s1 = servers();
  const b = await answer(s1, branchAsk(), member([C]));
  const v = await answer(s1, verbAsk(C, ''), member([C]));
  const answered = !!b && b.status === 200 && !!b.body && Array.isArray(b.body.branches) && !!v && v.status === 200 && !!v.body && Array.isArray(v.body.verbs);
  return (answered && s1.reached.length === 0) || false;
}, test.limit.quick);
// A refusal judged by the gate, not by an envelope it cannot read: the same member, granted spirit.contact as well, reaches
// spirit.contact.get in the same shape.
async function readsTheShape(grants) {
  const sx = servers();
  const r = await answer(sx, callOf('get', { key: 'K' }), member(grants.concat([C])));
  return !!r && r.status === 200 && sx.reached.length === 1;
}

// goal/G49.28, box v11: "the peer branch answers only its own node's faces and loopback clients; a peer calling it is refused,
// even with a grant ... The second hard-coded refusal, beside ownership change."
const PEER_ASK = { call: 'spirit.peer.post', args: { to: 'K', text: '{}' } };
async function peerRefused(grants) {
  const sx = servers();
  const rx = await answer(sx, PEER_ASK, member(grants.concat([C])));
  return (rx && rx.status === 403 && rx.body && rx.body.ok === false && !sx.reached.length && await readsTheShape(grants)) ? true : false;
}
test.run('a member granted spirit.peer asking spirit.peer.post is refused, and no server is asked', 0.8, function () { return peerRefused(['spirit.peer']); }, test.limit.quick);
test.run('a member granted spirit.peer.post asking spirit.peer.post is refused, and no server is asked', 0.8, function () { return peerRefused(['spirit.peer.post']); }, test.limit.quick);
test.run('the owner asking spirit.peer.post reaches the server', 0.2, async function () {
  const sx = servers();
  const rx = await answer(sx, PEER_ASK, OWNER);
  return (rx && rx.status === 200 && sx.reached.length === 1) ? true : false;
}, test.limit.quick);

// goal/G49.25: 😏 (spirit.contact.faceable) is no longer hard-coded the owner's; a grant decides it as any verb (Andy: "the
// only thing i'd hard-code protect from is ownership change, and the node has no verbs for that", "they go now"). Granted, by
// the branch or the exact verb, it reaches the server; not granted, it is refused not-granted and no server is asked.
const FACEABLE_ASK = callOf('faceable', { key: 'K', faceable: true });
async function servedFaceable(grants) {
  const sx = servers();
  const rx = await answer(sx, FACEABLE_ASK, member(grants));
  return (rx && rx.status === 200 && sx.reached.length === 1) ? true : false;
}
test.run('a member granted spirit.contact asking spirit.contact.faceable reaches the server', 0.8, function () { return servedFaceable([C]); }, test.limit.quick);
test.run('a member granted spirit.contact.faceable asking spirit.contact.faceable reaches the server', 0.8, function () { return servedFaceable([C + '.faceable']); }, test.limit.quick);
test.run('a member granted spirit.contact.get only asking spirit.contact.faceable is refused not-granted, and no server is asked', 0.8, async function () {
  const sx = servers();
  const rx = await answer(sx, FACEABLE_ASK, member([C + '.get']));
  return (rx && rx.status === 403 && rx.body && rx.body.ok === false && rx.body.code === 'not-granted' && !sx.reached.length && await readsTheShape([C + '.get'])) ? true : false;
}, test.limit.quick);
test.run('the owner reaches spirit.contact.faceable', 0.2, async function () {
  const sx = servers();
  const rx = await answer(sx, FACEABLE_ASK, OWNER);
  return (rx && rx.status === 200 && sx.reached.length === 1) ? true : false;
}, test.limit.quick);

// ONE CHECK (Andy: "make sure that the permission check is THE SAME CODE THAT IS USED TO VALIDATE DURING A VERB CALL. PRECISELY. NO SECOND
// MOTHERFUCKING CHECK LOGIC!!!!"): judged by what each does, for every grant set tried: a verb is listed by spirit.verb exactly when a call
// of it reaches the server, and spirit.branch names the branch exactly when some verb of it does.
const GRANT_SETS = [[C], [C + '.get'], [C + '.faceable'], [C + '.get', C + '.faceable'], [], ['spirit.peer'], ['spirit']];
test.run('for every grant set tried, spirit.verb lists exactly the verbs its calls reach, and spirit.branch names exactly the branches it reaches a verb in', 0.8, async function () {
  if (!CONTACT.length) return false;
  for (const g of GRANT_SETS) {
    const listed = await bodyOf(verbAsk(C, ''), member(g));
    const named = await bodyOf(branchAsk(), member(g));
    if (!listed || !Array.isArray(listed.verbs) || !named || !Array.isArray(named.branches)) return false;
    let any = false;
    for (const verb of CONTACT) {
      const sx = servers();
      await answer(sx, callOf(verb, {}), member(g));
      const reached = sx.reached.length === 1;
      if (reached) any = true;
      if (reached !== (listed.verbs.indexOf(verb) !== -1)) return false;
    }
    if (any !== (named.branches.indexOf(C) !== -1)) return false;
  }
  return true;
}, test.limit.quick);

// A REGISTERED SERVER GOES BY ITS NAME (goal/G43.12, the box: "No gate changes for a caller: once a server is registered, the
// door and the grants go by its name."; moved here from ./appServer.js's mount part, goal/G47.1: it judges this gate).
{
  const NAME = 'probe';
  test.run('a member without a grant is refused, and no server is asked', 0.8, async function () {
    const sx = servers();
    const stranger = await answer(sx, { call: NAME + '.ping', args: {} }, member([]));
    return (!!stranger && !!stranger.body && stranger.body.ok === false && sx.reached.length === 0 && await readsTheShape([])) || false;
  }, test.limit.quick);
  test.run('a member granted <name>.ping reaches it', 0.2, async function () {
    const sx = servers();
    const granted = await answer(sx, { call: NAME + '.ping', args: {} }, member([NAME + '.ping']));
    return (!!granted && granted.status === 200 && sx.reached.length === 1) || false;
  }, test.limit.quick);
}

// WHO THE SERVERS ARE TOLD IT IS (goal/G49.63; Andy 11:14, 11:16: the owner has rights apart from the grant system, a granted peer keeps the old rules): the fs verbs
// judge a call by this caller alone, and a call with none counts as the owner, so a member's call must reach the servers with his key and never an owner mark.
function askedWho(caller) {
  let who = null;
  const s = { ask: function (env, c) { who = c; return { status: 200, body: { ok: true } }; } };
  return answer(s, callOf('get', { key: 'K' }), caller).then(function () { return who; });
}
test.run('a member granted spirit.contact reaches the servers as his key, with no owner mark', 0.8, async function () {
  const who = await askedWho(member([C]));
  return (!!who && who.key === 'KEY-MEMBER' && who.owner !== true) || false;
}, test.limit.quick);
test.run('the owner reaches the servers with the owner mark', 0.8, async function () {
  const who = await askedWho(OWNER);
  return (!!who && who.owner === true) || false;
}, test.limit.quick);
