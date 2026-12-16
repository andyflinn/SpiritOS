'use strict';
(function (root) {
  var MEMBERS = {"name":"spirit/type/string/labelSelect/script.js?","description":"spirit/type/string/descriptionSelect/script.js?","publicKey":"spirit/type/string/IDNew/script.js?","descriptionMax":"spirit/type/number/integer/script.js?"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {}; },
    ruleDescription: function () { return "what a node tells strangers about itself: its name, its description, its public key and the most bytes a description may hold"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a card is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a card is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("card", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
