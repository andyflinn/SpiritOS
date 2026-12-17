'use strict';
(function (root) {
  var MEMBERS = {"label":"spirit/type/string/label/script.js","owner":"spirit/type/string/route/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"label":"new"}; },
    ruleDescription: function () { return "what spirit.bundle.add asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a addAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a addAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("addAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
