'use strict';
(function (root) {
  var MEMBERS = {"text":"spirit/type/string/descriptionSelect/script.js?","owner":"spirit/type/string/route/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return "what spirit.bundle.search asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a bundleSearchAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a bundleSearchAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("bundleSearchAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
