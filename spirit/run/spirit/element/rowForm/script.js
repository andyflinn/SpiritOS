'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/element/icon/script.js'); window.spirit.requireScript('spirit/element/busyButton/script.js'); }

  function create(container, options) {
    var o = options || {};
    var root = document.createElement('div');
    root.className = 'shell-bubble shell-row-form';
    root.style.overflow = 'clip';
    window.spirit.requireScript('spirit/element/icon/script.js').create(root, { glyph: o.icon == null ? '' : String(o.icon) });
    var span = document.createElement('span');
    span.className = 'shell-row-form-span';
    root.appendChild(span);
    var button = document.createElement('button');
    button.type = 'button';
    button.textContent = o.button == null ? '' : String(o.button);
    root.appendChild(button);
    window.spirit.requireScript('spirit/element/busyButton/script.js').attach(button, { run: function () { return typeof o.press === 'function' ? o.press() : undefined; } });
    container.appendChild(root);
    return { root: root, span: span, button: button };
  }

  module.exports = { create: create };
}());
