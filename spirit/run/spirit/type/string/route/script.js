'use strict';
(function (root) {
  var MAX_BYTES = 260;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  function word() { var S = (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); return S.requireScript('spirit/type/string/word/script.js'); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'spirit'; },
    ruleDescription: function () { return 'a route: words joined by dots, at most 260 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a route is a string');
      if (bytes(v) > MAX_BYTES) no('a route is at most ' + MAX_BYTES + ' bytes');
      var W = word();
      v.split('.').forEach(function (step) { W.isValid(step); });
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
