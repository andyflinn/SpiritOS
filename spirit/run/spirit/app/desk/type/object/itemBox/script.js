'use strict';
(function (root) {
  var MEMBERS = {"box":"spirit/app/desk/type/string/box/script.js","version":"spirit/type/number/integer/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"box":"","version":0}; },
    ruleDescription: function () { return "an item's box: its text and version"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a itemBox is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a itemBox is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("itemBox", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
