'use strict';

(function () {
  function createAppHeader() {
    var div = document.createElement('div');
    div.style.overflow = 'hidden';
    div.style.position = 'sticky';
    div.style.top = '0px';
    div.style.zIndex = '2';
    div.style.background = '#1a1a2e';
    return div;
  }

  module.exports = { create: function (container) { var div = createAppHeader(); container.appendChild(div); return div; } };
})();
