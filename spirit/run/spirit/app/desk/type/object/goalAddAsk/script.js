'use strict';
(function (root) {
  var MEMBERS = {"title":"spirit/type/string/description/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"title":"not described yet"}; },
    ruleDescription: function () { return "what spirit.app.desk.goal.add asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a goalAddAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a goalAddAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("goalAddAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
