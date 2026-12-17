'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: 8,
    defaultValue: function () { return -1; },
    ruleDescription: function () { return 'a temperature: 0 to 2, or -1 for none'; },
    isValid: function (v) {
      if (typeof v !== 'number' || !isFinite(v)) no('a temperature is a number');
      if (v !== -1 && (v < 0 || v > 2)) no('a temperature is from 0 to 2, or -1 for none');
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
