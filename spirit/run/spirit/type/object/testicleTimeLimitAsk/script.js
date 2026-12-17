'use strict';
(function (root) {
  var MEMBERS = {"script":"spirit/type/string/fileSelect/script.js","suite":"spirit/type/string/fileSelect/script.js","test":"spirit/type/string/description/script.js","ms":"spirit/type/number/count/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"script":"","suite":"","test":"not described yet","ms":0}; },
    ruleDescription: function () { return "what spirit.app.testicle.testicle.time.limit asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a testicleTimeLimitAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a testicleTimeLimitAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("testicleTimeLimitAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
