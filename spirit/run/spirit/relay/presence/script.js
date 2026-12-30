'use strict';
(function () {


var DEFAULT_PER_MIN = 6;

var sayGoingAway = spirit.requireScript('spirit/streamSink/script.js').sayGoingAway;

function createRegistry(opts) {
  opts = opts || {};
  var nowFn = opts.now || Date.now;
  var perMin = opts.perMin || DEFAULT_PER_MIN;

  var sinks = Object.create(null);
  var hits = Object.create(null);
  var openedAt = Object.create(null);

  var allowed = typeof opts.allowed === 'number' ? opts.allowed : Infinity;
  var others = typeof opts.others === 'function' ? opts.others : function () { return 0; };
  function full() { return Object.keys(sinks).length + (others() || 0) >= allowed; }

  function rateOk(id) {
    var t = nowFn();
    var seen = (hits[id] || []).filter(function (h) { return t - h < 60000; });
    if (seen.length >= perMin) {
      hits[id] = seen;
      return false;
    }
    seen.push(t);
    hits[id] = seen;
    return true;
  }

  function close(sink) {
    if (!sink || typeof sink.close !== 'function') return;
    try { sink.close(); } catch (e) {  }
  }

  function line(event, data) { return 'event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n'; }
  function writeLine(sink, said) {
    if (!sink || typeof sink.write !== 'function') return false;
    try {
      sink.write(said);
      return true;
    } catch (e) {
      return false;
    }
  }
  function write(sink, event, data) { return writeLine(sink, line(event, data)); }

  function connect(id, sink, always) {
    if (!id || !sink) return { ok: false, status: 403 };
    if (!rateOk(id)) return { ok: false, status: 429 };
    var old = sinks[id];
    if (!old && !always && full()) {
      return { ok: false, status: 503, full: true };
    }
    if (old && old !== sink) close(old);
    sinks[id] = sink;
    openedAt[id] = nowFn();
    return { ok: true, status: 200, replaced: !!(old && old !== sink) };
  }

  function evictIdlest(n, spare, lastActive) {
    var keep = typeof spare === 'function' ? spare : function () { return false; };
    var active = typeof lastActive === 'function' ? lastActive : function () { return 0; };
    function since(id) { return Math.max(active(id) || 0, openedAt[id] || 0); }
    var closed = [];
    Object.keys(sinks)
      .filter(function (id) { return !keep(id); })
      .sort(function (a, b) { return since(a) - since(b); })
      .slice(0, Math.max(0, n | 0))
      .forEach(function (id) {
        close(sinks[id]);
        delete sinks[id];
        delete openedAt[id];
        closed.push(id);
      });
    return closed;
  }

  function setAllowed(n) {
    allowed = typeof n === 'number' && n >= 0 ? n : Infinity;
    return allowed;
  }

  function disconnect(id, sink) {
    if (!id) return false;
    if (sink && sinks[id] !== sink) return false;
    if (!sinks[id]) return false;
    delete sinks[id];
    delete openedAt[id];
    return true;
  }

  function isPresent(id) {
    return !!id && !!sinks[id];
  }

  function present() {
    return Object.keys(sinks);
  }

  function send(id, event, data) {
    return write(sinks[id], event, data);
  }

  function broadcast(event, data, keep) {
    var sent = 0;
    var said = line(event, data);
    Object.keys(sinks).forEach(function (id) {
      if (typeof keep === 'function' && !keep(id)) return;
      if (writeLine(sinks[id], said)) sent += 1;
      else { delete sinks[id]; delete openedAt[id]; }
    });
    return sent;
  }

  function goingAway(backInMs) {
    var told = sayGoingAway(Object.keys(sinks).map(function (id) { return sinks[id]; }), backInMs);
    sinks = Object.create(null);
    openedAt = Object.create(null);
    return told;
  }

  function reset() {
    Object.keys(sinks).forEach(function (id) { close(sinks[id]); });
    sinks = Object.create(null);
    openedAt = Object.create(null);
    hits = Object.create(null);
  }

  return {
    connect: connect,
    disconnect: disconnect,
    evictIdlest: evictIdlest,
    setAllowed: setAllowed,
    allowed: function () { return allowed; },
    full: full,
    isPresent: isPresent,
    present: present,
    send: send,
    broadcast: broadcast,
    goingAway: goingAway,
    reset: reset,
    perMin: perMin,
  };
}

if (typeof module !== 'undefined' && module) module.exports = {
  createRegistry: createRegistry,
  DEFAULT_PER_MIN: DEFAULT_PER_MIN,
};
}());
