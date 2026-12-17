'use strict';
(function (root) {
  var MEMBERS = {"started":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"started":false}; },
    ruleDescription: function () { return "an answer saying whether a run was started"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a started is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a started is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("started", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
