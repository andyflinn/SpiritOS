'use strict';
(function (root) {
  var MEMBERS = {"to":"spirit/type/string/IDNew/script.js","text":"spirit/type/string/paragraph/script.js","re":"spirit/app/chat/type/object/lineRef/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"to":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ=","text":"nothing written yet"}; },
    ruleDescription: function () { return "what spirit.app.chat.line.write asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a lineWriteAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a lineWriteAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("lineWriteAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
