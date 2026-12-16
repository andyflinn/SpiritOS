'use strict';
(function (root) {
  var MEMBERS = {"size":"spirit/type/number/integer/script.js?","changed":"spirit/type/number/UTC/script.js?","created":"spirit/type/number/UTC/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return "a file's size in bytes and the times it was changed and created; empty when there is no such file"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a fstat is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a fstat is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("fstat", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
