'use strict';
(function (root) {
  var MEMBERS = {"gaps":[{"sentence":"spirit/type/string/paragraph/script.js","severity":"spirit/type/number/probability/script.js","confidence":"spirit/type/number/probability/script.js","quote":"spirit/type/string/fileContent/script.js?"}]};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"gaps":[]}; },
    ruleDescription: function () { return "a gapsAnswer: the gaps a model found, each a sentence, a severity and a confidence from 0 to 1, and the quote it stands on"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a gapsAnswer is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a gapsAnswer is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("gapsAnswer", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
