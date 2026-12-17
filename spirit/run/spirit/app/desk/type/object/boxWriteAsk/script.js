'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/app/desk/type/string/deskId/script.js","text":"spirit/app/desk/type/string/box/script.js","version":"spirit/type/number/integer/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"goal/G1","text":"","version":0}; },
    ruleDescription: function () { return "what spirit.app.desk.box.write asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a boxWriteAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a boxWriteAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("boxWriteAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
