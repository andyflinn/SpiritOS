'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/app/desk/type/string/deskId/script.js","text":"spirit/type/string/paragraph/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"goal/G1","text":"nothing written yet"}; },
    ruleDescription: function () { return "what spirit.app.desk.chat.add asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a chatAddAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a chatAddAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("chatAddAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
