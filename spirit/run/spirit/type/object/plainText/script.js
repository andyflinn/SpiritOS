'use strict';
(function (root) {
  var MEMBERS = {"text":"spirit/type/string/fileContent/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"text":""}; },
    ruleDescription: function () { return "a plainText: the model's reply text as the agent wraps it, the one reply type the agent app owns"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a plainText is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a plainText is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("plainText", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
