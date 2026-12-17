'use strict';
(function (root) {
  var MEMBERS = {"url":"spirit/type/string/URL/script.js","label":"spirit/type/string/label/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"url":"http://127.0.0.1:45441"}; },
    ruleDescription: function () { return "what spirit.contact.add asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a contactAddAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a contactAddAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("contactAddAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
