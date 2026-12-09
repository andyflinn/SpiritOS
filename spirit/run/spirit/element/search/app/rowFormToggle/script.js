'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  keepAnswer('spirit/element/rowForm/script.js');

  function create(host, options) {
    var o = options || {};
    var on = o.on === true;
    var words = String(o.words == null ? '' : o.words);
    var root = document.createElement('div');
    if (root.style) root.style.overflow = 'hidden';
    host.appendChild(root);
    function draw() {
      root.innerHTML = '';
      var f = ANSWER['spirit/element/rowForm/script.js'].create(root, { icon: on ? '🟢' : '🔴', button: '', press: function () { return typeof o.press === 'function' ? o.press() : undefined; } });
      ANSWER['spirit/element/icon/script.js'].create(f.button, { glyph: on ? '🔴' : '🟢' });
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
