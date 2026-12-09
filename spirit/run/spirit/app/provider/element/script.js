'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var face = keepAnswer('spirit/element/search/provider/script.js');
  module.exports = {
    create: function (container, options) {
      var made = null;
      var gone = false;
      var rated = Promise.resolve(window.spirit.requireScript('spirit/element/providerMark/script.js')).then(function (m) { return m.load(); }).catch(function () { return null; });
      Promise.all([face, rated]).then(function (got) { if (!gone) made = ANSWER['spirit/element/search/provider/script.js'].create(container, { face: 'pane', open: (options || {}).open, mark: got[1] || undefined }); });
      return { destroy: function () { gone = true; if (made) made.destroy(); made = null; } };
    },
  };
}());
