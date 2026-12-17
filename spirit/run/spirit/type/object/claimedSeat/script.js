'use strict';
(function (root) {
  var MEMBERS = {"publicLabel":"spirit/type/string/label/script.js","publicKey":"spirit/type/string/IDNew/script.js","claimed":"spirit/type/number/UTC/script.js","card":"spirit/type/string/fileContent/script.js","mine":"spirit/type/boolean/script.js"};
  function no(why) { throw new Error(why); }
  function spiritOf() { return (root && root.spirit) || (typeof spirit !== 'undefined' ? spirit : null); }
  var T = {
    members: MEMBERS,
    defaultValue: function () { return {"publicLabel":"new","publicKey":"MCowBQYDK2VwAyEAMP7RU9Q6++SG+UPagCp1uOYQFtJM/kr1b+76Fj+AtJ0=","claimed":1797490451719,"card":"","mine":false}; },
    ruleDescription: function () { return "a seat claimed on a relay: the public label and key, when, the card, and whether it is this node's"; },
    isValid: function (v) {
      if (v === null || typeof v !== 'object' || Array.isArray(v)) no("a claimedSeat is an object");
      var sp = spiritOf();
      if (!sp || typeof sp.checkArgs !== 'function') no("a claimedSeat is checked by the spirit object, which is not loaded");
      var fault = sp.checkArgs("claimedSeat", MEMBERS, v);
      if (fault) no(fault.message);
      return true;
    },
  };
  module.exports = T;
}(typeof window !== 'undefined' ? window : globalThis));
