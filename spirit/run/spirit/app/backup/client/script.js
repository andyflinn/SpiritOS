'use strict';
// spirit/run/spirit/app/backup/client/script.js
// WHAT A CLIENT KNOWS OF THE BACKUP, IN THE backup APP'S OWN FOLDER (goal/G41.28): nothing of its own yet. Backup is a cgi app
// (goal/G49.31, box v9), and a cgi app holds a client, so it is a branch, spirit.app.backup; what its runs did goes out on the
// backup app's job, which the desk's backup line reads from the job branch. It keeps no rows and translates nothing; a reader of
// its own (a monitor of its runs, a pick of a batch to restore: Andy, "all oos for now") would start here.
(function family(given, out) {
  // WHAT IT PUTS OUT, ITS READS (goal/G49.23, box v22 Part 1: "they stand at <branch path>.client, where the loader puts the
  // branch's client/script.js by its path"): the object is put out as the file runs, so the loader places it.
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;
  // ON A PAGE, THE DATA SET AS spirit.requireScript HANDS IT BACK (goal/G49.23; goal/G49.9: never read at its place): this file runs
  // again with it once it has loaded.
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) family(got, OUT); }); return; }
  D.handOut(OUT, D.makeFamily('spirit.app.backup', function () { return {}; }));
}());
