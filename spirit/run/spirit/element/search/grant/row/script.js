'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/armingButton/script.js');
  var parts = Promise.all(['spirit/element/row/script.js', 'spirit/element/armingButton/script.js'].map(function (p) {
    return window.spirit.requireScript ? window.spirit.requireScript(p) : null;
  }));
  function keyOf(key, path) { return String(key) + '\n' + String(path); }

  var tables = {};
  function tableOf(g) {
    var b = String((g.branch && g.branch.path) || g.branch);
    if (tables[b]) return tables[b];
    tables[b] = { index: null, dispatch: dispatch };
    function dispatch(idx) {
      return g.watch(function (key, v) {
        if (!key || !v) return;
        idx.forKey(key).forEach(function (el) { el.apply({ label: String(v[g.label] || '') }); });
      });
    }
    return tables[b];
  }
  function indexOf(g) {
    var t = tableOf(g);
    t.index = t.index || ANSWER['spirit/element/row/script.js'].index(t.dispatch);
    return t.index;
  }

  function esc(s) {
    var f = window.spirit && spirit.escapeHtml;
    return f ? f(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function create(row, opts) {
    var o = opts || {};
    var g = o.grants;
    var configured = !!(g && g.branch && g.key && g.label && typeof g.revoke === 'function' && typeof g.watch === 'function');
    var r = configured ? (row || {}) : {};
    var key = configured ? r[g.key] : '';
    var label = configured ? r[g.label] : '';
    var revoke = configured ? [{ name: 'revoke', paint: function () { return '<button type="button" class="gr-revoke" data-action="revoke">Revoke</button>'; } }] : [];
    var el = ANSWER['spirit/element/row/script.js'].create({
      kind: 'grant',
      key: keyOf(key, r.path),
      index: configured ? indexOf(g) : null,
      row: { key: String(key || ''), path: String(r.path || ''), label: String(label || '') },
      fields: [
        { name: 'name', from: ['label'], paint: function (v) { return '<span style="white-space:nowrap">' + esc(v.label) + '</span>'; } },
        { name: 'path', paint: function (v) { return '<span style="white-space:nowrap">' + esc(v.path) + '</span>'; } },
      ].concat(revoke),
      actions: configured ? [
        { name: 'revoke', label: 'Revoke', run: function (it) { return g.revoke(it.row.key, it.row.path); } },
      ] : [],
    });
    var mount = el.mount;
    el.mount = function (hosts) {
      var h = hosts || {};
      mount(h);
      function controls() {
        var b = h.revoke && typeof h.revoke.querySelector === 'function' ? h.revoke.querySelector('[data-action="revoke"]') : null;
        if (b) ANSWER['spirit/element/armingButton/script.js'].attach(b, { label: 'Revoke', run: function () { return el.act('revoke', {}); } });
      }
      if (ANSWER['spirit/element/armingButton/script.js']) controls(); else parts.then(controls);
      return el;
    };
    return el;
  }

  module.exports = { create: create };
}());
