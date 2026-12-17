'use strict';
(function (root) {
  var MEMBERS = {"json":"spirit/type/string/json/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"json":"{}"}; },
    ruleDescription: function () { return "what spirit.server.app.verbs.listener asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a listenerAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a listenerAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("listenerAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
