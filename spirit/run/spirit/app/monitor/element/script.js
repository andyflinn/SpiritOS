'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/element/monitor/job/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var S = window.spirit = window.spirit || {};
  var parts = Promise.resolve(window.spirit.requireScript('spirit/element/monitor/job/script.js'));

  function create(container) {
    var gone = false;
    var shown = null;
    parts.then(function () {
      if (gone) return;
      shown = window.spirit.requireScript('spirit/element/monitor/job/script.js').create(container);
    });
    return {
      destroy: function () {
        gone = true;
        if (shown) shown.destroy();
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
