'use strict';
(function () {
  window.spirit.requireScript('spirit/element/search/grant/list/script.js');
  function create(container, options) {
    return window.spirit.requireScript('spirit/element/search/grant/list/script.js').create(container, options);
  }
  module.exports = { create: create };
}());
