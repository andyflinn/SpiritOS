'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  var parts = Promise.resolve(keepAnswer('spirit/element/icon/script.js'));

  function create(container, options) {
    var o = options || {};
    var gone = false;
    var tile = document.createElement('div');
    tile.className = 'stat-tile';
    tile.style.overflow = 'hidden';
    tile.setAttribute('data-tile', String(o.label == null ? '' : o.label));
    tile.setAttribute('data-mode', 'tile');
    var value = document.createElement('div');
    value.className = 'value';
    value.textContent = o.value == null ? '–' : String(o.value);
    var label = document.createElement('div');
    label.className = 'label';
    label.textContent = o.label == null ? '' : String(o.label);
    tile.appendChild(value);
    tile.appendChild(label);
    container.appendChild(tile);
    parts.then(function () {
      if (gone) return;
      var holder = document.createElement('span');
      ANSWER['spirit/element/icon/script.js'].create(holder, { glyph: o.icon == null ? '' : String(o.icon), size: 1.5 });
      while (holder.firstChild) tile.insertBefore(holder.firstChild, value);
    });
    return {
      set: function (v) { if (!gone) value.textContent = v == null ? '–' : String(v); },
      destroy: function () {
        gone = true;
        if (tile.parentNode) tile.parentNode.removeChild(tile);
      },
    };
  }

  module.exports = { create: create };
}());
