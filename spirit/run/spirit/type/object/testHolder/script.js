'use strict';
(function (root) {
  var MEMBERS = {"holder":"spirit/type/string/fileContent/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"holder":""}; },
    ruleDescription: function () { return "who holds a red script: its holder"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a testHolder is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a testHolder is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("testHolder", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
