'use strict';
(function (root) {
  var MEMBERS = {"url":"spirit/type/string/URL/script.js","method":"spirit/type/string/httpMethod/script.js?","headers":"spirit/type/object/textMap/script.js?","body":"spirit/type/string/fileContent/script.js?","timeoutMs":"spirit/type/number/integer/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"url":"http://127.0.0.1:45441"}; },
    ruleDescription: function () { return "what spirit.net.fetch asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a fetchAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a fetchAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("fetchAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
