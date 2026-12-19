'use strict';
(function () {
  var S = window.spirit = window.spirit || {};
  var face = window.spirit.requireScript('spirit/element/search/job/script.js');
  if (face instanceof Error) face = null;
  module.exports = {
    create: function (container, options) {
      var made = null;
      var gone = false;
      Promise.resolve(face).then(function () { if (!gone) made = window.spirit.requireScript('spirit/element/search/job/script.js').create(container, { open: (options || {}).open }); });
      return { destroy: function () { gone = true; if (made) made.destroy(); made = null; } };
    },
  };
}());
