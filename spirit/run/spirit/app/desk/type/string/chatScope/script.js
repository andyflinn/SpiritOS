'use strict';
(function (root) {
  var OPTIONS = ['', 'goal', 'items'];
  function no(why) { throw new Error(why); }
  var T = {
    OPTIONS: OPTIONS,
    defaultValue: function () { return OPTIONS[0]; },
    ruleDescription: function () { return 'one of \'\', goal, items'; },
    isValid: function (v) {
      if (OPTIONS.indexOf(v) === -1) no('the scope of a Desk chat search is one of \'\', goal, items');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
