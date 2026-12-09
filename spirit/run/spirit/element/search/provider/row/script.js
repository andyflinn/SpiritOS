'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/provider/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var BRANCH = 'spirit/provider/script.js';
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/row/script.js');
  var ready = Promise.all([keepAnswer(BRANCH), Promise.resolve(window.spirit.readyPromise)]);
  function esc(s) { return window.spirit.escapeHtml(String(s == null ? '' : s)); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  function iconHtml(glyph) {
    if (!ANSWER['spirit/element/icon/script.js']) return esc(glyph);
    var hold = document.createElement('span');
    ANSWER['spirit/element/icon/script.js'].create(hold, { glyph: glyph });
    return hold.innerHTML;
  }
  function view(v) {
    return { id: String(v.id || ''), icon: String(v.icon || ''), label: String(v.label || ''), url: String(v.url || ''), unusable: !!v.unusable };
  }
  var kind = null;
  function dispatch(idx) {
    var off = null;
    var gone = false;
    ready.then(function () {
      if (gone) return;
      off = ANSWER[BRANCH].client.watch(function (key, v) { if (key && v) idx.forKey(key).forEach(function (el) { el.apply(view(v)); }); });
    });
    return function () { gone = true; if (off) off(); off = null; };
  }
  function create(row, mark) {
    var r = view(row || {});
    kind = kind || ANSWER['spirit/element/row/script.js'].index(dispatch);
    return ANSWER['spirit/element/row/script.js'].create({
      kind: 'provider',
      key: r.id,
      index: kind,
      row: r,
      fields: (typeof mark === 'function' ? [{ name: 'mark', paint: function (v) { return esc(mark(v)); } }] : []).concat([
        { name: 'icon', paint: function (v) { return iconHtml(v.icon); } },
        { name: 'label', paint: function (v) { return esc(v.label); } },
        { name: 'url', paint: function (v) { return esc(v.url); } },
        { name: 'unusable', paint: function (v) { return v.unusable ? '⚠️ unusable' : ''; } },
      ]),
    });
  }
  module.exports = { create: create };
}());
