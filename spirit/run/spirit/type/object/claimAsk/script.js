'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/ID/script.js","name":"spirit/type/string/label/script.js","invite":"spirit/type/string/label/script.js?","inviteLabel":"spirit/type/string/label/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=","name":"new"}; },
    ruleDescription: function () { return "what spirit.contact.claim asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a claimAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a claimAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("claimAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
