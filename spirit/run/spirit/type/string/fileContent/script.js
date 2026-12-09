'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return ''; },
    ruleDescription: function () { return 'a file\'s content: any text, empty too, of any length'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a file\'s content is a string');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
