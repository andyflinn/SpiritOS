'use strict';
(function (root) {
  var MEMBERS = {"suite":"spirit/type/string/file/script.js","title":"spirit/type/string/description/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"suite":"untitled","title":"not described yet"}; },
    ruleDescription: function () { return "what spirit.app.testicle.permit asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a testiclePermitAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a testiclePermitAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("testiclePermitAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
