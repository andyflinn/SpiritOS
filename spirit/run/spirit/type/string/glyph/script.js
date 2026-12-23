'use strict';
(function (root) {
  var MAX_BYTES = 32;
  var encoder = null;
  var segmenter = null;
  function bytes(s) { encoder = encoder || new TextEncoder(); return encoder.encode(s).length; }
  function no(why) { throw new Error(why); }
  function count(s) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') { segmenter = segmenter || new Intl.Segmenter(undefined, { granularity: 'grapheme' }); var n = 0; var it = segmenter.segment(s)[Symbol.iterator](); while (!it.next().done) n += 1; return n; }
    return Array.from(s).length;
  }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return '?'; },
    ruleDescription: function () { return 'a glyph: one character, at most 32 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string' || !v.trim()) no('a glyph is needed');
      var s = v.trim();
      if (count(s) > 1) no('a glyph is one character');
      if (bytes(s) > MAX_BYTES) no('a glyph is at most ' + MAX_BYTES + ' bytes');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
