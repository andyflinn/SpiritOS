'use strict';
(function () {
  var face = window.spirit.requireScript('spirit/element/search/provider/script.js');
  if (face instanceof Error) face = null;
  module.exports = {
    create: function (container, options) {
      var made = null;
      var gone = false;
      var rated = Promise.resolve(window.spirit.requireScript('spirit/element/providerMark/script.js')).then(function (m) { return m.load(); }).catch(function () { return null; });
      Promise.all([face, rated]).then(function (got) { if (!gone) made = window.spirit.requireScript('spirit/element/search/provider/script.js').create(container, { face: 'pane', open: (options || {}).open, mark: got[1] || undefined }); });
      return { destroy: function () { gone = true; if (made) made.destroy(); made = null; } };
    },
  };
}());
