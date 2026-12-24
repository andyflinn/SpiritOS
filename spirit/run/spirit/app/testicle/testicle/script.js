'use strict';
(function () {
  const NOT_COGNITIVE = "NOT (suite LIKE '%.json' AND '/' || rtrim(suite, replace(suite, '/', '')) LIKE '%/cognitive/job/')";

  function open(db) {
    db.exec('CREATE TABLE IF NOT EXISTS testicle (id INTEGER PRIMARY KEY, script TEXT NOT NULL, suite TEXT NOT NULL, test TEXT NOT NULL, ' +
      'current INTEGER NOT NULL DEFAULT 1, verified INTEGER NOT NULL, tested INTEGER NOT NULL, judged TEXT NOT NULL DEFAULT \'\', ' +
      'severity REAL NOT NULL DEFAULT 0, suiteHash TEXT NOT NULL DEFAULT \'\')');
    const has = function (name) { return db.prepare('PRAGMA table_info(testicle)').all().some(function (c) { return c.name === name; }); };
    if (!has('testHash')) db.exec("ALTER TABLE testicle ADD COLUMN testHash TEXT NOT NULL DEFAULT ''");
    const drop = function (name) { if (!has(name)) return; try { db.exec('ALTER TABLE testicle DROP COLUMN ' + name); } catch (e) { if (!/readonly/i.test(String(e && e.message))) throw e; } };
    drop('heldBy');
    drop('heldSince');
    if (!has('ms')) db.exec('ALTER TABLE testicle ADD COLUMN ms INTEGER NOT NULL DEFAULT 0');
    if (!has('slow')) db.exec('ALTER TABLE testicle ADD COLUMN slow INTEGER NOT NULL DEFAULT 0');
    drop('limitMs');
    db.exec('CREATE INDEX IF NOT EXISTS testicle_current ON testicle (verified, severity DESC, tested DESC) WHERE current = 1');
    db.exec('CREATE INDEX IF NOT EXISTS testicle_key ON testicle (script, suite, test, id)');
    const p = function (sql) { return db.prepare(sql); };
    const S = {
      current: p('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ? AND current = 1'),
      add: p('INSERT INTO testicle (script, suite, test, current, verified, tested, judged, severity, suiteHash, testHash, ms, slow) VALUES (?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?)'),
      tested: p('UPDATE testicle SET tested = ?, judged = ?, severity = ?, suiteHash = ?, testHash = ?, ms = ?, slow = ? WHERE id = ?'),
      timed: p('SELECT script, test, ms, judged, suiteHash, testHash, verified FROM testicle WHERE suite = ? AND current = 1 AND ms > 0'),
      testMs: p('SELECT AVG(ms) AS a, COUNT(*) AS n FROM testicle WHERE current = 1 AND ms > 0 AND suite != ?'),
      retire: p('UPDATE testicle SET current = 0 WHERE id = ?'),
      currents: p('SELECT * FROM testicle WHERE current = 1 ORDER BY verified, severity DESC, tested DESC'),
      reds: p('SELECT * FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' ORDER BY severity DESC, tested DESC'),
      redsBySeverity: p('SELECT script, suite, severity FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' ORDER BY severity DESC, tested DESC LIMIT ?'),
      row: p('SELECT * FROM testicle WHERE id = ?'),
      history: p('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ? ORDER BY id DESC'),
      ofSuite: p('SELECT * FROM testicle WHERE script = ? AND suite = ? AND current = 1'),
      currentOfSuite: p('SELECT * FROM testicle WHERE suite = ? AND current = 1'),
      currentOf: p('SELECT * FROM testicle WHERE script = ? AND current = 1 AND ' + NOT_COGNITIVE + ' ORDER BY suite, test'),
      titlesOf: p('SELECT test, MAX(tested) AS last FROM testicle WHERE script = ? AND suite = ? GROUP BY test'),
      rowsOf: p('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ? ORDER BY id'),
      erase: p('DELETE FROM testicle WHERE script = ? AND suite = ? AND test = ?'),
      pastFlips: p('SELECT * FROM testicle WHERE script = ? AND suite = ? AND test = ? AND current = 0 ORDER BY id DESC LIMIT -1 OFFSET ?'),
      dropRow: p('DELETE FROM testicle WHERE id = ?'),
      shedAll: p('DELETE FROM testicle WHERE id IN (SELECT id FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY script, suite, test ORDER BY id DESC) AS n FROM testicle WHERE current = 0) WHERE n > ?)'),
      titlesElsewhere: p('SELECT script, test, MAX(tested) AS last FROM testicle WHERE suite = ? AND script <> ? GROUP BY script, test'),
      titleInSuite: p('SELECT 1 AS there FROM testicle WHERE suite = ? AND test = ? LIMIT 1'),
      ofTitle: p('SELECT * FROM testicle WHERE suite = ? AND test = ?'),
      eraseTitle: p('DELETE FROM testicle WHERE suite = ? AND test = ?'),
      redSuitesOf: p('SELECT suite, MAX(severity) AS worst FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' AND script = ? GROUP BY suite ORDER BY worst DESC, suite'),
      redCount: p('SELECT COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE),
      blueCount: p('SELECT COUNT(DISTINCT script) AS n FROM testicle WHERE current = 1 AND verified = 0 AND NOT (' + NOT_COGNITIVE + ')'),
      topTest: p('SELECT suite, test, COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' GROUP BY suite, test ORDER BY n DESC, MAX(severity) DESC LIMIT 1'),
      topScript: p('SELECT script, COUNT(*) AS n FROM testicle WHERE current = 1 AND verified = 0 AND ' + NOT_COGNITIVE + ' GROUP BY script ORDER BY n DESC, MAX(severity) DESC LIMIT 1'),
      classifiedBy: p('SELECT DISTINCT script FROM testicle WHERE suite = ? AND current = 1 AND suiteHash <> ?'),
      redScriptsOf: p('SELECT DISTINCT script FROM testicle WHERE suite = ? AND current = 1 AND verified = 0'),
      testsSince: p('SELECT verified FROM testicle WHERE current = 1 AND tested >= ?'),
      retireOfPair: p('UPDATE testicle SET current = 0 WHERE current = 1 AND script = ? AND suite = ?'),
      dropPair: p('DELETE FROM testicle WHERE script = ? AND suite = ?'),
      dropScript: p('DELETE FROM testicle WHERE script = ?'),
      dropNamed: p('DELETE FROM testicle WHERE script = ? OR suite = ?'),
      named: p('SELECT script AS name FROM testicle UNION SELECT suite FROM testicle'),
    };
    const one = function (r) { return r || null; };
    return {
      add: function (script, suite, title, o) { return Number(S.add.run(script, suite, title, o.verified, o.tested, o.judged, o.severity, o.suiteHash, o.testHash, o.ms, o.slow ? 1 : 0).lastInsertRowid); },
      tested: function (id, o) { S.tested.run(o.tested, o.judged, o.severity, o.suiteHash, o.testHash, o.ms, o.slow ? 1 : 0, id); },
      retire: function (id) { S.retire.run(id); },
      shedAll: function (keep) { return Number(S.shedAll.run(keep).changes); },
      shed: function (script, suite, title, keep) { const old = S.pastFlips.all(script, suite, title, keep); old.forEach(function (r) { S.dropRow.run(r.id); }); return old; },
      row: function (id) { return one(S.row.get(id)); },
      current: function (script, suite, title) { return one(S.current.get(script, suite, title)); },
      history: function (script, suite, title) { return S.history.all(script, suite, title); },
      rowsOf: function (script, suite, title) { return S.rowsOf.all(script, suite, title); },
      ofSuite: function (script, suite) { return S.ofSuite.all(script, suite); },
      currentOf: function (script) { return S.currentOf.all(script); },
      currentOfSuite: function (suite) { return S.currentOfSuite.all(suite); },
      ofTitle: function (suite, title) { return S.ofTitle.all(suite, title); },
      currents: function () { return S.currents.all(); },
      reds: function () { return S.reds.all(); },
      redsBySeverity: function (n) { return S.redsBySeverity.all(n).map(function (r) { return { script: r.script, suite: r.suite, severity: r.severity }; }); },
      timed: function (suite) { return S.timed.all(suite).map(function (r) { return { script: r.script, test: r.test, ms: r.ms, judged: r.judged, suiteHash: r.suiteHash, testHash: r.testHash, verified: r.verified }; }); },
      testAverage: function (besides) { const r = S.testMs.get(String(besides || '')); return r && r.n > 0 ? Math.round(r.a) : 0; },
      testsSince: function (ms) { return S.testsSince.all(ms).map(function (r) { return { verified: r.verified }; }); },
      titlesOf: function (script, suite) { return S.titlesOf.all(script, suite).map(function (r) { return { test: r.test, last: r.last }; }); },
      titlesElsewhere: function (suite, script) { return S.titlesElsewhere.all(suite, script).map(function (r) { return { script: r.script, test: r.test, last: r.last }; }); },
      titleInSuite: function (suite, title) { return !!S.titleInSuite.get(suite, title); },
      redSuitesOf: function (script) { return S.redSuitesOf.all(script).map(function (r) { return { suite: r.suite, worst: r.worst }; }); },
      redCount: function () { return Number(S.redCount.get().n) || 0; },
      blueCount: function () { return Number(S.blueCount.get().n) || 0; },
      topTest: function () { const r = S.topTest.get(); return r ? { suite: r.suite, test: r.test, n: r.n } : null; },
      topScript: function () { const r = S.topScript.get(); return r ? { script: r.script, n: r.n } : null; },
      classifiedBy: function (suite, hash) { return S.classifiedBy.all(suite, hash).map(function (r) { return r.script; }); },
      redScriptsOf: function (suite) { return S.redScriptsOf.all(suite).map(function (r) { return r.script; }); },
      named: function () { return S.named.all().map(function (r) { return r.name; }).filter(Boolean); },
      eraseTitle: function (suite, title) { S.eraseTitle.run(suite, title); },
      erase: function (script, suite, title) { S.erase.run(script, suite, title); },
      retireOfPair: function (script, suite) { S.retireOfPair.run(script, suite); },
      dropPair: function (script, suite) { S.dropPair.run(script, suite); },
      dropScript: function (script) { S.dropScript.run(script); },
      dropNamed: function (name) { S.dropNamed.run(name, name); },
    };
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { open, NOT_COGNITIVE };
}());
