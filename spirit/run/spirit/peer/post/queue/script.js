'use strict';
(function () {


var IN_FLIGHT_PER_RELAY = 1;

var BACKOFF_START_MS = 2000;
var BACKOFF_MAX_MS = 300000;

var QUEUE_BYTES_MAX = 4 * 1024 * 1024;

var BACKGROUND_SHARE = 0.25;

var LIFE_MAX_MS = 10 * 60 * 1000;
var LIFE_DEFAULT_MS = 256 * 1000;

var DELIBERATE = 'deliberate';
var BACKGROUND = 'background';
var CLASS_RANK = { deliberate: 0, background: 1 };

function monotonicNow() {
  return typeof performance !== 'undefined' && performance && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function createQueue(opts) {
  opts = opts || {};
  var nowFn = opts.now || monotonicNow;
  var perRelay = opts.inFlightPerRelay || IN_FLIGHT_PER_RELAY;
  var backoffStart = opts.backoffStartMs || BACKOFF_START_MS;
  var bytesMax = opts.maxBytes || QUEUE_BYTES_MAX;
  var backoffMax = opts.backoffMaxMs || BACKOFF_MAX_MS;
  var lifeMax = opts.lifeMaxMs || LIFE_MAX_MS;
  var lifeDefault = opts.lifeDefaultMs || LIFE_DEFAULT_MS;

  var items = [];
  var nextSeq = 1;
  var bytesHeld = 0;

  var inFlight = Object.create(null);

  var backedOffUntil = Object.create(null);
  var lastWait = Object.create(null);
  var busyStep = Object.create(null);
  var BUSY_STEP_MS = 250;
  var BUSY_STEP_MAX_MS = 2000;

  function pairKey(relayUrl, toKey) {
    return String(relayUrl) + '\u0000' + String(toKey);
  }

  function accepts(kind, bytes) {
    var room = (CLASS_RANK[kind] === CLASS_RANK[BACKGROUND])
      ? bytesMax * BACKGROUND_SHARE
      : bytesMax;
    return (bytesHeld + (bytes || 0)) <= room;
  }

  function add(item) {
    var seq = nextSeq;
    nextSeq += 1;
    var at = nowFn();
    items.push({
      seq: seq,
      relayUrl: String(item.relayUrl || ''),
      toKey: String(item.toKey || ''),
      kind: CLASS_RANK[item.kind] === undefined ? DELIBERATE : item.kind,
      at: at,
      until: at + Math.min(item.patienceMs > 0 ? item.patienceMs : lifeDefault, lifeMax),
      attempts: 0,
      sending: false,
      parked: false,
      bytes: item.bytes || 0,
      payload: item.payload,
    });
    bytesHeld += item.bytes || 0;
    return seq;
  }

  function restoreItem(item) {
    var seq = nextSeq;
    nextSeq += 1;
    items.push({
      seq: seq,
      relayUrl: String(item.relayUrl || ''),
      toKey: String(item.toKey || ''),
      kind: CLASS_RANK[item.kind] === undefined ? DELIBERATE : item.kind,
      at: Number(item.at),
      until: Number(item.until),
      attempts: Number(item.attempts) || 0,
      sending: false,
      parked: (Number(item.attempts) || 0) > 0,
      bytes: item.bytes || 0,
      payload: item.payload,
    });
    bytesHeld += item.bytes || 0;
    return seq;
  }

  function restorePair(relayUrl, toKey, until, wait) {
    var k = pairKey(relayUrl, toKey);
    if (until) backedOffUntil[k] = Number(until);
    if (wait) lastWait[k] = Number(wait);
  }

  function pairState(relayUrl, toKey) {
    var k = pairKey(relayUrl, toKey);
    return { until: backedOffUntil[k] || 0, lastWait: lastWait[k] || 0 };
  }

  function find(seq) {
    for (var i = 0; i < items.length; i += 1) if (items[i].seq === seq) return items[i];
    return null;
  }

  function drop(seq) {
    for (var i = 0; i < items.length; i += 1) {
      if (items[i].seq === seq) {
        bytesHeld -= items[i].bytes || 0;
        if (bytesHeld < 0) bytesHeld = 0;
        items.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  function order(a, b) {
    var ra = CLASS_RANK[a.kind] === undefined ? 0 : CLASS_RANK[a.kind];
    var rb = CLASS_RANK[b.kind] === undefined ? 0 : CLASS_RANK[b.kind];
    if (ra !== rb) return ra - rb;
    return a.seq - b.seq;
  }

  function eligible() {
    var now = nowFn();
    var ready = items.slice().sort(order);
    for (var i = 0; i < ready.length; i += 1) {
      var it = ready[i];
      if (it.sending || it.parked) continue;
      if ((inFlight[it.relayUrl] || 0) >= perRelay) continue;
      var until = backedOffUntil[pairKey(it.relayUrl, it.toKey)] || 0;
      if (until > now) continue;
      return it;
    }
    return null;
  }

  function started(seq) {
    var it = find(seq);
    if (!it || it.sending) return false;
    it.sending = true;
    it.attempts += 1;
    inFlight[it.relayUrl] = (inFlight[it.relayUrl] || 0) + 1;
    return true;
  }

  function stopped(seq) {
    var it = find(seq);
    if (!it || !it.sending) return false;
    it.sending = false;
    var n = (inFlight[it.relayUrl] || 1) - 1;
    if (n > 0) inFlight[it.relayUrl] = n; else delete inFlight[it.relayUrl];
    return true;
  }

  function done(seq) {
    stopped(seq);
    return drop(seq);
  }

  function park(seq) {
    var it = find(seq);
    if (!it) return false;
    stopped(seq);
    it.parked = true;
    return true;
  }

  function busy(seq, retryAfterMs) {
    var it = find(seq);
    if (!it) return false;
    stopped(seq);
    var k = pairKey(it.relayUrl, it.toKey);
    var step = busyStep[k] ? Math.min(busyStep[k] * 2, BUSY_STEP_MAX_MS) : BUSY_STEP_MS;
    busyStep[k] = step;
    var wait = retryAfterMs > 0 ? Math.min(step, retryAfterMs) : backoffStart;
    backedOffUntil[k] = nowFn() + wait;
    return true;
  }

  function silent(seq) {
    var it = find(seq);
    if (!it) return false;
    stopped(seq);
    var k = pairKey(it.relayUrl, it.toKey);
    var prev = lastWait[k] || 0;
    var wait = prev ? Math.min(prev * 2, backoffMax) : backoffStart;
    lastWait[k] = wait;
    backedOffUntil[k] = nowFn() + wait;
    return true;
  }

  function reached(relayUrl, toKey) {
    var k = pairKey(relayUrl, toKey);
    delete backedOffUntil[k];
    delete lastWait[k];
    delete busyStep[k];
  }

  function expired() {
    var now = nowFn();
    return items.filter(function (it) { return it.until <= now; });
  }

  function mayRetry(seq) {
    var it = find(seq);
    return !!it && it.until > nowFn();
  }

  function nextWakeMs() {
    var now = nowFn();
    var soonest = null;
    function consider(when) {
      if (when <= now) return;
      if (soonest === null || when < soonest) soonest = when;
    }
    items.forEach(function (it) {
      consider(it.until);
      if (it.sending) return;
      consider(backedOffUntil[pairKey(it.relayUrl, it.toKey)] || 0);
    });
    if (soonest === null) return null;
    return Math.max(1, soonest - now);
  }

  function size() { return items.length; }
  function countFor(relayUrl) { return items.filter(function (it) { return it.relayUrl === String(relayUrl || ''); }).length; }
  function bytes() { return bytesHeld; }
  function inFlightFor(relayUrl) { return inFlight[relayUrl] || 0; }
  function backoffFor(relayUrl, toKey) {
    return Math.max(0, (backedOffUntil[pairKey(relayUrl, toKey)] || 0) - nowFn());
  }

  return {
    add: add,
    restoreItem: restoreItem,
    restorePair: restorePair,
    pairState: pairState,
    now: function () { return nowFn(); },
    eligible: eligible,
    started: started,
    stopped: stopped,
    done: done,
    park: park,
    busy: busy,
    silent: silent,
    reached: reached,
    expired: expired,
    mayRetry: mayRetry,
    nextWakeMs: nextWakeMs,
    accepts: accepts,
    size: size,
    countFor: countFor,
    bytes: bytes,
    inFlightFor: inFlightFor,
    backoffFor: backoffFor,
    find: find,
    perRelay: perRelay,
  };
}

if (typeof module !== 'undefined' && module) module.exports = {
  createQueue: createQueue,
  IN_FLIGHT_PER_RELAY: IN_FLIGHT_PER_RELAY,
  BACKOFF_START_MS: BACKOFF_START_MS,
  BACKOFF_MAX_MS: BACKOFF_MAX_MS,
  LIFE_MAX_MS: LIFE_MAX_MS,
  LIFE_DEFAULT_MS: LIFE_DEFAULT_MS,
  DELIBERATE: DELIBERATE,
  BACKGROUND: BACKGROUND,
  QUEUE_BYTES_MAX: QUEUE_BYTES_MAX,
  BACKGROUND_SHARE: BACKGROUND_SHARE,
};
}());
