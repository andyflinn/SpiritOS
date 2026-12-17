'use strict';
(function (root) {
  var MEMBERS = {"text":"spirit/type/string/descriptionSelect/script.js?","api":"spirit/type/string/fileSelect/script.js?","provider":"spirit/type/string/IDNew/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return "what spirit.provider.offer.search asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a offerSearchAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a offerSearchAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("offerSearchAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
