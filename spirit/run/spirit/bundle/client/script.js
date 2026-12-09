'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ROWS = 'rows';
  function keyOf(r) { return String(r.owner) + '\n' + String(r.label); }
  var D = typeof require === 'function' ? require('../../script.js').requireScript('spirit/client/script.js') : given;
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.makeStore(OUT, 'spirit.bundle', function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        var d = job && job.id === 'spirit.bundle' ? job.data : null;
        if (!d || !d.row || !d.row.owner || !d.row.label) return;
        var V = HOME;
        var r = d.row;
        var b = ROWS + '/' + keyOf(r);
        if (d.gone === true) V.del(b);
        else V.set(b, { owner: String(r.owner), label: String(r.label) });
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
