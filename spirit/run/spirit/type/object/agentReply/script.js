'use strict';
(function (root) {
  var T = {
    members: { "head": { "job": "spirit/type/string/fileContent/script.js", "model": "spirit/type/string/fileContent/script.js", "provider": "spirit/type/string/fileContent/script.js", "mode": "spirit/type/string/fileContent/script.js", "why": "spirit/type/string/fileContent/script.js?", "startTime": "spirit/type/number/UTC/script.js", "executionTime": "spirit/type/number/count/script.js", "tokensIn": "spirit/type/number/count/script.js?", "tokensOut": "spirit/type/number/count/script.js?" }, "reply": "spirit/type/string/fileContent/script.js" },
    defaultValue: function () { return { "head": { "job": "", "model": "", "provider": "", "mode": "not answered", "startTime": 0, "executionTime": 0 }, "reply": "" }; },
    ruleDescription: function () { return 'an agentReply: a head saying the run and a reply, the answer text'; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) throw new Error('an object of the members named in this type');
      Object.keys(v).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(T.members, k)) throw new Error('no member ' + k + ' in this type'); });
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
