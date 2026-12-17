'use strict';
(function (root) {
  var MEMBERS = {"publicKey":"spirit/type/string/ID/script.js","myLabel":"spirit/type/string/labelSelect/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"publicKey":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=","myLabel":""}; },
    ruleDescription: function () { return "what spirit.contact.label asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a contactLabelAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a contactLabelAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("contactLabelAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
