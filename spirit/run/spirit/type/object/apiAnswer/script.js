'use strict';
(function (root) {
  var MEMBERS = {"status":"spirit/type/number/integer/script.js","body":"spirit/type/string/fileContent/script.js","finished":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"status":0,"body":"","finished":false}; },
    ruleDescription: function () { return "an api's answer: status, body and whether it finished"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a apiAnswer is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a apiAnswer is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("apiAnswer", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
