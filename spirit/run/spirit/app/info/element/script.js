'use strict';
(function () {
  var S = window.spirit = window.spirit || {};
  var parts = window.spirit.requireScript('spirit/element/nodeInfo/script.js');

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var made = null;
    container.innerHTML = '';
    Promise.resolve(parts).then(function (m) {
      if (m instanceof Error) throw m;
      if (gone) return;
      made = window.spirit.requireScript('spirit/element/nodeInfo/script.js').create(container, { open: o.open });
    }).then(null, function (e) { if (!gone) container.textContent = (e && e.message) || 'Info could not be loaded.'; });
    return {
      destroy: function () {
        gone = true;
        if (made) made.destroy();
        made = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
