'use strict';
(function (root) {
  var MEMBERS = {"from":"spirit/type/string/IDNew/script.js","to":"spirit/type/string/IDNew/script.js?","text":"spirit/type/string/fileContent/script.js","sig":"spirit/type/string/signature/script.js","budgetMs":"spirit/type/number/integer/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"from":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=","text":"","sig":"AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=="}; },
    ruleDescription: function () { return "what spirit.relay.card and 14 more verbs ask for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a cardAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a cardAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("cardAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
