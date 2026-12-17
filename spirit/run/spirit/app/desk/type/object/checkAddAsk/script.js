'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/app/desk/type/string/deskId/script.js","kind":"spirit/app/desk/type/string/checkKind/script.js","words":"spirit/app/desk/type/string/paragraphSelect/script.js","test":"spirit/type/string/fileSelect/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"goal/G1","kind":"C","words":"","test":""}; },
    ruleDescription: function () { return "what spirit.app.desk.check.add asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a checkAddAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a checkAddAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("checkAddAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
