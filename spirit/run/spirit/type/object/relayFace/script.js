'use strict';
(function (root) {
  var T = {
    members: {"name": "spirit/type/string/fileContent/script.js", "email": "spirit/type/string/fileContent/script.js"},
    defaultValue: function () { return {"name": "", "email": ""}; },
    ruleDescription: function () { return 'a relayFace: its members are named in the type'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
