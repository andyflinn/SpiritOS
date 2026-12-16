'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/path/script.js","label":"spirit/type/string/json/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"spirit","label":"{}"}; },
    ruleDescription: function () { return "one row of spirit.app.search: an app's path and its label"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a appRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a appRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("appRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
