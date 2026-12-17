'use strict';
(function (root) {
  var MEMBERS = {"command":"spirit/type/string/description/script.js","args":"spirit/type/string/json/script.js?","type":"spirit/type/string/word/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"command":"not described yet"}; },
    ruleDescription: function () { return "what spirit.job.create asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a createAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a createAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("createAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
