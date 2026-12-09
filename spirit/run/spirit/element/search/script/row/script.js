'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/element/row/script.js');
  var S = window.spirit = window.spirit || {};

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
  function classOf(r) { return r && r.browserOnly ? 'browser' : r && r.nodeOnly ? 'node' : ''; }

  var index = null;
  function create(row) {
    var R = ANSWER['spirit/element/row/script.js'];
    var r = row || {};
    index = index || R.index(function () {});
    return R.create({
      kind: 'script',
      key: String(r.name || r.key || ''),
      index: index,
      row: r,
      fields: [
        { name: 'name', paint: function (v) { return esc(v.name); } },
        { name: 'class', paint: function (v) { var c = classOf(v); return c ? '<span class="script-class">' + esc(c) + '</span>' : ''; } },
      ],
      actions: [],
    });
  }

  module.exports = { create: create, classOf: classOf };
}());
