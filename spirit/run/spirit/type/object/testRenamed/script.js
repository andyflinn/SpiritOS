'use strict';
(function (root) {
  var MEMBERS = {"deleted":"spirit/type/number/integer/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"deleted":0}; },
    ruleDescription: function () { return "how many rows of the old title a title change deleted"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a testRenamed is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a testRenamed is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("testRenamed", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
