'use strict';

function open(db) {
  db.exec('CREATE TABLE IF NOT EXISTS dependency (script TEXT NOT NULL, requires TEXT NOT NULL, PRIMARY KEY (script, requires))');
  const drop = db.prepare('DELETE FROM dependency WHERE script = ?');
  const put = db.prepare('INSERT OR IGNORE INTO dependency (script, requires) VALUES (?, ?)');
  const needs = db.prepare('SELECT requires FROM dependency WHERE script = ? ORDER BY requires');
  const users = db.prepare('SELECT DISTINCT script FROM dependency WHERE requires = ? ORDER BY script');
  const names = db.prepare('SELECT script AS name FROM dependency UNION SELECT requires FROM dependency');
  const gone = db.prepare('DELETE FROM dependency WHERE script = ? OR requires = ?');
  return {
    set: function (script, list) {
      db.exec('BEGIN');
      try { drop.run(script); list.forEach(function (r) { put.run(script, r); }); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
    add: function (script, requires) { put.run(script, requires); },
    get: function (script) { return needs.all(script).map(function (r) { return r.requires; }); },
    dependents: function (script) { return users.all(script).map(function (r) { return r.script; }); },
    named: function () { return names.all().map(function (r) { return r.name; }); },
    gone: function (script) { gone.run(script, script); },
  };
}

module.exports = { open };
