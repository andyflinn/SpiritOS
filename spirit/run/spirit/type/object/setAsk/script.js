'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/type/string/IDNew/script.js","api":"spirit/type/string/fileSelect/script.js?","provider":"spirit/type/string/IDNew/script.js?","icon":"spirit/type/string/glyph/script.js?","label":"spirit/type/string/label/script.js?","default":"spirit/type/boolean/script.js?","settings":"spirit/type/object/textMap/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"MCowBQYDK2VwAyEANrNqPPaIac2/NlIHC7C+LoalDe0ub7RvS7U4c6P+lzQ="}; },
    ruleDescription: function () { return "what spirit.provider.offer.set asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a setAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a setAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("setAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
