'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/type/string/IDNew/script.js","icon":"spirit/type/string/glyph/script.js","label":"spirit/type/string/label/script.js","url":"spirit/type/string/URL/script.js","plugin":"spirit/type/string/wordSelect/script.js","secretsSet":["spirit/type/string/word/script.js"],"unusable":"spirit/type/boolean/script.js","refuseMultipleRequests":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","icon":"?","label":"new","url":"http://127.0.0.1:45440","plugin":"","secretsSet":[],"unusable":false,"refuseMultipleRequests":false}; },
    ruleDescription: function () { return "one provider, without its secrets: which secrets are set"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a providerRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a providerRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("providerRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
