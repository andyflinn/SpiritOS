'use strict';
if (typeof require === 'function') require('../script.js');

(function () {


function utf8Bytes(text) {
  var s = String(text);
  var n = 0;
  for (var i = 0; i < s.length; i += 1) {
    var c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length && (s.charCodeAt(i + 1) & 0xFC00) === 0xDC00) { n += 4; i += 1; }
    else n += 3;
  }
  return n;
}

function scored(probability) { return typeof probability === 'number' && probability >= 0 && probability <= 1; }

function createProbabilityBucket(capacity) {
  var cap = typeof capacity === 'number' && capacity > 0 ? (capacity === Infinity ? Infinity : Math.floor(capacity)) : 0;
  var levels = [];
  var queues = Object.create(null);
  var count = 0;
  var turnedAway = 0;
  var held = 0;
  function size() { return count ? 2 + held + (count - 1) : 2; }
  function queueOf(p) {
    var k = String(p);
    var q = queues[k];
    if (q) return q;
    q = queues[k] = { p: p, items: [], head: 0 };
    var lo = 0, hi = levels.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (levels[mid] > p) lo = mid + 1; else hi = mid; }
    levels.splice(lo, 0, p);
    return q;
  }
  function dropLevel(q) { delete queues[String(q.p)]; levels.splice(levels.indexOf(q.p), 1); }
  function table() {
    var out = [];
    levels.forEach(function (p) { var q = queues[String(p)]; for (var i = q.head; i < q.items.length; i += 1) out.push({ probability: p, object: q.items[i].object, bytes: q.items[i].bytes }); });
    return out;
  }
  function refill(entries) {
    levels = []; queues = Object.create(null); count = 0; held = 0;
    entries.forEach(function (e) { var q = queueOf(e.probability); q.items.push({ object: e.object, bytes: e.bytes }); count += 1; held += e.bytes; });
  }

  return {
    seatFor: function (probability, object) {
      if (typeof probability !== 'number' || !(probability >= 0 && probability <= 1)) { turnedAway += 1; return false; }
      if (cap === 0) { turnedAway += 1; return false; }
      var text = cap === Infinity ? '' : JSON.stringify(object);
      var entry = { object: object, bytes: cap === Infinity ? 0 : utf8Bytes(text === undefined ? 'null' : text) };
      queueOf(probability).items.push(entry);
      count += 1;
      held += entry.bytes;
      var out = [];
      var seated = true;
      while (cap !== Infinity && count && size() > cap) {
        var q = queues[String(levels[levels.length - 1])];
        var gone = q.items[q.head];
        q.items[q.head] = null;
        q.head += 1;
        if (q.head > 64 && q.head * 2 > q.items.length) { q.items = q.items.slice(q.head); q.head = 0; }
        if (q.head >= q.items.length) dropLevel(q);
        count -= 1;
        held -= gone.bytes;
        turnedAway += 1;
        if (gone === entry) seated = false; else out.push(gone.object);
      }
      return seated ? out : false;
    },

    serialize: function (map, maxBytes = 0) {
      var toWire = typeof map === 'function' ? map : function (x) { return x; };
      var ceiling = typeof maxBytes === 'number' && maxBytes > 0 ? maxBytes : 0;
      var out = [];
      var cut = false;
      var all = table();
      for (var i = 0; i < all.length; i += 1) {
        if (!scored(all[i].probability)) continue;
        var row = toWire(all[i].object);
        if (ceiling && utf8Bytes(JSON.stringify(out.concat([row]))) > ceiling) { cut = true; break; }
        out.push(row);
      }
      return { items: out, bytes: utf8Bytes(JSON.stringify(out)), more: turnedAway > 0 || cut, truncated: cut };
    },

    sort: function (compare) {
      if (typeof compare !== 'function') return;
      refill(table().map(function (x, at) { var p = compare(x.object); return { probability: scored(p) ? p : -1, object: x.object, bytes: x.bytes, at: at }; })
        .sort(function (a, b) { return b.probability - a.probability || a.at - b.at; }));
    },
  };
}

if (typeof module !== 'undefined' && module && module.exports) module.exports = { createProbabilityBucket: createProbabilityBucket };
}());
