'use strict';
(function (root) {
  var MEMBERS = {"job":"spirit/type/string/file/script.js","values":"spirit/type/object/textMap/script.js","files":["spirit/type/object/agentJobFile/script.js?"],"timeBudget":"spirit/type/number/count/script.js?","replyType":"spirit/type/string/file/script.js","callback":{"call":"spirit/type/string/route/script.js","args":"spirit/type/object/textMap/script.js","into":"spirit/type/string/word/script.js"}};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"job":"untitled","values":{},"files":[],"replyType":"spirit/app/desk/type/object/plainTextCallback/script.js","callback":{"call":"spirit","args":{},"into":"word"}}; },
    ruleDescription: function () { return "what spirit.app.agent.job.run asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a jobRunAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a jobRunAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("jobRunAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
