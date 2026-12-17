'use strict';
(function (root) {
  var MEMBERS = {"key":"spirit/type/string/path/script.js","label":"spirit/type/string/labelSelect/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"key":"spirit","label":""}; },
    ruleDescription: function () { return "what spirit.app.label asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a labelAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a labelAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("labelAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
