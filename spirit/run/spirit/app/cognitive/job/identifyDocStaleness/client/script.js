'use strict';
(function client(given, out) {
  var OUT = out || {};
  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;
  var D = typeof require === 'function' ? require('../../../../../script.js').requireScript('spirit/client/script.js') : given;
  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) client(got, OUT); }); return; }
  D.makeStore(OUT, 'spirit.app.cognitive.job.identifyDocStaleness', function () { return {}; });
}());
