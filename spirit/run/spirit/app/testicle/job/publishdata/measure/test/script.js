'use strict';
const S = spirit;
const path = require('path');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const FILE = path.join(spirit.runRoot, 'spirit/app/testicle/job/publishdata/measure/script.js');
const M = { mod: null };
try { M.mod = require(FILE); } catch (e) { M.mod = null; }

test.run('it exports measure, setup, rssOf and plan', 0.2, function () {
  return (!!M.mod && typeof M.mod.measure === 'function' && typeof M.mod.setup === 'function' && typeof M.mod.rssOf === 'function' && typeof M.mod.plan === 'function') || false;
});
test.run('rssOf answers this running process\'s memory, near what node.js says of it', 0.2, function () {
  if (!M.mod) return false;
  const got = M.mod.rssOf(process.pid);
  const own = process.memoryUsage().rss;
  return (got > 0 && Math.abs(got - own) / own < 0.25) || false;
});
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
});
test.run('handed no divisor, every sender sends 720 / 4 = 180 requests: 180 to its one peer in group 1, 90, 60, 45 and 36 to each peer in group 2', 0.2, function () {
  return countsOk(PLAN(), 180) || false;
});
test.run('handed divisor 12, every sender sends 60 requests: 60 to its one peer in group 1, 30, 20, 15 and 12 to each peer in group 2, a round of n senders posting 60 n', 0.2, function () {
  return countsOk(PLAN(12), 60) || false;
});
