'use strict';
(function (root) {
  var MAX_BYTES = 107;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'spirit'; },
    ruleDescription: function () { return 'a path: spirit, then folders joined by dots, at most 107 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a path is a string');
      if (!/^spirit(\.[A-Za-z0-9_-]+)*$/.test(v)) no('a path starts with spirit, its folders joined by dots: spirit.app.desk');
      if (bytes(v) > MAX_BYTES) no('a path is at most ' + MAX_BYTES + ' bytes');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
