'use strict';
(function (root) {
  var MEMBERS = {"q":"spirit/type/string/descriptionSelect/script.js?","keep":"spirit/type/boolean/script.js?","mine":"spirit/type/boolean/script.js?","relay":"spirit/type/boolean/script.js?","seated":"spirit/type/boolean/script.js?","blocked":"spirit/type/boolean/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return "what spirit.contact.search asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a contactSearchAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a contactSearchAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("contactSearchAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
