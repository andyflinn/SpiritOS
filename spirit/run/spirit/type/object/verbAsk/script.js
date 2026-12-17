'use strict';
(function (root) {
  var MEMBERS = {"branch":"spirit/type/string/path/script.js","which":"spirit/type/string/routeSelect/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"branch":"spirit","which":""}; },
    ruleDescription: function () { return "what spirit.verb asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a verbAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a verbAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("verbAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
