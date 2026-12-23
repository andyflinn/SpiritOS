'use strict';
const S = spirit;
const fs = require('fs');
const path = require('path');
const test = S.requireScript('spirit/testicle/testReport/script.js');
test.wholeLab();
const FILE = path.join(spirit.runRoot, 'spirit/app/testicle/job/publishdata/measure/script.js');
const LAB = S.requireScript('spirit/testicle/labNodes/script.js');

const M = { mod: null, said: [], hear: [], got: null, threw: false, run: null, released: false };
const tell = function (words) { M.said.push(String(words)); M.hear.splice(0).forEach(function (f) { f(); }); };
const saying = function (words) { return M.said.some(function (s) { return s === words; }); };
const settled = function () { return M.threw || !!M.got; };
function reaches(words) {
  if (!M.run) return Promise.resolve(false);
  return test.waits(new Promise(function (resolve) {
    const again = function () { if (saying(words) || settled()) resolve(); else M.hear.push(again); };
    again();
  })).then(function () { return saying(words) || false; });
}
test.after(async function () { if (M.got && !M.released) { try { await M.got.release(); } catch (e) {  } } });

test.run('measure\'s setup starts its lab nodes, and lab node a is up', 0.2, async function () {
  try { M.mod = require(FILE); } catch (e) { return false; }
  if (typeof M.mod.setup !== 'function') return false;
  M.run = M.mod.setup(LAB, tell).then(function (got) { M.got = got; tell(''); }, function () { M.threw = true; tell(''); });
  return (await reaches('lab node a is up')) || false;
}, test.limit.long, { why: 'it starts six lab nodes at once and waits for the first' });
test.run('lab node b is up', 0.2, function () { return reaches('lab node b is up'); }, test.limit.quick);
test.run('lab node c is up', 0.2, function () { return reaches('lab node c is up'); }, test.limit.quick);
test.run('lab node d is up', 0.2, function () { return reaches('lab node d is up'); }, test.limit.quick);
test.run('lab node e is up', 0.2, function () { return reaches('lab node e is up'); }, test.limit.quick);
test.run('lab node f is up', 0.2, function () { return reaches('lab node f is up'); }, test.limit.quick);
test.run('the lab relay is up', 0.2, function () { return reaches('the lab relay is up'); }, test.limit.quick);
test.run('measure\'s setup starts six lab nodes and a lab relay, and all are up', 0.2, function () { return reaches('six lab nodes and the lab relay are up'); }, test.limit.quick);
test.run('lab node a takes its seat on the relay, as its owner', 0.2, function () { return reaches('lab node a takes its seat, as the relay\'s owner'); }, test.limit.quick);
test.run('lab node b takes its seat on the relay, invited by a', 0.2, function () { return reaches('lab node b takes its seat'); }, test.limit.quick);
test.run('lab node c takes its seat on the relay, invited by a', 0.2, function () { return reaches('lab node c takes its seat'); }, test.limit.quick);
test.run('lab node d takes its seat on the relay, invited by a', 0.2, function () { return reaches('lab node d takes its seat'); }, test.limit.quick);
test.run('lab node e takes its seat on the relay, invited by a', 0.2, function () { return reaches('lab node e takes its seat'); }, test.limit.quick);
test.run('lab node f takes its seat on the relay, invited by a', 0.2, function () { return reaches('lab node f takes its seat'); }, test.limit.quick);
test.run('lab node a sends one card request to each of the five others, and each answers', 0.2, function () { return reaches('lab node a has a card from each of the five others'); }, test.limit.quick);
test.run('lab node b sends one card request to each of the five others, and each answers', 0.2, function () { return reaches('lab node b has a card from each of the five others'); }, test.limit.quick);
test.run('lab node c sends one card request to each of the five others, and each answers', 0.2, function () { return reaches('lab node c has a card from each of the five others'); }, test.limit.quick);
test.run('lab node d sends one card request to each of the five others, and each answers', 0.2, function () { return reaches('lab node d has a card from each of the five others'); }, test.limit.quick);
test.run('lab node e sends one card request to each of the five others, and each answers', 0.2, function () { return reaches('lab node e has a card from each of the five others'); }, test.limit.quick);
test.run('lab node f sends one card request to each of the five others, and each answers', 0.2, function () { return reaches('lab node f has a card from each of the five others'); }, test.limit.quick);
test.run('the setup answers its six lab nodes and its relay', 0.2, async function () {
  if (!M.run) return false;
  await test.waits(M.run);
  return (!!M.got && !M.threw && Array.isArray(M.got.nodes) && M.got.nodes.length === 6 && !!M.got.relay) || false;
}, test.limit.quick);
test.run('every lab node and relay the setup took is free again once it is released', 0.2, async function () {
  if (!M.got) return false;
  await test.waits(M.got.release());
  M.released = true;
  let held = [];
  try {
    held = fs.readdirSync(LAB.NODES).filter(function (f) { return /\.lock$/.test(f) && f !== '.lab.lock'; })
      .filter(function (f) { try { return fs.readFileSync(path.join(LAB.NODES, f), 'utf8').trim() === String(process.pid); } catch (e) { return false; } });
  } catch (e) { held = []; }
  return !held.length || false;
}, test.limit.quick);

test.run('it exports measure, setup, rssOf and plan', 0.2, function () {
  return (!!M.mod && typeof M.mod.measure === 'function' && typeof M.mod.setup === 'function' && typeof M.mod.rssOf === 'function' && typeof M.mod.plan === 'function') || false;
}, test.limit.quick);
test.run('rssOf answers this running process\'s memory, near what node.js says of it', 0.2, function () {
  if (!M.mod) return false;
  const got = M.mod.rssOf(process.pid);
  const own = process.memoryUsage().rss;
  return (got > 0 && Math.abs(got - own) / own < 0.25) || false;
}, test.limit.quick);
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
test.run('handed divisor 12, every sender sends 60 requests: 60 to its one peer in group 1, 30, 20, 15 and 12 to each peer in group 2, a round of n senders posting 60 n', 0.2, function () {
  return countsOk(PLAN(12), 60) || false;
}, test.limit.quick);
