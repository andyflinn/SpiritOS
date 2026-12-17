'use strict';
(function (root) {
  var MEMBERS = {"owner":"spirit/type/string/route/script.js","label":"spirit/type/string/label/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"owner":"spirit","label":"new"}; },
    ruleDescription: function () { return "a bundle named by its owner and label"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a bundleKey is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a bundleKey is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("bundleKey", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
