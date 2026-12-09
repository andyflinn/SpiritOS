'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var TABLES = ['model', 'persona'];
  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.makeStore(OUT, 'spirit.app.agent', function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        var a = job && job.module === 'spirit.app.agent' && job.app && job.app.agent;
        if (!a || TABLES.indexOf(a.table) === -1) return;
        var V = HOME;
        if (a.removed) { if (a.id) V.del(a.table + '/' + String(a.id)); return; }
        if (a.row && typeof a.row === 'object' && a.row.id) V.merge(a.table + '/' + String(a.row.id), a.row);
      },
    });
    var agentReads = {
      tables: TABLES.slice(),
      branch: function (table) { return TABLES.indexOf(String(table)) === -1 ? '' : HOME.path(String(table)); },
      row: function (table, id) { return TABLES.indexOf(String(table)) !== -1 && id ? HOME.get(String(table) + '/' + id) || null : null; },
      set: function (table, id, row) { if (TABLES.indexOf(String(table)) !== -1 && id) HOME.set(String(table) + '/' + id, row); },
      merge: function (table, id, fields) { if (TABLES.indexOf(String(table)) !== -1 && id) HOME.merge(String(table) + '/' + id, fields); },
    };
    TABLES.forEach(function (t) {
      agentReads[t] = {
        watch: function (id, fn) {
          if (typeof id === 'function') { var all = id; return HOME.watch(t, function (whole, v) { all(HOME.row(whole, t), v); }); }
          if (!id) return function () {};
          return HOME.watch(t + '/' + id, function (whole, v) { if (typeof fn === 'function') fn(v); });
        },
      };
    });
    return agentReads;
  });
}());
