'use strict';
(function (root) {
  var MEMBERS = {"added":"spirit/type/boolean/script.js","row":"spirit/type/object/iconRow/script.js","known":"spirit/type/string/glyph/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"added":false,"row":{"glyph":"?","keywords":[]}}; },
    ruleDescription: function () { return "an icon add: whether it was added, the row, and the glyph already known"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a iconAdded is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a iconAdded is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("iconAdded", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
