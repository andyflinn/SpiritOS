'use strict';
(function (root) {
  var MAX_BYTES = 88;
  var FORM = /^[A-Za-z0-9+/]{86}==$/;
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: MAX_BYTES,
    FORM: FORM,
    defaultValue: function () { return 'A'.repeat(86) + '=='; },
    ruleDescription: function () { return 'a signature: 64 bytes in base64, 86 base64 characters and =='; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a signature is a string');
      if (!FORM.test(v)) no('a signature is 64 bytes in base64: 86 base64 characters, then ==');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
