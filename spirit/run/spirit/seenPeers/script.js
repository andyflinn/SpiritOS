'use strict';
require('../script.js');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');



var MAX_BYTES = 20 * 1024 * 1024;

var HOST = 1;
var PROVED = 2;
var ARRIVED = 3;
var HEARSAY = 4;


function createSeenPeers(opts) {
  opts = opts || {};
  var nowFn = opts.now || Date.now;
  var maxBytes = opts.maxBytes || MAX_BYTES;
  var store = opts.store || (opts.rootDir ? nodeStore.open(opts.rootDir) : null);
  if (!store) throw new Error('seenPeers needs a store: pass rootDir or store');
  var rows = store.contact;

  function sweep() {
    rows.sweepToBytes(maxBytes);
  }

  function note(publicKey, what) {
    var key = String(publicKey || '').trim();
    var label = String((what && what.label) || '');
    var rank = (what && what.rank) || HEARSAY;
    var present = (what && what.present);
    var hasPresence = present === true || present === false;
    if (!key) return false;

    var now = (what && typeof what.seen === 'number' && what.seen > 0) ? what.seen : nowFn();
    rows.put(key, {
      label: label, labelRank: rank, labelAt: now, relay: !!(what && what.relay === true),
      present: hasPresence ? present : undefined, seen: now,
    });
    sweep();
    return true;
  }

  function get(publicKey) {
    var key = String(publicKey || '').trim();
    var row = rows.get(key);
    if (!row) return null;
    return Object.assign({}, row, { seen: row.lastSeen });
  }

  function size() { sweep(); return rows.size(); }

  function forget(publicKey) { rows.forget(String(publicKey || '').trim()); }

  function set(publicKey, fields) { var r = rows.set(publicKey, fields); sweep(); return r; }
  function listed() { return rows.listed(); }

  function roomToAdd(publicKey) {
    var row = rows.get(String(publicKey || '').trim());
    if (row && (row.keep || row.mine)) return true;
    if (typeof store.roomForNeverShed === 'function' && !store.roomForNeverShed(publicKey)) return false;
    sweep();
    return rows.bytes() <= maxBytes;
  }
  function reset() { rows.clear(); }

  return {
    note: note,
    get: get,
    size: size,
    forget: forget,
    reset: reset,
    set: set,
    listed: listed,
    roomToAdd: roomToAdd,
    maxBytes: maxBytes,
    bytes: function () { return rows.bytes(); },
  };
}

module.exports = {
  createSeenPeers: createSeenPeers,
  HOST: HOST,
  PROVED: PROVED,
  ARRIVED: ARRIVED,
  HEARSAY: HEARSAY,
  MAX_BYTES: MAX_BYTES,
};
