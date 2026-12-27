'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return 'answered'; },
    ruleDescription: function () { return 'a mode: answered, cut short or not answered'; },
    isValid: function (v) {
      if (typeof v !== 'string') no('a mode is a string');
      if (['answered', 'cut short', 'not answered'].indexOf(v) === -1) no('a mode is answered, cut short or not answered');
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
