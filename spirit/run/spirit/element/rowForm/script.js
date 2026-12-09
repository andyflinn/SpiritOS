'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') { keepAnswer('spirit/element/icon/script.js'); keepAnswer('spirit/element/busyButton/script.js'); }

  function create(container, options) {
    var o = options || {};
    var root = document.createElement('div');
    root.className = 'shell-bubble shell-row-form';
    root.style.overflow = 'clip';
    ANSWER['spirit/element/icon/script.js'].create(root, { glyph: o.icon == null ? '' : String(o.icon) });
    var span = document.createElement('span');
    span.className = 'shell-row-form-span';
    root.appendChild(span);
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = o.button == null ? '' : String(o.button);
    root.appendChild(button);
    ANSWER['spirit/element/busyButton/script.js'].attach(button, { run: function () { return typeof o.press === 'function' ? o.press() : undefined; } });
    container.appendChild(root);
    return { root: root, span: span, button: button };
  }

  module.exports = { create: create };
}());
