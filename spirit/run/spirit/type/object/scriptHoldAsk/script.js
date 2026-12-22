'use strict';
(function (root) {
  var MEMBERS = {"script":"spirit/type/string/fileSelect/script.js","holder":"spirit/type/string/IDNew/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"script":""}; },
    ruleDescription: function () { return "what spirit.app.testicle.script.hold asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a scriptHoldAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a scriptHoldAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("scriptHoldAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
