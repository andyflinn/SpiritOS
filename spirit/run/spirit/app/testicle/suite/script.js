'use strict';

function open(db) {
  db.exec('CREATE TABLE IF NOT EXISTS suite (script TEXT NOT NULL, suite TEXT NOT NULL, test INTEGER NOT NULL DEFAULT 0, deleted INTEGER NOT NULL DEFAULT 0, ' +
    'hash TEXT NOT NULL DEFAULT \'\', outcome TEXT NOT NULL DEFAULT \'\', changed INTEGER NOT NULL, PRIMARY KEY (script, suite))');
  const has = function (name) { return db.prepare('PRAGMA table_info(suite)').all().some(function (c) { return c.name === name; }); };
  if (!has('reason')) db.exec("ALTER TABLE suite ADD COLUMN reason TEXT NOT NULL DEFAULT ''");
  if (!has('ms')) db.exec('ALTER TABLE suite ADD COLUMN ms INTEGER NOT NULL DEFAULT 0');
  const putOne = db.prepare('INSERT INTO suite (script, suite, test, deleted, hash, outcome, changed) VALUES (?, ?, 1, 0, ?, \'\', ?) ' +
    'ON CONFLICT(script, suite) DO UPDATE SET test = 1, deleted = 0, hash = excluded.hash, changed = excluded.changed');
  const one = db.prepare('SELECT * FROM suite WHERE script = ? AND suite = ?');
  const ofScriptRows = db.prepare('SELECT * FROM suite WHERE script = ? ORDER BY suite');
  const ofSuiteRows = db.prepare('SELECT * FROM suite WHERE suite = ?');
  const timedRows = db.prepare('SELECT suite, ms FROM suite WHERE deleted = 0 AND ms > 0');
  const goneScript = db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE script = ? AND deleted = 0');
  const goneSuite = db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE suite = ? AND deleted = 0');
  const dropOne = db.prepare('UPDATE suite SET deleted = 1, changed = ? WHERE script = ? AND suite = ? AND deleted = 0');
  const judged = db.prepare('UPDATE suite SET test = 0, outcome = ?, changed = ?, reason = \'\' WHERE script = ? AND suite = ?');
  const setReason = db.prepare('UPDATE suite SET reason = ? WHERE script = ? AND suite = ?');
  const setMs = db.prepare('UPDATE suite SET ms = ? WHERE script = ? AND suite = ?');
  const redRows = db.prepare("SELECT script, suite FROM suite WHERE deleted = 0 AND test = 0 AND outcome = 'red' ORDER BY script, suite");
  const everyRows = db.prepare("SELECT suite, MAX(test) AS test, MIN(deleted) AS deleted, MAX(changed) AS changed, CASE WHEN SUM(outcome = 'red') > 0 THEN 'red' WHEN SUM(outcome = 'green') = COUNT(*) THEN 'green' ELSE '' END AS outcome FROM suite GROUP BY suite ORDER BY suite");
  const flaggedRows = db.prepare('SELECT script, suite, outcome, ms FROM suite WHERE test = 1 AND deleted = 0 ORDER BY script, suite');
  const owedCount = db.prepare('SELECT COUNT(DISTINCT suite) AS n FROM suite WHERE test = 1 AND deleted = 0');
  const owedRowCount = db.prepare('SELECT COUNT(*) AS n FROM suite WHERE test = 1 AND deleted = 0 AND ' + spirit.requireScript('spirit/app/testicle/testicle/script.js').NOT_COGNITIVE);
  const liveSuites = db.prepare('SELECT DISTINCT suite FROM suite WHERE deleted = 0 ORDER BY suite');
  const liveRows = db.prepare('SELECT script, suite, ms FROM suite WHERE deleted = 0 ORDER BY script, suite');
  const everyName = db.prepare('SELECT script AS name FROM suite UNION SELECT suite FROM suite');
  const deadRows = db.prepare('SELECT script, suite FROM suite WHERE deleted = 1 ORDER BY script, suite');
  const allOfScript = db.prepare('SELECT script, suite FROM suite WHERE script = ?');
  const deleteOne = db.prepare('DELETE FROM suite WHERE script = ? AND suite = ?');
  const deleteNamed = db.prepare('DELETE FROM suite WHERE script = ? OR suite = ?');
  return {
    put: function (script, suite, hash, changed) { putOne.run(script, suite, hash, changed); },
    get: function (script, suite) { return one.get(script, suite) || null; },
    ofScript: function (script) { return ofScriptRows.all(script); },
    ofSuite: function (suite) { return ofSuiteRows.all(suite); },
    timed: function () { return timedRows.all(); },
    goneOfScript: function (script, changed) { goneScript.run(changed, script); },
    goneOfSuite: function (suite, changed) { goneSuite.run(changed, suite); },
    drop: function (script, suite, changed) { return dropOne.run(changed, script, suite).changes > 0; },
    judge: function (script, suite, outcome, changed) { judged.run(outcome, changed, script, suite); },
    reason: function (script, suite, text) { setReason.run(text, script, suite); },
    ms: function (script, suite, ms) { setMs.run(ms, script, suite); },
    reds: function () { return redRows.all().map(function (r) { return { script: r.script, suite: r.suite }; }); },
    everySuite: function () { return everyRows.all(); },
    flagged: function () { return flaggedRows.all(); },
    owed: function () { return Number(owedCount.get().n) || 0; },
    owedRows: function () { return Number(owedRowCount.get().n) || 0; },
    liveNames: function () { return liveSuites.all().map(function (r) { return r.suite; }); },
    live: function () { return liveRows.all(); },
    named: function () { return everyName.all().map(function (r) { return r.name; }).filter(Boolean); },
    goneRows: function () { return deadRows.all().map(function (r) { return { script: r.script, suite: r.suite }; }); },
    purge: function (scripts) {
      const seen = Object.create(null);
      const pairs = [];
      const take = function (r) { const k = r.script + '\n' + r.suite; if (!seen[k]) { seen[k] = true; pairs.push({ script: r.script, suite: r.suite }); } };
      deadRows.all().forEach(take);
      (scripts || []).forEach(function (s) { allOfScript.all(s).forEach(take); });
      pairs.forEach(function (p) { deleteOne.run(p.script, p.suite); });
      return pairs;
    },
    dropNamed: function (name) { deleteNamed.run(name, name); },
  };
}

module.exports = { open };
