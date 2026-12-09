'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).catch(function () {});
  var S = window.spirit = window.spirit || {};
  keepAnswer('spirit/element/row/script.js');
  keepAnswer('spirit/element/testicleWords/script.js');

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
  function nameCell(p) { return '<span title="' + esc(p) + '">' + esc(ANSWER['spirit/element/testicleWords/script.js'].name(p)) + '</span>'; }

  var index = null;
  function create(row) {
    var R = ANSWER['spirit/element/row/script.js'];
    var r = row || {};
    index = index || R.index(function () {});
    return R.create({
      kind: 'testicle',
      key: String(r.key || ''),
      index: index,
      row: r,
      fields: [
        { name: 'verified', paint: function (v) { return ANSWER['spirit/element/testicleWords/script.js'].result(!!v.verified); } },
        { name: 'severity', paint: function (v) { return esc((Number(v.severity) || 0).toFixed(2)); } },
        { name: 'test', paint: function (v) { return esc(v.test); } },
        { name: 'script', paint: function (v) { return nameCell(v.script); } },
        { name: 'suite', paint: function (v) { return nameCell(v.suite); } },
      ],
      actions: [],
    });
  }

  module.exports = { create: create };
}());
