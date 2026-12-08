'use strict';
// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/client/script.js
// WHAT A CLIENT KNOWS OF THE identifyDocStaleness APP, IN ITS OWN FOLDER (goal/G41.28): nothing of its own. It is a cgi app (goal/G49.31), so a branch,
// spirit.app.cognitive.job.identifyDocStaleness; what its runs did goes out on the app's job, which the app detail's task line reads. It keeps no rows.
(function client(given, out) {
  // WHAT IT PUTS OUT, ITS READS (goal/G49.23): the object is put out as the file runs, so the loader places it.
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var D = typeof require === 'function' ? require('../../../../../script.js').requireScript('spirit/client/script.js') : given;
  // ON A PAGE, THE DATA SET AS spirit.requireScript HANDS IT BACK (goal/G49.23; goal/G49.9): this file runs again with it once it has loaded.
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.makeStore(OUT, 'spirit.app.cognitive.job.identifyDocStaleness', function () { return {}; });
}());
