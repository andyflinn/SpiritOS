'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/row/script.js');
  if (window.spirit.requireScript) ['spirit/element/row/script.js', 'spirit/element/icon/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  var icons = null;

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function iconHtml(glyph) {
    var I = window.spirit.requireScript('spirit/element/icon/script.js');
    if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
    if (!I || typeof I.create !== 'function' || typeof document === 'undefined') return esc(glyph);
    var hold = document.createElement('span');
    I.create(hold, { glyph: glyph });
    return hold.innerHTML;
  }
  function index() { icons = icons || window.spirit.requireScript('spirit/element/row/script.js').index(function () {}); return icons; }

  function create(row) {
    var r = row || {};
    var glyph = String(r.glyph || r.key || '');
    return window.spirit.requireScript('spirit/element/row/script.js').create({
      kind: 'icon',
      key: glyph,
      index: index(),
      row: { glyph: glyph, keywords: Array.isArray(r.keywords) ? r.keywords.slice() : [] },
      fields: [
        { name: 'glyph', paint: function (v) { return '<span style="font-size:1.3em">' + iconHtml(v.glyph) + '</span>'; } },
        { name: 'keywords', paint: function (v) { return esc(v.keywords.join(', ')); } },
      ],
      actions: [],
    });
  }

  module.exports = { create: create };
}());
