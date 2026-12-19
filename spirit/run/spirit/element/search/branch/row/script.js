'use strict';
(function () {
  var S = window.spirit = window.spirit || {};
  window.spirit.requireScript('spirit/element/row/script.js');

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }

  var index = null;
  function create(row) {
    var r = row || {};
    var R = window.spirit.requireScript('spirit/element/row/script.js');
    if (R instanceof Error || typeof (R && R.then) === 'function') R = null;
    var name = String(r.name || r.key || '');
    index = index || R.index(function () {});
    return R.create({
      kind: 'branch',
      key: name,
      index: index,
      row: { name: name },
      fields: [{ name: 'name', paint: function (v) { return esc(v.name); } }],
      actions: [],
    });
  }

  module.exports = { create: create };
}());
