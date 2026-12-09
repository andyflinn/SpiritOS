'use strict';


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { answer } = S.requireScript('spirit/peer/door/script.js');

const CONTACT = (function () {
  const at = path.join(RUN, 'spirit', 'contact', 'script.js');
  try { delete require.cache[require.resolve(at)]; const v = require(at).verbs; return Array.isArray(v) ? v.slice() : Object.keys(v || {}); } catch (e) { return []; }
}());
const C = 'spirit.contact';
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

test.run('spirit/peer/door/script.js names no FS verb', 0.2, function () {
  return !/FS\./.test(fs.readFileSync(path.join(RUN, 'spirit', 'peer', 'door', 'script.js'), 'utf8').replace(/\/\/.*$/gm, '')) || false;
}, test.limit.quick);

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

test.run('the ask \'api\' is not answered a list of branches', 0.8, async function () {
  const r = await answer(servers(), 'api', member([C]));
  return !(r && r.status === 200 && (Array.isArray(r.body) || (r.body && Array.isArray(r.body.branches)))) || false;
}, test.limit.quick);
test.run('the ask { api: { branch } } is not answered a list of verbs', 0.8, async function () {
  const r = await answer(servers(), { api: { branch: C } }, member([C]));
  return !(r && r.status === 200 && (Array.isArray(r.body) || (r.body && Array.isArray(r.body.verbs)))) || false;
}, test.limit.quick);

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

const APP = (function () { const at = path.join(RUN, 'spirit', 'app', 'script.js'); try { delete require.cache[require.resolve(at)]; const v = require(at).verbs; return Array.isArray(v) ? v.slice() : Object.keys(v || {}); } catch (e) { return []; } }());
test.run('the owner asking spirit.branch is named spirit.app, a branch the node serves beside its apps', 0.8, async function () {
  const b = await bodyOf(branchAsk(), OWNER);
  return (APP.length > 0 && !!b && Array.isArray(b.branches) && b.branches.indexOf('spirit.app') !== -1) || false;
}, test.limit.quick);
test.run('the owner asking spirit.verb for spirit.app is answered every verb its script.js names', 0.8, async function () {
  const b = await bodyOf(verbAsk('spirit.app', ''), OWNER);
  return (APP.length > 0 && !!b && Array.isArray(b.verbs) && JSON.stringify(b.verbs.slice().sort()) === JSON.stringify(APP.slice().sort())) || false;
}, test.limit.quick);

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
async function readsTheShape(grants) {
  const sx = servers();
  const r = await answer(sx, callOf('get', { key: 'K' }), member(grants.concat([C])));
  return !!r && r.status === 200 && sx.reached.length === 1;
}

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
