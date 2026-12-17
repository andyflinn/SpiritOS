'use strict';
(function (root) {
  var MEMBERS = {"type":"spirit/type/string/word/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"type":"word"}; },
    ruleDescription: function () { return "the type of an event stream that opened"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a eventKind is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a eventKind is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("eventKind", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
