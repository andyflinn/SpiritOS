'use strict';
(function () {
  window.spirit.requireScript('spirit/element/icon/script.js');

  function create(row, opts) {
    var r = row || {};
    var o = opts || {};
    var key = String(r.key || r.path || '');
    var n = document.createElement('div');
    n.className = 'app-icon';
    n.setAttribute('data-key', key);
    var icon = document.createElement('span');
    icon.className = 'icon';
    var I = window.spirit.requireScript('spirit/element/icon/script.js');
    if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
    if (I && typeof I.create === 'function') I.create(icon, { glyph: String(o.icon || '') });
    else icon.textContent = String(o.icon || '');
    var bar = document.createElement('div');
    bar.className = 'tile-bar';
    var label = document.createElement('span');
    label.className = 'label';
    label.textContent = key.slice(key.lastIndexOf('/') + 1);
    n.appendChild(icon);
    n.appendChild(bar);
    n.appendChild(label);
    n.addEventListener('click', function () { if (typeof o.press === 'function') o.press(r, key); });
    return n;
  }

  module.exports = { create: create };
}());
