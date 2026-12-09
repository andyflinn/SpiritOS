'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ROWS = 'rows';
  var JOB = 'spirit.provider.offer';
  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.makeStore(OUT, JOB, function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        var d = job && job.id === JOB ? job.data : null;
        if (!d || !d.row || !d.row.id) return;
        var p = ROWS + '/' + d.row.id;
        if (d.gone === true) HOME.del(p);
        else HOME.set(p, d.row);
      },
    });
    return {
      row: function (key) { return key != null && key !== '' ? HOME.get(ROWS + '/' + key) || null : null; },
      rows: function () { return HOME.branch(ROWS); },
      watch: function (fn) { return HOME.watch(ROWS, function (whole, v) { if (typeof fn === 'function') fn(HOME.row(whole, ROWS), v); }); },
      get branch() { return HOME.path(ROWS); },
    };
  });
}());
