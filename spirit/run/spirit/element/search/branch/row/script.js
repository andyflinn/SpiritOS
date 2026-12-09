'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  keepAnswer('spirit/element/row/script.js');

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }

  var index = null;
  function create(row) {
    var r = row || {};
    var R = ANSWER['spirit/element/row/script.js'];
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
