'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/ID/script.js","email":"spirit/type/string/email/script.js","code":"spirit/type/string/label/script.js?","link":"spirit/type/string/URL/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=","email":"nobody@example.com"}; },
    ruleDescription: function () { return "what spirit.contact.join asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a joinAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a joinAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("joinAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
