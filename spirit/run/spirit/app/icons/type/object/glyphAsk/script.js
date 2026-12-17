'use strict';
(function (root) {
  var MEMBERS = {"glyph":"spirit/type/string/glyph/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"glyph":"?"}; },
    ruleDescription: function () { return "what spirit.app.icons.icon.delete and 1 more verbs ask for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a glyphAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a glyphAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("glyphAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
