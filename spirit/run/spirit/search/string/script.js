'use strict';
if (typeof require === 'function') require('../../script.js');

(function () {


function fold(text) {
  var s = String(text == null ? '' : text).toLowerCase();
  return typeof s.normalize === 'function' ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s;
}

var SEPARATORS = /[\s\-_.,/]/;

function tokens(text) {
  return String(text || '').split(/[\s\-_.,/]+/).filter(function (t) { return t.length > 0; });
}

function tokenScore(queryToken, resultToken) {
  if (resultToken === queryToken) return queryToken.length;
  var shorter = queryToken.length <= resultToken.length ? queryToken : resultToken;
  var longer = shorter === queryToken ? resultToken : queryToken;
  var run = longestRun(shorter, longer);
  if (!run) return 0;
  return run * (run / longer.length);
}

function longestRun(a, b) {
  var prev = new Array(b.length + 1).fill(0);
  var cur = new Array(b.length + 1).fill(0);
  var best = 0;
  for (var i = 1; i <= a.length; i++) {
    for (var j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : 0;
      if (cur[j] > best) best = cur[j];
    }
    var swap = prev; prev = cur; cur = swap;
    cur.fill(0);
  }
  return best;
}

function matchTokens(queryTokens, labelTokens) {
  var taken = new Array(labelTokens.length).fill(false);
  var chars = 0;
  var order = [];
  var left = [];
  for (var i = 0; i < queryTokens.length; i++) {
    var at = -1;
    for (var j = 0; j < labelTokens.length; j++) {
      if (!taken[j] && labelTokens[j] === queryTokens[i]) { at = j; break; }
    }
    if (at === -1) { left.push(queryTokens[i]); continue; }
    taken[at] = true;
    chars += queryTokens[i].length;
    order.push(at);
  }
  for (var k = 0; k < left.length; k++) {
    var bestAt = -1;
    var bestScore = 0;
    for (var m = 0; m < labelTokens.length; m++) {
      if (taken[m]) continue;
      var sc = tokenScore(left[k], labelTokens[m]);
      if (sc > bestScore) { bestScore = sc; bestAt = m; }
    }
    if (bestAt === -1) continue;
    taken[bestAt] = true;
    chars += bestScore;
    order.push(bestAt);
  }
  return { chars: chars, order: order };
}

function sequenceRun(order) {
  if (order.length < 2) return order.length;
  var best = 1;
  var run = 1;
  for (var i = 1; i < order.length; i++) {
    run = order[i] > order[i - 1] ? run + 1 : 1;
    if (run > best) best = run;
  }
  return best;
}

function anyTokenFound(queryTokens, label) {
  for (var i = 0; i < queryTokens.length; i++) {
    if (queryTokens[i] && label.indexOf(queryTokens[i]) !== -1) return true;
  }
  return false;
}

function rank(label, query) {
  if (label === query) return 0;
  if (label.indexOf(query) === 0) return 1;
  if (label.indexOf(query) !== -1) return 2;
  if (!SEPARATORS.test(query)) return -1;
  return anyTokenFound(tokens(query), label) ? 3 : -1;
}

function proximity(order) {
  if (order.length < 2) return 1;
  var lo = Math.min.apply(null, order);
  var hi = Math.max.apply(null, order);
  return order.length / (hi - lo + 1);
}

var SIGNALS = [
  { name: 'match', weight: 1.0, quality: function (s) {
    if (s.rank === 0) return 1.0;
    if (s.rank === 1) return 0.7;
    if (s.rank === 2) return 0.35;
    return 0.15;
  } },
  { name: 'coverage', weight: 0.2, quality: function (s) {
    var q = s.literal;
    var l = s.text.length;
    if (!q || !l) return 0;
    return q < l ? q / l : l / q;
  } },
  { name: 'tokens', weight: 0.3, quality: function (s) {
    if (!s.queryTokens.length || !s.typed) return 0;
    return matchTokens(s.queryTokens, s.textTokens).chars / s.typed;
  } },
  { name: 'sequence', weight: 0.15, quality: function (s) {
    if (s.queryTokens.length < 2) return 1;
    var mt = matchTokens(s.queryTokens, s.textTokens);
    if (!mt.order.length) return 0;
    return sequenceRun(mt.order) / mt.order.length;
  } },
  { name: 'proximity', weight: 0.35, quality: function (s) {
    if (s.queryTokens.length < 2) return 1;
    var mt = matchTokens(s.queryTokens, s.textTokens);
    if (!mt.order.length) return 0;
    return proximity(mt.order);
  } },
];

var CASE_MISS = 0.000001;
function caseDiffers(a, b) { return a !== b && a.toLowerCase() === b.toLowerCase(); }
function casesMissed(x, y) {
  var n = 0;
  for (var i = 0; i < x.length && i < y.length; i++) if (caseDiffers(x[i], y[i])) n += 1;
  return n;
}
function caseMisses(longer, shorter) {
  var ll = longer.toLowerCase();
  var sl = shorter.toLowerCase();
  if (ll.length !== longer.length || sl.length !== shorter.length) return 0;
  var best = -1;
  for (var at = ll.indexOf(sl); at !== -1; at = ll.indexOf(sl, at + 1)) {
    var n = casesMissed(shorter, longer.substr(at, shorter.length));
    if (best === -1 || n < best) best = n;
    if (best === 0) break;
  }
  if (best !== -1) return best;
  var words = tokens(longer);
  var taken = new Array(words.length).fill(false);
  var misses = 0;
  tokens(shorter).forEach(function (q) {
    var pick = -1;
    var pickMiss = 0;
    for (var j = 0; j < words.length; j++) {
      if (taken[j] || words[j].toLowerCase() !== q.toLowerCase()) continue;
      var m = casesMissed(q, words[j]);
      if (pick === -1 || m < pickMiss) { pick = j; pickMiss = m; }
    }
    if (pick !== -1) { taken[pick] = true; misses += pickMiss; }
  });
  return misses;
}

var FACTOR = 0.5;
function lettersOf(text) { return String(text).replace(/[\s\-_.,/]/g, ''); }
function editDistance(a, b) {
  var prev = new Array(b.length + 1);
  var cur = new Array(b.length + 1);
  var i;
  var j;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    cur[0] = i;
    for (j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    var swap = prev; prev = cur; cur = swap;
  }
  return prev[b.length];
}
function sharedLetters(a, b) {
  var pool = {};
  var n = 0;
  var i;
  for (i = 0; i < a.length; i++) pool[a[i]] = (pool[a[i]] || 0) + 1;
  for (i = 0; i < b.length; i++) {
    if (pool[b[i]] > 0) { pool[b[i]] -= 1; n += 1; }
  }
  return n;
}
function notFoundWhole(text, q) {
  var a = lettersOf(q);
  var b = lettersOf(text);
  var longest = Math.max(a.length, b.length);
  if (!longest || !a.length || !b.length) return 0;
  var similar = 1 - editDistance(a, b) / longest;
  var shared = sharedLetters(a, b) / longest;
  return FACTOR * (similar + shared) / 2;
}

function graded(longer, shorter) {
  var q = fold(shorter);
  var text = fold(longer);
  var qTokens = tokens(q);
  var s = {
    text: text, textTokens: tokens(text), rank: rank(text, q),
    queryTokens: qTokens, literal: q.length,
    typed: qTokens.reduce(function (n, t) { return n + t.length; }, 0),
  };
  if (s.rank < 0) return notFoundWhole(text, q);
  var total = 0;
  var sum = 0;
  SIGNALS.forEach(function (sig) {
    var v = sig.quality(s);
    if (!(v >= 0)) v = 0;
    if (v > 1) v = 1;
    total += sig.weight;
    sum += sig.weight * v;
  });
  return total > 0 ? sum / total : 0;
}

function probabilityStringMatch(A, B) {
  if (typeof A !== 'string' || typeof B !== 'string') return 0.0;
  if (A === B) return 1.0;
  if (A === '' || B === '') return 0.0;
  var shorter = A.length <= B.length ? A : B;
  var longer = shorter === A ? B : A;
  var p = graded(longer, shorter);
  if (!(p > 0)) return p;
  return Math.max(0, p - CASE_MISS * caseMisses(longer, shorter));
}

if (typeof module !== 'undefined' && module && module.exports) module.exports = { probabilityStringMatch: probabilityStringMatch };
}());
