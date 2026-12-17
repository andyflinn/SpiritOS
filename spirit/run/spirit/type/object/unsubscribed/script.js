'use strict';
(function (root) {
  var MEMBERS = {"unsubscribed":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"unsubscribed":false}; },
    ruleDescription: function () { return "whether the caller is unsubscribed"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a unsubscribed is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a unsubscribed is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("unsubscribed", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
