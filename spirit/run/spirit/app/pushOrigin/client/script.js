'use strict';
// spirit/run/spirit/app/pushOrigin/client/script.js
// WHAT A CLIENT KNOWS OF pushOrigin, IN ITS OWN FOLDER (goal/G41.28): nothing of its own. A cgi app holds a client, so it is a branch,
// spirit.app.pushOrigin (goal/G49.32); what its runs did goes out on its app's job. It keeps no rows and translates nothing.
(function family(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var D = typeof require === 'function' ? require('../../../script.js').requireScript('spirit/client/script.js') : given;
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) family(got, OUT); }); return; }
  D.handOut(OUT, D.makeFamily('spirit.app.pushOrigin', function () { return {}; }));
}());
