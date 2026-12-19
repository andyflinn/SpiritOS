'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  var S = window.spirit = window.spirit || {};
  window.spirit.requireScript('spirit/element/row/script.js');
  window.spirit.requireScript('spirit/element/testicleWords/script.js');

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }
  function nameCell(p) { return '<span title="' + esc(p) + '">' + esc(window.spirit.requireScript('spirit/element/testicleWords/script.js').name(p)) + '</span>'; }

  var index = null;
  function create(row) {
    var R = window.spirit.requireScript('spirit/element/row/script.js');
    if (R instanceof Error || typeof (R && R.then) === 'function') R = null;
    var r = row || {};
    index = index || R.index(function () {});
    return R.create({
      kind: 'testicle',
      key: String(r.key || ''),
      index: index,
      row: r,
      fields: [
        { name: 'verified', paint: function (v) { return window.spirit.requireScript('spirit/element/testicleWords/script.js').result(!!v.verified); } },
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
