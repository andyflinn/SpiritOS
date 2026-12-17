'use strict';
(function (root) {
  var MEMBERS = {"icon":"spirit/type/string/glyph/script.js","label":"spirit/type/string/label/script.js","persona":"spirit/type/string/fileContent/script.js?","model":"spirit/type/string/IDNew/script.js?","temperature":"spirit/type/number/temperature/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"icon":"?","label":"new"}; },
    ruleDescription: function () { return "what spirit.app.agent.persona.add asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a personaAddAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a personaAddAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("personaAddAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
