'use strict';
// spirit/run/spirit/type/object/iconRow/script.js
// THE TYPE spirit.type.object.iconRow (goal/G49.35, the box: "the ony thing they share is a json-file format which should be a
// spirit.type.object.iconRow and spirit.type.string.glyph"; box v3: "one row of an icon set, its glyph
// (spirit/type/string/glyph/script.js) and its keywords, the words it is found by"): { glyph, keywords }, as the icons app's
// engine and the icon selector's list each read a row. An icon set file is such rows keyed by their glyph, { glyph: [keywords] }.
// The glyph is checked by its own type, through the spirit object's argument check (spirit.checkArgs), so its rule lives once;
// the keywords are a list of words, each a string with something in it. A type script.js is an object of static functions
// (goal/G48.4): defaultValue() passes its own check, isValid(v) answers true or throws. The same file on the node and on a page.
// Its test: ./test/script.js.
(function (root) {
  var FIELDS = {
    glyph: 'spirit/type/string/glyph/script.js',
  };
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    FIELDS: FIELDS,
    defaultValue: function () { return { glyph: '?', keywords: [] }; },
    ruleDescription: function () { return 'an icon row: glyph a glyph, keywords a list of words, and nothing else'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no('an icon row is an object');
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no('an icon row is checked by the spirit object, which is not loaded');
      var rest = {};
      Object.keys(v).forEach(function (k) { if (k !== 'keywords') rest[k] = v[k]; });
      var fault = sp.checkArgs('iconRow', FIELDS, rest);
      if (fault) no(fault.message);
      if (!Array.isArray(v.keywords)) no('an icon row\'s keywords are a list');
      v.keywords.forEach(function (w) { if (typeof w !== 'string' || !w.trim()) no('each keyword is a word'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
