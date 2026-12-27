'use strict';
(function (root) {
  var MEMBERS = {"head":"spirit/type/object/runHead/script.js","answer":"spirit/type/object/plainText/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"head":{"job":"","model":"","provider":"","mode":"not answered","startTime":0,"executionTime":0}}; },
    ruleDescription: function () { return "a plainTextCallback: a plain agent run's head and, when answered, its reply text as a plainText"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a plainTextCallback is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a plainTextCallback is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("plainTextCallback", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
