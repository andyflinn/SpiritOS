'use strict';
(function (root) {
  var MEMBERS = {"subscribed":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"subscribed":false}; },
    ruleDescription: function () { return "whether the caller is subscribed"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a subscribed is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a subscribed is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("subscribed", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
