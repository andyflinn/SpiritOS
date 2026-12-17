'use strict';
(function (root) {
  var MEMBERS = {"script":"spirit/type/string/fileContent/script.js","suite":"spirit/type/string/fileContent/script.js","success":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"script":"","suite":"","success":false}; },
    ruleDescription: function () { return "a suite's verdict for one script: script, suite and success"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a suiteVerdict is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a suiteVerdict is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("suiteVerdict", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
