'use strict';
(function (root) {
  var MEMBERS = {"status":"spirit/type/number/integer/script.js","body":"spirit/type/string/fileContent/script.js","finished":"spirit/type/boolean/script.js","thinking":"spirit/type/string/fileContent/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"status":0,"body":"","finished":false,"thinking":""}; },
    ruleDescription: function () { return "a chat completion's answer: status, body, whether finished, and the thinking"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a completion is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a completion is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("completion", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
