'use strict';
// spirit/run/spirit/bundle/client/script.js
// WHAT A CLIENT KNOWS OF A NODE'S BUNDLES (goal/G49.21, box v24: "spirit/bundle/client/script.js (what was the bundle portion of
// spirit/auth/data.js)"). Loaded by its branch's script (spirit/bundle/script.js), the one file that requires it.
//   rows   owner, newline, label -> { owner, label }, a row of node.db's bundle table; no number (goal/G49.39, box v12)
// The rows come on the node's own job spirit.bundle, each changed row, gone when deleted. Every event ends in set or del.
(function client(given, out) {
  // WHAT IT PUTS OUT, ITS READS (goal/G49.23, box v22 Part 1: "they stand at <branch path>.client, where the loader puts the
  // branch's client/script.js by its path"): the object is put out as the file runs, so the loader places it, and filled with
  // what the store made once it has come back.
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ROWS = 'rows';
  function keyOf(r) { return String(r.owner) + '\n' + String(r.label); }
  var D = typeof require === 'function' ? require('../../script.js').requireScript('spirit/client/script.js') : given;
  // ON A PAGE, THE DATA SET AS spirit.requireScript HANDS IT BACK (goal/G49.23; goal/G49.9: never read at its place): this file runs
  // again with it once it has loaded.
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.handOut(OUT, D.makeFamily('spirit.bundle', function () {
    var HOME = D.viewAt(null, 'spirit.bundle');
    D.addTranslator({
      onJob: function (job) {
        var d = job && job.id === 'spirit.bundle' ? job.data : null;
        if (!d || !d.row || !d.row.owner || !d.row.label) return;
        var V = D.viewAt(job.fromNode || null, 'spirit.bundle');
        var r = d.row;
        var b = ROWS + '/' + keyOf(r);
        if (d.gone === true) V.del(b);
        else V.set(b, { owner: String(r.owner), label: String(r.label) });
      },
    });
    // THE READS: row(key), rows(), watch(fn), branch, as every table's client answers them; key is keyOf's, the search item's.
    return {
      row: function (key) { return key != null && key !== '' ? HOME.get(ROWS + '/' + key) || null : null; },
      rows: function () { return HOME.branch(ROWS); },
      watch: function (fn) { return HOME.watch(ROWS, function (whole, v) { if (typeof fn === 'function') fn(HOME.row(whole, ROWS), v); }); },
      get branch() { return HOME.path(ROWS); },
      keyOf: keyOf,
    };
  }));
}());
