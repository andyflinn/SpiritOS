'use strict';
(function () {
require('../../script.js');



var packet = spirit.requireScript('spirit/peer/packet/script.js');

function envelopeOf(text) {
  if (!packet.isEnvelope(text)) return null;
  var decoded = packet.decode(text);
  return { app: decoded.app || '', re: decoded.re || '', id: decoded.id || null, body: decoded.body };
}

function relayWordOf(text) {
  if (typeof text !== 'string' || text.charAt(0) !== '{') return null;
  var parsed = null;
  try { parsed = JSON.parse(text); } catch (e) { return null; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  return parsed;
}

function createFanOut() {
  var subscribers = [];

  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    subscribers.push(fn);
    return function unsubscribe() {
      subscribers = subscribers.filter(function (other) { return other !== fn; });
    };
  }

  function note(row) {
    var delivered = 0;
    subscribers.slice().forEach(function (fn) {
      try { fn(row); delivered += 1; }
      catch (e) {  }
    });
    return delivered;
  }

  return { note: note, subscribe: subscribe, count: function () { return subscribers.length; } };
}

function createArrivals(opts) {
  var o = opts || {};
  var traffic = o.traffic || null;

  var subscribers = [];

  var witnesses = [];
  function witness(fn) {
    if (typeof fn !== 'function') return function () {};
    witnesses.push(fn);
    return function unwitness() {
      witnesses = witnesses.filter(function (other) { return other !== fn; });
    };
  }

  function waiting() {
    if (traffic && typeof traffic.untaken === 'function') {
      try { return traffic.untaken(); } catch (e) { return []; }
    }
    if (!traffic || typeof traffic.read !== 'function') return [];
    try {
      return traffic.read().filter(function (row) {
        return row && row.dir === 'in' && row.outcome === 'delivered' && !row.takenAt;
      }).sort(function (a, b) { return (Number(a.at) || 0) - (Number(b.at) || 0); });
    } catch (e) {
      return [];
    }
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return function () {};
    subscribers.push(fn);

    var backlog = waiting();
    if (backlog.length) {
      try {
        traffic.taken(backlog.map(function (row) { return row.hash; }));
      } catch (e) {  }
      backlog.forEach(function (row) {
        try { fn(asMessage(row)); } catch (e) {  }
      });
    }

    return function unsubscribe() {
      subscribers = subscribers.filter(function (other) { return other !== fn; });
    };
  }

  function note(item) {
    if (!item || typeof item.text !== 'string') return 0;

    var message = ({
      id: item.item,
      hash: item.hash,
      from: item.from,
      fromKey: item.from,
      text: item.text,
      sentAt: item.at,
      relay: item.relay,
    });

    var witnessed = Object.assign({}, message, { envelope: envelopeOf(item.text) });

    witnesses.slice().forEach(function (fn) {
      try { fn(witnessed); } catch (e) {  }
    });

    var delivered = 0;
    subscribers.slice().forEach(function (fn) {
      try { fn(message); delivered += 1; }
      catch (e) {  }
    });

    if (delivered && traffic && typeof traffic.taken === 'function') {
      try { traffic.taken(message.hash); } catch (e) {  }
    }
    return delivered;
  }

  function asMessage(row) {
    return ({
      id: String((row && row.hash) || ''),
      hash: String((row && row.hash) || ''),
      from: String((row && row.peer) || ''),
      fromKey: String((row && row.peer) || ''),
      text: typeof (row && row.payload) === 'string' ? row.payload : '',
      sentAt: Number(row && row.at) || 0,
      relay: String((row && row.relay) || ''),
    });
  }

  function pending() { return waiting().length; }

  function count() { return subscribers.length; }

  return { note: note, subscribe: subscribe, witness: witness, count: count, pending: pending };
}

module.exports = {
  createArrivals: createArrivals,
  createFanOut: createFanOut,
  envelopeOf: envelopeOf,
  relayWordOf: relayWordOf,
};
}());
