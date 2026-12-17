'use strict';
(function (root) {
  var MEMBERS = {"description":"spirit/type/string/description/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"description":"not described yet"}; },
    ruleDescription: function () { return "what spirit.set.description asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a setDescriptionAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a setDescriptionAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("setDescriptionAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
