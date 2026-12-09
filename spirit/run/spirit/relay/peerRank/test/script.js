'use strict';

// spirit/run/spirit/relay/peerRank/test/script.js
// The tests of spirit/relay/peerRank/script.js, and of no other module (spec: ./script.md). Its own test, owed since the rule
// "every production script has its own test" (goal/G47.1, box v72).
//
// The peer search's one ranker, on the probability modules (goal/G29.17): rank(rows, q, slots), and ranker(q, slots)
// fed in slices (goal/G41.30). Pure: rows in, rows out, in process.

const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const P = S.requireScript('spirit/relay/peerRank/script.js');

function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
function labels(r) { return ((r && r.rows) || []).map(function (x) { return x.publicLabel; }); }
const ROWS = [{ publicLabel: 'zebra' }, { publicLabel: 'andy flinn' }, { publicLabel: 'bob', city: 'andytown' }, { publicLabel: 'andy' }];
function many(n) { const out = []; for (let i = 0; i < n; i += 1) out.push({ publicLabel: 'peer ' + i }); return out; }

// ── anyone ──
test.run('no words, or *, means anyone, so every row comes in the order given', 0.2, function () {
  const a = labels(P.rank(ROWS, '')), b = labels(P.rank(ROWS, '*'));
  const want = ['zebra', 'andy flinn', 'bob', 'andy'];
  return (short(a) === short(want) && short(b) === short(want)) || false;
}, test.limit.quick);
test.run('one relay answers 32 rows at most, and says more when one was turned away', 0.2, function () {
  const r = P.rank(many(40), '');
  return (P.SLOTS === 32 && r.rows.length === 32 && r.more === true && r.rows[0].publicLabel === 'peer 0') || false;
}, test.limit.quick);
test.run('a number of slots given caps the list, and a list that fits says no more', 0.2, function () {
  const r = P.rank(ROWS, '*', 2), all = P.rank(ROWS, '*', 4);
  return (short(labels(r)) === short(['zebra', 'andy flinn']) && r.more === true && all.rows.length === 4 && all.more === false) || false;
}, test.limit.quick);

// ── words ──
test.run('with words, every row is listed, the best first; the row sharing only a letter with them stands last: nothing is left out', 0.2, function () {
  // goal/G49.61 (Andy, 2026-12-09: "everything is a match, even 0.0 is a match, just the lousiest one"): the whole row is matched, so bob, whose city
  // holds 'andytown', stands above zebra, which shares only the a of andy.
  const got = labels(P.rank(ROWS, 'andy'));
  return (got.length === 4 && got[0] === 'andy' && got[3] === 'zebra') || false;
}, test.limit.quick);
test.run('the best match comes first: the row that is the words, before one that holds them', 0.2, function () {
  const got = labels(P.rank(ROWS, 'andy'));
  return (got[0] === 'andy' && got.indexOf('andy flinn') > 0) || false;
}, test.limit.quick);
test.run('the whole row as it is served is matched, not its label alone', 0.2, function () {
  const got = labels(P.rank(ROWS, 'andytown'));
  return got.indexOf('bob') !== -1 || false;
}, test.limit.quick);
test.run('equal matches keep the order the rows came in', 0.2, function () {
  const rows = [{ publicLabel: 'twin', n: 'a' }, { publicLabel: 'twin', n: 'b' }, { publicLabel: 'twin', n: 'c' }];
  const got = P.rank(rows, 'twin').rows.map(function (r) { return r.n; });
  return short(got) === short(['a', 'b', 'c']) || false;
}, test.limit.quick);
test.run('the rows come back untouched: the very rows offered', 0.2, function () {
  const r = P.rank(ROWS, 'andy');
  return (r.rows.length > 0 && r.rows.every(function (x) { return ROWS.indexOf(x) !== -1; }) && !('score' in r.rows[0])) || false;
}, test.limit.quick);
test.run('no rows, or an empty row among them, is no failure', 0.2, function () {
  const a = P.rank(null, 'andy'), b = P.rank([null, { publicLabel: 'andy' }], '*');
  return (a.rows.length === 0 && a.more === false && b.rows.length === 1) || false;
}, test.limit.quick);

// ── fed in slices (goal/G41.30) ──
test.run('a ranker fed a page at a time answers what rank answers fed once', 0.2, function () {
  const rows = many(50).concat(ROWS);
  const r = P.ranker('andy', 3);
  for (let i = 0; i < rows.length; i += 7) r.add(rows.slice(i, i + 7));
  const sliced = r.result(), once = P.rank(rows, 'andy', 3);
  return (sliced.rows.length > 0 && short(sliced) === short(once)) || false;
}, test.limit.quick);
test.run('fed in slices, anyone keeps the order across the slices', 0.2, function () {
  const r = P.ranker('', 5);
  r.add(many(3)); r.add(ROWS);
  const got = labels(r.result());
  return short(got) === short(['peer 0', 'peer 1', 'peer 2', 'zebra', 'andy flinn']) || false;
}, test.limit.quick);
