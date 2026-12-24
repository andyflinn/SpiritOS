'use strict';

(function () {


var WIDE = /[^\x00-\x7f]/;

function utf8Bytes(text) {
  var s = String(text);
  if (!WIDE.test(s)) return s.length;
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
  var entryOf = new Map();
  function size() { return count ? 2 + held + (count - 1) : 2; }
  function queueOf(p) {
    var k = String(p);
    var q = queues[k];
    if (q) return q;
    q = queues[k] = { p: p, items: [], head: 0, empty: 0 };
    var lo = 0, hi = levels.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (levels[mid] > p) lo = mid + 1; else hi = mid; }
    levels.splice(lo, 0, p);
    return q;
  }
  function dropLevel(q) { delete queues[String(q.p)]; levels.splice(levels.indexOf(q.p), 1); }
  function table() {
    var out = [];
    levels.forEach(function (p) { var q = queues[String(p)]; for (var i = q.head; i < q.items.length; i += 1) if (q.items[i]) out.push({ probability: p, object: q.items[i].object, bytes: q.items[i].bytes }); });
    return out;
  }
  function refill(entries) {
    levels = []; queues = Object.create(null); count = 0; held = 0; entryOf = new Map();
    entries.forEach(function (e) { push(e.probability, { object: e.object, bytes: e.bytes }); });
  }
  function push(p, entry) {
    var q = queueOf(p);
    entry.q = q;
    entry.at = q.items.length;
    q.items.push(entry);
    entryOf.set(entry.object, entry);
    count += 1;
    held += entry.bytes;
  }
  function take(entry) {
    var q = entry.q;
    q.items[entry.at] = null;
    q.empty += 1;
    while (q.head < q.items.length && !q.items[q.head]) q.head += 1;
    if (q.head >= q.items.length) dropLevel(q);
    else if (q.empty > 64 && q.empty * 2 > q.items.length) {
      q.items = q.items.filter(Boolean);
      q.items.forEach(function (e, i) { e.at = i; });
      q.head = 0;
      q.empty = 0;
    }
    if (entryOf.get(entry.object) === entry) entryOf.delete(entry.object);
    count -= 1;
    held -= entry.bytes;
  }

  return {
    seatFor: function (probability, object) {
      if (typeof probability !== 'number' || !(probability >= 0 && probability <= 1)) { turnedAway += 1; return false; }
      if (cap === 0) { turnedAway += 1; return false; }
      var text = cap === Infinity ? '' : JSON.stringify(object);
      var entry = { object: object, bytes: cap === Infinity ? 0 : utf8Bytes(text === undefined ? 'null' : text) };
      push(probability, entry);
      var out = [];
      var seated = true;
      while (cap !== Infinity && count && size() > cap) {
        var q = queues[String(levels[levels.length - 1])];
        var gone = q.items[q.head];
        take(gone);
        turnedAway += 1;
        if (gone === entry) seated = false; else out.push(gone.object);
      }
      return seated ? out : false;
    },

    unseat: function (object) {
      var entry = entryOf.get(object);
      if (!entry) return false;
      take(entry);
      return true;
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
