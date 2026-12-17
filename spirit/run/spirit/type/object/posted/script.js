'use strict';
(function (root) {
  var MEMBERS = {"hash":"spirit/type/string/hex/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"hash":"0"}; },
    ruleDescription: function () { return "a posted payload's hash"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a posted is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a posted is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("posted", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
