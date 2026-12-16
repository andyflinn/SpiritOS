'use strict';
(function (root) {
  var MEMBERS = {"items":["spirit/type/object/grantRow/script.js"],"more":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"items":[],"more":false}; },
    ruleDescription: function () { return "a page of spirit.grant.search: its rows and whether more follow"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a grantPage is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a grantPage is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("grantPage", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
