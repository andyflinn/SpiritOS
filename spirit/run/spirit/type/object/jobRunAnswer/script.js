'use strict';
(function (root) {
  var MEMBERS = {"run":"spirit/type/string/fileContent/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"run":""}; },
    ruleDescription: function () { return "what the agent's job run answers: the run"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a jobRunAnswer is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a jobRunAnswer is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("jobRunAnswer", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
