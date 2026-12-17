'use strict';
(function (root) {
  var T = {
    members: {"effort": "spirit/type/string/effortName/script.js?", "budget": "spirit/type/number/integer/script.js?"},
    defaultValue: function () { return {}; },
    ruleDescription: function () { return 'a thinking: an effort, a name of the provider\'s list, and a budget, a whole number of tokens; each may be left out'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
