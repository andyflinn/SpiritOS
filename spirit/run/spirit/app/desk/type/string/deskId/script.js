'use strict';
(function (root) {
  var RE = /^goal\/G\d+(\.\d+)?$/;
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return 'goal/G1'; },
    ruleDescription: function () { return 'a Desk goal or item: goal/G<goal> or goal/G<goal>.<item>'; },
    isValid: function (v) {
      if (typeof v !== 'string' || !RE.test(v)) no('a Desk goal or item is goal/G<goal> or goal/G<goal>.<item>');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
