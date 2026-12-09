'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return Date.now(); },
    ruleDescription: function () { return 'a UTC date: whole milliseconds since 1970'; },
    isValid: function (v) {
      if (typeof v !== 'number' || !isFinite(v)) no('a UTC date is a number, milliseconds since 1970');
      if (Math.floor(v) !== v) no('a UTC date is whole milliseconds');
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
