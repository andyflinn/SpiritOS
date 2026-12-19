'use strict';
(function () {
  var parts = Promise.resolve(window.spirit.requireScript('spirit/element/fstat/script.js'));
  function create(host, opts) {
    var gone = false;
    var path = String((opts && opts.path) || '');
    parts.then(function () {
      if (gone) return;
      window.spirit.requireScript('spirit/element/fstat/script.js').create(host, { path: path });
      var frame = host.firstElementChild;
      if (frame && frame.style) frame.style.overflow = 'auto';
    });
    return { destroy: function () { gone = true; host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
