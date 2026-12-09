'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var parts = Promise.resolve(keepAnswer('spirit/element/fstat/script.js'));
  function create(host, opts) {
    var gone = false;
    var path = String((opts && opts.path) || '');
    parts.then(function () {
      if (gone) return;
      ANSWER['spirit/element/fstat/script.js'].create(host, { path: path });
      var frame = host.firstElementChild;
      if (frame && frame.style) frame.style.overflow = 'auto';
    });
    return { destroy: function () { gone = true; host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
