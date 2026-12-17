'use strict';
(function (root) {
  var MEMBERS = {"q":"spirit/type/string/descriptionSelect/script.js?","contents":"spirit/type/boolean/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return "what spirit.fs.search asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a fsSearchAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a fsSearchAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("fsSearchAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
