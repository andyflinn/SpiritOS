'use strict';
(function (root) {
  var MEMBERS = {"preferences":"spirit/type/object/testiclePreferences/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"preferences":{"interactive":true,"scriptJson":false,"labsHeld":false}}; },
    ruleDescription: function () { return "testicle's preferences, as its preferences verb answers them"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a preferencesAnswer is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a preferencesAnswer is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("preferencesAnswer", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
