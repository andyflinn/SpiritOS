'use strict';
(function (root) {
  var MAX_BYTES = 32;
  var NAME = /^[a-z][A-Za-z]*$/;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'off'; },
    ruleDescription: function () { return 'an effort name: letters, a small one first, camel case allowed, 1 to 32 of them'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('an effort name is a string');
      if (!NAME.test(v)) no('an effort name is letters a to z, a small one first, camel case allowed');
      if (bytes(v) > MAX_BYTES) no('an effort name is at most ' + MAX_BYTES + ' bytes');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
