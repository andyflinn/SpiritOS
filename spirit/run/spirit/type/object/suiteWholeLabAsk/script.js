'use strict';
(function (root) {
  var MEMBERS = {"suite":"spirit/type/string/fileSelect/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"suite":""}; },
    ruleDescription: function () { return "what spirit.app.testicle.suite.whole.lab asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a suiteWholeLabAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a suiteWholeLabAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("suiteWholeLabAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
