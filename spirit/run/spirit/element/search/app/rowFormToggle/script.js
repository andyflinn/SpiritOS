'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  window.spirit.requireScript('spirit/element/rowForm/script.js');

  function create(host, options) {
    var o = options || {};
    var on = o.on === true;
    var words = String(o.words == null ? '' : o.words);
    var root = document.createElement('div');
    if (root.style) root.style.overflow = 'hidden';
    host.appendChild(root);
    function draw() {
      root.innerHTML = '';
      var f = window.spirit.requireScript('spirit/element/rowForm/script.js').create(root, { icon: on ? '🟢' : '🔴', button: '', press: function () { return typeof o.press === 'function' ? o.press() : undefined; } });
      window.spirit.requireScript('spirit/element/icon/script.js').create(f.button, { glyph: on ? '🔴' : '🟢' });
      f.span.textContent = words;
    }
    draw();
    return {
      root: root,
      set: function (now, said) {
        var nextOn = now === true;
        var nextWords = said !== undefined ? String(said == null ? '' : said) : words;
        if (nextOn === on && nextWords === words) return;
        on = nextOn;
        words = nextWords;
        draw();
      },
      destroy: function () { host.innerHTML = ''; },
    };
  }

  module.exports = { create: create };
}());
