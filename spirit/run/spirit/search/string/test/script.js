'use strict';


const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const M = LOADER.requireScript('spirit/search/string/script.js');
const p = M.probabilityStringMatch;

function short(x) { return String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300); }
function inRange(x) { return typeof x === 'number' && x >= 0 && x <= 1; }

test.run('A or B not a string gives 0.0', 0.2, function () {
  const got = [p(1, '1'), p('1', 1), p(null, 'a'), p('a', undefined), p({}, '[object Object]'), p(['a'], 'a')];
  return got.every(function (x) { return x === 0; }) || false;
}, test.limit.quick);
test.run('A exactly equal to B gives 1.0', 0.2, function () {
  const got = [p('relay', 'relay'), p('Relay Box', 'Relay Box'), p('*?', '*?'), p('', '')];
  return got.every(function (x) { return x === 1; }) || false;
}, test.limit.quick);
test.run('an empty string against a non-empty one gives 0', 0.2, function () {
  const got = [p('', 'x'), p('x', ''), p('', 'relay server')];
  return got.every(function (x) { return x === 0; }) || false;
}, test.limit.quick);
test.run('A and B swapped give the same probability, no matter which one is the search string', 0.2, function () {
  const pairs = [['relay', 'relay server'], ['desk', 'desk server'], ['alpha beta', 'beta alpha gamma'], ['reLay', 'Relay box'], ['café', 'my cafe']];
  const bad = pairs.filter(function (x) { return p(x[0], x[1]) !== p(x[1], x[0]); });
  return bad.length === 0 || false;
}, test.limit.quick);
test.run('every answer is a number from 0 to 1', 0.2, function () {
  const pairs = [['relay', 'relay server'], ['a b', 'b a'], ['x', 'xxxxxxxxxxxxxxxxxxxxxxxxxxx'], ['one two three', 'one'], ['abc', 'abd'], ['Ü', 'u']];
  const bad = pairs.filter(function (x) { return !inRange(p(x[0], x[1])); });
  return bad.length === 0 || false;
}, test.limit.quick);
test.run('strings that share no letter give 0', 0.2, function () {
  const got = [p('cat', 'ouse'), p('abc', 'xyz'), p('ab', 'xy')];
  return got.every(function (x) { return x === 0; }) || false;
}, test.limit.quick);
test.run('strings that share a letter rank above the lowest place: ab and ba, abc and abd, relay and xyz, ouse and couch', 0.2, function () {
  const got = [p('ab', 'ba'), p('abc', 'abd'), p('relay', 'xyz'), p('ouse', 'couch'), p('ouse', 'dog')];
  return got.every(function (x) { return x > 0; }) || false;
}, test.limit.quick);
test.run('for "ouse": house, mouse and blouse rank above couch, sofa and dog, all above the lowest place, couch above dog', 0.2, function () {
  const top = [p('ouse', 'house'), p('ouse', 'mouse'), p('ouse', 'blouse')];
  const low = [p('ouse', 'couch'), p('ouse', 'sofa'), p('ouse', 'dog')];
  return (Math.min.apply(null, top) > Math.max.apply(null, low) && Math.min.apply(null, low) > 0 && p('ouse', 'couch') > p('ouse', 'dog')) || false;
}, test.limit.quick);
test.run('for "fucking": fuking, one letter missing, ranks above fawking, one letter changed, and both rank above the lowest place', 0.2, function () {
  return (p('fucking', 'fuking') > p('fucking', 'fawking') && p('fucking', 'fawking') > 0) || false;
}, test.limit.quick);
test.run('"FuCkIng" against "fucking" is almost as good as an exact match', 0.2, function () {
  return p('FuCkIng', 'fucking') > 0.99 || false;
}, test.limit.quick);

test.run('a text that starts with the search string beats one that has it somewhere later', 0.2, function () {
  const a = p('relay', 'relay server');
  const b = p('relay', 'my relay ser');
  return (a > b && b > 0) || false;
}, test.limit.quick);
test.run('a search string found whole beats one of which only some of the words are found', 0.2, function () {
  const a = p('relay zz', 'my relay zz box');
  const b = p('relay zz', 'the relay box q');
  return (a > b && b > 0) || false;
}, test.limit.quick);
test.run('the closer the lengths, the higher the match, so a word in a short text beats it in a long one', 0.2, function () {
  const a = p('relay', 'relay box');
  const b = p('relay', 'relay box with a very long label after it');
  return (a > b && b > 0) || false;
}, test.limit.quick);
test.run('there are no wildcards, so * and ? are characters like any other', 0.2, function () {
  const got = [p('*', 'abc'), p('*', 'a*c'), p('a?', 'xa?')];
  return (got[0] === 0 && got[1] > 0 && got[2] > 0 && p('a*', 'a*c') > p('a*', 'abc') && p('a?', 'a?c') > p('a?', 'abc')) || false;
}, test.limit.quick);
test.run('accents fold both ways: ü matches u and é matches e', 0.2, function () {
  const got = [p('ü', 'u'), p('u', 'ü'), p('café', 'cafe'), p('cafe', 'café')];
  return got.every(function (x) { return x === 1; }) || false;
}, test.limit.quick);

test.run('words side by side beat the same words far apart', 0.2, function () {
  const a = p('alpha beta', 'alpha beta gamma');
  const b = p('alpha beta', 'alpha x x x x x x x x x x beta');
  return a > b || false;
}, test.limit.quick);
test.run('words in the order typed beat the same words swapped', 0.2, function () {
  const a = p('one two', 'one two x');
  const b = p('one two', 'two one x');
  return a > b || false;
}, test.limit.quick);
test.run('distance weighs more than order: words adjacent and swapped beat words in order with a word between, labels of one length', 0.2, function () {
  const a = p('alpha beta', 'beta alpha zz');
  const b = p('alpha beta', 'alpha zz beta');
  return a > b || false;
}, test.limit.quick);

test.run('case counts, so "Relay" matches "Relay box" better than "relay" does, and "relay" better than "reLay"', 0.2, function () {
  const got = [p('Relay', 'Relay box'), p('relay', 'Relay box'), p('reLay', 'Relay box')];
  return (got[0] > got[1] && got[1] > got[2]) || false;
}, test.limit.quick);
test.run('each character whose case differs costs 0.000001, and nothing more', 0.2, function () {
  const base = p('Relay', 'Relay box');
  const one = base - p('relay', 'Relay box');
  const two = base - p('reLay', 'Relay box');
  return (Math.abs(one - 0.000001) < 1e-12 && Math.abs(two - 0.000002) < 1e-12) || false;
}, test.limit.quick);
test.run('a case miss alone keeps an exact match all but 1.0, never above another match', 0.2, function () {
  const a = p('relay', 'Relay');
  return (a < 1 && Math.abs(1 - a - 0.000001) < 1e-12) || false;
}, test.limit.quick);

test.run('a typed word longer than the label\'s word still counts by the part they share', 0.2, function () {
  const a = p('relays ab', 'relay ab cdef');
  const b = p('relays ab', 'zzzzz ab cdef');
  return a > b || false;
}, test.limit.quick);
test.run('a whole word beats a part of one', 0.2, function () {
  const a = p('relay ab', 'relay ab cdef');
  const b = p('relays ab', 'relay ab cdef');
  return a > b || false;
}, test.limit.quick);
test.run('the module answers probabilityStringMatch alone', 0.2, function () {
  return short(Object.keys(M)) === short(['probabilityStringMatch']) || false;
}, test.limit.quick);
test.run('in a page, run as the loader runs it, it puts out probabilityStringMatch, and adds no name of its own to the page', 0.2, function () {
  const ctx = vm.createContext({ spirit: {} });
  ctx.window = ctx;
  const before = Object.keys(ctx).sort();
  const out = LOADER.requireScript('spirit/testicle/headLessChrome/script.js').runAsPage('spirit/search/string/script.js', ctx);
  if (!out || typeof out.probabilityStringMatch !== 'function') return false;
  const works = out.probabilityStringMatch('andy', 'andy') === 1 && out.probabilityStringMatch(1, '1') === 0;
  return (works && short(Object.keys(ctx).sort()) === short(before)) || false;
}, test.limit.quick);
