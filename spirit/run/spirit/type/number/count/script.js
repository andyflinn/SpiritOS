'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    MAX_BYTES: 15,
    defaultValue: function () { return 0; },
    ruleDescription: function () { return 'a count: a whole number of at least 0'; },
    isValid: function (v) {
      if (typeof v !== 'number' || !isFinite(v)) no('a count is a number');
      if (Math.floor(v) !== v) no('a count is a whole number');
      if (v < 0) no('a count is at least 0');
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
