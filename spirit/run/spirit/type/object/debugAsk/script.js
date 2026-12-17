'use strict';
(function (root) {
  var MEMBERS = {"debug":{"on":"spirit/type/boolean/script.js?"}};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"debug":{}}; },
    ruleDescription: function () { return "what spirit.debug asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a debugAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a debugAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("debugAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
