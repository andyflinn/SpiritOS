'use strict';
(function (root) {
  var MEMBERS = {"id":"spirit/app/desk/type/string/deskId/script.js","change":"spirit/type/number/integer/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"id":"goal/G1","change":0}; },
    ruleDescription: function () { return "a goal or item just added: its id and the change that added it"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a newItem is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a newItem is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("newItem", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
