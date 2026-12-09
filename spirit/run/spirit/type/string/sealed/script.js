'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return 'c2VhbGVk'; },
    ruleDescription: function () { return 'sealed bytes as a text, never empty'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('sealed bytes are a text');
      if (!v) no('sealed bytes are not empty');
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
