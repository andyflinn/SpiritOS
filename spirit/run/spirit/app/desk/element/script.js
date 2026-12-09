'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/desk/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/desk/script.js')).catch(function () {});
  var S = window.spirit;
  keepAnswer('spirit/app/desk/element/desk/script.js');
  module.exports = {
    create: function (container, opts) {
      return ANSWER['spirit/app/desk/element/desk/script.js'].create(container, opts || {});
    },
  };
}());
