'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  var parts = keepAnswer('spirit/element/nodeInfo/script.js');

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var made = null;
    container.innerHTML = '';
    parts.then(function () {
      if (gone) return;
      made = ANSWER['spirit/element/nodeInfo/script.js'].create(container, { open: o.open });
    }, function () { if (!gone) container.textContent = 'Info could not be loaded.'; });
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
