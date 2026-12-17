'use strict';
(function (root) {
  var MEMBERS = {"change":"spirit/type/number/integer/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"change":0}; },
    ruleDescription: function () { return "an answer naming the change a desk write made: the change number"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a change is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a change is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("change", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
