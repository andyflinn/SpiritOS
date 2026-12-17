'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/app/desk/type/string/deskIdSelect/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":""}; },
    ruleDescription: function () { return "what spirit.app.desk.press.abandon and 10 more verbs ask for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a deskPressAbandonAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a deskPressAbandonAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("deskPressAbandonAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
