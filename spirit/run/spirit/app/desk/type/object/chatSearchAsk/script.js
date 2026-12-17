'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/app/desk/type/string/deskId/script.js","text":"spirit/type/string/descriptionSelect/script.js","by":"spirit/app/desk/type/string/wordSelect/script.js","since":"spirit/type/number/UTC/script.js","before":"spirit/type/number/UTC/script.js","scope":"spirit/app/desk/type/string/chatScope/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"goal/G1","text":"","by":"","since":1797492815283,"before":1797492815283,"scope":""}; },
    ruleDescription: function () { return "what spirit.app.desk.chat.search asks for"; },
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
