'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/provider/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var BRANCH = 'spirit/provider/script.js';
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/row/script.js');
  var ready = Promise.all([window.spirit.requireScript(BRANCH), Promise.resolve(window.spirit.readyPromise)]);
  function esc(s) { return window.spirit.escapeHtml(String(s == null ? '' : s)); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  function iconHtml(glyph) {
    if (!(typeof window.spirit.requireScript('spirit/element/icon/script.js').create === 'function')) return esc(glyph);
    var hold = document.createElement('span');
    window.spirit.requireScript('spirit/element/icon/script.js').create(hold, { glyph: glyph });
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
      off = window.spirit.requireScript(BRANCH).client.watch(function (key, v) { if (key && v) idx.forKey(key).forEach(function (el) { el.apply(view(v)); }); });
    });
    return function () { gone = true; if (off) off(); off = null; };
  }
  function create(row, mark) {
    var r = view(row || {});
    kind = kind || window.spirit.requireScript('spirit/element/row/script.js').index(dispatch);
    return window.spirit.requireScript('spirit/element/row/script.js').create({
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
