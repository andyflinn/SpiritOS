'use strict';
(function (root) {
  var T = {
    members: {"type": "spirit/type/string/label/script.js"},
    defaultValue: function () { return { type: 'json_object' }; },
    ruleDescription: function () { return 'a response format: its type, the third party own text for it (json_object for a reply in JSON), not checked as one of our words'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
