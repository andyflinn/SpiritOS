'use strict';

function open(db) {
  db.exec('CREATE TABLE IF NOT EXISTS exposed (script TEXT NOT NULL, hash TEXT NOT NULL, entry TEXT NOT NULL, PRIMARY KEY (script, entry))');
  function set(script, hash, list) {
    db.exec('BEGIN');
    try {
      db.prepare('DELETE FROM exposed WHERE script = ?').run(script);
      const put = db.prepare('INSERT OR REPLACE INTO exposed (script, hash, entry) VALUES (?, ?, ?)');
      if (list.length) list.forEach(function (e) { put.run(script, hash, e); }); else put.run(script, hash, '');
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  function get(script) {
    const rows = db.prepare('SELECT hash, entry FROM exposed WHERE script = ? ORDER BY entry').all(script);
    return { exposed: rows.map(function (r) { return r.entry; }).filter(Boolean), hash: rows.length ? rows[0].hash : '' };
  }
  function drop(script) { db.prepare('DELETE FROM exposed WHERE script = ?').run(script); }
  return { set: set, get: get, drop: drop };
}

module.exports = { open };
