'use strict';
(function (root) {
  var MEMBERS = {"kept":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"kept":false}; },
    ruleDescription: function () { return "whether a received chat line was kept"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a lineKept is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a lineKept is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("lineKept", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
