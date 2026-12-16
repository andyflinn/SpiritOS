'use strict';
(function (root) {
  var MEMBERS = {"debug":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"debug":false}; },
    ruleDescription: function () { return "whether this node's debug flag is on"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a debugState is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a debugState is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("debugState", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
