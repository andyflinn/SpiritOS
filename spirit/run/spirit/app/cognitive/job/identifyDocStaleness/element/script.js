'use strict';
(function () {
  var COMMON = window.spirit.requireScript('spirit/element/oneShotJobElement/script.js');
  function create(host) {
    var inner = null;
    var gone = false;
    Promise.resolve(COMMON).then(function (common) {
      if (gone) return;
      inner = common.create(host, { app: 'spirit/app/cognitive/job/identifyDocStaleness/script.js' });
    });
    return { destroy: function () { gone = true; if (inner && typeof inner.destroy === 'function') inner.destroy(); inner = null; } };
  }
  module.exports = { create: create };
}());
