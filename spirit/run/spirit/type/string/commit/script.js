'use strict';
(function (root) {
  var RE = /^[0-9a-f]{7,40}$/;
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return '0000000'; },
    ruleDescription: function () { return 'a commit: 7 to 40 hex characters, lower case'; },
    isValid: function (v) {
      if (typeof v !== 'string' || !RE.test(v)) no('a commit is 7 to 40 hex characters, lower case');
      return true;
    },
  };
  if (typeof module === 'object' && module && module.exports) module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
