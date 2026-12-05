'use strict';
// spirit/run/spirit/app/provider/element/script.js
// THE PROVIDERS APP (goal/G49.47, box v19, point 16: "a wrapper app and elements in spirit/element/"). A WRAPPER: it only mounts
// the provider search, spirit/element/search/provider/script.js, handing it its stack's open.
//
//   spirit.app.provider.element.create(container, { open }) -> { destroy() }
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var face = keepAnswer('spirit/element/search/provider/script.js');
  module.exports = {
    create: function (container, options) {
      var made = null;
      var gone = false;
      Promise.resolve(face).then(function () { if (!gone) made = ANSWER['spirit/element/search/provider/script.js'].create(container, { face: 'pane', open: (options || {}).open }); });
      return { destroy: function () { gone = true; if (made) made.destroy(); made = null; } };
    },
  };
}());
