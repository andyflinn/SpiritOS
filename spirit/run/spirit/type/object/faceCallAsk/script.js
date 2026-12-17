'use strict';
(function (root) {
  var MEMBERS = {"request":"spirit/type/string/sealed/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"request":"c2VhbGVk"}; },
    ruleDescription: function () { return "what spirit.relay.face.call asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a faceCallAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a faceCallAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("faceCallAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
