'use strict';
(function (root) {
  var MEMBERS = {"branches":["spirit/type/string/path/script.js"]};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"branches":[]}; },
    ruleDescription: function () { return "the branches a caller may reach"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a branchList is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a branchList is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("branchList", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
