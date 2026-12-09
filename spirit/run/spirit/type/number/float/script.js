'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return 0; },
    ruleDescription: function () { return 'a float: a finite number, with or without a fractional part'; },
    isValid: function (v) {
      if (typeof v !== 'number') no('a float is a number');
      if (!isFinite(v)) no('a float is finite');
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
