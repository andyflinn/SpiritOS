'use strict';
(function () {
var EDITOR = 'spirit/element/cognitiveJobEditor/script.js';
  function create(container, opts) {
    var gone = false;
    var made = null;
    Promise.resolve(window.spirit.requireScript(EDITOR)).then(function (E) {
      if (!gone) made = E.create(container, opts || {});
    }, function () { if (!gone) container.textContent = 'The job editor could not be loaded.'; });
    return {
      destroy: function () {
        gone = true;
        if (made && typeof made.destroy === 'function') made.destroy();
        made = null;
        container.innerHTML = '';
      },
    };
  }
  module.exports = { create: create };
}());
