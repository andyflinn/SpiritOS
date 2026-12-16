'use strict';
(function (root) {
  var MEMBERS = {"relays":"spirit/type/number/integer/script.js","at":"spirit/type/number/UTC/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"relays":0,"at":1797393949477}; },
    ruleDescription: function () { return "a new cipher key: the counter of the new card and how many relays it went to"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a cipherRotation is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a cipherRotation is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("cipherRotation", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
