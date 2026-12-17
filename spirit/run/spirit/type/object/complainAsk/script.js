'use strict';
(function (root) {
  var MEMBERS = {"script":"spirit/type/string/file/script/script.js","answer":"spirit/type/object/agentReply/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"script":"spirit/script.js","answer":{"head":{"job":"","model":"","provider":"","mode":"not answered","startTime":0,"executionTime":0},"reply":""}}; },
    ruleDescription: function () { return "what spirit.app.testicle.cognitive.job.gaps.complain asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a complainAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a complainAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("complainAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
