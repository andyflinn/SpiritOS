'use strict';
(function (root) {
  var MAX_BYTES = 64;
  function no(why) { throw new Error(why); }
  function label() { var S = (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); return S.requireScript('spirit/type/string/label/script.js'); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'the intro'; },
    ruleDescription: function () { return 'a link label: a label with no curly brace, so the first closing brace ends the tag; at most 64 bytes'; },
    isValid: function (v) {
      label().isValid(v);
      if (v.indexOf('{') !== -1 || v.indexOf('}') !== -1) no('a link label holds no curly brace');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
