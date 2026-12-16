'use strict';
(function (root) {
  var MEMBERS = {"status":"spirit/type/number/integer/script.js","delivered":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"status":0,"delivered":false}; },
    ruleDescription: function () { return "a relay's answer to a reply handed to it: the status and whether the reply reached the one who asked"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a relayDelivery is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a relayDelivery is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("relayDelivery", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
