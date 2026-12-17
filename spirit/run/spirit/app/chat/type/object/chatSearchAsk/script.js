'use strict';
(function (root) {
  var MEMBERS = {"peer":"spirit/type/string/IDNew/script.js","text":"spirit/type/string/descriptionSelect/script.js?","who":"spirit/app/chat/type/string/chatWho/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"peer":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ="}; },
    ruleDescription: function () { return "what spirit.app.chat.chat.search asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a chatSearchAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a chatSearchAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("chatSearchAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
