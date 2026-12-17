'use strict';
(function (root) {
  var MEMBERS = {"here":"spirit/type/boolean/script.js?","key":"spirit/type/string/fileContent/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return "what spirit.relay.face.events asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a faceEventsAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a faceEventsAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("faceEventsAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
