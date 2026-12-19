'use strict';
(function () {
  window.spirit.requireScript('spirit/element/search/file/list/script.js');
  function create(container, options) {
    return window.spirit.requireScript('spirit/element/search/file/list/script.js').create(container, options);
  }
  module.exports = { create: create };
}());
