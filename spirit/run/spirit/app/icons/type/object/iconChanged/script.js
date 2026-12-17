'use strict';
(function (root) {
  var MEMBERS = {"changed":"spirit/type/boolean/script.js","row":"spirit/type/object/iconRow/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"changed":false}; },
    ruleDescription: function () { return "an icon change: whether it changed, and its row"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a iconChanged is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a iconChanged is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("iconChanged", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
