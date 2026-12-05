'use strict';
// spirit/run/spirit/provider/offer/client/script.js
// WHAT A CLIENT KNOWS OF A NODE'S PAIRINGS (goal/G49.47: the spirit.provider.offer branch's client). Loaded by its branch's script
// (spirit/provider/offer/script.js), the one file that requires it.
//   rows   id -> the row as the node's get serves it
// The rows come on the node's own job spirit.provider.offer, each changed row, gone when deleted. Every event ends in set or del.
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ROWS = 'rows';
  var JOB = 'spirit.provider.offer';
  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;
  // ON A PAGE, THE DATA SET AS spirit.requireScript HANDS IT BACK (goal/G49.23; goal/G49.9: never read at its place): this file runs
  // again with it once it has loaded.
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
