'use strict';
(function (root) {
  var MEMBERS = {"goal":"spirit/app/desk/type/string/deskId/script.js","title":"spirit/type/string/label/script.js","blocks":"spirit/app/desk/type/string/deskIdSelect/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"goal":"goal/G1","title":"new"}; },
    ruleDescription: function () { return "what spirit.app.desk.item.add asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a itemAddAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a itemAddAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("itemAddAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
