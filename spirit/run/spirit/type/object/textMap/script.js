'use strict';
(function (root) {
  function no(why) { throw new Error(why); }
  var T = {
    defaultValue: function () { return {}; },
    ruleDescription: function () { return 'a map of names, each with its text'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no('a text map is an object');
      Object.keys(v).forEach(function (k) { if (typeof v[k] !== 'string') no('a text map holds texts, and ' + k + ' is not one'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
