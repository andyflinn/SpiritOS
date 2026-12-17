'use strict';


const S = require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(__dirname, '..', 'script.js');
const LAB_NODES = S.requireScript('spirit/testicle/labNodes/script.js').NODES;

const M = { mod: null, got: null, said: [], threw: false, run: null };
const { until } = S.requireScript('spirit/testicle/headLessChrome/script.js');
const STAGE_MS = 28000;
const saying = function (words) { return M.said.some(function (s) { return s.indexOf(words) !== -1; }); };
const reaches = async function (words) {
  if (!M.run) return false;
  await until(function () { return Promise.resolve(M.threw || saying(words)); }, STAGE_MS);
  return saying(words) || false;
};

test.run('it exports measure and rssOf', 0.2, function () {
  try { M.mod = require(FILE); } catch (e) { return false; }
  return (typeof M.mod.measure === 'function' && typeof M.mod.rssOf === 'function') || false;
}, test.limit.quick);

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

test.run('measure starts with a lab node at rest', 0.2, async function () {
  if (!M.mod) return false;
  M.from = Date.now();
  M.run = M.mod.measure(function (words) { M.said.push(String(words)); }, { divisor: 12 }).then(function (got) { M.got = got; }, function () { M.threw = true; });
  return reaches('a lab node at rest');
}, test.limit.long, { why: 'it starts a lab node' });
test.run('the node is watched at rest for 20 s at least, before any other lab node is asked for', 0.2, async function () {
  if (!M.run) return false;
  await until(function () { return Promise.resolve(M.threw || Date.now() - M.from > 20000); }, STAGE_MS);
  return (!M.threw && !saying('two lab nodes on a lab relay')) || false;
}, test.limit.long, { why: 'the rest it measures is 30 s long' });
test.run('then two lab nodes stand on a lab relay', 0.2, function () { return reaches('two lab nodes on a lab relay'); }, test.limit.long, { why: 'it waits for the rest to end' });
test.run('round 1 of 7 is measured', 0.2, function () { return reaches('round 1 of 7'); }, test.limit.long, { why: 'it waits for the round before and the lab nodes it needs' });
test.run('round 2 of 7 is measured', 0.2, function () { return reaches('round 2 of 7'); }, test.limit.long, { why: 'it waits for the round before and the lab nodes it needs' });
test.run('round 3 of 7 is measured', 0.2, function () { return reaches('round 3 of 7'); }, test.limit.long, { why: 'it waits for the round before and the lab nodes it needs' });
test.run('round 4 of 7 is measured', 0.2, function () { return reaches('round 4 of 7'); }, test.limit.long, { why: 'it waits for the round before and the lab nodes it needs' });
test.run('round 5 of 7 is measured', 0.2, function () { return reaches('round 5 of 7'); }, test.limit.long, { why: 'it waits for the round before and the lab nodes it needs' });
test.run('round 6 of 7 is measured', 0.2, function () { return reaches('round 6 of 7'); }, test.limit.long, { why: 'it waits for the round before and the lab nodes it needs' });
test.run('round 7 of 7 is measured', 0.2, function () { return reaches('round 7 of 7'); }, test.limit.long, { why: 'it waits for the round before and the lab nodes it needs' });
test.run('what a member costs is measured, on a lab relay of its own', 0.2, function () { return reaches('what a member costs'); }, test.limit.long, { why: 'it waits for the last round' });
test.run('measure answers, run on lab nodes and a lab relay', 0.2, async function () {
  if (!M.run) return false;
  await until(function () { return Promise.resolve(M.threw || !!M.got); }, STAGE_MS);
  return (!!M.got && !M.threw) || false;
}, test.limit.long, { why: 'it waits for the last measurement' });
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
const partOk = function (v) { return typeof v === 'number' && isFinite(v) && v >= 0; };
test.run('every round carries its average queue wait in ms, 0 or more', 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return partOk(r.wait); })) || false;
}, test.limit.quick);
test.run('every round carries its average flight in ms, above 0', 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return partOk(r.flight) && r.flight > 0; })) || false;
}, test.limit.quick);
test.run("every round's average request is its average wait plus its average flight, within 1 ms", 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return partOk(r.wait) && partOk(r.flight) && Math.abs(r.average - (r.wait + r.flight)) <= 1; })) || false;
}, test.limit.quick);
test.run("every round carries the relay's processor time per request in ms, above 0", 0.2, function () {
  const all = allRounds();
  return (all.length === 7 && all.every(function (r) { return typeof r.relay === 'number' && isFinite(r.relay) && r.relay > 0; })) || false;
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
