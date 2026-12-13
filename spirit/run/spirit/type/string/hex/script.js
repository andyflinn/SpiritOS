'use strict';
(function (root) {
  var MAX_BYTES = 64;
  var HEX = /^[0-9a-f]+$/;
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    defaultValue: function () { return '0'; },
    ruleDescription: function () { return 'a hash: the characters 0 to 9 and a to f, lower case, 1 to 64 of them'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a hash is a string');
      if (!HEX.test(v)) no('a hash is the characters 0 to 9 and a to f, lower case');
      if (v.length > MAX_BYTES) no('a hash is at most ' + MAX_BYTES + ' characters');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
