'use strict';
// spirit/run/spirit/bundle/entry/client/script.js
// WHAT A CLIENT KNOWS OF WHAT A NODE'S BUNDLES HOLD (goal/G49.39: the spirit.bundle.entry branch's client). Loaded by its
// branch's script (spirit/bundle/entry/script.js), the one file that requires it.
//   rows   owner, newline, label, newline, path -> { owner, label, path }, a row of node.db's entry table; no number (box v12)
// The rows come on the node's own job spirit.bundle.entry, each changed row, gone when deleted. Every event ends in set or del.
(function client(given, out) {
  // WHAT IT PUTS OUT, ITS READS (goal/G49.23, box v22 Part 1: "they stand at <branch path>.client, where the loader puts the
  // branch's client/script.js by its path"): the object is put out as the file runs, so the loader places it, and filled with
  // what the store made once it has come back.
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var ROWS = 'rows';
  var JOB = 'spirit.bundle.entry';
  function keyOf(r) { return String(r.owner) + '\n' + String(r.label) + '\n' + String(r.path); }
  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;
  // ON A PAGE, THE DATA SET AS spirit.requireScript HANDS IT BACK (goal/G49.23; goal/G49.9: never read at its place): this file runs
  // again with it once it has loaded.
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.handOut(OUT, D.makeFamily(JOB, function () {
    var HOME = D.viewAt(null, JOB);
    D.addTranslator({
      onJob: function (job) {
        var d = job && job.id === JOB ? job.data : null;
        if (!d || !d.row || !d.row.owner || !d.row.label || !d.row.path) return;
        var V = D.viewAt(job.fromNode || null, JOB);
        var r = d.row;
        var p = ROWS + '/' + keyOf(r);
        if (d.gone === true) V.del(p);
        else V.set(p, { owner: String(r.owner), label: String(r.label), path: String(r.path) });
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
