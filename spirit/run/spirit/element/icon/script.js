'use strict';
(function () {
  var REF = 100;
  var fits = Object.create(null);
  var pen = null;
  var font = '';
  var PICTO = /\p{Extended_Pictographic}/gu;
  function oneEmoji(glyph) {
    var n = (glyph.match(PICTO) || []).length - (glyph.match(/\u200D/g) || []).length;
    return n === 1 && glyph.replace(/[\p{Extended_Pictographic}\uFE0F\u200D\u{1F3FB}-\u{1F3FF}]/gu, '') === '';
  }
  function fitOf(glyph) {
    if (!glyph) return 1;
    if (oneEmoji(glyph)) glyph = '\u{1F600}';
    if (fits[glyph] !== undefined) return fits[glyph];
    var doc = typeof document !== 'undefined' ? document : null;
    if (!pen) {
      var c = doc && typeof doc.createElement === 'function' ? doc.createElement('canvas') : null;
      pen = c && typeof c.getContext === 'function' ? c.getContext('2d') : null;
      if (!pen) return 1;
      var body = doc.body || doc.documentElement;
      var face = body && typeof getComputedStyle === 'function' ? getComputedStyle(body).fontFamily : '';
      font = REF + 'px ' + (face || 'sans-serif');
    }
    pen.font = font;
    var w = pen.measureText(glyph).width;
    var f = w > REF ? REF / w : 1;
    fits[glyph] = f;
    return f;
  }

  function create(container, options) {
    var o = options || {};
    var size = Number(o.size) > 0 ? Number(o.size) : 1;
    var el = document.createElement('span');
    el.className = 'shell-icon';
    if (size !== 1) el.style.fontSize = size + 'em';
    var glyph = o.glyph == null ? '' : String(o.glyph);
    var fit = fitOf(glyph);
    if (fit < 1) {
      var inner = document.createElement('span');
      inner.style.fontSize = (Math.floor(fit * 1000) / 1000) + 'em';
      inner.textContent = glyph;
      el.appendChild(inner);
    } else el.textContent = glyph;
    container.appendChild(el);
    return el;
  }

  module.exports = { create: create };
}());
