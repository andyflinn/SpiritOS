'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var TABLES = ['script', 'suite', 'testicle'];
  var MONITOR = 'monitor/now';
  var PREFERENCES = 'preferences/now';
  var GAPS = 'gaps/now';
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  var WORDS = null;
  var asked = spirit.requireScript('spirit/element/testicleWords/script.js');
  if (asked && typeof asked.then === 'function') asked.then(function (w) { WORDS = w; }, function () {  }); else WORDS = asked;
  function shown(p) { return WORDS && typeof WORDS.name === 'function' ? WORDS.name(p) : String(p == null ? '' : p); }
  D.makeStore(OUT, 'spirit.app.testicle', function (HOME) {
    function kept(table, row) {
      if (table !== 'testicle') return row;
      return Object.assign({}, row, { scriptName: shown(row.script), suiteName: shown(row.suite) });
    }
    function everySuite(V, suite) {
      if (!suite) return;
      var b = V.branch ? V.branch('suite') : null;
      var all = Object.keys(b || {}).map(function (key) { return b[key]; }).filter(function (r) { return r && r.script && r.suite === suite; });
      if (!all.length) return;
      var test = all.some(function (r) { return !!r.test; });
      var deleted = all.every(function (r) { return !!r.deleted; });
      var changed = Math.max.apply(null, all.map(function (r) { return Number(r.changed) || 0; }));
      var outcomeOf = function (r) { return r.outcome !== undefined ? r.outcome : r.status === 'still red' ? 'red' : r.status === 'green' ? 'green' : ''; };
      var outcome = all.some(function (r) { return outcomeOf(r) === 'red'; }) ? 'red' : all.every(function (r) { return outcomeOf(r) === 'green'; }) ? 'green' : '';
      var status = test ? 'needs running' : outcome === 'red' ? 'still red' : outcome === 'green' ? 'green' : 'needs running';
      V.merge('suite/|' + suite, { key: '|' + suite, script: '', suite: suite, test: test, status: status, deleted: deleted, outcome: outcome, changed: changed });
    }
    function isOwed(o) { return !!o && typeof o === 'object' && typeof o.suites === 'number' && typeof o.classifications === 'number'; }
    function isLeaders(l) { return !!l && typeof l === 'object' && 'test' in l && 'script' in l; }
    function keyOf(table, row) { return table === 'script' ? String(row.name || '') : String(row.key || (row.script && row.suite ? row.script + '|' + row.suite : '')); }
    D.addTranslator({
      onJob: function (job) {
        if (!job || job.module !== 'spirit.app.testicle') return;
        var V = HOME;
        if (job.data && isOwed(job.data.owed)) V.merge(MONITOR, { owed: { suites: job.data.owed.suites, classifications: job.data.owed.classifications } });
        if (job.data && typeof job.data.reds === 'number') V.merge(MONITOR, { reds: job.data.reds });
        if (job.data && typeof job.data.blues === 'number') V.merge(MONITOR, { blues: job.data.blues });
        if (job.data && isLeaders(job.data.leaders)) V.merge(MONITOR, { leaders: job.data.leaders });
        var a = job.app && job.app.testicle;
        if (!a || typeof a !== 'object') return;
        var mon = {};
        if (typeof a.busy === 'boolean') mon.busy = a.busy;
        if (typeof a.running === 'string') { mon.running = a.running; mon.ttl = typeof a.ttl === 'number' && a.ttl >= 0 ? a.ttl : undefined; } else if (typeof a.ttl === 'number' && a.ttl >= 0) mon.ttl = a.ttl;
        if (typeof a.alarm === 'string') mon.alarm = a.alarm;
        if (typeof a.broken === 'string') mon.broken = a.broken;
        var row = TABLES.indexOf(a.table) !== -1 && a.row && typeof a.row === 'object' ? a.row : null;
        var k = row ? keyOf(a.table, row) : '';
        if (k && a.table === 'testicle' && a.change === 'deleted') V.del(a.table + '/' + k);
        else if (k) {
          V.merge(a.table + '/' + k, kept(a.table, row));
          if (a.table === 'suite' && row.script) everySuite(V, String(row.suite || ''));
        }
        if (k) mon.last = { table: a.table, key: k, change: String(a.change || 'updated'), at: Date.now() };
        if (Object.keys(mon).length) V.merge(MONITOR, mon);
        if (a.preferences && typeof a.preferences === 'object' && !Array.isArray(a.preferences)) V.merge(PREFERENCES, a.preferences);
        if (a.gaps && typeof a.gaps === 'object' && !Array.isArray(a.gaps) && typeof a.gaps.state === 'string') V.set(GAPS, { state: a.gaps.state, text: String(a.gaps.text || ''), eta: typeof a.gaps.eta === 'number' && a.gaps.eta >= 0 ? a.gaps.eta : undefined, at: Date.now() });
      },
    });
    function weight(path) {
      var suite = HOME.row(path, 'suite');
      if (suite) { var o = HOME.get('suite/' + suite).outcome; return o === 'red' ? 0.9 : o === 'green' ? 0 : 0.45; }
      var key = HOME.row(path, 'testicle');
      if (!key) return 1;
      var row = HOME.get('testicle/' + key);
      return row.verified ? 0 : 0.5 + 0.4 * Math.min(1, Math.max(0, Number(row.severity) || 0));
    }
    var testicleReads = {
      tables: TABLES.slice(),
      probability: function (job, path) { return weight(path); },
      branch: function (table) { return TABLES.indexOf(String(table)) === -1 ? '' : HOME.path(String(table)); },
      rows: function (table) { return TABLES.indexOf(String(table)) === -1 ? {} : HOME.branch(String(table)); },
      keep: function (table, rows) {
        if (TABLES.indexOf(String(table)) === -1) return;
        (Array.isArray(rows) ? rows : []).forEach(function (r) { var k = r && typeof r === 'object' ? keyOf(table, r) : ''; if (k) HOME.merge(table + '/' + k, kept(table, r)); });
      },
    };
    TABLES.forEach(function (t) {
      testicleReads[t] = { watch: function (fn) { return HOME.watch(t, function (whole, v) { if (typeof fn === 'function') fn(HOME.row(whole, t), v); }); } };
    });
    testicleReads.monitor = {
      get: function () { return HOME.get(MONITOR) || {}; },
      watch: function (fn) { return HOME.watch(MONITOR, function () { if (typeof fn === 'function') fn(HOME.get(MONITOR) || {}); }); },
    };
    testicleReads.preferences = {
      get: function () { return HOME.get(PREFERENCES) || {}; },
      keep: function (p) { if (p && typeof p === 'object' && !Array.isArray(p)) HOME.merge(PREFERENCES, p); },
      watch: function (fn) { return HOME.watch(PREFERENCES, function () { if (typeof fn === 'function') fn(HOME.get(PREFERENCES) || {}); }); },
    };
    testicleReads.gaps = {
      get: function () { return HOME.get(GAPS) || {}; },
      watch: function (fn) { return HOME.watch(GAPS, function () { if (typeof fn === 'function') fn(HOME.get(GAPS) || {}); }); },
    };
    return testicleReads;
  });
}());
