'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/search/app/list/script.js');
  function create(container, options) {
    return ANSWER['spirit/element/search/app/list/script.js'].create(container, options);
  }
  module.exports = { create: create };
}());
