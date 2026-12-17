'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/path/script.js","icon":"spirit/type/string/glyphSelect/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"spirit","icon":""}; },
    ruleDescription: function () { return "what spirit.app.icon asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a iconAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a iconAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("iconAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
