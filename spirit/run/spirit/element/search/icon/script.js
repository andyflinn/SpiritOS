'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/search/icon/list/script.js');
  function create(container, options) {
    var o = options || {};
    var exclude = Array.isArray(o.exclude) ? o.exclude.map(String) : [];
    var root = document.createElement('div');
    root.className = 'icon-selector';
    if (root.style) root.style.overflow = 'hidden';
    root.value = String(o.value || '');
    root.row = null;
    container.appendChild(root);
    var list = ANSWER['spirit/element/search/icon/list/script.js'].create(root, {
      face: o.face === 'pane' ? 'pane' : 'dropdown',
      placeholder: root.value || o.placeholder,
      all: o.all,
      empty: o.empty,
      visible: exclude.length ? function (row) { return !row || exclude.indexOf(String(row.glyph || row.key || '')) === -1; } : undefined,
      pick: function (row, glyph) {
        root.value = String(glyph || '');
        root.row = row || null;
        root.dispatchEvent(new Event('change', { bubbles: true }));
      },
    });
    root.refresh = function () { list.refresh(); };
    root.redraw = function () { list.redraw(); };
    root.destroy = function () { list.destroy(); if (root.parentNode) root.parentNode.removeChild(root); };
    return root;
  }
  module.exports = { create: create };
}());
