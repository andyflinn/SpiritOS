'use strict';
(function (root) {
  var MEMBERS = {"deleted":"spirit/type/boolean/script.js","glyph":"spirit/type/string/glyph/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"deleted":false}; },
    ruleDescription: function () { return "an icon removal: whether it was removed, and its glyph"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a iconDeleted is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a iconDeleted is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("iconDeleted", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
