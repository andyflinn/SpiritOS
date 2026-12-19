'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ROWS = 'rows';
  var JOB = 'spirit.bundle.entry';
  function keyOf(r) { return String(r.owner) + '\n' + String(r.label) + '\n' + String(r.path); }
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, JOB, function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        var d = job && job.id === JOB ? job.data : null;
        if (!d || !d.row || !d.row.owner || !d.row.label || !d.row.path) return;
        var V = HOME;
        var r = d.row;
        var p = ROWS + '/' + keyOf(r);
        if (d.gone === true) V.del(p);
        else V.set(p, { owner: String(r.owner), label: String(r.label), path: String(r.path) });
      },
    });
    return {
      row: function (key) { return key != null && key !== '' ? HOME.get(ROWS + '/' + key) || null : null; },
      rows: function () { return HOME.branch(ROWS); },
      watch: function (fn) { return HOME.watch(ROWS, function (whole, v) { if (typeof fn === 'function') fn(HOME.row(whole, ROWS), v); }); },
      get branch() { return HOME.path(ROWS); },
      keyOf: keyOf,
    };
  });
}());
