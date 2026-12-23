'use strict';
(function () {

function open(db) {
  db.exec('CREATE TABLE IF NOT EXISTS script (name TEXT PRIMARY KEY, hash TEXT NOT NULL DEFAULT \'\', deleted INTEGER NOT NULL DEFAULT 0, changed INTEGER NOT NULL, ' +
    'reClassify INTEGER NOT NULL DEFAULT 1, browserOnly INTEGER NOT NULL DEFAULT 0, nodeOnly INTEGER NOT NULL DEFAULT 0, heldBy TEXT NOT NULL DEFAULT \'\', heldSince INTEGER NOT NULL DEFAULT 0)');
  const has = function (name) { return db.prepare('PRAGMA table_info(script)').all().some(function (c) { return c.name === name; }); };
  const add = function (sql) { try { db.exec(sql); } catch (e) { if (!/readonly/i.test(String(e && e.message))) throw e; } };
  if (!has('heldBy')) add("ALTER TABLE script ADD COLUMN heldBy TEXT NOT NULL DEFAULT ''");
  if (!has('heldSince')) add('ALTER TABLE script ADD COLUMN heldSince INTEGER NOT NULL DEFAULT 0');
  const one = db.prepare('SELECT * FROM script WHERE name = ?');
  const live = db.prepare('SELECT * FROM script WHERE deleted = 0 ORDER BY name');
  const every = db.prepare('SELECT name FROM script ORDER BY name');
  const putOne = db.prepare('INSERT INTO script (name, hash, deleted, changed, reClassify) VALUES (?, ?, 0, ?, 1) ON CONFLICT(name) DO UPDATE SET ' +
    'reClassify = CASE WHEN script.hash <> excluded.hash THEN 1 ELSE script.reClassify END, hash = excluded.hash, deleted = 0, changed = excluded.changed');
  const goneOne = db.prepare('INSERT INTO script (name, hash, deleted, changed) VALUES (?, \'\', 1, ?) ON CONFLICT(name) DO UPDATE SET deleted = 1, changed = excluded.changed');
  const owing = db.prepare('SELECT name, hash FROM script WHERE reClassify = 1 AND deleted = 0 ORDER BY name');
  const setClass = db.prepare('UPDATE script SET browserOnly = ?, nodeOnly = ?, reClassify = ?, changed = ? WHERE name = ?');
  const settle = db.prepare('UPDATE script SET reClassify = 0, changed = ? WHERE name = ? AND hash = ? AND reClassify = 1');
  const again = db.prepare('UPDATE script SET reClassify = 1, changed = ? WHERE name = ? AND deleted = 0');
  const one_place = db.prepare('SELECT name FROM script WHERE deleted = 0 AND reClassify = 0 AND (browserOnly = 1 OR nodeOnly = 1) ORDER BY name');
  const deadNames = db.prepare('SELECT name FROM script WHERE deleted = 1 ORDER BY name');
  const deadDelete = db.prepare('DELETE FROM script WHERE deleted = 1');
  const dropOne = db.prepare('DELETE FROM script WHERE name = ?');
  let holdOne = null;
  return {
    get: function (name) { return one.get(name) || null; },
    all: function () { return live.all(); },
    names: function () { return every.all().map(function (r) { return r.name; }); },
    put: function (name, hash, changed) { putOne.run(name, hash, changed); },
    gone: function (name, changed) { goneOne.run(name, changed); },
    unclassified: function () { return owing.all().map(function (r) { return { name: r.name, hash: r.hash }; }); },
    owed: function (there) { const PATH = spirit.requireScript('spirit/path/script.js'); return owing.all().filter(function (r) { return !PATH.isVendored(r.name) && (typeof there !== 'function' || there(r.name)); }).length; },
    classify: function (name, c) { setClass.run(c.browserOnly, c.nodeOnly, c.reClassify, c.changed, name); },
    classified: function (name, hash, changed) { return settle.run(changed, name, hash).changes > 0; },
    reclassify: function (name, changed) { return again.run(changed, name).changes > 0; },
    restricted: function () { return one_place.all().map(function (r) { return r.name; }); },
    purge: function () { const names = deadNames.all().map(function (r) { return r.name; }); deadDelete.run(); return names; },
    drop: function (name) { dropOne.run(name); },
    hold: function (name, heldBy, heldSince) { if (!holdOne) holdOne = db.prepare('UPDATE script SET heldBy = ?, heldSince = ? WHERE name = ?'); holdOne.run(heldBy, heldSince, name); },
  };
}

if (typeof module !== 'undefined' && module) module.exports = { open };
}());
