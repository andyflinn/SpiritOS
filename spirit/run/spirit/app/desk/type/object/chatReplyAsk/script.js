'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/app/desk/type/string/deskId/script.js","answer":{"head":{"job":"spirit/type/string/fileContent/script.js","model":"spirit/type/string/fileContent/script.js","provider":"spirit/type/string/fileContent/script.js","mode":"spirit/app/desk/type/string/replyMode/script.js","why":"spirit/type/string/fileContent/script.js?","startTime":"spirit/type/number/UTC/script.js","executionTime":"spirit/type/number/count/script.js","tokensIn":"spirit/type/number/count/script.js?","tokensOut":"spirit/type/number/count/script.js?"},"reply":"spirit/type/string/fileContent/script.js"}};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"goal/G1","answer":{"head":{"job":"","model":"","provider":"","mode":"answered","startTime":1797492815282,"executionTime":0},"reply":""}}; },
    ruleDescription: function () { return "what spirit.app.desk.chat.reply asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a chatReplyAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a chatReplyAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("chatReplyAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
