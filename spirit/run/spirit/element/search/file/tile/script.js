'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/icon/script.js');

  function create(row, opts) {
    var r = row || {};
    var o = opts || {};
    var key = String(r.key || r.path || '');
    var n = document.createElement('div');
    n.className = 'app-icon';
    n.setAttribute('data-key', key);
    var icon = document.createElement('span');
    icon.className = 'icon';
    var I = ANSWER['spirit/element/icon/script.js'];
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
