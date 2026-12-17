'use strict';
(function (root) {
  var MEMBERS = {"seq":"spirit/type/number/integer/script.js","created":"spirit/type/number/UTC/script.js","text":"spirit/type/string/paragraph/script.js","re":"spirit/app/chat/type/object/lineRef/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"seq":0,"created":1797492815278,"text":"nothing written yet"}; },
    ruleDescription: function () { return "what spirit.app.chat.line.receive asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a lineReceiveAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a lineReceiveAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("lineReceiveAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
