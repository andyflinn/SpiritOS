'use strict';
(function () {
  var parts = Promise.resolve(window.spirit.requireScript('spirit/element/fstat/script.js'));
  function create(host, opts) {
    var gone = false;
    var path = String((opts && opts.path) || '');
    parts.then(function (fstat) {
      if (gone) return;
      if (fstat instanceof Error) { host.textContent = fstat.message; return; }
      fstat.create(host, { path: path });
      var frame = host.firstElementChild;
      if (frame && frame.style) frame.style.overflow = 'auto';
    });
    return { destroy: function () { gone = true; host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
