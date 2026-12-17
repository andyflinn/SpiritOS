'use strict';
(function (root) {
  var MEMBERS = {"glyph":"spirit/type/string/glyph/script.js","keywords":"spirit/type/string/json/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"glyph":"?"}; },
    ruleDescription: function () { return "what spirit.app.icons.icon.add and 1 more verbs ask for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a glyphKeywordsAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a glyphKeywordsAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("glyphKeywordsAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
