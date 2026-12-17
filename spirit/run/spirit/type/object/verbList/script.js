'use strict';
(function (root) {
  var MEMBERS = {"verbs":["spirit/type/string/route/script.js"]};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"verbs":[]}; },
    ruleDescription: function () { return "the verbs of a branch a caller may call"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a verbList is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a verbList is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("verbList", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
