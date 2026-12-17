'use strict';
(function (root) {
  var MEMBERS = {"items":[{"key":"spirit/type/string/label/script.js","label":"spirit/type/string/json/script.js"}],"more":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"items":[],"more":false}; },
    ruleDescription: function () { return "a page of a search whose rows are keyed by a label: the rows, and whether more follow"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a labelKeyPage is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a labelKeyPage is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("labelKeyPage", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
