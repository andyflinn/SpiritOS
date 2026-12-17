'use strict';


const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const B = S.requireScript('spirit/listLimiter/script.js');

function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
function names(bucket) { return bucket.serialize().items.map(function (o) { return o.n; }); }

test.run('seatFor sorts by probability, highest first, whatever order they come in', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  [[0.3, 'c'], [0.9, 'a'], [0.5, 'b'], [0.1, 'd']].forEach(function (x) { b.seatFor(x[0], { n: x[1] }); });
  return short(names(b)) === short(['a', 'b', 'c', 'd']) || false;
}, test.limit.quick);
test.run('an equal probability is seated behind those already in', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.5, { n: 'first' }); b.seatFor(0.5, { n: 'second' }); b.seatFor(0.5, { n: 'third' });
  return short(names(b)) === short(['first', 'second', 'third']) || false;
}, test.limit.quick);
test.run('the bucket fills with objects of probability 0 until higher ones push them out of its bytes', 0.2, function () {
  const b = B.createProbabilityBucket(23);
  b.seatFor(0, { n: 'z1' }); b.seatFor(0, { n: 'z2' });
  const both = short(names(b)) === short(['z1', 'z2']);
  b.seatFor(0.4, { n: 'hi' });
  return (both && short(names(b)) === short(['hi', 'z2'])) || false;
}, test.limit.quick);
test.run('full, a lower probability is turned away; a higher one takes the room of the lowest', 0.2, function () {
  const b = B.createProbabilityBucket(26);
  b.seatFor(0.6, { n: 'a' }); b.seatFor(0.4, { n: 'b' });
  b.seatFor(0.2, { n: 'lower' }); b.seatFor(0.5, { n: 'higher' });
  return short(names(b)) === short(['a', 'higher']) || false;
}, test.limit.quick);
test.run('full, a newcomer of equal probability takes the room of the longest held of them', 0.2, function () {
  const b = B.createProbabilityBucket(21);
  b.seatFor(0.5, { n: 'a' }); b.seatFor(0.5, { n: 'b' }); b.seatFor(0.5, { n: 'c' });
  return short(names(b)) === short(['b', 'c']) || false;
}, test.limit.quick);
test.run('all of one probability, the bucket keeps the newest that fit, in arrival order', 0.2, function () {
  const b = B.createProbabilityBucket(13);
  for (let i = 0; i < 10; i += 1) b.seatFor(1, String(i));
  return short(b.serialize().items) === short(['7', '8', '9']) || false;
}, test.limit.quick);
test.run('its one limit is bytes: past it the lowest go at once, however few the objects', 0.2, function () {
  const b = B.createProbabilityBucket(30);
  b.seatFor(0.9, 'x'.repeat(10)); b.seatFor(0.1, 'z'.repeat(10)); b.seatFor(0.5, 'y'.repeat(10));
  return short(b.serialize().items) === short(['x'.repeat(10), 'y'.repeat(10)]) || false;
}, test.limit.quick);
test.run('what it holds always fits its byte limit, so serialize at that limit cuts nothing', 0.2, function () {
  const b = B.createProbabilityBucket(30);
  [0.3, 0.9, 0.1, 0.7, 0.5, 0.8, 0.2, 0.6, 0.4, 0.05].forEach(function (p, i) { b.seatFor(p, 'item' + i); });
  const s = b.serialize(null, 30);
  return (s.items.length > 0 && s.truncated === false && s.bytes <= 30) || false;
}, test.limit.quick);
test.run('seatFor names the objects it pushed out', 0.2, function () {
  const b = B.createProbabilityBucket(8);
  b.seatFor(0.2, 'aaaa');
  const answer = b.seatFor(0.5, 'bbbb');
  return (short(b.serialize().items) === short(['bbbb']) && JSON.stringify(answer).indexOf('"aaaa"') !== -1) || false;
}, test.limit.quick);
test.run('a probability that is no number from 0 to 1 gets no seat', 0.2, function () {
  const b = B.createProbabilityBucket(10);
  [-0.1, 1.1, NaN, '0.5', null, undefined].forEach(function (p) { b.seatFor(p, { n: 'x' }); });
  return names(b).length === 0 || false;
}, test.limit.quick);
test.run('a bucket of no capacity (0, negative, not a number) seats nothing', 0.2, function () {
  const got = [0, -3, 'ten', undefined].map(function (c) { const b = B.createProbabilityBucket(c); b.seatFor(1, { n: 'x' }); return b.serialize().items.length; });
  return got.every(function (x) { return x === 0; }) || false;
}, test.limit.quick);
test.run('the bucket holds objects as they are and knows nothing of strings: any object is seated', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  const o = { deep: { a: [1, 2] } };
  b.seatFor(0.7, o); b.seatFor(0.6, 42); b.seatFor(0.5, 'text');
  const items = b.serialize().items;
  return (items[0] === o && items[1] === 42 && items[2] === 'text') || false;
}, test.limit.quick);

test.run('serialize gives only the object portion, never the probability', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.8, { n: 'a' });
  const s = b.serialize();
  return (short(s.items) === short([{ n: 'a' }]) && JSON.stringify(s).indexOf('0.8') === -1) || false;
}, test.limit.quick);
test.run('serialize runs each object through map', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.8, { n: 'a', big: 'x'.repeat(50) }); b.seatFor(0.4, { n: 'b', big: 'y' });
  const s = b.serialize(function (o) { return o.n; });
  return short(s.items) === short(['a', 'b']) || false;
}, test.limit.quick);
test.run('bytes is the UTF-8 byte length of the items as JSON, never their character count', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.9, 'üüü');
  const s = b.serialize();
  return s.bytes === Buffer.byteLength(JSON.stringify(s.items), 'utf8') && s.bytes === 10 || false;
}, test.limit.quick);
test.run('with maxBytes, the items as JSON never exceed it, and stop at the first that will not fit, never skipping it for a smaller one', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.9, 'aaaa'); b.seatFor(0.8, 'bbbbbbbbbbbbbbbbbbbb'); b.seatFor(0.7, 'c');
  const s = b.serialize(null, 20);
  return (short(s.items) === short(['aaaa']) && s.bytes <= 20 && s.truncated === true && s.more === true) || false;
}, test.limit.quick);
test.run('the ceiling is in bytes: multibyte text is cut where its bytes overrun, not its characters', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.9, 'ééééé'); b.seatFor(0.8, 'éé');
  const s = b.serialize(null, 16);
  return (short(s.items) === short(['ééééé']) && s.truncated === true) || false;
}, test.limit.quick);
test.run('maxBytes left out or 0 is unbounded', 0.2, function () {
  const b = B.createProbabilityBucket(Infinity);
  for (let i = 0; i < 200; i += 1) b.seatFor(i / 200, 'item ' + i + ' ' + 'x'.repeat(100));
  const s = [b.serialize(), b.serialize(null, 0)];
  return (s[0].items.length === 200 && s[1].items.length === 200 && s[0].truncated === false && s[0].more === false) || false;
}, test.limit.quick);
test.run('more says something was turned away even when nothing was cut; truncated stays false', 0.2, function () {
  const b = B.createProbabilityBucket(5);
  b.seatFor(0.5, 'a'); b.seatFor(0.2, 'b');
  const s = b.serialize();
  return (s.more === true && s.truncated === false && s.items.length === 1) || false;
}, test.limit.quick);
test.run('one pushed out by a higher one counts as turned away', 0.2, function () {
  const b = B.createProbabilityBucket(5);
  b.seatFor(0.2, 'a'); b.seatFor(0.5, 'b');
  const s = b.serialize();
  return (s.more === true && short(s.items) === short(['b'])) || false;
}, test.limit.quick);

test.run('unseat takes a held object out and gives its bytes back: the next one fits without pushing any out', 0.5, function () {
  const b = B.createProbabilityBucket(40);
  const old = { n: 'old' };
  b.seatFor(0.9, old); b.seatFor(0.1, { n: 'low' }); b.seatFor(0.5, { n: 'mid' });
  const took = b.unseat(old);
  const out = b.seatFor(0.9, { n: 'new' });
  return (took === true && Array.isArray(out) && out.length === 0 && short(names(b)) === short(['new', 'mid', 'low'])) || false;
}, test.limit.quick);
test.run('unseat of an object it does not hold, or has pushed out, answers false and changes nothing', 0.3, function () {
  const b = B.createProbabilityBucket(12);
  const gone = { n: 'a' };
  b.seatFor(0.1, gone); b.seatFor(0.5, { n: 'b' });
  return (b.unseat(gone) === false && b.unseat({ n: 'b' }) === false && short(names(b)) === short(['b'])) || false;
}, test.limit.quick);
test.run('after thousands of objects seated and taken out it holds the rest in their order', 0.4, function () {
  const b = B.createProbabilityBucket(1000000);
  const all = [];
  for (let i = 0; i < 3000; i += 1) { all.push({ n: i }); b.seatFor(i % 2 ? 0.5 : 0.8, all[i]); }
  all.forEach(function (o, i) { if (i % 100 !== 7 && i % 100 !== 8) b.unseat(o); });
  const want = all.filter(function (o, i) { return i % 100 === 8; }).concat(all.filter(function (o, i) { return i % 100 === 7; })).map(function (o) { return o.n; });
  return short(names(b).join()) === short(want.join()) && names(b).length === 60 && b.serialize().more === false;
}, test.limit.quick);

test.run('sort re-scores every held object through compare, highest first', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.9, { n: 'a', v: 0.1 }); b.seatFor(0.5, { n: 'b', v: 0.8 }); b.seatFor(0.1, { n: 'c', v: 0.4 });
  b.sort(function (o) { return o.v; });
  return short(names(b)) === short(['b', 'c', 'a']) || false;
}, test.limit.quick);
test.run('sort keeps the place of equal ones', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.9, { n: 'a' }); b.seatFor(0.5, { n: 'b' }); b.seatFor(0.1, { n: 'c' });
  b.sort(function () { return 0.3; });
  return short(names(b)) === short(['a', 'b', 'c']) || false;
}, test.limit.quick);
test.run('one scored outside 0 to 1 stays held, out of serialize, until a later sort scores it again', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.9, { n: 'a', v: 0.5 }); b.seatFor(0.5, { n: 'b', v: 'no' });
  b.sort(function (o) { return o.v; });
  const out = names(b);
  b.sort(function () { return 0.5; });
  const back = names(b);
  return (short(out) === short(['a']) && short(back) === short(['a', 'b'])) || false;
}, test.limit.quick);
test.run('sort with no function changes nothing', 0.2, function () {
  const b = B.createProbabilityBucket(1000);
  b.seatFor(0.9, { n: 'a' }); b.seatFor(0.5, { n: 'b' });
  b.sort('not a function');
  return short(names(b)) === short(['a', 'b']) || false;
}, test.limit.quick);
test.run('the module answers createProbabilityBucket alone', 0.2, function () {
  return short(Object.keys(B)) === short(['createProbabilityBucket']) || false;
}, test.limit.quick);
test.run('in a page, run as the loader runs it, it puts out createProbabilityBucket, and adds no name of its own to the page', 0.2, function () {
  const ctx = vm.createContext({ spirit: {} });
  ctx.window = ctx;
  const before = Object.keys(ctx).sort();
  const out = S.requireScript('spirit/testicle/headLessChrome/script.js').runAsPage('spirit/listLimiter/script.js', ctx);
  if (!out || typeof out.createProbabilityBucket !== 'function') return false;
  const b = out.createProbabilityBucket(1000);
  b.seatFor(0.2, 'a'); b.seatFor(0.5, 'b');
  const works = short(b.serialize().items) === short(['b', 'a']);
  return (works && short(Object.keys(ctx).sort()) === short(before)) || false;
}, test.limit.quick);
