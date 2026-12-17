'use strict';
(function (root) {
  var MEMBERS = {"offer":"spirit/type/string/IDNewSelect/script.js?","body":{"model":"spirit/type/string/description/script.js?","stream":"spirit/type/boolean/script.js?","messages":[{"role":"spirit/type/string/word/script.js","content":"spirit/type/string/fileContent/script.js"}],"max_tokens":"spirit/type/number/integer/script.js?","temperature":"spirit/type/number/float/script.js?","thinking":"spirit/type/object/thinking/script.js?","response_format":"spirit/type/object/responseFormat/script.js?"}};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"body":{"messages":[]}}; },
    ruleDescription: function () { return "what spirit.api.openaichat.complete asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a completeAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a completeAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("completeAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
