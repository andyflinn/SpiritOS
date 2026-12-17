'use strict';
(function (root) {
  var MEMBERS = {"to":"spirit/type/string/ID/script.js","text":"spirit/type/string/json/script.js","patienceMs":"spirit/type/number/integer/script.js?","kind":"spirit/type/string/word/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"to":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=","text":"{}"}; },
    ruleDescription: function () { return "what spirit.peer.post asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a postAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a postAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("postAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
