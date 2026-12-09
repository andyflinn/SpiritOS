'use strict';
(function (root) {
  var MEMBERS = {
    glyph: 'spirit/type/string/glyph/script.js',
    keywords: ['spirit/type/string/label/script.js'],
  };
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return { glyph: '?', keywords: [] }; },
    ruleDescription: function () { return 'an icon row: glyph a glyph, keywords a list of words, and nothing else'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no('an icon row is an object');
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no('an icon row is checked by the spirit object, which is not loaded');
      var fault = sp.checkArgs('iconRow', MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
