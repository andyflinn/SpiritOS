'use strict';
(function (root) {
  var MEMBERS = {"added":"spirit/type/number/integer/script.js","removed":"spirit/type/number/integer/script.js","failed":["spirit/type/string/fileContent/script.js"]};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"added":0,"removed":0,"failed":[]}; },
    ruleDescription: function () { return "what a fill of the model list did: rows added, rows removed, and what failed"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a modelFill is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a modelFill is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("modelFill", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
