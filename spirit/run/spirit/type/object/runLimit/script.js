'use strict';
(function (root) {
  var MEMBERS = {"runLimit":"spirit/type/number/count/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"runLimit":0}; },
    ruleDescription: function () { return "the whole run's limit in ms, 0 for none"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a runLimit is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a runLimit is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("runLimit", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
