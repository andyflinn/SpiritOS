'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/type/string/IDNew/script.js","icon":"spirit/type/string/glyph/script.js?","label":"spirit/type/string/description/script.js?","offer":"spirit/type/string/IDNew/script.js?","capabilities":"spirit/type/string/json/script.js?","task":"spirit/type/string/descriptionSelect/script.js?","useProbability":"spirit/type/number/probability/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ="}; },
    ruleDescription: function () { return "what spirit.app.agent.model.set asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a modelSetAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a modelSetAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("modelSetAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
