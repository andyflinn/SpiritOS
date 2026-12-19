'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  window.spirit.requireScript('spirit/element/search/app/list/script.js');
  function create(container, options) {
    return window.spirit.requireScript('spirit/element/search/app/list/script.js').create(container, options);
  }
  module.exports = { create: create };
}());
