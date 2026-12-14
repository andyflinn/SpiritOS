'use strict';
(function () {
  var COMMON = window.spirit.requireScript('spirit/element/oneShotJobElement/script.js');
  function create(host, options) {
    var inner = null;
    var gone = false;
    Promise.resolve(COMMON).then(function (common) {
      if (gone) return;
      inner = common.create(host, { app: 'spirit/app/testicle/cognitive/job/gaps/script.js', button: options && options.button, quiet: options && options.quiet });
    });
    return { destroy: function () { gone = true; if (inner && typeof inner.destroy === 'function') inner.destroy(); inner = null; } };
  }
  module.exports = { create: create };
}());
