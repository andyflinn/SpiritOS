'use strict';
(function (root) {
  var MEMBERS = {"files":"spirit/type/object/textMap/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"files":{}}; },
    ruleDescription: function () { return "what spirit.app.testicle.lab.hand asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a labHandAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a labHandAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("labHandAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
