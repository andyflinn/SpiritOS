'use strict';
(function (root) {
  var MEMBERS = {"script":"spirit/type/string/fileSelect/script.js","suite":"spirit/type/string/fileSelect/script.js","oldTitle":"spirit/type/string/description/script.js","title":"spirit/type/string/description/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"script":"","suite":"","oldTitle":"not described yet","title":"not described yet"}; },
    ruleDescription: function () { return "what spirit.app.testicle.testicle.rename asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a testicleRenameAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a testicleRenameAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("testicleRenameAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
