'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/type/string/IDNew/script.js","sealPublicKey":"spirit/type/string/fileContent/script.js","icon":"spirit/type/string/glyphSelect/script.js","label":"spirit/type/string/descriptionSelect/script.js","offer":"spirit/type/string/IDNewSelect/script.js","capabilities":["spirit/type/string/fileContent/script.js"],"task":"spirit/type/string/fileContent/script.js","offerIcon":"spirit/type/string/glyphSelect/script.js","useProbability":"spirit/type/number/probability/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","sealPublicKey":"","icon":"","label":"","offer":"","capabilities":[],"task":"","offerIcon":"","useProbability":0}; },
    ruleDescription: function () { return "a row of the agent's model table, without its private keys"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a modelRow is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a modelRow is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("modelRow", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
