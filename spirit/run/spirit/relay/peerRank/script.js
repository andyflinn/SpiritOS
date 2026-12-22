'use strict';
(function () {


var probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
var createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;

var SLOTS = 32;

function labelOf(row) { return String((row && row.publicLabel) || ''); }

function ranker(q, slots) {
  var words = String(q == null ? '' : q).trim();
  var anyone = !words || words === '*';
  var room = typeof slots === 'number' && slots > 0 ? slots : SLOTS;
  var bucket = createProbabilityBucket(Infinity);
  var i = 0;
  return {
    add: function (rows) {
      (rows || []).forEach(function (row) {
        var at = i++;
        if (!row) return;
        var tie = 1e-9 / (1 + at);
        if (anyone) { bucket.seatFor(0.5 + tie, row); return; }
        var p = Number(probabilityStringObjectMatch(words, row)) || 0;
        bucket.seatFor(Math.min(1, p * (1 - 1e-9) + tie), row);
      });
    },
    result: function () {
      var out = bucket.serialize();
      return { rows: out.items.slice(0, room), more: !!out.more || out.items.length > room };
    },
  };
}

function rank(rows, q, slots) {
  var r = ranker(q, slots);
  r.add(rows);
  return r.result();
}

if (typeof module !== 'undefined' && module) module.exports = { rank: rank, ranker: ranker, SLOTS: SLOTS };
}());
