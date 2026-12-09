'use strict';

// spirit/run/spirit/relay/status/test/script.js
// The tests of spirit/relay/status/script.js, and of no other module (spec: ./script.md). Its own test, owed since the rule
// "every production script has its own test" (goal/G47.1, box v72).
//
// What a relay tells its owner about itself: a pure function from facts to a report, every fact (the clock included)
// handed in, so each check plants its own.

const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const S = SPIRIT.requireScript('spirit/relay/status/script.js');

function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
const NOW = Date.parse('2026-11-13T09:00:00.000Z');
// The store holds an invite's expiry in ms since goal/G49.43.
const INVITES = [
  { token: 'tok-live', label: 'ann', expiresAt: Date.parse('2026-11-20T00:00:00.000Z'), invitedBy: 'owner' },
  { token: 'tok-used', label: 'bob', expiresAt: Date.parse('2026-11-20T00:00:00.000Z'), invitedBy: 'owner', consumedAt: '2026-11-12T00:00:00.000Z' },
  { token: 'tok-gone', label: 'cid', expiresAt: Date.parse('2026-11-01T00:00:00.000Z'), invitedBy: 'owner' },
  { token: 'tok-nolabel', label: '', expiresAt: Date.parse('2026-11-20T00:00:00.000Z') },
  null,
];
const R = S.report({
  now: NOW,
  snapshot: { owner: 'andy', mode: 'public', relayPublicKey: 'relay-key', peers: 7, messages: 3 },
  proc: { rss: 5000, heapUsed: 2000, heapTotal: 3000, uptime: 61.9 },
  present: ['a', 'b'],
  routes: 4,
  version: 'v9',
  meter: { bytes: 10 },
  caps: { members: 3 },
  ramLimitMB: 256,
  discLimitMB: 64,
  discUsedMB: 1,
  binding: 'disc',
  seats: { held: 1, outstanding: 2, allowance: 9, free: 6 },
  capacity: { freeMB: 100 },
  created: Date.parse('2026-11-13T08:59:00.000Z'),
  invites: INVITES,
});

// ── liveInvites ──
test.run('liveInvites counts a token as live if it is unused and unexpired, and has a label', 0.2, function () {
  const live = S.liveInvites(INVITES, NOW).map(function (r) { return r.token; });
  return short(live) === short(['tok-live']) || false;
}, test.limit.quick);
test.run('liveInvites finds no invite in what is not an array', 0.2, function () {
  const got = [S.liveInvites(null, NOW), S.liveInvites({}, NOW)];
  return (got[0].length === 0 && got[1].length === 0) || false;
}, test.limit.quick);

// ── report ──
test.run('report tells who and what the relay is: its owner, mode, key and version', 0.2, function () {
  return (R.owner === 'andy' && R.mode === 'public' && R.key === 'relay-key' && R.version === 'v9') || false;
}, test.limit.quick);
test.run('report carries presence beside the roster, both as numbers (7 connected out of 3 is a thing to see)', 0.2, function () {
  const arr = S.report({ snapshot: { peers: ['x', 'y', 'z'] }, present: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] });
  return (R.peers === 7 && R.present === 2 && arr.peers === 3 && arr.present === 7) || false;
}, test.limit.quick);
test.run('report counts the routes in flight', 0.2, function () {
  return R.routes === 4 || false;
}, test.limit.quick);
test.run('report gives each invite as its label, expiry and inviter, never the token itself (a token is a credential)', 0.2, function () {
  const text = JSON.stringify(R);
  return (R.invites.length === 1 && R.invites[0].label === 'ann' && R.invites[0].expires === Date.parse('2026-11-20T00:00:00.000Z') && !('expiresAt' in R.invites[0]) && R.invites[0].invitedBy === 'owner' &&
    text.indexOf('tok-') === -1 && !('token' in R.invites[0])) || false;
}, test.limit.quick);
test.run('report gives memory as rss, heapUsed and heapTotal, and uptime in whole seconds, from the process figures handed in', 0.2, function () {
  return (R.memory.rss === 5000 && R.memory.heapUsed === 2000 && R.memory.heapTotal === 3000 && R.uptimeSec === 61) || false;
}, test.limit.quick);
test.run('report passes the bounds, the binding one, the seats and the capacity through whole', 0.2, function () {
  return (R.ramLimitMB === 256 && R.discLimitMB === 64 && R.discUsedMB === 1 && R.binding === 'disc' &&
    short(R.seats) === short({ held: 1, outstanding: 2, allowance: 9, free: 6 }) && R.capacity.freeMB === 100 &&
    R.meter.bytes === 10 && R.caps.members === 3) || false;
}, test.limit.quick);
test.run('report gives the capture time passed through to it, not a clock read here', 0.2, function () {
  return (R.created === Date.parse('2026-11-13T08:59:00.000Z') && !('at' in R)) || false;
}, test.limit.quick);
test.run('report leaves out what the relay did not report, rather than zeroing it ("not told yet" is not "nothing to tell")', 0.2, function () {
  const bare = S.report({ now: NOW });
  const absent = ['meter', 'caps', 'ramLimitMB', 'discLimitMB', 'discUsedMB', 'binding', 'seats', 'capacity'].filter(function (k) { return bare[k] !== undefined; });
  return absent.length === 0 || false;
}, test.limit.quick);
test.run('report, with nothing handed in, gives zero counts and empty lists, and nothing throws', 0.2, function () {
  const bare = S.report();
  return (bare.peers === 0 && bare.present === 0 && bare.routes === 0 && bare.invites.length === 0 && bare.memory.rss === 0 && bare.uptimeSec === 0) || false;
}, test.limit.quick);
test.run('report judges the invites by the clock handed in, not the machine\'s', 0.2, function () {
  const later = S.report({ now: Date.parse('2026-12-01T00:00:00.000Z'), invites: INVITES });
  const earlier = S.report({ now: Date.parse('2026-10-01T00:00:00.000Z'), invites: INVITES });
  return (later.invites.length === 0 && earlier.invites.length === 2) || false;
}, test.limit.quick);
