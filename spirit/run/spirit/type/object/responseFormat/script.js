'use strict';
(function (root) {
  var T = {
    members: {"type": "spirit/type/string/word/script.js"},
    defaultValue: function () { return { type: 'json_object' }; },
    ruleDescription: function () { return 'a response format: its type, a word, json_object for a reply in JSON'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
