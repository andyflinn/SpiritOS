'use strict';
(function (root) {
  var T = {
    members: {
      "prompt": "spirit/type/string/fileContent/script.js",
      "temperature": "spirit/type/number/temperature/script.js?",
      "maxTokens": "spirit/type/number/count/script.js?",
      "replyType": "spirit/type/string/file/script.js?"
    },
    isPlace: function (path) { return /(^|\/)cognitive\/job\/[^/]+\.json$/.test(String(path)); },
    defaultValue: function () { return { "prompt": "Say hello." }; },
    ruleDescription: function () { return 'a cognitiveJob: the prompt, and optionally a temperature, a token limit and the type its answer must have'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
