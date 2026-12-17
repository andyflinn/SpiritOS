'use strict';
(function (root) {
  var MEMBERS = {"seq":"spirit/type/number/integer/script.js","outcome":"spirit/type/string/word/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"seq":0,"outcome":"word"}; },
    ruleDescription: function () { return "a written chat line: its sequence number and how it went"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a lineWritten is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a lineWritten is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("lineWritten", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
