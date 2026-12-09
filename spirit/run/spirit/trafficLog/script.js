'use strict';
(function () {
require('../script.js');


const fs = require('fs');
const nodeStore = spirit.requireScript('spirit/nodeStore/script.js');


function table(rootDir, create) {
  if (!rootDir) return null;
  try {
    if (!nodeStore.available()) return null;
    if (!create && !fs.existsSync(nodeStore.dbPath(rootDir))) return null;
    return nodeStore.open(rootDir).traffic;
  } catch (e) { return null; }
}

function readAll(rootDir) {
  var t = table(rootDir, false);
  var rows = [];
  if (t) {
    try { rows = t.all(); } catch (e) { rows = []; }
  }
  return rows.sort(function (a, b) {
    var x = Number(a && a.at || 0), y = Number(b && b.at || 0);
    return x < y ? -1 : x > y ? 1 : 0;
  });
}

function takenSet(rows) {
  var seen = Object.create(null);
  rows.forEach(function (row) {
    if (row && row.mark === 'taken' && row.hash) seen[row.hash] = row.at || true;
  });
  return seen;
}

function historyOf(rootDir) {
  var rows = readAll(rootDir);
  var taken = takenSet(rows);
  return rows.filter(function (row) { return row && !row.mark; }).map(function (row) {
    if (!taken[row.hash]) return row;
    var out = {};
    Object.keys(row).forEach(function (k) { out[k] = row[k]; });
    out.takenAt = taken[row.hash];
    return out;
  });
}

function append(rootDir, row) {
  var t = table(rootDir, true);
  if (t) t.add(row);
}

function createTrafficLog(opts) {
  opts = opts || {};
  var rootDir = opts.rootDir;
  var relayMode = !!opts.relayMode;
  var clock = typeof opts.now === 'function' ? opts.now : function () { return Date.now(); };

  var lastMs = null;

  function highestWritten() {
    var high = 0;
    try {
      var tb = table(rootDir, false);
      var last = tb ? Number(tb.lastAt()) : 0;
      if (last > high) high = last;
    } catch (e) {  }
    return high;
  }

  function byTime(a, b) { return Number(a.at) - Number(b.at); }
  function foldTaken(rows, marks) {
    return rows.map(function (row) {
      if (!marks[row.hash]) return row;
      var out = {};
      Object.keys(row).forEach(function (k) { out[k] = row[k]; });
      out.takenAt = marks[row.hash];
      return out;
    });
  }
  function rowsFor(hash) {
    var tb = table(rootDir, false);
    if (!tb) return [];
    try { return tb.byHash(hash); } catch (e) { return []; }
  }

  function stamp() {
    if (lastMs === null) lastMs = highestWritten();
    var ms = clock();
    if (!(ms > lastMs)) ms = lastMs + 1;
    lastMs = ms;
    return ms;
  }

  function note(entry) {
    if (relayMode || !rootDir || !entry) return null;

    var at = stamp();
    var row = {
      at: at,
      dir: entry.dir === 'in' ? 'in' : 'out',
      kind: entry.kind === 'reply' ? 'reply' : 'request',
      peer: String(entry.peer || ''),
      relay: String(entry.relay || ''),
      hash: String(entry.hash || ''),
      outcome: String(entry.outcome || ''),
    };
    if (entry.status != null) row.status = Number(entry.status) || 0;
    if (entry.code) row.code = String(entry.code);
    if (entry.ms != null) row.ms = Number(entry.ms) || 0;
    if (entry.waitMs != null) row.waitMs = Number(entry.waitMs) || 0;
    if (entry.attempts != null) row.attempts = Number(entry.attempts) || 0;

    if (typeof entry.payload === 'string') {
      row.payload = entry.payload;
      row.bytes = Buffer.byteLength(entry.payload, 'utf8');
    }

    try {
      append(rootDir, row);
    } catch (e) {
      return null;
    }
    return row;
  }

  function arrivals(opts) {
    var o = opts || {};
    var since = typeof o.since === 'number' && isFinite(o.since) ? o.since : 0;
    var limit = Number(o.limit) > 0 ? Math.min(Number(o.limit), 500) : 200;
    var marks = Object.create(null);
    var tb = table(rootDir, false);
    if (!tb) return [];
    var rows = [];
    try { rows = tb.arrivals(since, limit); } catch (e) { rows = []; }
    rows.sort(byTime);
    rows = rows.slice(0, limit);
    rows.forEach(function (row) {
      if (!row.hash || marks[row.hash]) return;
      try {
        tb.byHash(row.hash).forEach(function (m) { if (m.mark === 'taken') marks[row.hash] = m.at || true; });
      } catch (e) {  }
    });
    return foldTaken(rows, marks);
  }

  function untaken() {
    var tb = table(rootDir, false);
    if (!tb) return [];
    var rows = [];
    try { rows = tb.untaken(); } catch (e) { rows = []; }
    return rows.sort(byTime);
  }

  function byHash(hash) {
    var want = String(hash || '');
    if (!want) return null;
    var all = rowsFor(want);
    var marks = takenSet(all);
    var rows = all.filter(function (row) { return row && !row.mark; }).sort(byTime);
    return rows.length ? foldTaken([rows[rows.length - 1]], marks)[0] : null;
  }

  function taken(hashes) {
    var want = Object.create(null);
    (Array.isArray(hashes) ? hashes : [hashes]).forEach(function (h) {
      if (h) want[String(h)] = true;
    });
    if (!Object.keys(want).length) return 0;
    var at = stamp();
    var marked = 0;
    try {
      var rows = [];
      Object.keys(want).forEach(function (h) { rows = rows.concat(rowsFor(h)); });
      var already = takenSet(rows);
      var eligible = Object.create(null);
      rows.forEach(function (row) {
        if (!row || row.mark || row.dir !== 'in' || row.outcome !== 'delivered') return;
        if (!want[row.hash] || already[row.hash]) return;
        eligible[row.hash] = true;
      });
      Object.keys(eligible).forEach(function (hash) {
        append(rootDir, { at: at, mark: 'taken', hash: hash });
        marked += 1;
      });
    } catch (e) {
      return 0;
    }
    return marked;
  }

  function read() {
    return historyOf(rootDir);
  }

  function size() {
    var t = table(rootDir, false);
    if (!t) return 0;
    try { return t.bytes(); } catch (e) { return 0; }
  }

  return {
    note: note,
    read: read,
    size: size,
    arrivals: arrivals,
    untaken: untaken,
    byHash: byHash,
    taken: taken,
  };
}

module.exports = {
  createTrafficLog: createTrafficLog,
};
}());
