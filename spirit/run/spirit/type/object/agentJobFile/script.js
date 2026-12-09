'use strict';
(function (root) {
  var T = {
    members: { "word": "spirit/type/string/word/script.js", "file": "spirit/type/string/file/script.js" },
    defaultValue: function () { return { "word": "docs", "file": "untitled" }; },
    ruleDescription: function () { return 'an agentJobFile: the word that marks a file in the job text, and the file'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
