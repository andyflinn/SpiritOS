'use strict';
(function (root) {
  var OPTIONS = ['', 'me', 'them'];
  function no(why) { throw new Error(why); }
  var T = {
    OPTIONS: OPTIONS,
    defaultValue: function () { return OPTIONS[0]; },
    ruleDescription: function () { return 'one of \'\', me, them'; },
    isValid: function (v) {
      if (OPTIONS.indexOf(v) === -1) no('the side a chat search keeps is one of \'\', me, them');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
