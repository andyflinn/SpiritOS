'use strict';
(function (root) {
  var MEMBERS = {"script":"spirit/type/string/fileSelect/script.js?","suite":"spirit/type/string/fileSelect/script.js?","test":"spirit/type/string/description/script.js?","result":"spirit/type/string/testResult/script.js?","text":"spirit/type/string/descriptionSelect/script.js?","due":"spirit/type/boolean/script.js?","slow":"spirit/type/boolean/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return "what spirit.app.testicle.testicle.search asks for"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a testicleSearchAsk is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a testicleSearchAsk is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("testicleSearchAsk", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
