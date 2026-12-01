'use strict';

// spirit/run/spirit/app/publishData/measure/test/script.js
// The tests of spirit/app/publishData/measure/script.js, and of no other module (spec: ./measure.md; goal/G47.1, box v170). rssOf is
// asked of this process and of one that has ended; measure() runs once, whole, on lab nodes and a lab relay, as publishData
// runs it, and its answer is judged.
// ITS TIME IS THE WORK (goal/G49.41, "Done when": a test over a minute "says in its file why it cannot"): measure() starts lab
// nodes and lab relays and times real posts through them; a run of it cannot be shorter than what it measures.

const S = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const LAB_NODES = path.resolve(RUN, '..', '..', 'lab', 'node');

const M = { mod: null, got: null, said: [], threw: false };

test.run('it exports measure and rssOf', 0.2, function () {
  try { M.mod = require(FILE); } catch (e) { return false; }
  return (typeof M.mod.measure === 'function' && typeof M.mod.rssOf === 'function') || false;
}, test.limit.quick);

// rssOf: the operating system's figure for a process.
test.run('rssOf answers this running process\'s memory, near what node.js says of it', 0.2, function () {
  if (!M.mod) return false;
  const got = M.mod.rssOf(process.pid);
  const own = process.memoryUsage().rss;
  return (got > 0 && Math.abs(got - own) / own < 0.25) || false;
}, test.limit.quick);
test.run('rssOf answers 0 for a process that has ended', 0.2, function () {
  if (!M.mod) return false;
  const ended = spawnSync(process.execPath, ['-e', 'console.log(process.pid)'], { encoding: 'utf8' });
  const pid = Number(String(ended.stdout).trim());
  return (pid > 0 && M.mod.rssOf(pid) === 0) || false;
}, test.limit.quick);

// measure(): once, whole.
test.run('measure answers, run on lab nodes and a lab relay', 0.2, async function () {
  if (!M.mod) return false;
  // HANDED DIVISOR 12 (60 requests a sender), not the default 4: the default would spend some 6 minutes sending, against goal/G49.41's minute
  // and near the 10-minute run limit; the default itself is judged on plan() below, with no lab.
  try { M.got = await M.mod.measure(function () { M.said.push(true); }, { divisor: 12 }); } catch (e) { M.threw = true; }
  return (!!M.got && !M.threw) || false;
}, test.limit.long, { why: 'it measures on lab nodes and a lab relay' });
test.run('a node at rest is measured as a figure in MB, above 0 and below this machine\'s RAM', 0.2, function () {
  if (!M.got) return false;
  const mb = M.got.nodeAtRestMB;
  return (Number.isInteger(mb) && mb > 0 && mb < require('os').totalmem() / 1048576) || false;
}, test.limit.quick);
test.run('the relay at rest is measured as a figure in bytes, above 0', 0.2, function () {
  if (!M.got) return false;
  return Number(M.got.relayAtRestRss) > 1048576 || false;
}, test.limit.quick);
test.run('a call on its own machine has a median above 0, at most its worst', 0.2, function () {
  if (!M.got) return false;
  const l = M.got.loop || {};
  return (l.median > 0 && l.median <= l.max) || false;
}, test.limit.quick);
test.run('a card request through the relay has a median above 0, at most its worst', 0.2, function () {
  if (!M.got) return false;
  const r = M.got.relayed || {};
  return (r.median > 0 && r.median <= r.max) || false;
}, test.limit.quick);
test.run('sealing and signing take a share above 0, below the request it is a share of', 0.2, function () {
  if (!M.got) return false;
  const r = M.got.relayed || {};
  return (r.crypto > 0 && r.crypto < r.median) || false;
}, test.limit.quick);
// THE 120/720 MEASUREMENT (goal/G49.40, box v16, Andy's "about performance measurements, THE 120/720 measurement concept"; Andy:
// "i'm extremely interested in these numbers and degradation curves with increasing numbers of nodes"). One lab relay, the lab's six
// personal nodes. GROUP 1, on the same relay, not conflicting: round 1 one pair (node1 to node2), round 2 two pairs at once (and node3
// to node4), round 3 three pairs at once (and node5 to node6). GROUP 2: rounds of 3, 4, 5 and 6 nodes, each node sending to every other.
// Every sender sends 720 requests divided by the divisor, split evenly over its peers ("all the above test-durations could be scaled by
// dividing the number of requests by 2,3,4,6 or 12"); the divisor is 4 unless given (Andy, Q5: "default 12, configurable", then box v17:
// "the default divisor is 4"). "data each measurement outlined here: slowest, fastest, average", per request, in ms; and its refused
// posts, counted as in the throughput runs.
// THE ANSWER'S SHAPE (wsl's, for cw to build to; no list, as the answer holds none): rounds: { divisor, pairs: { '1', '2', '3' },
// mesh: { '3', '4', '5', '6' } }, each round { nodes, senders, perSender, perPeer, posts, slowest, fastest, average, refused }.
// plan(divisor) answers the same rounds without figures, the counts a run with that divisor makes, so the default is judged with no lab.
// The run above was handed 12: 60 a sender, 30, 20, 15 and 12 to each peer in group 2.
const RQ = function () { return (M.got && M.got.rounds) || null; };
const keysAre = function (o, want) { return !!o && typeof o === 'object' && JSON.stringify(Object.keys(o).sort()) === JSON.stringify(want.slice().sort()); };
const countsOk = function (q, per) {
  if (!q || !keysAre(q.pairs, ['1', '2', '3']) || !keysAre(q.mesh, ['3', '4', '5', '6'])) return false;
  const g1 = ['1', '2', '3'].every(function (k) { const r = q.pairs[k], n = Number(k); return !!r && r.nodes === 2 * n && r.senders === n && r.perSender === per && r.perPeer === per && r.posts === per * n; });
  const g2 = ['3', '4', '5', '6'].every(function (k) { const r = q.mesh[k], n = Number(k); return !!r && r.nodes === n && r.senders === n && r.perSender === per && r.perPeer === per / (n - 1) && r.posts === per * n; });
  return g1 && g2;
};
const PLAN = function (d) { try { return M.mod && typeof M.mod.plan === 'function' ? M.mod.plan(d) : null; } catch (e) { return null; } };
test.run('handed no divisor, the 120/720 measurement divides by 4', 0.2, function () {
  const p = PLAN();
  return (!!p && p.divisor === 4) || false;
}, test.limit.quick);
test.run('handed no divisor, every sender sends 720 / 4 = 180 requests: 180 to its one peer in group 1, 90, 60, 45 and 36 to each peer in group 2', 0.2, function () {
  return countsOk(PLAN(), 180) || false;
}, test.limit.quick);
test.run('the run handed divisor 12 says so in its rounds', 0.2, function () {
  return (!!RQ() && RQ().divisor === 12) || false;
}, test.limit.quick);
test.run('group 1 has a round of one pair, one of two pairs and one of three pairs, all at once on the one relay', 0.2, function () {
  return (!!RQ() && keysAre(RQ().pairs, ['1', '2', '3'])) || false;
}, test.limit.quick);
test.run('group 2 has rounds of 3, 4, 5 and 6 nodes, each node sending to every other', 0.2, function () {
  return (!!RQ() && keysAre(RQ().mesh, ['3', '4', '5', '6'])) || false;
}, test.limit.quick);
test.run('handed divisor 12, every sender sends 60 requests: 60 to its one peer in group 1, 30, 20, 15 and 12 to each peer in group 2, a round of n senders posting 60 n', 0.2, function () {
  return countsOk(RQ(), 60) || false;
}, test.limit.quick);
const allRounds = function () { const q = RQ(); if (!q || !q.pairs || !q.mesh) return []; return Object.keys(q.pairs).map(function (k) { return q.pairs[k]; }).concat(Object.keys(q.mesh).map(function (k) { return q.mesh[k]; })); };
test.run('every round of both groups has its slowest, fastest and average request in ms, slowest at least the average, the average at least the fastest, above 0', 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return r.fastest > 0 && r.average >= r.fastest && r.slowest >= r.average; })) || false;
}, test.limit.quick);
test.run('every round of both groups counts its refused posts, a whole number from 0 to its posts', 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return Number.isInteger(r.refused) && r.refused >= 0 && r.refused <= r.posts; })) || false;
}, test.limit.quick);
// WHERE A REQUEST WAITS, APART (goal/G49.40; Andy: "yes, lets extract high-quality info.", on cw's proposal to read each post's queue
// wait and flight, which the node logs apart, goal/G4.32; built 95f80f54f): each round carries wait, its senders' posts' average queue
// wait, and flight, their average ms less that wait, both in ms.
const partOk = function (v) { return typeof v === 'number' && isFinite(v) && v >= 0; };
test.run('every round carries its average queue wait in ms, 0 or more', 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return partOk(r.wait); })) || false;
}, test.limit.quick);
test.run('every round carries its average flight in ms, above 0', 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return partOk(r.flight) && r.flight > 0; })) || false;
}, test.limit.quick);
// ONE CLOCK FOR A REQUEST, THE NODES' OWN LOG (goal/G49.40; Andy: "go" to cw's proposal: each round's slowest, fastest and average come
// from the nodes' log beside wait and flight, the outside clock only for the round's runtime): a round's average request is its average
// wait and its average flight, within 1 ms of rounding; the outside clock added some 30 ms. (Its fastest, average and slowest stay in
// order, judged above. A slowest flight is not in the answer, so slowest is not set against it.)
test.run("every round's average request is its average wait plus its average flight, within 1 ms", 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return partOk(r.wait) && partOk(r.flight) && Math.abs(r.average - (r.wait + r.flight)) <= 1; })) || false;
}, test.limit.quick);
// THE RELAY'S OWN PROCESSOR TIME (goal/G49.40; Andy: "do it. i wonder.", on cw's proposal: the relay process's processor time read from
// the operating system before and after each round, the table one column of it per request in ms): each round carries relayCpu, the
// relay's processor time over the round divided by its posts, in ms, above 0. (The name is a suggestion; cw may rename it.)
test.run("every round carries the relay's processor time per request in ms, above 0", 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return typeof r.relayCpu === 'number' && isFinite(r.relayCpu) && r.relayCpu > 0; })) || false;
}, test.limit.quick);
test.run('its answer holds no raw numbers: no list of the iterations', 0.2, function () {
  if (!M.got) return false;
  const lists = function (v) { return Array.isArray(v) || (!!v && typeof v === 'object' && Object.keys(v).some(function (k) { return lists(v[k]); })); };
  return !lists(M.got) || false;
}, test.limit.quick);
test.run('the say it was handed heard its steps', 0.2, function () {
  if (!M.got) return false;
  return M.said.length >= 2 || false;
}, test.limit.quick);
test.run('every lab node and relay it took is free again', 0.2, function () {
  if (!M.got) return false;
  let held = [];
  try {
    held = fs.readdirSync(LAB_NODES).filter(function (f) { return /\.lock$/.test(f) && f !== '.lab.lock'; })
      .filter(function (f) { try { return fs.readFileSync(path.join(LAB_NODES, f), 'utf8').trim() === String(process.pid); } catch (e) { return false; } });
  } catch (e) { held = []; }
  return !held.length || false;
}, test.limit.quick);
