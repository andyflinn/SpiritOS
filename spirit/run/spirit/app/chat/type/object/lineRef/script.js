'use strict';
(function (root) {
  var T = {
    members: { writer: 'spirit/type/string/IDNewSelect/script.js', seq: 'spirit/type/number/integer/script.js' },
    defaultValue: function () { return { writer: 'MCowBQYDK2VwAyEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=', seq: 1 }; },
    ruleDescription: function () { return 'the line a line answers: writer, the key of its writer, empty for none, and seq, its number'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
