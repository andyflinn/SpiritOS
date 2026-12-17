'use strict';
(function (root) {
  var MEMBERS = {"icon":"spirit/type/string/glyph/script.js","label":"spirit/type/string/label/script.js","url":"spirit/type/string/URL/script.js","plugin":"spirit/type/string/wordSelect/script.js?","secrets":"spirit/type/object/textMap/script.js?","refuseMultipleRequests":"spirit/type/boolean/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"icon":"?","label":"new","url":"http://127.0.0.1:45441"}; },
    ruleDescription: function () { return "what spirit.provider.add asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a providerAddAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a providerAddAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("providerAddAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
