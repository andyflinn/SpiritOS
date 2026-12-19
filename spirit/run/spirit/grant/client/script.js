'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ROWS = 'rows';
  function grantKey(key, path) { return String(key) + '\n' + String(path); }
  var D = typeof require === 'function' ? spirit.requireScript('spirit/client/script.js') : given;
  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') client(g, OUT); }); else if (got && typeof got.getPath === 'function') client(got, OUT); return; }
  D.makeStore(OUT, 'spirit.grant', function (HOME) {
    D.addTranslator({
      onJob: function (job) {
        var d = job && job.id === 'spirit.grant' ? job.data : null;
        if (!d || !d.row || !d.row.key || !d.row.path) return;
        var V = HOME;
        var g = ROWS + '/' + grantKey(d.row.key, d.row.path);
        if (d.gone === true) V.del(g);
        else V.set(g, Object.assign({}, d.row));
      },
    });
    return {
      row: function (id) { return id != null && id !== '' ? HOME.get(ROWS + '/' + id) || null : null; },
      rows: function () { return HOME.branch(ROWS); },
      watch: function (fn) { return HOME.watch(ROWS, function (whole, v) { if (typeof fn === 'function') fn(HOME.row(whole, ROWS), v); }); },
      get branch() { return HOME.path(ROWS); },
      grantKey: grantKey,
    };
  });
}());
