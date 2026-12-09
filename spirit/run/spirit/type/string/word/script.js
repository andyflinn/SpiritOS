'use strict';
(function (root) {
  var MAX_BYTES = 32;
  var WORD = /^[A-Za-z0-9._-]+$/;
  function bytes(s) { return new TextEncoder().encode(s).length; }
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return 'word'; },
    ruleDescription: function () { return 'a word: letters, digits, dots, underscores or dashes, at most 32 bytes'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a word is a string');
      if (!WORD.test(v)) no('a word is letters, digits, dots, underscores or dashes');
      if (bytes(v) > MAX_BYTES) no('a word is at most ' + MAX_BYTES + ' bytes');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
