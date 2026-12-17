'use strict';
(function (root) {
  var MEMBERS = {"change":"spirit/type/number/integer/script.js","version":"spirit/type/number/integer/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"change":0,"version":0}; },
    ruleDescription: function () { return "a box written: the change and the box's new version"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a boxWritten is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a boxWritten is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("boxWritten", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
