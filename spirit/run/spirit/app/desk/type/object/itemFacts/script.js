'use strict';
(function (root) {
  var MEMBERS = {"item":"spirit/type/string/json/script.js","version":"spirit/type/number/integer/script.js","change":"spirit/type/number/integer/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"item":"{}","version":0,"change":0}; },
    ruleDescription: function () { return "one item's facts as json, with the box's version and the change"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a itemFacts is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a itemFacts is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("itemFacts", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
