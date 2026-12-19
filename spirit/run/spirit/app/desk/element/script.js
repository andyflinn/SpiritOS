'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/desk/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/desk/script.js')).catch(function () {});
  var S = window.spirit;
  window.spirit.requireScript('spirit/app/desk/element/desk/script.js');
  module.exports = {
    create: function (container, opts) {
      return window.spirit.requireScript('spirit/app/desk/element/desk/script.js').create(container, opts || {});
    },
  };
}());
